import Review from "../models/Review.js";
import Service from "../models/Service.js";
import Booking from "../models/Booking.js";
import mongoose from "mongoose";

// ============================================
// 1. ADD REVIEW
// POST /api/reviews/add
// ============================================

export const addReview = async (req, res, next) => {
  try {
    const {
      bookingId,
      service,
      provider,
      rating,
      comment,
    } = req.body;

    // --------------------------------------------
    // Validate Required Fields
    // --------------------------------------------

    if (
      !bookingId ||
      !service ||
      !provider ||
      !rating ||
      !comment
    ) {
      return res.status(400).json({
        success: false,
        message:
          "bookingId, service, provider, rating and comment are required",
      });
    }

    // --------------------------------------------
    // Validate ObjectIds
    // --------------------------------------------

    if (
      !mongoose.Types.ObjectId.isValid(bookingId) ||
      !mongoose.Types.ObjectId.isValid(service) ||
      !mongoose.Types.ObjectId.isValid(provider)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking, service or provider ID",
      });
    }

    // --------------------------------------------
    // Validate Rating
    // --------------------------------------------

    if (rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: "Rating must be between 1 and 5",
      });
    }

    // --------------------------------------------
    // Find Booking
    // --------------------------------------------

    const booking = await Booking.findById(bookingId);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    // --------------------------------------------
    // Check Booking Ownership
    // --------------------------------------------

    if (
      booking.userId.toString() !==
      req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message:
          "You are not authorized to review this booking",
      });
    }

    // --------------------------------------------
    // Review Only Completed Booking
    // --------------------------------------------

    if (booking.status !== "completed") {
      return res.status(400).json({
        success: false,
        message:
          "You can review only after booking is completed",
      });
    }

    // --------------------------------------------
    // Check Service Match
    // --------------------------------------------

    if (
      booking.serviceId.toString() !==
      service.toString()
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Service does not match with booking",
      });
    }

    // --------------------------------------------
    // Check Provider Match
    // --------------------------------------------

    if (!booking.providerId) {
      return res.status(400).json({
        success: false,
        message:
          "Provider is not assigned to this booking",
      });
    }

    if (
      booking.providerId.toString() !==
      provider.toString()
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Provider does not match with booking",
      });
    }

    // --------------------------------------------
    // Prevent Duplicate Review
    // --------------------------------------------

    const existingReview = await Review.findOne({
      user: req.user._id,
      booking: bookingId,
    });

    if (existingReview) {
      return res.status(400).json({
        success: false,
        message:
          "You have already reviewed this booking",
      });
    }

    // --------------------------------------------
    // Create Review
    // --------------------------------------------

    const review = await Review.create({
      user: req.user._id,
      booking: bookingId,
      service,
      provider,
      rating: Number(rating),
      comment,
    });

    // --------------------------------------------
    // Calculate Average Service Rating
    // --------------------------------------------

    const stats = await Review.aggregate([
      {
        $match: {
          service:
            new mongoose.Types.ObjectId(service),
        },
      },
      {
        $group: {
          _id: "$service",
          avgRating: {
            $avg: "$rating",
          },
          totalReviews: {
            $sum: 1,
          },
        },
      },
    ]);

    // --------------------------------------------
    // Update Service Rating
    // --------------------------------------------

    if (stats.length > 0) {
      await Service.findByIdAndUpdate(
        service,
        {
          rating: Number(
            stats[0].avgRating.toFixed(1)
          ),
        },
        {
          new: true,
        }
      );
    }

    // --------------------------------------------
    // Populate Review Response
    // --------------------------------------------

    const populatedReview =
      await Review.findById(review._id)
        .populate("user", "name email phone")
        .populate("provider", "name email phone")
        .populate(
          "service",
          "name price rating"
        )
        .populate(
          "booking",
          "startTime endTime status amount"
        );

    // --------------------------------------------
    // Response
    // --------------------------------------------

    return res.status(201).json({
      success: true,
      message:
        "Review added successfully",
      data: populatedReview,
    });
  } catch (error) {
    console.error(
      "Add Review Error:",
      error
    );

    next(error);
  }
};

// ============================================
// 2. GET PROVIDER REVIEWS
// GET /api/reviews/provider/:providerId
// ============================================

export const getProviderReviews = async (
  req,
  res,
  next
) => {
  try {
    const { providerId } = req.params;

    if (
      !mongoose.Types.ObjectId.isValid(
        providerId
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid provider ID",
      });
    }

    const reviews = await Review.find({
      provider: providerId,
    })
      .populate(
        "user",
        "name email"
      )
      .populate(
        "service",
        "name price rating"
      )
      .sort({
        createdAt: -1,
      });

    // --------------------------------------------
    // Calculate Average Rating
    // --------------------------------------------

    const stats = await Review.aggregate([
      {
        $match: {
          provider:
            new mongoose.Types.ObjectId(
              providerId
            ),
        },
      },
      {
        $group: {
          _id: "$provider",
          averageRating: {
            $avg: "$rating",
          },
          totalReviews: {
            $sum: 1,
          },
        },
      },
    ]);

    const averageRating =
      stats.length > 0
        ? Number(
            stats[0].averageRating.toFixed(1)
          )
        : 0;

    return res.status(200).json({
      success: true,
      results: reviews.length,
      averageRating,
      data: reviews,
    });
  } catch (error) {
    console.error(
      "Get Provider Reviews Error:",
      error
    );

    next(error);
  }
};

// ============================================
// 3. GET SERVICE REVIEWS
// GET /api/reviews/service/:serviceId
// ============================================

export const getServiceReviews = async (
  req,
  res,
  next
) => {
  try {
    const { serviceId } = req.params;

    if (
      !mongoose.Types.ObjectId.isValid(
        serviceId
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid service ID",
      });
    }

    const reviews = await Review.find({
      service: serviceId,
    })
      .populate(
        "user",
        "name email"
      )
      .populate(
        "provider",
        "name email phone"
      )
      .sort({
        createdAt: -1,
      });

    return res.status(200).json({
      success: true,
      results: reviews.length,
      data: reviews,
    });
  } catch (error) {
    console.error(
      "Get Service Reviews Error:",
      error
    );

    next(error);
  }
};

// ============================================
// 4. GET MY REVIEWS
// GET /api/reviews/my-reviews
// ============================================

export const getMyReviews = async (
  req,
  res,
  next
) => {
  try {
    const reviews = await Review.find({
      user: req.user._id,
    })
      .populate(
        "service",
        "name price rating"
      )
      .populate(
        "provider",
        "name email phone"
      )
      .populate(
        "booking",
        "startTime endTime status amount"
      )
      .sort({
        createdAt: -1,
      });

    return res.status(200).json({
      success: true,
      results: reviews.length,
      data: reviews,
    });
  } catch (error) {
    console.error(
      "Get My Reviews Error:",
      error
    );

    next(error);
  }
};

// ============================================
// 5. DELETE REVIEW
// DELETE /api/reviews/:id
// ============================================

export const deleteReview = async (
  req,
  res,
  next
) => {
  try {
    const { id } = req.params;

    if (
      !mongoose.Types.ObjectId.isValid(id)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid review ID",
      });
    }

    const review =
      await Review.findById(id);

    if (!review) {
      return res.status(404).json({
        success: false,
        message: "Review not found",
      });
    }

    // --------------------------------------------
    // Only Review Owner Can Delete
    // --------------------------------------------

    if (
      review.user.toString() !==
      req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message:
          "You are not authorized to delete this review",
      });
    }

    const serviceId =
      review.service;

    await Review.findByIdAndDelete(id);

    // --------------------------------------------
    // Recalculate Service Rating
    // --------------------------------------------

    const stats = await Review.aggregate([
      {
        $match: {
          service:
            new mongoose.Types.ObjectId(
              serviceId
            ),
        },
      },
      {
        $group: {
          _id: "$service",
          avgRating: {
            $avg: "$rating",
          },
        },
      },
    ]);

    const newRating =
      stats.length > 0
        ? Number(
            stats[0].avgRating.toFixed(1)
          )
        : 0;

    await Service.findByIdAndUpdate(
      serviceId,
      {
        rating: newRating,
      }
    );

    return res.status(200).json({
      success: true,
      message:
        "Review deleted successfully",
    });
  } catch (error) {
    console.error(
      "Delete Review Error:",
      error
    );

    next(error);
  }
};
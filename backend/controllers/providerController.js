import Provider from "../models/Provider.js";
import Booking from "../models/Booking.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

// Helper for cleaner population
const populateServices = (query) => query.populate({ path: 'services', strictPopulate: false });

// ==========================================
// AUTH CONTROLLERS
// ==========================================

export const createProvider = async (req, res, next) => {
  try {
    const { email, phone } = req.body;
    const exists = await Provider.findOne({ $or: [{ email }, { phone }] });
    if (exists) return res.status(400).json({ success: false, message: "Email or Phone already exists" });

    const provider = await Provider.create(req.body);
    const data = provider.toObject();
    delete data.password;
    res.status(201).json({ success: true, data });
  } catch (err) { next(err); }
};

export const loginProvider = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const provider = await Provider.findOne({ email }).select("+password");
    if (!provider || !(await bcrypt.compare(password, provider.password))) {
      return res.status(401).json({ success: false, message: "Invalid credentials" });
    }
    const token = jwt.sign({ id: provider._id }, process.env.JWT_SECRET, { expiresIn: '30d' });
    res.status(200).json({ success: true, token });
  } catch (err) { next(err); }
};

export const logoutProviders = async (req, res) => {
  res.status(200).json({ success: true, message: "Logged out successfully" });
};

// ==========================================
// PROVIDER PROFILE & MANAGEMENT
// ==========================================

export const getAllProviders = async (req, res, next) => {
  try {
    const { search, skill, city, rating, isAvailable, sort, page = 1, limit = 10 } = req.query;
    let query = {};
    if (search) query.name = { $regex: search, $options: "i" };
    if (skill) query.skills = { $in: [skill] };
    if (city) query.city = city;
    if (isAvailable !== undefined) query.isAvailable = isAvailable === 'true';
    if (rating) query.rating = { $gte: Number(rating) };

    const providers = await populateServices(Provider.find(query))
      .sort(sort ? { [sort]: -1 } : { rating: -1 })
      .skip((parseInt(page) - 1) * parseInt(limit))
      .limit(parseInt(limit));
    res.status(200).json({ success: true, count: providers.length, data: providers });
  } catch (err) { next(err); }
};

export const getProviderById = async (req, res, next) => {
  try {
    const provider = await populateServices(Provider.findById(req.params.id)).select('-password');
    if (!provider) return res.status(404).json({ success: false, message: "Provider not found" });
    res.status(200).json({ success: true, data: provider });
  } catch (err) { next(err); }
};

// ==========================================
// GET PROVIDERS BY SERVICE ID (Fixed 404 & Unverified issue)
// ==========================================

export const getProvidersByService = async (req, res, next) => {
  try {
    const { serviceId } = req.params;

    // isVerified: true hata diya hai taaki testing me 404 na aaye agar provider unverified ho
    const providers = await populateServices(
      Provider.find({ services: serviceId })
    ).select('-password');

    res.status(200).json({
      success: true,
      count: providers.length,
      data: providers,
    });
  } catch (err) {
    next(err);
  }
};

export const getProviderProfile = async (req, res, next) => {
  try {
    const provider = await Provider.findById(req.provider._id).select("-password");
    if (!provider) return res.status(404).json({ success: false, message: "Provider not found" });
    res.status(200).json({ success: true, data: provider });
  } catch (err) { next(err); }
};

export const getProvidersServices = async (req, res, next) => {
  try {
    const provider = await Provider.findById(req.provider._id).populate('services');
    if (!provider) return res.status(404).json({ success: false, message: "Provider not found" });
    res.status(200).json({ success: true, data: provider.services });
  } catch (err) { next(err); }
};

export const updateProviderProfile = async (req, res, next) => {
  try {
    const provider = await Provider.findById(req.provider._id);
    if (!provider) return res.status(404).json({ success: false, message: "Provider not found" });

    const allowedUpdates = ['name', 'phone', 'address', 'city', 'state', 'password', 'skills', 'profileImage'];
    Object.keys(req.body).forEach((key) => {
      if (allowedUpdates.includes(key)) provider[key] = req.body[key];
    });

    await provider.save();
    const updatedProvider = await Provider.findById(req.provider._id).select('-password');
    res.status(200).json({ success: true, data: updatedProvider });
  } catch (err) { next(err); }
};

export const updateProviderById = async (req, res, next) => {
  try {
    const { isVerified, isApproved } = req.body;

    const updateFields = {};
    if (isVerified !== undefined) updateFields.isVerified = isVerified;
    if (isApproved !== undefined) updateFields.isApproved = isApproved;

    if (isVerified === true) {
      updateFields.isVerified = true;
      updateFields.isApproved = true;
    }

    const provider = await Provider.findByIdAndUpdate(
      req.params.id,
      updateFields,
      {
        new: true,
        runValidators: true
      }
    ).select("-password");

    if (!provider) {
      return res.status(404).json({
        success: false,
        message: "Provider not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Provider updated successfully",
      data: provider
    });
  } catch (err) {
    next(err);
  }
};

export const toggleAvailability = async (req, res, next) => {
  try {
    const provider = await Provider.findById(req.provider._id);
    if (!provider) return res.status(404).json({ success: false, message: "Provider not found" });
    provider.isAvailable = !provider.isAvailable;
    await provider.save();
    res.status(200).json({ success: true, isAvailable: provider.isAvailable });
  } catch (err) { next(err); }
};

export const getTopProviders = async (req, res, next) => {
  try {
    const providers = await Provider.find().select("-password").sort({ rating: -1, totalReviews: -1 }).limit(10);
    res.status(200).json({ success: true, data: providers });
  } catch (err) { next(err); }
};

// ==========================================
// DASHBOARD & BOOKING MANAGEMENT
// ==========================================

export const getProviderDashboard = async (req, res, next) => {
  try {
    const stats = await Booking.aggregate([
      { $match: { providerId: req.provider._id } },
      { $group: { _id: "$status", count: { $sum: 1 } } }
    ]);
    res.status(200).json({ success: true, data: stats });
  } catch (err) { next(err); }
};

export const getProviderBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find({ providerId: req.provider._id })
      .populate('userId', 'name email')
      .sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: bookings });
  } catch (err) { next(err); }
};

export const updateBookingStatusByProvider = async (req, res, next) => {
  try {
    const { status } = req.body;
    const allowed = ["pending", "confirmed", "provider_dispatched", "arrived", "progress", "completed", "cancelled"];
    
    if (!allowed.includes(status)) return res.status(400).json({ success: false, message: "Invalid status" });

    const updateData = { status };
    if (status === 'completed') {
      updateData.completedAt = new Date();
    }

    const booking = await Booking.findOneAndUpdate(
      { _id: req.params.id, providerId: req.provider._id },
      updateData,
      { new: true }
    );
    
    if (!booking) return res.status(404).json({ success: false, message: "Booking not found" });
    res.status(200).json({ success: true, data: booking });
  } catch (err) { next(err); }
};
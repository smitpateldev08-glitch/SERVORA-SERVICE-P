import User from "../models/User.js";
import Booking from "../models/Booking.js";
import Service from "../models/Service.js";
import Category from "../models/Category.js";
import AppError from "../utils/appError.js";

// ======================================================
// 1. DASHBOARD & ANALYTICS
// ======================================================
export const getDashboardStats = async (req, res, next) => {
  try {
    const [totalUsers, totalProviders, totalBookings, stats] = await Promise.all([
      User.countDocuments({ role: 'customer' }),
      User.countDocuments({ role: 'provider' }),
      Booking.countDocuments(),
      Booking.aggregate([
        { $match: { status: 'completed' } },
        { 
          $facet: {
            overallMetrics: [
              { $group: { _id: null, totalRevenue: { $sum: "$amount" }, totalOrders: { $sum: 1 } } }
            ],
            monthlyRevenueGraph: [
              { $group: { _id: { $dateToString: { format: "%Y-%m", date: "$createdAt" } }, revenue: { $sum: "$amount" } } },
              { $sort: { "_id": 1 } }
            ]
          }
        }
      ])
    ]);

    // Extract metrics safely and remove root `_id` leakage
    const rawMetrics = stats[0]?.overallMetrics[0] || { totalRevenue: 0, totalOrders: 0 };
    const metrics = {
      totalRevenue: rawMetrics.totalRevenue,
      totalOrders: rawMetrics.totalOrders
    };

    res.status(200).json({ 
      success: true, 
      message: "Admin dashboard data fetched successfully",
      data: { 
        totalUsers, 
        totalProviders, 
        totalBookings, 
        ...metrics, 
        revenueGraph: stats[0]?.monthlyRevenueGraph || [] 
      } 
    });
  } catch (err) { 
    next(err); 
  }
};

// ======================================================
// 2. USER MANAGEMENT
// ======================================================
export const fetchAllUsers = async (req, res, next) => {
  try {
    const users = await User.find().select("-password").sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: users.length, data: users });
  } catch (err) { 
    next(err); 
  }
};

export const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return next(new AppError("User not found", 404));
    res.status(200).json({ success: true, message: "User deleted successfully" });
  } catch (err) { 
    next(err); 
  }
};

// ======================================================
// 3. BOOKING MANAGEMENT
// ======================================================
export const fetchAllBookings = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.max(1, parseInt(req.query.limit) || 10);
    const [data, totalBookings] = await Promise.all([
      Booking.find().populate("userId providerId serviceId").sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
      Booking.countDocuments()
    ]);
    res.status(200).json({ 
        success: true, 
        pagination: { totalBookings, currentPage: page, totalPages: Math.ceil(totalBookings / limit) }, 
        data 
    });
  } catch (err) { 
    next(err); 
  }
};

export const deleteAdminBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findByIdAndDelete(req.params.id);
    if (!booking) return next(new AppError("Booking not found", 404));
    res.status(200).json({ success: true, message: "Booking deleted successfully" });
  } catch (err) { 
    next(err); 
  }
};

export const updateBookingStatus = async (req, res, next) => {
  try {
    const booking = await Booking.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
    if (!booking) return next(new AppError("Booking not found", 404));
    res.status(200).json({ success: true, data: booking });
  } catch (err) { 
    next(err); 
  }
};

// ======================================================
// 4. CATEGORY & SERVICE MANAGEMENT
// ======================================================
export const createCategory = async (req, res, next) => {
  try {
    if (!req.file) return next(new AppError('Please upload an image file!', 400));
    const newCategory = await Category.create({
      name: req.body.name,
      image: `/uploads/${req.file.filename}`
    });
    res.status(201).json({ success: true, data: newCategory });
  } catch (err) { 
    next(err); 
  }
};

export const createService = async (req, res, next) => {
  try {
    const newService = await Service.create({
      ...req.body,
      image: req.file ? `/uploads/${req.file.filename}` : ''
    });
    res.status(201).json({ success: true, data: newService });
  } catch (err) { 
    next(err); 
  }
};

export const deleteService = async (req, res, next) => {
  try {
    const service = await Service.findByIdAndDelete(req.params.id);
    if (!service) return next(new AppError("Service not found", 404));
    res.status(200).json({ success: true, message: "Service deleted successfully" });
  } catch (err) { 
    next(err); 
  }
};

// ======================================================
// 5. PROVIDER & USER APPROVAL MANAGEMENT
// ======================================================
export const approveUserOrProvider = async (req, res, next) => {
  try {
    const { isApproved, isVerified } = req.body;
    
    const updateFields = {};
    if (isApproved !== undefined) updateFields.isApproved = isApproved;
    if (isVerified !== undefined) updateFields.isVerified = isVerified;

    // Fix mismatch: Agar verify true kiya hai to approval bhi automatically true ho jaye
    if (isVerified === true) {
      updateFields.isVerified = true;
      updateFields.isApproved = true;
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.params.id, 
      updateFields, 
      { new: true, runValidators: true }
    ).select("-password");

    if (!updatedUser) return next(new AppError("User or Provider not found", 404));

    res.status(200).json({ 
      success: true, 
      message: "Status updated successfully", 
      data: updatedUser 
    });
  } catch (err) {
    next(err);
  }
};

export const fetchAllProviders = async (req, res, next) => {
  try {
    const providers = await User.find({ role: 'provider' }).select("-password");
    res.status(200).json({ success: true, count: providers.length, data: providers });
  } catch (err) { 
    next(err); 
  }
};
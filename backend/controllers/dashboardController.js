import Booking from "../models/Booking.js";

export const getProviderDashboard = async (req, res, next) => {
  try {
    const providerId = req.user._id;
    
    // Aaj ke jobs aur earnings
    const today = new Date();
    today.setHours(0,0,0,0);

    const stats = await Booking.aggregate([
      { $match: { providerId: providerId } },
      { $group: { 
          _id: "$status", 
          count: { $sum: 1 }, 
          totalEarnings: { $sum: "$amount" } 
      }}
    ]);

    res.status(200).json({ success: true, data: stats });
  } catch (err) { next(err); }
};
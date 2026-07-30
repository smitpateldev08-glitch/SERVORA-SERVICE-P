import AppError from "../utils/appError.js";

export const admin = (req, res, next) => {
  // Check if req.user exists (Auth middleware se aana chahiye)
  if (!req.user) {
    return res.status(401).json({ message: "Unauthorized: No user found" });
  }

  // Check for admin role
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: "Access Denied: Admins only" });
  }

  next();
};
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import AppError from "../utils/appError.js"; // Optional: agar aap error handling ke liye use kar rahe hain

/**
 * Authentication Middleware: Check if user is logged in
 */
export const auth = async (req, res, next) => {
  try {
    // 1. Token extraction (Header priority, fallback to Cookies)
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.startsWith("Bearer ") 
      ? authHeader.split(" ")[1] 
      : req.cookies?.token;

    if (!token) {
      return res.status(401).json({ 
        success: false, 
        message: "Unauthorized: No token provided. Please log in." 
      });
    }

    // 2. Token verification
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // 3. User check (Ensure user still exists)
    const currentUser = await User.findById(decoded.id).select('+role');
    
    if (!currentUser) {
      return res.status(401).json({ 
        success: false, 
        message: "User associated with this token no longer exists." 
      });
    }

    // 4. Attach user to request object
    req.user = currentUser;
    next();
  } catch (error) {
    return res.status(401).json({ 
      success: false, 
      message: "Session expired or invalid token." 
    });
  }
};

/**
 * Authorization Middleware: Role-based Access Control
 * Usage: router.delete('/services/:id', auth, restrictTo('admin'), deleteService);
 */
export const restrictTo = (...roles) => {
  return (req, res, next) => {
    // Ensure req.user exists and user's role is in the allowed roles list
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ 
        success: false, 
        message: "You do not have permission to perform this action." 
      });
    }
    next();
  };
};
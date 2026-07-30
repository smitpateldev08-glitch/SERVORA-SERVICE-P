import jwt from "jsonwebtoken";
import Provider from "../models/Provider.js";

export const providerAuth = async (req, res, next) => {
  try {
    // ==========================================
    // GET TOKEN
    // ==========================================
    const authHeader = req.headers.authorization;

    const token =
      authHeader && authHeader.startsWith("Bearer ")
        ? authHeader.split(" ")[1]
        : req.cookies?.providerToken;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized: Provider token not found"
      });
    }

    // ==========================================
    // VERIFY TOKEN
    // ==========================================
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    // ==========================================
    // FIND PROVIDER
    // ==========================================
    const provider = await Provider.findById(decoded.id);

    if (!provider) {
      return res.status(401).json({
        success: false,
        message: "Provider no longer exists"
      });
    }

    // ==========================================
    // ATTACH PROVIDER
    // ==========================================
    req.provider = provider;

    next();

  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired provider token"
    });
  }
};
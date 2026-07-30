import express from "express";
import { 
    register, 
    signin, 
    getMe, 
    logout, 
    refreshtoken, 
    forgotPassword, 
    resetPassword, 
    verifyEmail 
} from "../controllers/authController.js"; 
import { auth, restrictTo } from "../middleware/auth.js";
import * as adminController from "../controllers/adminController.js";

const router = express.Router();

// --- Auth Routes ---
router.post("/signup", register);
router.post("/signin", signin);
router.post("/login", signin); // Yeh line add kar di hai taaki /api/auth/login kaam kare
router.post("/logout", auth, logout);
router.post("/refresh-token", refreshtoken);
router.get('/me', auth, getMe);

// --- Password Reset & Verification Routes ---
router.post("/forgot-password", forgotPassword);
router.post("/reset-password/:token", resetPassword);
router.get("/verify-email/:token", verifyEmail);

// --- Admin Dashboard Route ---
router.get('/admin-dashboard', auth, restrictTo('admin'), adminController.getDashboardStats);

export default router;
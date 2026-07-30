import express from "express";
import { getProfile, updateProfile } from "../controllers/profileController.js";
import { auth } from "../middleware/auth.js"; // Middleware import karein

const router = express.Router();

// Ab ye routes tabhi chalenge jab user signin hoga (auth middleware ke karan)
router.get("/get-profile", auth, getProfile);
router.put("/update-profile", auth, updateProfile);

export default router;

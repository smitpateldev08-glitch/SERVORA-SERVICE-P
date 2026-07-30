import express from "express";
import { register, signin, refreshtoken, logout } from "../controllers/authController.js";
import { getProfile, deleteUser } from "../controllers/userController.js";
import { deleteService, fetchAllUsers } from "../controllers/adminController.js";
import { auth } from "../middleware/auth.js";
import { restrictTo } from "../middleware/roleMiddleware.js";

const router = express.Router();

// --- Public Routes ---
router.post("/signup", register);
router.post("/login", signin); 
router.post("/refresh", refreshtoken);

// --- Protected Routes (Sabke liye jinhe login zaroori hai) ---
router.use(auth);

router.get("/profile", getProfile);
router.post("/logout", logout);

// --- Admin Only Routes ---
// Yahan sirf admin access kar payega
router.delete("/delete-service/:id", restrictTo("admin"), deleteService);
router.get("/all-users", restrictTo("admin"), fetchAllUsers);

// --- User/Customer Access Routes ---
// User apna account khud delete kar sakta hai, aur Admin bhi kar sakta hai
router.delete('/delete-user', restrictTo("admin", "user", "customer"), deleteUser);

export default router;
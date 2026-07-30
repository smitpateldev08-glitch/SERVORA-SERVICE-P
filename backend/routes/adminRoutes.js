import express from "express";
import multer from "multer";
import path from "path";
import * as adminController from "../controllers/adminController.js";
import { auth } from "../middleware/auth.js";
import { admin } from "../middleware/admin.js";
import AppError from "../utils/appError.js";

const router = express.Router();

// ======================================================
// 💾 MULTER CONFIGURATION FOR IMAGE UPLOADS
// ======================================================
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${file.fieldname}-${uniqueSuffix}${path.extname(file.originalname)}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|webp/;
    const extName = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    if (extName) return cb(null, true);
    cb(new AppError("Only images (jpg, jpeg, png, webp) are allowed!", 400));
  },
});

// ======================================================
// 🛡️ GLOBAL ADMIN MIDDLEWARES (Optional Uncomment)
// ======================================================
// Agar aapko sabhi admin routes par protection lagani hai toh uncomment kar sakte hain:
// router.use(auth, admin);


// ======================================================
// 📊 1. DASHBOARD & ANALYTICS
// ======================================================
router.get("/dashboard-stats", adminController.getDashboardStats);
router.get("/stats", adminController.getDashboardStats); // Dono alias handle kar liye hain


// ======================================================
// 👥 2. USER MANAGEMENT
// ======================================================
router.get("/users", adminController.fetchAllUsers);
router.delete("/users/:id", adminController.deleteUser);
router.delete("/user/:id", adminController.deleteUser); // Dono singular/plural handle kar liye hain


// ======================================================
// 🎖️ 3. PROVIDER MANAGEMENT & APPROVAL
// ======================================================
router.get("/providers", adminController.fetchAllProviders);
router.put("/providers/approve/:id", adminController.approveUserOrProvider);
router.put("/providers/:id/approve", adminController.approveUserOrProvider); // Dono route formats support ke liye


// ======================================================
// 📅 4. BOOKING MANAGEMENT
// ======================================================
router.get("/bookings", adminController.fetchAllBookings);
router.delete("/bookings/:id", adminController.deleteAdminBooking);
router.put("/bookings/:id", adminController.updateBookingStatus);
router.put("/booking/:id", adminController.updateBookingStatus); // Singular/plural support


// ======================================================
// 🛠️ 5. CATEGORY & SERVICE MANAGEMENT
// ======================================================
router.post("/category", upload.single("image"), adminController.createCategory);
router.post("/service", upload.single("image"), adminController.createService);
router.delete("/services/:id", adminController.deleteService);
router.delete("/service/:id", adminController.deleteService); // Singular/plural support

export default router;
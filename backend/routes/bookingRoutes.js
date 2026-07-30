import express from 'express';
import { auth } from '../middleware/auth.js';
import * as bookingController from '../controllers/bookingController.js';
import { verifyPayment, razorpayWebhook } from '../controllers/paymentController.js';

const router = express.Router();

/**
 * --- 1. Static/Specific Routes ---
 * Placed before dynamic routes to prevent them from being 
 * intercepted by '/:id' patterns.
 */
router.get("/my-bookings", auth, bookingController.getMyBookings);
router.post("/verify-otp", auth, bookingController.verifyJobOTP);
router.post("/verify-payment", auth, verifyPayment);

router.route("/")
  .post(auth, bookingController.createBooking)
  .get(auth, bookingController.getAllBookings);

router.put("/assign/:id", auth, bookingController.assignProvider);
router.put("/status/:id", auth, bookingController.updateBookingStatus);

// Fixed: cancelBooking ki jagah updateBookingStatus use kiya hai kyunki aapke controller me wahi defined hai
router.patch('/cancel/:id', auth, bookingController.updateBookingStatus);

/**
 * --- 4. Generic Dynamic Route ---
 * Must be placed after specific routes involving '/:id/...'.
 */
router.get("/:id", auth, bookingController.getBookingById);

/**
 * --- 5. Webhook Route ---
 * This must be public as it is triggered by the external payment gateway (Razorpay).
 */
router.post("/webhook", razorpayWebhook);

export default router;
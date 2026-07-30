import express from "express";

import {
  createOrder,
  verifyPayment,
  getMyTransactions,
  razorpayWebhook,
} from "../controllers/paymentController.js";

import { auth } from "../middleware/auth.js";

const router = express.Router();

// ==========================================
// CREATE RAZORPAY ORDER
// ==========================================

router.post(
  "/create-order",
  auth,
  createOrder
);

// ==========================================
// VERIFY PAYMENT
// ==========================================

router.post(
  "/verify",
  auth,
  verifyPayment
);

// ==========================================
// USER PAYMENT HISTORY
// ==========================================

router.get(
  "/my-transactions",
  auth,
  getMyTransactions
);

// ==========================================
// RAZORPAY WEBHOOK
// PUBLIC ROUTE
// ==========================================

router.post(
  "/webhook",
  razorpayWebhook
);

export default router;
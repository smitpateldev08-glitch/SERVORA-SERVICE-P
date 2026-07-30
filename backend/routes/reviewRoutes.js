import express from "express";

import {
  addReview,
  getProviderReviews,
  getServiceReviews,
  getMyReviews,
  deleteReview,
} from "../controllers/reviewController.js";

import {
  auth,
  restrictTo,
} from "../middleware/auth.js";

const router = express.Router();

// ============================================
// 1. ADD REVIEW
// Customer Only
// POST /api/reviews/add
// ============================================

router.post(
  "/add",
  auth,
  restrictTo("customer"),
  addReview
);

// ============================================
// 2. GET MY REVIEWS
// Login Required
// GET /api/reviews/my-reviews
// ============================================

router.get(
  "/my-reviews",
  auth,
  getMyReviews
);

// ============================================
// 3. GET PROVIDER REVIEWS
// Public
// GET /api/reviews/provider/:providerId
// ============================================

router.get(
  "/provider/:providerId",
  getProviderReviews
);

// ============================================
// 4. GET SERVICE REVIEWS
// Public
// GET /api/reviews/service/:serviceId
// ============================================

router.get(
  "/service/:serviceId",
  getServiceReviews
);

// ============================================
// 5. DELETE REVIEW
// Customer Only
// DELETE /api/reviews/:id
// ============================================

router.delete(
  "/:id",
  auth,
  restrictTo("customer"),
  deleteReview
);

export default router;
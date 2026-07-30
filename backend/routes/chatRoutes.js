import express from "express";

import {
  getChatHistory,
  sendMessageAPI,
  markMessageAsRead,
  getUnreadMessageCount,
} from "../controllers/messageController.js";

// auth import karne ki zaroorat nahi hai (bina login ke chalega)

const router = express.Router();

// ======================================================
// 1. GET CHAT HISTORY (Bina Auth ke)
// GET /api/chats/history/:bookingId
// ======================================================
router.get(
  "/history/:bookingId",
  getChatHistory
);


// ======================================================
// 2. SEND MESSAGE (Bina Auth ke)
// POST /api/chats/send
// ======================================================
router.post(
  "/send",
  sendMessageAPI
);


// ======================================================
// 3. MARK MESSAGE AS READ (Bina Auth ke)
// PATCH /api/chats/read/:id
// ======================================================
router.patch(
  "/read/:id",
  markMessageAsRead
);


// ======================================================
// 4. GET UNREAD MESSAGE COUNT (Bina Auth ke)
// GET /api/chats/unread/:bookingId
// ======================================================
router.get(
  "/unread/:bookingId",
  getUnreadMessageCount
);


export default router;
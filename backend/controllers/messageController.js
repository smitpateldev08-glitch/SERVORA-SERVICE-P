import mongoose from "mongoose";
import Chat from "../models/Chat.js";
import Booking from "../models/Booking.js";

// ======================================================
// HELPER
// Check whether user can access booking chat
// ======================================================

const canAccessChat = (
  booking,
  user
) => {
  // Agar auth nahi laga hai aur user nahi hai, toh bina auth ke allow kar do
  if (!user) {
    return true; 
  }
  if (!booking) {
    return false;
  }

  const userId = user._id ? user._id.toString() : user.toString();

  // Admin can access all chats
  if (
    user.role === "admin"
  ) {
    return true;
  }

  // Customer
  if (
    booking.userId &&
    booking.userId.toString() === userId
  ) {
    return true;
  }

  // Assigned Provider
  if (
    booking.providerId &&
    booking.providerId.toString() === userId
  ) {
    return true;
  }

  return false;
};


// ======================================================
// 1. GET CHAT HISTORY
// GET /api/chats/history/:bookingId
// ======================================================

export const getChatHistory = async (
  req,
  res
) => {

  try {

    const {
      bookingId,
    } = req.params;

    // ----------------------------------------------
    // Validate Booking ID
    // ----------------------------------------------

    if (
      !mongoose.Types.ObjectId.isValid(
        bookingId
      )
    ) {

      return res.status(400).json({

        success: false,

        message:
          "Invalid booking ID",

      });
    }

    // ----------------------------------------------
    // Find Booking
    // ----------------------------------------------

    const booking =
      await Booking.findById(
        bookingId
      );

    if (!booking) {

      return res.status(404).json({

        success: false,

        message:
          "Booking not found",

      });
    }

    // ----------------------------------------------
    // Authorization
    // ----------------------------------------------

    if (
      req.user &&
      !canAccessChat(
        booking,
        req.user
      )
    ) {

      return res.status(403).json({

        success: false,

        message:
          "You are not authorized to access this chat",

      });
    }

    // ----------------------------------------------
    // Pagination
    // ----------------------------------------------

    const page =
      Math.max(
        Number(
          req.query.page
        ) || 1,
        1
      );

    const limit =
      Math.min(
        Math.max(
          Number(
            req.query.limit
          ) || 20,
          1
        ),
        100
      );

    const skip =
      (page - 1) *
      limit;

    // ----------------------------------------------
    // Fetch Messages
    // ----------------------------------------------

    const [
      messages,
      totalMessages,
    ] = await Promise.all([

      Chat.find({
        bookingId,
      })

        .populate(
          "senderId",
          "name email phone role"
        )

        .populate(
          "receiverId",
          "name email phone role"
        )

        .sort({
          createdAt: 1,
        })

        .skip(
          skip
        )

        .limit(
          limit
        ),

      Chat.countDocuments({
        bookingId,
      }),

    ]);

    // ----------------------------------------------
    // Response
    // ----------------------------------------------

    return res.status(200).json({

      success: true,

      pagination: {

        totalMessages,

        page,

        limit,

        totalPages:
          Math.ceil(
            totalMessages /
            limit
          ),

      },

      data:
        messages,

    });

  } catch (error) {

    console.error(
      "Get Chat History Error:",
      error
    );

    return res.status(500).json({

      success: false,

      message:
        "Failed to fetch chat history",

    });
  }
};


// ======================================================
// 2. SEND MESSAGE API
// POST /api/chats/send
// ======================================================

export const sendMessageAPI = async (
  req,
  res
) => {

  try {

    const {
      bookingId,
      receiverId,
      message,
      senderId,
      sender,
    } = req.body;

    // ----------------------------------------------
    // Validate Required Fields
    // ----------------------------------------------

    if (
      !bookingId ||
      !message
    ) {

      return res.status(400).json({

        success: false,

        message:
          "Booking ID and message are required",

      });
    }

    // ----------------------------------------------
    // Validate Booking ID
    // ----------------------------------------------

    if (
      !mongoose.Types.ObjectId.isValid(
        bookingId
      )
    ) {

      return res.status(400).json({

        success: false,

        message:
          "Invalid booking ID",

      });
    }

    // ----------------------------------------------
    // Find Booking
    // ----------------------------------------------

    const booking =
      await Booking.findById(
        bookingId
      );

    if (!booking) {

      return res.status(404).json({

        success: false,

        message:
          "Booking not found",

      });
    }

    // ----------------------------------------------
    // Authorization
    // ----------------------------------------------

    if (
      req.user &&
      !canAccessChat(
        booking,
        req.user
      )
    ) {

      return res.status(403).json({

        success: false,

        message:
          "You are not authorized to send messages in this chat",

      });
    }

    // ----------------------------------------------
    // Validate Message
    // ----------------------------------------------

    const cleanMessage =
      String(
        message
      ).trim();

    if (
      !cleanMessage
    ) {

      return res.status(400).json({

        success: false,

        message:
          "Message cannot be empty",

      });
    }

    if (
      cleanMessage.length >
      2000
    ) {

      return res.status(400).json({

        success: false,

        message:
          "Message cannot exceed 2000 characters",

      });
    }

    // ----------------------------------------------
    // Determine Sender ID & Role (Auth or Body)
    // ----------------------------------------------

    const finalSenderId = req.user?._id || senderId;
    const senderRole = req.user?.role || sender || "user";

    if (!finalSenderId) {
      return res.status(400).json({
        success: false,
        message: "Sender ID is required",
      });
    }

    // ----------------------------------------------
    // Auto-determine Receiver ID if not provided
    // ----------------------------------------------

    let finalReceiverId = null;

    if (
      receiverId &&
      mongoose.Types.ObjectId.isValid(
        receiverId
      )
    ) {
      finalReceiverId = receiverId;
    } else {
      const currentUserId = finalSenderId.toString();

      const bookingUserId = booking.userId ? booking.userId.toString() : null;
      const bookingProviderId = booking.providerId ? booking.providerId.toString() : null;

      // Agar sender customer hai, toh receiver provider hoga
      if (bookingUserId === currentUserId) {
        finalReceiverId = booking.providerId ? booking.providerId.toString() : null;
      } 
      // Agar sender provider hai, toh receiver customer hoga
      else if (bookingProviderId === currentUserId) {
        finalReceiverId = booking.userId ? booking.userId.toString() : null;
      }
    }

    // ----------------------------------------------
    // Create Message (Allows null receiverId if not found)
    // ----------------------------------------------

    const newMessage =
      await Chat.create({

        bookingId,

        senderId:
          finalSenderId,

        receiverId:
          finalReceiverId,

        sender:
          senderRole,

        message:
          cleanMessage,

      });

    // ----------------------------------------------
    // Populate
    // ----------------------------------------------

    await newMessage.populate([

      {
        path:
          "senderId",

        select:
          "name email phone role",
      },

      {
        path:
          "receiverId",

        select:
          "name email phone role",
      },

    ]);

    // ----------------------------------------------
    // Socket Real-Time Event
    // ----------------------------------------------

    try {

      const {
        default: socketModule
      } = await import(
        "../sockets/socket.js"
      );

      if (typeof socketModule.emitToRoom === "function") {
        socketModule.emitToRoom(
          bookingId.toString(),
          "receive_message",
          newMessage
        );
      } else {
        const io = socketModule.getIO?.();
        if (io) {
          io.to(bookingId.toString()).emit("receive_message", newMessage);
        }
      }

    } catch (
      socketError
    ) {

      console.error(
        "Socket emit failed:",
        socketError.message
      );

    }

    // ----------------------------------------------
    // Response
    // ----------------------------------------------

    return res.status(201).json({

      success: true,

      message:
        "Message sent successfully",

      data:
        newMessage,

    });

  } catch (error) {

    console.error(
      "Send Message API Error:",
      error
    );

    return res.status(500).json({

      success: false,

      message:
        "Failed to send message",

    });
  }
};


// ======================================================
// 3. SAVE MESSAGE
// Used by Socket.IO
// ======================================================

export const saveMessage = async (
  bookingId,
  senderId,
  receiverId,
  messageText,
  senderRole
) => {

  try {

    // ----------------------------------------------
    // Validate Booking ID
    // ----------------------------------------------

    if (
      !mongoose.Types.ObjectId.isValid(
        bookingId
      )
    ) {

      throw new Error(
        "Invalid booking ID"
      );
    }

    // ----------------------------------------------
    // Validate Message
    // ----------------------------------------------

    const cleanMessage =
      String(
        messageText || ""
      ).trim();

    if (
      !cleanMessage
    ) {

      throw new Error(
        "Message cannot be empty"
      );
    }

    // ----------------------------------------------
    // Auto-determine Receiver ID if missing
    // ----------------------------------------------

    let finalReceiverId = receiverId || null;

    if (!finalReceiverId && senderId) {
      const booking = await Booking.findById(bookingId);
      if (booking) {
        const currentUserId = senderId.toString();
        const bookingUserId = booking.userId ? booking.userId.toString() : null;
        const bookingProviderId = booking.providerId ? booking.providerId.toString() : null;

        if (bookingUserId === currentUserId) {
          finalReceiverId = booking.providerId ? booking.providerId.toString() : null;
        } else if (bookingProviderId === currentUserId) {
          finalReceiverId = booking.userId ? booking.userId.toString() : null;
        }
      }
    }

    // ----------------------------------------------
    // Save
    // ----------------------------------------------

    const newMessage =
      await Chat.create({

        bookingId,

        senderId,

        receiverId:
          finalReceiverId,

        sender:
          senderRole || "user",

        message:
          cleanMessage,

      });

    // ----------------------------------------------
    // Populate
    // ----------------------------------------------

    await newMessage.populate([

      {
        path:
          "senderId",

        select:
          "name email phone role",
      },

      {
        path:
          "receiverId",

        select:
          "name email phone role",
      },

    ]);

    return newMessage;

  } catch (error) {

    console.error(
      "Save Message Error:",
      error
    );

    throw error;
  }
};


// ======================================================
// 4. MARK MESSAGE AS READ
// PATCH /api/chats/read/:id
// ======================================================

export const markMessageAsRead = async (
  req,
  res
) => {

  try {

    const {
      id,
    } = req.params;

    if (
      !mongoose.Types.ObjectId.isValid(
        id
      )
    ) {

      return res.status(400).json({

        success: false,

        message:
          "Invalid message ID",

      });
    }

    const message =
      await Chat.findById(
        id
      );

    if (!message) {

      return res.status(404).json({

        success: false,

        message:
          "Message not found",

      });
    }

    // ----------------------------------------------
    // Only Receiver can mark message as read
    // ----------------------------------------------

    if (
      req.user &&
      message.receiverId &&
      message.receiverId.toString() !==
      req.user._id.toString() &&
      req.user.role !== "admin"
    ) {

      return res.status(403).json({

        success: false,

        message:
          "You are not authorized to update this message",

      });
    }

    message.isRead =
      true;

    message.readAt =
      new Date();

    await message.save();

    return res.status(200).json({

      success: true,

      message:
        "Message marked as read",

      data:
        message,

    });

  } catch (error) {

    console.error(
      "Mark Message Read Error:",
      error
    );

    return res.status(500).json({

      success: false,

      message:
        "Failed to mark message as read",

    });
  }
};


// ======================================================
// 5. GET UNREAD MESSAGE COUNT
// GET /api/chats/unread/:bookingId
// ======================================================

export const getUnreadMessageCount = async (
  req,
  res
) => {

  try {

    const {
      bookingId,
    } = req.params;

    if (
      !mongoose.Types.ObjectId.isValid(
        bookingId
      )
    ) {

      return res.status(400).json({

        success: false,

        message:
          "Invalid booking ID",

      });
    }

    const booking =
      await Booking.findById(
        bookingId
      );

    if (!booking) {

      return res.status(404).json({

        success: false,

        message:
          "Booking not found",

      });
    }

    if (
      req.user &&
      !canAccessChat(
        booking,
        req.user
      )
    ) {

      return res.status(403).json({

        success: false,

        message:
          "You are not authorized to access this chat",

      });
    }

    const query = {
      bookingId,
      isRead: false,
    };

    if (req.user && req.user.role !== "admin") {
      query.receiverId = req.user._id;
    }

    const count =
      await Chat.countDocuments(query);

    return res.status(200).json({

      success: true,

      unreadCount:
        count,

    });

  } catch (error) {

    console.error(
      "Unread Count Error:",
      error
    );

    return res.status(500).json({

      success: false,

      message:
        "Failed to get unread message count",

    });
  }
};
import mongoose from "mongoose";

// ======================================================
// CHAT MESSAGE SCHEMA
// ======================================================

const chatSchema = new mongoose.Schema(
  {
    // --------------------------------------------------
    // Booking Reference
    // --------------------------------------------------
    bookingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Booking",
      required: [true, "Booking ID is required"],
      index: true,
    },

    // --------------------------------------------------
    // Message Sender
    // --------------------------------------------------
    senderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Sender ID is required"],
      index: true,
    },

    // --------------------------------------------------
    // Message Receiver
    // --------------------------------------------------
    receiverId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Receiver ID is required"], // <-- Default null hata kar required kar diya
      index: true,
    },

    // --------------------------------------------------
    // Sender Role
    // --------------------------------------------------
    sender: {
      type: String,
      enum: ["customer", "provider", "admin", "user"],
      default: "user",
      lowercase: true,
      trim: true,
    },

    // --------------------------------------------------
    // Message Text
    // --------------------------------------------------
    message: {
      type: String,
      required: [true, "Message is required"],
      trim: true,
      maxlength: [2000, "Message cannot exceed 2000 characters"],
    },

    // --------------------------------------------------
    // Message Read Status
    // --------------------------------------------------
    isRead: {
      type: Boolean,
      default: false,
    },

    // --------------------------------------------------
    // Read Time
    // --------------------------------------------------
    readAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// ======================================================
// INDEXES
// ======================================================
chatSchema.index({ bookingId: 1, createdAt: 1 });
chatSchema.index({ senderId: 1, createdAt: -1 });
chatSchema.index({ receiverId: 1, isRead: 1 });

// ======================================================
// MODEL
// ======================================================
const Chat = mongoose.models.Chat || mongoose.model("Chat", chatSchema);

export default Chat;
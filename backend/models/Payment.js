import mongoose from "mongoose";

const paymentSchema =
  new mongoose.Schema(
    {
      // ==========================================
      // BOOKING
      // ==========================================

      bookingId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Booking",
        required: true,
        index: true,
      },

      // ==========================================
      // CUSTOMER
      // ==========================================

      userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        index: true,
      },

      // ==========================================
      // PROVIDER
      // Initially null possible
      // ==========================================

      providerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null,
        index: true,
      },

      // ==========================================
      // AMOUNT
      // ==========================================

      amount: {
        type: Number,
        required: true,
        min: 0,
      },

      // ==========================================
      // RAZORPAY ORDER ID
      // ==========================================

      orderId: {
        type: String,
        required: true,
        unique: true,
        index: true,
        trim: true,
      },

      // ==========================================
      // RAZORPAY PAYMENT ID
      // ==========================================

      paymentId: {
        type: String,
        default: null,
        index: true,
      },

      // ==========================================
      // PAYMENT METHOD
      // ==========================================

      paymentMethod: {
        type: String,
        enum: [
          "upi",
          "card",
          "netbanking",
          "wallet",
          "emi",
        ],
        default: null,
        index: true,
      },

      // ==========================================
      // PAYMENT STATUS
      // ==========================================

      status: {
        type: String,
        enum: [
          "captured",
          "failed",
          "pending",
          "refunded",
        ],
        default: "pending",
        index: true,
      },

      // ==========================================
      // SIGNATURE VERIFICATION
      // ==========================================

      signatureVerification: {
        isValid: {
          type: Boolean,
          default: false,
        },

        timestamp: {
          type: Date,
          default: null,
        },

        error: {
          type: String,
          default: null,
        },
      },
    },
    {
      timestamps: true,
    }
  );

// ==========================================
// MODEL
// ==========================================

const Payment =
  mongoose.models.Payment ||
  mongoose.model(
    "Payment",
    paymentSchema
  );

export default Payment;
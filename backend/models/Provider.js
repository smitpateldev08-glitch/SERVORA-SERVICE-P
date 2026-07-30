import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const providerSchema = new mongoose.Schema(
  {
    // ==========================================
    // PERSONAL & IDENTITY INFORMATION
    // ==========================================
    name: {
      type: String,
      required: true,
      trim: true
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },

    password: {
      type: String,
      required: true,
      select: false
    },

    phone: {
      type: String,
      required: true
    },

    profileImage: String,

    // ==========================================
    // LOCATION DETAILS
    // ==========================================
    city: {
      type: String,
      index: true
    },

    state: String,

    address: String,

    // ==========================================
    // PROFESSIONAL DETAILS
    // ==========================================
    skills: {
      type: [String],
      index: true
    },

    experience: {
      type: Number,
      default: 0
    },

    // ==========================================
    // METRICS & REPUTATION
    // ==========================================
    rating: {
      type: Number,
      default: 0,
      index: true
    },

    totalReviews: {
      type: Number,
      default: 0
    },

    completedJobs: {
      type: Number,
      default: 0
    },

    // ==========================================
    // IDENTIFICATION
    // ==========================================
    aadhaarNumber: {
      type: String,
      select: false
    },

    pan: {
      type: String,
      select: false
    },

    // ==========================================
    // STATUS & FINANCIALS
    // ==========================================
    isApproved: {
      type: Boolean,
      default: false,
      index: true
    },

    isAvailable: {
      type: Boolean,
      default: true,
      index: true
    },

    wallet: {
      type: Number,
      default: 0
    },

    earnings: {
      type: Number,
      default: 0
    },

    // ==========================================
    // SERVICE REFERENCES
    // ==========================================
    services: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Service"
      }
    ]
  },
  {
    timestamps: true
  }
);

// ==========================================
// PASSWORD HASHING
// ==========================================
providerSchema.pre("save", async function () {
  if (!this.isModified("password") || !this.password) {
    return;
  }

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

const Provider =
  mongoose.models.Provider ||
  mongoose.model("Provider", providerSchema);

export default Provider;
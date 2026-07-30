import mongoose from "mongoose";

const serviceSchema = new mongoose.Schema(
  {
    // -----------------------------------------
    // SERVICE BASIC DETAILS
    // -----------------------------------------

    name: {
      type: String,
      required: [true, "Service name is required"],
      trim: true,
      index: true,
    },

    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
    },

    // -----------------------------------------
    // PROVIDER
    // Provider is stored inside User collection
    // -----------------------------------------

    providerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Provider ID is required"],
      index: true,
    },

    // -----------------------------------------
    // CATEGORY
    // -----------------------------------------

    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: [true, "Category reference is required"],
      index: true,
    },

    subcategory: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Subcategory",
      default: null,
    },

    // -----------------------------------------
    // SERVICE AREA
    // -----------------------------------------

    serviceArea: {
      type: String,
      required: [true, "Service area is required"],
      trim: true,
      index: true,
    },

    // -----------------------------------------
    // PRICE
    // -----------------------------------------

    price: {
      type: Number,
      required: [true, "Service price is required"],
      min: [0, "Price cannot be negative"],
    },

    // -----------------------------------------
    // RATING
    // -----------------------------------------

    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
      index: true,
    },

    // -----------------------------------------
    // SERVICE DURATION
    // -----------------------------------------

    duration: {
      type: String,
      enum: [
        "30 mins",
        "45 mins",
        "60 mins",
        "90 mins",
        "120 mins",
      ],
    },

    // -----------------------------------------
    // SERVICE IMAGES
    // -----------------------------------------

    images: [
      {
        url: {
          type: String,
          required: true,
        },

        public_id: {
          type: String,
          required: true,
        },
      },
    ],

    // -----------------------------------------
    // STATUS
    // -----------------------------------------

    isVerified: {
      type: Boolean,
      default: false,
    },

    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },

    isFeatured: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

// -----------------------------------------
// SEARCH INDEX
// -----------------------------------------

serviceSchema.index({
  name: "text",
  description: "text",
});

// -----------------------------------------
// FILTERING INDEX
// -----------------------------------------

serviceSchema.index({
  providerId: 1,
  category: 1,
  serviceArea: 1,
});

const Service =
  mongoose.models.Service ||
  mongoose.model("Service", serviceSchema);

export default Service;
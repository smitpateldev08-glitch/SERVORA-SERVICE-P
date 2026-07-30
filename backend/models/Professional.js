import mongoose from "mongoose";

const professionalSchema = new mongoose.Schema({
  name: { type: String, required: true },
  category: { type: String, required: true },
  serviceArea: { type: String, required: true }, // Filter ke liye
  rating: { type: Number, default: 0 },         // Filter ke liye
  isVerified: { type: Boolean, default: false }, // Badge ke liye
  price: { type: Number, required: true },      // Range filter ke liye
  description: String,
  createdAt: { type: Date, default: Date.now }
});

// Indexing (Fast search ke liye - IMPORTANT)
professionalSchema.index({ category: 1, serviceArea: 1, rating: -1 });

export default mongoose.model("Professional", professionalSchema);
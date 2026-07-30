import mongoose from 'mongoose';

const subcategorySchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, "Name is required"],
        unique: true,
        trim: true,
    },
    description: {
        type: String,
        trim: true,
    },
    category: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Category",
        required: [true, "Category reference is required"],
    },
    image: {
        type: String,
        required: [true, "Image URL is required"],
    }
}, { timestamps: true });

// 1. Text Index for searching by name and description
subcategorySchema.index({ name: "text", description: "text" });

// 2. Single field index for fast filtering by category
subcategorySchema.index({ category: 1 });

const Subcategory = mongoose.model("Subcategory", subcategorySchema);

export default Subcategory;
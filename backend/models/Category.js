import mongoose from "mongoose";

const categorySchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: true, 
    unique: true, 
    index: true // Optimized for standard lookups
  },
  description: { 
    type: String, 
    default: '' 
  },
  image: { 
    type: String, 
    required: true 
  },
  icon: { 
    type: String, 
    default: '' 
  },
  isActive: { 
    type: Boolean, 
    default: true 
  }
}, { timestamps: true });

// Text index allows you to perform full-text searches 
// in your searchServicesAndCategories controller
categorySchema.index({ name: "text", description: "text" });

const Category = mongoose.models.Category || mongoose.model('Category', categorySchema);

export default Category;
import Service from '../models/Service.js';
import Category from '../models/Category.js';
import { v2 as cloudinary } from 'cloudinary';
import AppError from '../utils/appError.js';
import mongoose from 'mongoose';

/**
 * 1. Create Service (Foolproof Provider Assignment & Cloudinary Support)
 */
export const createService = async (req, res, next) => {
  try {
    console.log("--- CREATE SERVICE HIT ---");
    
    // 🛠️ FIX: Agar body me pehle se empty/null providerId aa raha hai toh use hatao
    if (req.body.providerId === "" || req.body.providerId === null || req.body.providerId === undefined) {
      delete req.body.providerId;
    }

    // ⚡ Forcefully current authenticated user ki ID assign karo
    if (req.user) {
      req.body.providerId = req.user._id || req.user.id;
    } else {
      return res.status(401).json({
        success: false,
        message: "Unauthorized: User context not found in controller."
      });
    }

    // 🛑 Duplicate Service Check Logic
    const existingService = await Service.findOne({
      name: req.body.name,
      providerId: req.body.providerId
    });

    if (existingService) {
      return res.status(400).json({
        success: false,
        message: "Service already exists"
      });
    }

    // Cloudinary upload handling
    let imagesData = [];
    if (req.file) {
      const result = await cloudinary.uploader.upload(req.file.path, { folder: 'services' });
      imagesData.push({ url: result.secure_url, public_id: result.public_id });
    }

    if (imagesData.length > 0) {
      req.body.images = imagesData;
    }

    const newService = await Service.create(req.body);

    res.status(201).json({
      success: true,
      status: "success",
      data: {
        service: newService,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * 2. Get All Services (Search, Category Filter via Query, Pagination, Sorting)
 */
export const getServices = async (req, res, next) => {
  try {
    const { q, category, page = 1, limit = 10, sort } = req.query;
    
    let query = { isActive: true }; 
    if (q) query.name = { $regex: q, $options: "i" };

    if (category) {
      if (mongoose.Types.ObjectId.isValid(category)) {
        query.category = category;
      } else {
        const catDoc = await Category.findOne({ name: { $regex: category, $options: 'i' } });
        query.category = catDoc ? catDoc._id : null;
      }
    }

    const skip = (page - 1) * limit;
    const sortOptions = sort === 'price' ? { price: 1 } : { createdAt: -1 };

    const services = await Service.find(query)
      .populate("category")
      .populate("subcategory")
      .populate("providerId")
      .sort(sortOptions)
      .skip(skip)
      .limit(Number(limit));

    const total = await Service.countDocuments(query);

    res.status(200).json({ 
      success: true, 
      count: services.length, 
      total,
      page: Number(page),
      pages: Math.ceil(total / limit),
      data: services 
    });
  } catch (error) { 
    next(error); 
  }
};

/**
 * 3. Get Single Service By ID
 */
export const getServiceById = async (req, res, next) => {
  try {
    const service = await Service.findById(req.params.id)
      .populate("category")
      .populate("subcategory")
      .populate("providerId");
      
    if (!service) return next(new AppError("Service not found", 404));
    
    res.status(200).json({ success: true, data: service });
  } catch (error) { 
    next(error); 
  }
};

/**
 * 4. Update Service (Old Cloudinary images delete & new upload)
 */
export const updateService = async (req, res, next) => {
  try {
    let service = await Service.findById(req.params.id);
    if (!service) return next(new AppError("Service not found", 404));

    if (req.file) {
      if (service.images && service.images.length > 0) {
        for (const img of service.images) {
          if (img.public_id) {
            await cloudinary.uploader.destroy(img.public_id);
          }
        }
      }
      const result = await cloudinary.uploader.upload(req.file.path, { folder: 'services' });
      req.body.images = [{ url: result.secure_url, public_id: result.public_id }];
    }

    service = await Service.findByIdAndUpdate(req.params.id, req.body, { 
      new: true, 
      runValidators: true 
    });

    res.status(200).json({ 
      success: true, 
      message: "Updated successfully", 
      data: service 
    });
  } catch (error) { 
    next(error); 
  }
};

/**
 * 5. Delete Service (Cloudinary images cleanup)
 */
export const deleteService = async (req, res, next) => {
  try {
    const service = await Service.findById(req.params.id);
    if (!service) return next(new AppError("Service not found", 404));

    if (service.images && service.images.length > 0) {
      for (const img of service.images) {
        if (img.public_id) {
          await cloudinary.uploader.destroy(img.public_id);
        }
      }
    }

    await Service.findByIdAndDelete(req.params.id);
    
    res.status(200).json({ 
      success: true, 
      message: "Service deleted successfully" 
    });
  } catch (error) { 
    next(error); 
  }
};

/**
 * 6. Get Featured Services
 */
export const getFeaturedServices = async (req, res, next) => {
  try {
    const services = await Service.find({ isFeatured: true, isActive: true })
      .populate("category");
      
    res.status(200).json({ success: true, data: services });
  } catch (error) { 
    next(error); 
  }
};

/**
 * 🛠️ 7. FIXED/ADDED: Get Services By Category ID (URL Parameter based)
 */
export const getServicesByCategory = async (req, res, next) => {
  try {
    const { categoryId } = req.params;

    // Validation check for MongoDB Valid ObjectId
    if (!mongoose.Types.ObjectId.isValid(categoryId)) {
      return next(new AppError("Invalid Category ID format", 400));
    }

    const services = await Service.find({ category: categoryId, isActive: true })
      .populate("category")
      .populate("subcategory")
      .populate("providerId");

    res.status(200).json({
      success: true,
      count: services.length,
      data: services
    });
  } catch (error) {
    next(error);
  }
};
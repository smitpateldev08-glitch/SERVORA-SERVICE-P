import { v2 as cloudinary } from 'cloudinary';
import fs from 'fs';
import Category from '../models/Category.js';
import Service from '../models/Service.js';
import AppError from '../utils/appError.js';

// Cloudinary Configuration
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
});

// Helper function to extract public_id from Cloudinary URL
const getPublicId = (url) => url.split('/').pop().split('.')[0];

// CREATE Category
export const createCategory = async (req, res, next) => {
    try {
        const { name, description } = req.body;
        
        if (!req.file) return next(new AppError("Please upload an image!", 400));
        
        // Upload to Cloudinary
        const result = await cloudinary.uploader.upload(req.file.path, { 
            folder: 'urban_service_assets' 
        });

        // Delete local file after upload
        if (fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);

        const category = await Category.create({ 
            name, 
            description, 
            image: result.secure_url 
        });

        res.status(201).json({ success: true, data: category });
    } catch (error) {
        // Cleanup local file if DB creation fails
        if (req.file && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
        
        if (error.code === 11000) return next(new AppError("Category already exists!", 400));
        next(error);
    }
};

// GET All Categories
export const getAllCategories = async (req, res, next) => {
    try {
        const categories = await Category.find();
        res.status(200).json({ success: true, count: categories.length, data: categories });
    } catch (error) {
        next(error);
    }
};

// GET Category By ID
export const getCategoryById = async (req, res, next) => {
    try {
        const category = await Category.findById(req.params.id);
        if (!category) return next(new AppError("Category not found", 404));
        res.status(200).json({ success: true, data: category });
    } catch (error) {
        next(error);
    }
};

// UPDATE Category
export const updateCategory = async (req, res, next) => {
    try {
        let category = await Category.findById(req.params.id);
        if (!category) return next(new AppError("Category not found", 404));

        if (req.file) {
            // Delete old image from Cloudinary
            await cloudinary.uploader.destroy(`urban_service_assets/${getPublicId(category.image)}`);
            
            // Upload new image
            const result = await cloudinary.uploader.upload(req.file.path, { 
                folder: 'urban_service_assets' 
            });
            req.body.image = result.secure_url;
            
            if (fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
        }
        
        category = await Category.findByIdAndUpdate(req.params.id, req.body, { 
            new: true, 
            runValidators: true 
        });
        
        res.status(200).json({ success: true, data: category });
    } catch (error) {
        if (req.file && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
        next(error);
    }
};

// DELETE Category
export const deleteCategory = async (req, res, next) => {
    try {
        const category = await Category.findById(req.params.id);
        if (!category) return next(new AppError("Category not found", 404));
        
        // Delete image from Cloudinary
        await cloudinary.uploader.destroy(`urban_service_assets/${getPublicId(category.image)}`);
        
        await Category.findByIdAndDelete(req.params.id);
        res.status(200).json({ success: true, message: "Deleted successfully" });
    } catch (error) {
        next(error);
    }
};

// SEARCH Services and Categories
export const searchServicesAndCategories = async (req, res, next) => {
    try {
        const { query } = req.query;
        if (!query) return next(new AppError("Please provide a search query", 400));

        const [categories, services] = await Promise.all([
            Category.find({ $text: { $search: query }, isActive: true }),
            Service.find({ $text: { $search: query }, isActive: true }).populate('category', 'name')
        ]);
        
        res.status(200).json({ success: true, data: { categories, services } });
    } catch (error) {
        next(error);
    }
};

// Test Route
export const testRoute = (req, res) => {
    res.status(200).json({ success: true, message: "Category API is working!" });
};
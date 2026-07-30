import fs from 'fs';
import Subcategory from '../models/Subcategory.js';
import Category from '../models/Category.js';
import { v2 as cloudinary } from 'cloudinary';

// Utility: Centralized logic for Cloudinary path extraction
const getPublicIdFromUrl = (url) => {
    const parts = url.split('/');
    const fileName = parts[parts.length - 1];
    return `urban_service_assets/${fileName.split('.')[0]}`;
};

// 1. Create
export const createSubcategory = async (req, res, next) => {
    try {
        const { name, description, categoryId } = req.body;
        
        if (!name || !categoryId) {
            if (req.file) fs.unlinkSync(req.file.path);
            return res.status(400).json({ success: false, message: "Name and CategoryId are required" });
        }
        if (!req.file) return res.status(400).json({ success: false, message: "Please upload an image" });

        // Existing Name Check
        const isExists = await Subcategory.findOne({ name: { $regex: new RegExp(`^${name}$`, 'i') } });
        if (isExists) {
            fs.unlinkSync(req.file.path);
            return res.status(400).json({ success: false, message: "Subcategory with this name already exists" });
        }

        const category = await Category.findById(categoryId);
        if (!category) {
            fs.unlinkSync(req.file.path);
            return res.status(404).json({ success: false, message: "Category not found" });
        }

        const cloudResult = await cloudinary.uploader.upload(req.file.path, { folder: 'urban_service_assets' });

        const newSub = await Subcategory.create({
            name,
            description,
            image: cloudResult.secure_url,
            category: categoryId 
        });

        fs.unlinkSync(req.file.path);
        res.status(201).json({ success: true, data: newSub });
    } catch (error) {
        if (req.file && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
        next(error);
    }
};

// 2. Read (All)
export const getSubcategories = async (req, res, next) => {
    try {
        const categoryId = req.query.categoryId || req.params.categoryId;
        const query = categoryId ? { category: categoryId } : {};
        const data = await Subcategory.find(query).populate("category", "name");
        res.status(200).json({ success: true, results: data.length, data });
    } catch (error) {
        next(error);
    }
};

// 3. Read (One)
export const getSubcategoryById = async (req, res, next) => {
    try {
        const subcategory = await Subcategory.findById(req.params.id).populate("category", "name");
        if (!subcategory) return res.status(404).json({ success: false, message: "Subcategory not found" });
        res.status(200).json({ success: true, data: subcategory });
    } catch (error) {
        next(error);
    }
};

// 4. Update
export const updateSubcategory = async (req, res, next) => {
    try {
        const subcategory = await Subcategory.findById(req.params.id);
        if (!subcategory) {
            if (req.file) fs.unlinkSync(req.file.path);
            return res.status(404).json({ success: false, message: "Subcategory not found" });
        }

        let updateData = { ...req.body };

        if (req.file) {
            await cloudinary.uploader.destroy(getPublicIdFromUrl(subcategory.image));
            const cloudResult = await cloudinary.uploader.upload(req.file.path, { folder: 'urban_service_assets' });
            updateData.image = cloudResult.secure_url;
            fs.unlinkSync(req.file.path);
        }

        const updatedSub = await Subcategory.findByIdAndUpdate(req.params.id, { $set: updateData }, { new: true });
        res.status(200).json({ success: true, data: updatedSub });
    } catch (error) {
        if (req.file && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
        next(error);
    }
};

// 5. Delete
export const deleteSubcategory = async (req, res, next) => {
    try {
        const subcategory = await Subcategory.findById(req.params.id);
        if (!subcategory) return res.status(404).json({ success: false, message: "Subcategory not found" });

        await cloudinary.uploader.destroy(getPublicIdFromUrl(subcategory.image));
        await Subcategory.findByIdAndDelete(req.params.id);

        res.status(200).json({ success: true, message: "Deleted successfully" });
    } catch (error) {
        next(error);
    }
};

// 6. Search
export const searchSubcategories = async (req, res, next) => {
    try {
        const { query } = req.query;
        if (!query) return res.status(400).json({ success: false, message: "Please provide a search query" });
        const data = await Subcategory.find({ $text: { $search: query } });
        res.status(200).json({ success: true, results: data.length, data });
    } catch (error) {
        next(error);
    }
};
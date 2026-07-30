import multer from 'multer';
import path from 'path';
import AppError from '../utils/appError.js'; 

// ==========================================
// 📦 1. DISK STORAGE STORAGE CONFIGURATION
// ==========================================
// Decides where and with what name the file will be temporarily cached
const multerStorage = multer.diskStorage({
    destination: (req, file, cb) => {
        // Ensure standard 'uploads/' directory exists in your root backend folder folder
        cb(null, 'uploads/'); 
    },
    filename: (req, file, cb) => {
        // Safe lowercase extension extraction (e.g., .jpg, .png)
        const ext = path.extname(file.originalname).toLowerCase();
        
        // Creating a clean, production-friendly unique naming pattern: service-1716634500000.jpg
        cb(null, `service-${Date.now()}${ext}`);
    }
});

// ==========================================
// 🛡️ 2. FILE FILTER (SECURITY INTEGRITY CHECK)
// ==========================================
// Validates that only genuine and allowed web image formats pass through the network pipeline
const multerFilter = (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|webp/;
    
    // Check asset extension and original mimetype against strict regular expressions
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (extname && mimetype && file.mimetype.startsWith('image/')) {
        cb(null, true); // Clearance granted, process file stream
    } else {
        // Throws a explicit 400 Bad Request standard validation error through the global catch loop
        cb(new AppError('Not a valid image! Please upload only jpeg, jpg, png, or webp files.', 400), false);
    }
};

// ==========================================
// 🚀 3. SECURED MULTER INSTANCE GENERATOR
// ==========================================
const upload = multer({
    storage: multerStorage,
    fileFilter: multerFilter,
    limits: { 
        // 🛑 DDOS Avoidance: Strict 5MB file payload allocation ceiling barrier
        fileSize: 1024 * 1024 * 5 
    }
});

// Clean ES6 system export module alignment 
export default upload;
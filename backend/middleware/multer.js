import multer from 'multer';
import fs from 'fs';
import path from 'path';

// 1. Ensure 'uploads' directory exists
const uploadDir = 'uploads';
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir);
}

// 2. Storage configuration
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        // Unique filename with timestamp
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, `${uniqueSuffix}-${file.originalname.replace(/\s+/g, '-')}`);
    }
});

// 3. File filter (Strict image validation)
const fileFilter = (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (extname && mimetype) {
        return cb(null, true);
    } else {
        cb(new Error("Sirf images (jpg, png, webp) allowed hain!"), false);
    }
};

// 4. Multer instance with limits
const upload = multer({
    storage,
    limits: { fileSize: 2 * 1024 * 1024 }, // Max 2MB limit
    fileFilter
});

export default upload;
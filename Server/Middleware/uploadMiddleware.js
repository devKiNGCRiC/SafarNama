import multer from 'multer';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import AppError from '../utils/AppError.js';


const uploadDir = 'uploads';
if (!fs.existsSync(uploadDir)){
    fs.mkdirSync(uploadDir, { recursive: true });
}

// Allowed image types, each with the file extensions that may carry it. The saved file gets
// the extension that matches its type, never the one in the uploaded name, so a file called
// "evil.html" can never land in /uploads as HTML.
const IMAGE_TYPES = {
    'image/jpeg': ['.jpg', '.jpeg'],
    'image/jpg': ['.jpg', '.jpeg'],
    'image/png': ['.png'],
    'image/webp': ['.webp'],
    'image/gif': ['.gif'],
};

// Configure storage
const storage = multer.diskStorage({
    destination: function(req, file, cb) {
        cb(null, 'uploads/');
    },
    filename: function(req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + crypto.randomBytes(8).toString('hex');
        cb(null, file.fieldname + '-' + uniqueSuffix + IMAGE_TYPES[file.mimetype][0]);
    }
});


// File filter: both the declared type and the file name's extension must be an allowed image
const fileFilter = (req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    if (IMAGE_TYPES[file.mimetype]?.includes(ext)) {
        cb(null, true);
    } else {
        cb(new AppError('Invalid file type. Only JPG, PNG, WEBP and GIF images are allowed.', 400), false);
    }
};

// Export multer instance
export const upload = multer({
    storage: storage,
    limits: {
        fileSize: 5 * 1024 * 1024 // 5MB limit
    },
    fileFilter
});

export const resizeImage = async (req, res, next) => {
    if (!req.file) return next();

    try {
        // Resize logic here if needed
        next();
    } catch (error) {
        next(error);
    }
};
import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import cookieParser from 'cookie-parser';

// Utilities & Middleware
import AppError from './utils/appError.js';
import { globalErrorHandler } from './middleware/error.js';

// Route Imports
import authRouter from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import chatRoutes from './routes/chatRoutes.js';
import categoryRoutes from './routes/categoryRoutes.js';
import subcategoryRoutes from './routes/subcategoryRoutes.js';
import providerRoutes from './routes/providerRoutes.js';
import serviceRoutes from './routes/serviceRoutes.js';
import bookingRouter from './routes/bookingRoutes.js';
import reviewRoutes from './routes/reviewRoutes.js';
import paymentRoutes from './routes/paymentRoutes.js';
import contactRoutes from './routes/contactRoutes.js';
import profileRoutes from './routes/profileRoutes.js';
import testimonialRoutes from './routes/testimonialRoutes.js';
import aboutRoutes from './routes/aboutRoutes.js';

// Configuration
dotenv.config();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();

// --- 1. Security & Performance ---
app.use(
    helmet({
        crossOriginEmbedderPolicy: false,
        crossOriginResourcePolicy: false,
    })
);
app.use(compression());

if (process.env.NODE_ENV === 'development') {
    app.use(morgan('dev'));
}

// Rate Limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, 
    max: 500,
    message: { success: false, message: 'Too many requests, please try again later.' }
});
app.use('/api/', limiter);

// --- 2. CORS Configuration ---
const allowedOrigins = [process.env.FRONTEND_URL, "http://localhost:5173"].filter(Boolean);
app.use(cors({
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
        } else {
            callback(new Error('CORS Policy: Access denied.'));
        }
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));

// --- 3. Body & Cookie Parsers ---
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// --- 4. Static Files ---
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// --- 5. Route Mounting ---
app.get('/', (req, res) => {
    res.send('<h1>Servora Server is running smoothly......</h1>');
});

app.use("/api/auth", authRouter);
app.use("/api/users", userRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/chats", chatRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/subcategory", subcategoryRoutes);
app.use("/api/providers", providerRoutes);
app.use("/api/provider", providerRoutes); 
app.use("/api/services", serviceRoutes);
app.use("/api/bookings", bookingRouter);
app.use("/api/review", reviewRoutes);
app.use("/api/payment", paymentRoutes);
app.use("/api/contact", contactRoutes);
app.use("/api/profile", profileRoutes);
app.use('/api/testimonials', testimonialRoutes);
app.use("/api/user", profileRoutes);

// --- Fixed: Mount the aboutRoutes properly ---
app.use("/api/about", aboutRoutes);

// --- 6. Global Error Handling ---
app.all('*', (req, res, next) => {
    next(new AppError(`Can't find ${req.originalUrl} on this server!`, 404));
});

app.use(globalErrorHandler);

export default app;
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import cors from 'cors';
import app from './app.js';
import socketModule from './sockets/socket.js';
import { Server } from 'socket.io';
import './config/cloudinary.js';

// Naya import add kiya
import aboutRoutes from './routes/aboutRoutes.js'; 

// Setup __dirname
const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Load Env
dotenv.config({ path: path.join(__dirname, '.env') });

    const corsOptions = {
    origin: "http://localhost:5173", // Make sure ye tumhare Vite dev server ka port hai
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"] // Ye line add karo
};

app.use(cors(corsOptions));

// Routes link kiye
app.use("/api/about", aboutRoutes); 

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI;

// Create HTTP Server   
const server = http.createServer(app);

// Initialize Sockets
socketModule.init(server);

// Database & Server Startup
const startServer = async () => {
    try {
        mongoose.set('strictQuery', true);
        mongoose.set('strictPopulate', false);
        
        await mongoose.connect(MONGO_URI);
        console.log('MongoDB Database Connected Successfully');
        console.log("Database status is:", mongoose.connection.readyState);

        // Server Listen with Error Handling for Port in Use
        server.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        }).on('error', (err) => {
            if (err.code === 'EADDRINUSE') {
                console.error(`🛑 Port ${PORT} is already in use. Please stop the other process.`);
                process.exit(1);
            } else {
                console.error('🛑 Server failed to start:', err.message);
                process.exit(1);
            }
        });
    } catch (err) {
        console.error('🛑 Critical Startup Error:', err.message);
        process.exit(1);
    }
};

// Global Error Handlers
process.on('unhandledRejection', (err) => {
    console.error('💥 UNHANDLED REJECTION! Shutting down...');
    console.error(err.name, err.message);
    server.close(() => process.exit(1));
});

process.on('uncaughtException', (err) => {
    console.error('💥 UNCAUGHT EXCEPTION! Shutting down...');
    console.error(err.name, err.message);
    process.exit(1);
});

startServer();
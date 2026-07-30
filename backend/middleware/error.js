import multer from 'multer';

// --- Error Type Handlers ---
const handleCastErrorDB = (err) => ({ 
    statusCode: 400, 
    message: `Invalid ${err.path}: ${err.value}.` 
});

const handleDuplicateFieldsDB = (err) => {
    const value = Object.values(err.keyValue)[0];
    return { 
        statusCode: 400, 
        message: `Duplicate field value: "${value}". Please use another value!` 
    };
};

const handleValidationErrorDB = (err) => {
    const errors = Object.values(err.errors).map(el => el.message);
    return { 
        statusCode: 400, 
        message: `Invalid input data. ${errors.join('. ')}` 
    };
};

const handleJWTError = () => ({ 
    statusCode: 401, 
    message: 'Invalid token. Please log in again!' 
});

const handleJWTExpiredError = () => ({ 
    statusCode: 401, 
    message: 'Your token has expired! Please log in again.' 
});

// --- Main Global Error Handler ---
export const globalErrorHandler = (err, req, res, next) => {
    err.statusCode = err.statusCode || 500;
    err.status = err.status || 'error';

    // 1. Development Environment: Show full stack trace for debugging
    if (process.env.NODE_ENV === 'development') {
        return res.status(err.statusCode).json({
            status: err.status,
            error: err,
            message: err.message,
            stack: err.stack
        });
    }

    // 2. Production Environment: Handle known errors and hide stack trace
    let error = { ...err, message: err.message };

    if (err instanceof multer.MulterError) error = { statusCode: 400, message: `Multer Error: ${err.message}` };
    if (err.name === 'CastError') error = handleCastErrorDB(err);
    if (err.code === 11000) error = handleDuplicateFieldsDB(err);
    if (err.name === 'ValidationError') error = handleValidationErrorDB(err);
    if (err.name === 'JsonWebTokenError') error = handleJWTError();
    if (err.name === 'TokenExpiredError') error = handleJWTExpiredError();

    res.status(error.statusCode || err.statusCode).json({
        status: error.status || 'error',
        message: error.message || 'Something went wrong! Please try again later.'
    });
};
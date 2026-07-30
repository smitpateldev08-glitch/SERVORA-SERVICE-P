class AppError extends Error {
    constructor(message, statusCode) {
        super(message);
        this.statusCode = statusCode;
        
        // Agar status code 4xx hai toh 'fail', agar 5xx hai toh 'error'
        this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
        
        // Yeh operational errors (jani-pechani galtiyan) ko pehchanne ke liye hai
        this.isOperational = true;

        // Stack trace ko capture karne ke liye taaki error kaha se aaya pata chal sake
        Error.captureStackTrace(this, this.constructor);
    }
}

// 🔴 Purane module.exports ko hata kar ab yeh likhein:
export default AppError;
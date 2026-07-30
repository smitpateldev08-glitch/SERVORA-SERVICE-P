import mongoose from 'mongoose'; 

const reviewSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'Review must belong to a user']
    },
    provider: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Provider',
        required: [true, 'Review must belong to a service provider']
    },
    service: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Service',
        required: [true, 'Review must belong to a specific service']
    },
    rating: {
        type: Number,
        required: [true, 'Please provide a rating'],
        min: [1, 'Rating must be at least 1.0'],
        max: [5, 'Rating cannot be more than 5.0']
    },
    comment: {
        type: String,
        required: [true, 'Review comment cannot be empty'],
        trim: true
    }
}, {
    timestamps: true 
});

const Review = mongoose.model('Review', reviewSchema);
export default Review;
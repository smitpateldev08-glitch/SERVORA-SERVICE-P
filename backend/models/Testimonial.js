import mongoose from 'mongoose';

const testimonialSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Please add a name'],
            trim: true,
            maxlength: [50, 'Name cannot be more than 50 characters']
        },
        designation: {
            type: String,
            required: [true, 'Please add a designation/role'],
            trim: true
        },
        message: {
            type: String,
            required: [true, 'Please add a testimonial message'],
            maxlength: [500, 'Message cannot be more than 500 characters']
        },
        rating: {
            type: Number,
            min: 1,
            max: 5,
            default: 5
        },
        image: {
            type: String,
            default: ''
        }
    },
    {
        timestamps: true
    }
);

const Testimonial = mongoose.model('Testimonial', testimonialSchema);

export default Testimonial;
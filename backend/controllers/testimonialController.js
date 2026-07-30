import Testimonial from '../models/Testimonial.js';

/**
 * @desc    Get all testimonials
 * @route   GET /api/testimonials
 * @access  Public
 */
export const getTestimonials = async (req, res, next) => {
    try {
        // Fetch data sorted by latest created and exclude __v
        const testimonials = await Testimonial.find()
            .sort({ createdAt: -1 })
            .select('-__v');

        // Handle empty state
        if (!testimonials || testimonials.length === 0) {
            return res.status(200).json({ 
                success: true, 
                message: "No testimonials found", 
                data: [] 
            });
        }

        // Send response
        res.status(200).json({
            success: true,
            count: testimonials.length,
            data: testimonials
        });
    } catch (err) {
        next(err);
    }
};

/**
 * @desc    Create a new testimonial
 * @route   POST /api/testimonials
 * @access  Public/Private
 */
export const createTestimonial = async (req, res, next) => {
    try {
        const testimonial = await Testimonial.create(req.body);
        res.status(201).json({
            success: true,
            data: testimonial
        });
    } catch (err) {
        next(err);
    }
};
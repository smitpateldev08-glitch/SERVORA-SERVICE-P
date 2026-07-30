import About from '../models/about.js';

/**
 * @desc    Get About page content
 * @route   GET /api/about
 */
export const getAboutData = async (req, res, next) => {
    try {
        // Pehle database se data dhoondhte hain
        let aboutInfo = await About.findOne();

        // Agar database mein data nahi milta, toh default static data bhej sakte hain 
        // ya 404 error return kar sakte hain. Yahan humne fallback/default data set kiya hai.
        if (!aboutInfo) {
            aboutInfo = {
                appName: 'Servora Service',
                version: '1.0.0',
                description: 'Your trusted platform for all local and professional home services.',
                mission: 'To make local services easily accessible, reliable, and affordable for everyone.',
                vision: 'Empowering local service providers while offering seamless convenience to customers.',
                contactEmail: 'support@servoraservice.com',
                supportPhone: '+91 9876543210',
                address: 'Ahmedabad, Gujarat, India',
                socialLinks: {
                    facebook: 'https://facebook.com',
                    instagram: 'https://instagram.com',
                    twitter: 'https://twitter.com'
                }
            };
        }

        res.status(200).json({
            status: 'success',
            message: 'About page data fetched successfully',
            data: aboutInfo
        });
    } catch (error) {
        next(error); // Global error handler ko pass kar rahe hain
    }
};

/**
 * @desc    Update or Create About page content
 * @route   PUT /api/about
 */
export const updateAboutData = async (req, res, next) => {
    try {
        // findOneAndUpdate ke saath upsert: true ka matlab hai:
        // agar data nahi mila, toh naya document create ho jayega.
        const updatedData = await About.findOneAndUpdate(
            {}, 
            { $set: req.body }, 
            { new: true, upsert: true, runValidators: true }
        );
        
        res.status(200).json({
            status: 'success',
            message: 'Content updated successfully', 
            data: updatedData 
        });
    } catch (error) {
        next(error);
    }
};
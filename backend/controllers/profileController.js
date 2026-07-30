import User from '../models/User.js'; 

// Get Profile Controller
export const getProfile = async (req, res) => {
    try {
        const userId = req.user?.id || req.params.id; 

        if (!userId) {
            return res.status(400).json({ 
                success: false, 
                message: "User ID missing!" 
            });
        }

        const user = await User.findById(userId).select('-password');

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User nahi mila!"
            });
        }

        res.status(200).json({
            success: true,
            message: "Profile successfully fetch ho gayi!",
            data: user
        });
    } catch (error) {
        console.error("Get Profile Error:", error);
        res.status(500).json({ 
            success: false, 
            message: "Server error", 
            error: error.message 
        });
    }
};

// Update Profile Controller
export const updateProfile = async (req, res) => {
    try {
        const userId = req.user?.id || req.params.id;
        
        if (!userId) {
            return res.status(400).json({ 
                success: false, 
                message: "User ID missing!" 
            });
        }

        const updatedUser = await User.findByIdAndUpdate(
            userId, 
            { $set: req.body }, 
            { new: true, runValidators: true }
        ).select('-password');

        if (!updatedUser) {
            return res.status(404).json({ 
                success: false, 
                message: "User update ke liye nahi mila!" 
            });
        }

        res.status(200).json({
            success: true,
            message: "Profile update ho gayi!",
            data: updatedUser
        });
    } catch (error) {
        console.error("Update Profile Error:", error);
        res.status(500).json({ 
            success: false, 
            message: "Update fail ho gaya", 
            error: error.message 
        });
    }
};
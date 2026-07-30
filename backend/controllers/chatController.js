import Chat from '../models/Chat.js';
import socketModule from '../sockets/socket.js';

// @desc    Get chat history with pagination
export const getChatHistory = async (req, res) => {
    try {
        const { bookingId } = req.params;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 50;
        const skip = (page - 1) * limit;

        if (!bookingId) {
            return res.status(400).json({ success: false, message: "Booking ID is required" });
        }

        const history = await Chat.find({ bookingId })
            .populate("senderId", "name email phone role")
            .populate("receiverId", "name email phone role")
            .sort({ createdAt: 1 })
            .skip(skip)
            .limit(limit);

        const totalMessages = await Chat.countDocuments({ bookingId });

        res.status(200).json({
            success: true,
            pagination: {
                totalMessages,
                page,
                limit,
                pages: Math.ceil(totalMessages / limit)
            },
            data: history
        });
    } catch (error) {
        console.error("❌ Error fetching chat history:", error);
        res.status(500).json({ success: false, message: "Server error occurred" });
    }
};

// @desc    Send Message via API
export const sendMessageAPI = async (req, res) => {
    try {
        // 1. Request body se values nikal rahe hain
        const { bookingId, receiverId, message, sender } = req.body;

        // 2. Strict validation
        if (!bookingId || !receiverId || !message) {
            return res.status(400).json({ 
                success: false, 
                message: "Missing required fields: bookingId, receiverId, and message are required." 
            });
        }

        const finalSenderId = req.user?._id || req.body.senderId;

        if (!finalSenderId) {
            return res.status(400).json({ 
                success: false, 
                message: "Sender ID is missing or user is not authenticated." 
            });
        }

        // 3. Database mein save kar rahe hain
        const newMessage = await Chat.create({
            bookingId,
            senderId: finalSenderId,
            receiverId: receiverId,
            sender: sender || req.user?.role || "customer",
            message,
            createdAt: new Date()
        });

        // 4. Populate karke data wapas bhej rahe hain
        const populatedMessage = await Chat.findById(newMessage._id)
            .populate("senderId", "name email phone role")
            .populate("receiverId", "name email phone role");

        // 5. Socket broadcast
        try {
            const io = socketModule.getIO();
            io.to(bookingId).emit("receive_message", populatedMessage);
        } catch (socketErr) {
            console.error("⚠️ Socket emit failed, but message saved to DB:", socketErr);
        }

        res.status(201).json({ 
            success: true, 
            message: "Message sent successfully", 
            data: populatedMessage 
        });
    } catch (error) {
        console.error("❌ Error in sendMessageAPI:", error);
        res.status(500).json({ success: false, message: "Failed to send message", error: error.message });
    }
};
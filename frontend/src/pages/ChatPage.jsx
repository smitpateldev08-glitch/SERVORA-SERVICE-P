import React, { useEffect } from "react";
import { useParams } from "react-router-dom";
import ChatBox from "../components/ChatBox";
import socket from "../services/socket.js"; // Global socket instance

export default function ChatPage() {
    const { bookingId } = useParams();
    // LocalStorage se user data fetch karna
    const user = JSON.parse(localStorage.getItem("user") || "{}");

    useEffect(() => {
        // Socket join logic: Jab component mount ho, tab room join karo
        if (socket && bookingId && user._id) {
            console.log("Joining room:", bookingId);
            socket.emit("join", { 
                userId: user._id, 
                bookingId: bookingId, 
                role: "customer" 
            });
        }

        // Cleanup: Agar page se bahar jao to leave event emit kar sakte ho (optional)
        return () => {
            if (socket) {
                socket.emit("leave", { bookingId });
            }
        };
    }, [bookingId, user._id]);

    // Agar user logged in nahi hai, to ye show karo
    if (!user._id) {
        return (
            <div className="p-4 text-center">
                <p>Please login to chat.</p>
            </div>
        );
    }

    return (
        <div className="p-4">
            <h1 className="text-xl font-bold mb-4">Your Booking Conversation</h1>
            
            {/* ChatBox component ko socket aur zaroori props pass karo */}
            <ChatBox 
                bookingId={bookingId} 
                userId={user._id} 
                socket={socket} 
                receiverId="ADMIN_ID" // Yahan dynamic receiver ID dalna
            />
        </div>
    );
}
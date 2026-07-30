import React, { useState, useEffect, useRef } from "react";
import API from "../services/api";
import { Send, Loader2, Bot } from "lucide-react";
import { toast } from "react-hot-toast";

export default function ChatBox({ 
  bookingId, 
  userId, 
  receiverId, 
  serviceName = "Support Chat", 
  socket 
}) {
  const [messages, setMessages] = useState([]);
  const [typedMessage, setTypedMessage] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef(null);
  const typingTimeout = useRef(null);

  // 1. Initial Load: Chat History
  useEffect(() => {
    if (!bookingId) return;

    const loadMessages = async () => {
      try {
        const res = await API.get(`/chats/history/${bookingId}`);
        setMessages(res.data?.data || res.data || []);
      } catch (err) {
        console.error("Chat history load nahi hua:", err);
      }
    };
    loadMessages();
  }, [bookingId]);

  // 2. Socket Listeners (Join Room + Receive + Typing)
  useEffect(() => {
    if (!socket) return;

    // FIX: Ab "join_room" ki jagah "join" use kar rahe hain (Backend ke mutabik)
    socket.emit("join", { bookingId, userId });

    const handleReceiveMessage = (newMsg) => {
      setMessages((prev) => [...prev, newMsg]);
      setIsTyping(false);
    };

    const handleUserTyping = (data) => {
      // Sirf dusre user ka typing status dikhana hai
      if (data.userId !== userId) {
        setIsTyping(true);
        if (typingTimeout.current) clearTimeout(typingTimeout.current);
        typingTimeout.current = setTimeout(() => setIsTyping(false), 3000);
      }
    };

    socket.on("receive_message", handleReceiveMessage);
    socket.on("user_typing", handleUserTyping);

    return () => {
      socket.off("receive_message", handleReceiveMessage);
      socket.off("user_typing", handleUserTyping);
      if (typingTimeout.current) clearTimeout(typingTimeout.current);
    };
  }, [socket, bookingId, userId]);

  // 3. Auto Scroll
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  // 4. Send Message Handler
  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!typedMessage.trim()) return;

    const messageData = {
      bookingId,
      senderId: userId,
      receiverId,
      message: typedMessage.trim(),
      sender: "customer", // Backend enum requirement
      createdAt: new Date().toISOString()
    };

    try {
      socket.emit("send_message", messageData);
      setTypedMessage("");
    } catch (err) {
      toast.error("Message send nahi ho paaya.");
    }
  };

  return (
    <div className="flex flex-col h-[500px] bg-white border border-gray-200 rounded-3xl shadow-lg overflow-hidden">
      {/* Header */}
      <div className="bg-purple-700 text-white px-5 py-4 flex items-center gap-3">
        <Bot size={20} />
        <div>
          <h2 className="font-bold text-sm truncate">{serviceName}</h2>
          <p className="text-[10px] text-purple-200 flex items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-green-400"></span> Live Connected
          </p>
        </div>
      </div>
      
      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 bg-gray-50 flex flex-col gap-3">
        {messages.length === 0 && <p className="text-center text-xs text-gray-400 mt-4">No messages yet. Start conversation!</p>}
        {messages.map((msg, i) => (
          <div key={i} className={`p-3 rounded-2xl text-sm max-w-[80%] shadow-sm ${msg.senderId === userId ? "bg-purple-600 text-white rounded-tr-none ml-auto" : "bg-white text-gray-800 border rounded-tl-none"}`}>
            <p>{msg.message}</p>
          </div>
        ))}
        {isTyping && (
          <div className="text-[10px] text-purple-500 font-bold ml-2 flex items-center gap-1">
            <Loader2 size={10} className="animate-spin" /> Other side is typing...
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSendMessage} className="p-4 border-t bg-white flex gap-2">
        <input
          className="flex-1 bg-gray-100 border p-3 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
          value={typedMessage}
          onChange={(e) => {
            setTypedMessage(e.target.value);
            socket.emit("typing", { bookingId, userId });
          }}
          placeholder="Type your message..."
        />
        <button type="submit" className="bg-purple-700 text-white p-3 rounded-xl hover:bg-purple-800 transition">
          <Send size={18} />
        </button>
      </form>
    </div>
  );
}
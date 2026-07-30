import React, { useState } from "react";
import { Mail, Phone, MapPin, Loader2, Send } from "lucide-react";
import { toast } from "react-hot-toast";
import API from "../services/api"; // Updated import

export default function Contact() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await API.post("/contact", form); // API service use ki
      toast.success("Message sent successfully!");
      setForm({ name: "", email: "", message: "" });
    } catch (err) {
      console.error(err);
      toast.error("Failed to send message. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-16 bg-gray-50 dark:bg-gray-950 min-h-screen transition-colors">
      <h1 className="text-4xl font-black text-gray-900 dark:text-white mb-8">Get in Touch</h1>
      
      <div className="grid md:grid-cols-2 gap-12">
        <div className="space-y-8">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Have questions about our services? Our dedicated support team is ready to assist you. 
            We typically respond within 24 hours.
          </p>
          <div className="space-y-4">
            <ContactDetail icon={Mail} label="support@servora.com" />
            <ContactDetail icon={Phone} label="+91 98765 43210" />
            <ContactDetail icon={MapPin} label="Ahmedabad, Gujarat, India" />
          </div>
        </div>

        <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-900 p-8 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800">
          <div className="grid gap-4">
            <input 
              name="name" type="text" placeholder="Your Name" 
              value={form.name} onChange={handleChange} required
              className="w-full p-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white rounded-xl focus:ring-2 focus:ring-purple-600 outline-none transition" 
            />
            <input 
              name="email" type="email" placeholder="Email Address" 
              value={form.email} onChange={handleChange} required
              className="w-full p-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white rounded-xl focus:ring-2 focus:ring-purple-600 outline-none transition" 
            />
            <textarea 
              name="message" placeholder="Your Message" rows={4}
              value={form.message} onChange={handleChange} required
              className="w-full p-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white rounded-xl focus:ring-2 focus:ring-purple-600 outline-none transition" 
            />
            <button 
              disabled={isSubmitting}
              className="flex items-center justify-center gap-2 bg-purple-700 text-white py-3 rounded-xl font-bold hover:bg-purple-800 transition disabled:opacity-70"
            >
              {isSubmitting ? <Loader2 className="animate-spin" size={20} /> : <Send size={20} />}
              {isSubmitting ? "Sending..." : "Send Message"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function ContactDetail({ icon: Icon, label }) {
  return (
    <div className="flex items-center gap-4 text-gray-700 dark:text-gray-300">
      <div className="p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
        <Icon className="text-purple-700 dark:text-purple-400" size={20} />
      </div>
      <span>{label}</span>
    </div>
  );
}
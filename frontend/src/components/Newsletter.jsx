import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'react-hot-toast';

const Newsletter = () => {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle'); // 'idle', 'submitting', 'success', 'error'

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('submitting');

    try {
      const response = await fetch("https://formspree.io/f/YOUR_FORM_ID", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      if (response.ok) {
        setStatus('success');
        toast.success("Subscription successful!");
        setEmail('');
      } else {
        setStatus('error');
        toast.error("Failed to subscribe.");
      }
    } catch (error) {
      setStatus('error');
      toast.error("Something went wrong.");
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
      className="bg-[#111113] border border-gray-800 py-16 px-6 rounded-3xl my-16 mx-4 md:mx-auto max-w-5xl text-center shadow-2xl shadow-purple-500/10"
    >
      <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
        Stay Updated with New Services!
      </h2>
      <p className="text-gray-400 mb-8 max-w-lg mx-auto">
        Be the first to know about new service professionals, exclusive discounts, and home care tips in your city.
      </p>
      
      <form onSubmit={handleSubmit} className="flex flex-col md:flex-row gap-3 justify-center items-center max-w-lg mx-auto">
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email address"
          required
          disabled={status === 'submitting' || status === 'success'}
          className="w-full px-4 py-3.5 rounded-xl bg-white/5 dark:bg-[#0a0a0b] text-white border border-gray-700 focus:outline-none focus:border-purple-500 transition-all placeholder-gray-500"
        />
        <button
          type="submit"
          disabled={status === 'submitting' || status === 'success'}
          className="w-full md:w-auto bg-purple-600 hover:bg-purple-700 text-white font-bold px-8 py-3.5 rounded-xl transition-all disabled:opacity-70 disabled:cursor-not-allowed"
        >
          {status === 'submitting' ? 'Subscribing...' : status === 'success' ? 'Subscribed!' : 'Subscribe Now'}
        </button>
      </form>

      {status === 'success' && <p className="text-green-400 mt-4 text-sm font-medium">Thank you for joining our community!</p>}
      {status === 'error' && <p className="text-red-400 mt-4 text-sm font-medium">Something went wrong, please try again.</p>}
    </motion.div>
  );
};

export default Newsletter;  
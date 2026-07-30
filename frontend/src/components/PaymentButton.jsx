import React, { useState } from 'react';
import axios from 'axios';

const Payment = ({ bookingId, amount, userToken }) => {
  const [loading, setLoading] = useState(false);

  const handlePayment = async () => {
    setLoading(true);
    try {
      // 1. Backend se Order Create karein
      const { data: { order } } = await axios.post(
        '/api/payments/create-order',
        { bookingId, amount },
        { headers: { Authorization: `Bearer ${userToken}` } }
      );

      // 2. Razorpay Checkout Options
      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID, // Frontend .env se
        amount: order.amount,
        currency: "INR",
        order_id: order.id,
        handler: async (response) => {
          // 3. Payment Verify karein
          const verifyData = {
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
            bookingId,
            amount
          };

          const result = await axios.post('/api/payments/verify-payment', verifyData, {
            headers: { Authorization: `Bearer ${userToken}` }
          });

          if (result.data.success) {
            alert("Payment Successful! Booking Confirmed.");
            // Yahan success page par redirect karein
          }
        },
        prefill: { name: "User Name", email: "user@example.com" },
        theme: { color: "#3399cc" }
      };

      const razor = new window.Razorpay(options);
      razor.open();

    } catch (error) {
      console.error("Payment Error:", error);
      alert("Payment Failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <button onClick={handlePayment} disabled={loading}>
      {loading ? "Processing..." : `Pay ₹${amount}`}
    </button>
  );
};

export default Payment;
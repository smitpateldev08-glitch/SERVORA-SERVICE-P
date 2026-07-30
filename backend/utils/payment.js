import Razorpay from 'razorpay';
import crypto from 'crypto';

const razorpayInstance = new Razorpay({
    key_id: process.env.rzp_test_StY4GKn2MYdV8n,
    key_secret: process.env.Yztb1Sx4jo2SjhkGMNkwAwVj,
});

// Create Order Instance
export const createRazorpayOrder = async (amountInRupees, bookingId) => {
    const options = {
        amount: amountInRupees * 100, // Razorpay takes amount in paise
        currency: "INR",
        receipt: `receipt_id_${bookingId}`,
    };
    return await razorpayInstance.orders.create(options);
};

// Verify Webhook Signature
export const verifyWebhookSignature = (body, signature, webhookSecret) => {
    const expectedSignature = crypto
        .createHmac('sha256', webhookSecret)
        .update(JSON.stringify(body))
        .digest('hex');
    
    return expectedSignature === signature;
};
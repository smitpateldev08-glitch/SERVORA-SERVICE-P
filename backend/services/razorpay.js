import Razorpay from 'razorpay';
import crypto from 'crypto';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// 🔴 ES Modules me __dirname nikalne ka tarika (Path fix karne ke liye)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 🔴 Path ko configure kiya: Yeh automatically check karega ki .env file backend ke andar hai ya ek folder bahar root me.
dotenv.config({ path: path.resolve(__dirname, '../.env') }); 

// Agat .env file backend folder ke andar hi padi hai, to backup ke liye ye bhi run hoga:
if (!process.env.RAZORPAY_KEY_ID) {
    dotenv.config({ path: path.resolve(__dirname, './.env') });
}

// 🔍 Debugging log: Terminal me print hoga ki keys mili ya nahi
console.log("RAZORPAY KEY CHECK:", process.env.RAZORPAY_KEY_ID ? "✅ KEY MIL GAYI!" : "❌ ABHI BHI UNDEFINED HAI");

const razorpayInstance = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID || '',      
    key_secret: process.env.RAZORPAY_KEY_SECRET || '' 
});

// 1. Order Create karne ka function
export const createRazorpayOrder = async (amountInRupees, bookingId) => {
    const options = {
        amount: Math.round(amountInRupees * 100), 
        currency: "INR",
        receipt: `receipt_id_${bookingId}`,
    };
    return await razorpayInstance.orders.create(options);
};

// 2. Webhook Signature Verify karne ka function
export const verifyWebhookSignature = (rawBody, signature, webhookSecret) => {
    const expectedSignature = crypto
        .createHmac('sha256', webhookSecret)
        .update(rawBody) 
        .digest('hex');
    
    return expectedSignature === signature;
};
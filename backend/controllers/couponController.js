import Coupon from '../models/Coupon.js';

export const validateCoupon = async (req, res) => {
    const { code, orderAmount } = req.body;
    const coupon = await Coupon.findOne({ code, isActive: true });

    if (!coupon || new Date() > coupon.expiryDate) {
        return res.status(400).json({ success: false, message: "Invalid or expired coupon" });
    }

    if (orderAmount < coupon.minOrderAmount) {
        return res.status(400).json({ success: false, message: `Minimum order amount is ${coupon.minOrderAmount}` });
    }

    let discount = 0;
    if (coupon.discountType === 'flat') {
        discount = coupon.discountValue;
    } else {
        discount = (orderAmount * coupon.discountValue) / 100;
        if (coupon.maxDiscountAmount && discount > coupon.maxDiscountAmount) {
            discount = coupon.maxDiscountAmount;
        }
    }

    res.json({ success: true, discount });
};
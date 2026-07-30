import Wallet from '../models/Wallet.js';

// Get Wallet Details
export const getWallet = async (req, res) => {
    try {
        const wallet = await Wallet.findOne({ userId: req.user._id });
        res.json({ success: true, data: wallet });
    } catch (err) { res.status(500).json({ message: err.message }); }
};

// Add/Debit Money (Internal System Function)
export const updateBalance = async (userId, amount, type, description, bookingId = null) => {
    const wallet = await Wallet.findOne({ userId });
    
    if (type === 'credit') wallet.balance += amount;
    else wallet.balance -= amount;

    wallet.transactions.push({ amount, type, description, bookingId });
    await wallet.save();
};
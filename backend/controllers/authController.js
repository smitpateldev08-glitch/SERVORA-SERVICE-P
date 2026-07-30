import User from '../models/User.js';
import Wallet from '../models/Wallet.js'; // Added Wallet import
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';

// Cookie options helper
const getCookieOptions = (isProduction) => ({
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'none' : 'lax',
    path: '/',  
    maxAge: 30 * 24 * 60 * 60 * 1000 // 30 days
});

// 1. REGISTER
export const register = async (req, res) => {
    try {
        const { name, email, password, phone, role } = req.body;
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ success: false, message: "User already exists" });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newUser = await User.create({
            name, email, password: hashedPassword, phone, role: role || 'user'
        });

        // Create Wallet for new user
        await Wallet.create({ userId: newUser._id, balance: 0 });

        const token = jwt.sign({ id: newUser._id, role: newUser.role }, process.env.JWT_SECRET, { expiresIn: '30d' });
        res.cookie('token', token, getCookieOptions(process.env.NODE_ENV === 'production'));

        res.status(201).json({ 
            success: true, 
            message: "User registered successfully",
            user: { id: newUser._id, name: newUser.name, email: newUser.email, role: newUser.role } 
        });
    } catch (err) {
        console.error("Register Error:", err);
        res.status(500).json({ success: false, message: "Server error during registration" });
    }
};

// 2. SIGNIN
export const signin = async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email }).select('+password'); 
        
        if (!user || !(await bcrypt.compare(password, user.password))) {
            return res.status(401).json({ success: false, message: "Invalid credentials" });
        }

        const token = jwt.sign(
            { id: user._id, role: user.role }, 
            process.env.JWT_SECRET, 
            { expiresIn: '30d' }
        );

        res.cookie('token', token, getCookieOptions(process.env.NODE_ENV === 'production'));

        res.status(200).json({ 
            success: true, 
            message: "Signed in successfully",
            user: { id: user._id, name: user.name, role: user.role } 
        });
    } catch (err) {
        console.error("Signin Error:", err);
        res.status(500).json({ success: false, message: "Server error during signin" });
    }
};

// 3. FORGOT PASSWORD
export const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;
        const user = await User.findOne({ email });
        if (!user) return res.status(404).json({ success: false, message: "User not found" });

        const resetToken = crypto.randomBytes(32).toString('hex');
        user.resetPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex');
        user.resetPasswordExpire = Date.now() + 10 * 60 * 1000;
        await user.save();

        res.status(200).json({ success: true, message: "Reset link generated", resetToken });
    } catch (err) {
        res.status(500).json({ success: false, message: "Error in forgot password" });
    }
};

// 4. RESET PASSWORD
export const resetPassword = async (req, res) => {
    try {
        const { token, password } = req.body;
        const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

        const user = await User.findOne({
            resetPasswordToken: hashedToken,
            resetPasswordExpire: { $gt: Date.now() }
        });

        if (!user) return res.status(400).json({ success: false, message: "Invalid or expired token" });

        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(password, salt);
        user.resetPasswordToken = undefined;
        user.resetPasswordExpire = undefined;
        await user.save();

        res.status(200).json({ success: true, message: "Password updated successfully" });
    } catch (err) {
        res.status(500).json({ success: false, message: "Server error during reset" });
    }
};

// 5. GET ME
export const getMe = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password');
        res.status(200).json({ success: true, data: user });
    } catch (err) {
        res.status(500).json({ success: false, message: "Server error" });
    }
};

// 6. REFRESH TOKEN
export const refreshtoken = async (req, res) => {
    const token = req.cookies.token;
    if (!token) return res.status(401).json({ success: false, message: "No session" });

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const newToken = jwt.sign({ id: decoded.id, role: decoded.role }, process.env.JWT_SECRET, { expiresIn: '30d' });
        
        res.cookie('token', newToken, getCookieOptions(process.env.NODE_ENV === 'production'));
        res.status(200).json({ success: true, message: "Session extended" });
    } catch (err) {
        res.clearCookie('token');
        res.status(401).json({ success: false, message: "Session expired" });
    }
};

// 7. VERIFY EMAIL
export const verifyEmail = async (req, res) => {
    try {
        const { token } = req.body;
        const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

        const user = await User.findOne({
            verificationToken: hashedToken,
            verificationTokenExpire: { $gt: Date.now() }
        });

        if (!user) return res.status(400).json({ success: false, message: "Invalid or expired token" });

        user.isVerified = true;
        user.verificationToken = undefined;
        user.verificationTokenExpire = undefined;
        await user.save();

        res.status(200).json({ success: true, message: "Email successfully verified" });
    } catch (err) {
        res.status(500).json({ success: false, message: "Server error" });
    }
};

// 8. LOGOUT
export const logout = (req, res) => {
    res.clearCookie('token', getCookieOptions(process.env.NODE_ENV === 'production'));
    res.status(200).json({ success: true, message: "Logged out" });
};
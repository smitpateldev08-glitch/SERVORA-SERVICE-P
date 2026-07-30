import mongoose from 'mongoose';
import { truncate } from 'node:fs/promises';

const providerProfileSchema = new mongoose.Schema(
    {
        skills: {
            type: [String],
            default: []
        },

        // Provider availability slots
        availability: [
            {
                date: Date,
                slots: [String]
            }
        ],

        // Provider verification documents
        documents: [
            {
                documentType: String, // e.g. ID_PROOF, LICENSE
                url: String,
                isVerified: {
                    type: Boolean,
                    default: false
                }
            }
        ],

        // Provider bank details
        bankDetails: {
            accountHolderName: String,
            accountNumber: String,
            ifscCode: String,
            bankName: String
        },

        // Provider location
        // GeoJSON format:
        // [longitude, latitude]
        location: {
            type: {
                type: String,
                enum: ["Point"],
                default: "Point"
            },
            coordinates: {
                type: [Number],
                default: [0, 0]
            }
        },

        // Provider rating
        rating: {
            type: Number,
            default: 0,
            min: 0,
            max: 5
        },

        // Provider profile verification
        isVerified: {
            type: Boolean,
            default: false
        }
    },
    {
        _id: false
    }
);

// ======================================================
// 2. MAIN USER SCHEMA
// ======================================================

const userSchema = new mongoose.Schema(
    {
        // ------------------------------------------------
        // Basic User Information
        // ------------------------------------------------

        name: {
            type: String,
            required: [true, "Name is required"],
            trim: true
        },

        email: {
            type: String,
            required: [true, "Email is required"],
            unique: true,
            lowercase: true,
            trim: true,
            match: [
                /^\S+@\S+\.\S+$/,
                "Invalid email"
            ]
        },

        password: {
            type: String,
            required: [true, "Password is required"],
            minlength: 10,
            select: false
        },

        phone: {
            type: String,
            required: [true, "Phone number is required"],
            trim: true
        },

        // ------------------------------------------------
        // User Role
        // ------------------------------------------------

        role: {
            type: String,
            enum: [
                "user",
                "customer",
                "admin",
                "provider"
            ],
            default: "customer", // Jo aapne example me bataya tha, default customer rahega
            lowercase: true,
            trim: true
        },

        // ------------------------------------------------
        // Provider Availability
        // ------------------------------------------------
        // Booking auto-assignment ke liye use hota hai.
        //
        // true  = Provider booking receive kar sakta hai
        // false = Provider currently unavailable
        // ------------------------------------------------

        isAvailable: {
            type: Boolean,
            default: true
        },

        // ------------------------------------------------
        // Provider Business Information
        // ------------------------------------------------

        businessName: {
            type: String,
            trim: true
        },

        // ------------------------------------------------
        // Provider Profile
        // ------------------------------------------------
        // Sirf provider role wale users ke liye
        // providerProfile populate hoga.
        // ------------------------------------------------

        providerProfile: {
            type: providerProfileSchema,
            default: null
        },

        // ------------------------------------------------
        // Account Verification & Approval
        // ------------------------------------------------

        isApproved: {
            type: Boolean,
            default: true // Naya provider bina admin approval ke false rahega
        },

        isVerified: {
            type: Boolean,
            default: true
        },

        verificationToken: {
            type: String
        },

        verificationTokenExpire: {
            type: Date
        },

        // ------------------------------------------------
        // Reset Password
        // ------------------------------------------------

        resetPasswordToken: {
            type: String
        },

        resetPasswordExpire: {
            type: Date
        }
    },
    {
        timestamps: true
    }
);

// ======================================================
// 3. GEO-SPATIAL INDEX
// ======================================================
// Provider location ke basis par nearby providers
// search karne ke liye.
// ======================================================

userSchema.index({
    "providerProfile.location": "2dsphere"
});

// ======================================================
// 4. MONGOOSE MODEL
// ======================================================
// Model overwrite error avoid karne ke liye.
// ======================================================

const User =
    mongoose.models.User ||
    mongoose.model("User", userSchema);

export default User;
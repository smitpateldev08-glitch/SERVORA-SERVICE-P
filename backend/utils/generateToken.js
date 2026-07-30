import jwt from "jsonwebtoken"; // 🔴 Clean modern ES Module import

// 🔴 Functions ke aage direct 'export const' lagaya hai
export const generateAccessToken = (user) => {
  return jwt.sign(
    {
      id: user._id,
      role: user.role,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRE || "30d",
    }
  );
};

export const generateRefreshToken = (user) => {
  return jwt.sign(
    {
      id: user._id,
    },
    process.env.JWT_REFRESH_SECRET || "refresh_secret_123", // Safe backup
    {
      expiresIn: process.env.JWT_REFRESH_EXPIRE || "30d",
    }
  );
};
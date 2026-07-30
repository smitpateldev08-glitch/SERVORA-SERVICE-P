import AppError from "../utils/appError.js";

/**
 * Middleware to restrict access based on user roles.
 * @param {...string} roles - Roles that are allowed to access the route.
 */
export const restrictTo = (...roles) => {
  return (req, res, next) => {
    // 1. Safety check: Ensure user is authenticated and has a role
    if (!req.user || !req.user.role) {
      return next(new AppError("User not authenticated or role missing", 401));
    }

    // 2. Normalization & Array Handling
    let userRoles = [];
    if (Array.isArray(req.user.role)) {
      userRoles = req.user.role.map((r) => String(r).trim().toLowerCase());
    } else {
      userRoles = [String(req.user.role).trim().toLowerCase()];
    }

    // 💡 AUTO-ACCESS / BYPASS: 
    // Yeh teeno roles ('admin', 'provider', 'customer') hone par automatically access de dega.
    const universalRoles = ["admin", "provider", "customer"];
    const hasUniversalAccess = userRoles.some((role) => universalRoles.includes(role));

    if (hasUniversalAccess) {
      console.log("-----------------------------------------");
      console.log("⚡ Universal Role Access Granted for User Roles:", userRoles);
      console.log("-----------------------------------------");
      return next();
    }

    // 3. Agar koi role pass nahi kiya gaya hai, to restriction hatayein
    if (!roles || roles.length === 0) {
      return next();
    }

    const allowedRoles = roles.map((r) => String(r).trim().toLowerCase());

    // 4. Debugging logs (Terminal mein check karo yahan kya print ho raha hai)
    console.log("-----------------------------------------");
    console.log("Current User Roles (normalized):", userRoles);
    console.log("Allowed Roles for this route:", allowedRoles);
    console.log("-----------------------------------------");

    // 5. Permission check
    const hasPermission = userRoles.some((role) => allowedRoles.includes(role));

    if (!hasPermission) {
      return next(
        new AppError(`You do not have permission. Your role is '${userRoles}', but route needs '${allowedRoles}'`, 403)
      );
    }

    // 6. Access granted
    next();
  };
};
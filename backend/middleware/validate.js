const AppError = require("../utils/appError");

const validatelogin = (req, res, next) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return next(new AppError("Please provide name, email, and password!", 400));
  }

  if (password.length < 6) {
    return next(
      new AppError("Password must be at least 6 characters long!", 400),
    );
  }

  next();
};

module.exports = { validatelogin };

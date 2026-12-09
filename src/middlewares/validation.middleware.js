
import { body, validationResult } from "express-validator";

// Common validation error handler
export const validateRequest = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: "Validation failed.",
      errors: errors.array().map((error) => ({
        field: error.path,
        message: error.msg,
      })),
    });
  }

  next();
};

// Registration validation
export const validateRegister = [
  body("name")
    .isString()
    .withMessage("Name must be a string.")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Name is required.")
    .isLength({ min: 2, max: 50 })
    .withMessage("Name must contain 2 to 50 characters."),

  body("email")
    .isString()
    .withMessage("Email must be a string.")
    .bail()
    .trim()
    .isEmail()
    .withMessage("Please provide a valid email address.")
    .normalizeEmail(),

  body("password")
    .isString()
    .withMessage("Password must be a string.")
    .bail()
    .isLength({ min: 8, max: 128 })
    .withMessage("Password must contain 8 to 128 characters."),

  validateRequest,
];

// Login validation
export const validateLogin = [
  body("email")
    .isString()
    .withMessage("Email must be a string.")
    .bail()
    .trim()
    .isEmail()
    .withMessage("Please provide a valid email address.")
    .normalizeEmail(),

  body("password")
    .isString()
    .withMessage("Password must be a string.")
    .bail()
    .notEmpty()
    .withMessage("Password is required."),

  validateRequest,
];

// Forgot password validation
export const validateForgotPassword = [
  body("email")
    .isString()
    .withMessage("Email must be a string.")
    .bail()
    .trim()
    .isEmail()
    .withMessage("Please provide a valid email address.")
    .normalizeEmail(),

  validateRequest,
];

// Reset password validation
export const validateResetPassword = [
  body("token")
    .isString()
    .withMessage("Reset token must be a string.")
    .bail()
    .matches(/^[a-f0-9]{64}$/i)
    .withMessage("Invalid reset token."),

  body("newPassword")
    .isString()
    .withMessage("Password must be a string.")
    .bail()
    .isLength({ min: 8, max: 128 })
    .withMessage("Password must contain 8 to 128 characters."),

  validateRequest,
];

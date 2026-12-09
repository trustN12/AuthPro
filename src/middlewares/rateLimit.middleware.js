// import rateLimit from "express-rate-limit";

// export const resendVerificationLimiter = rateLimit({
//   windowMs: 15 * 60 * 1000, // 15 minutes
//   limit: 3, // Maximum 3 requests
//   standardHeaders: true,
//   legacyHeaders: false,

//   message: {
//     success: false,
//     message:
//       "Too many verification requests. Please try again after 15 minutes.",
//   },
// });


import rateLimit from "express-rate-limit";

export const resendVerificationLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 3,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message:
      "Too many verification requests. Please try again after 15 minutes.",
  },
});

// Login protection
export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many login attempts. Please try again later.",
  },
});

// Forgot password protection
export const forgotPasswordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 3,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many password recovery requests. Try again later.",
  },
});

// Reset password protection
export const resetPasswordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many reset attempts. Please try again later.",
  },
});

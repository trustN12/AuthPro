import rateLimit from "express-rate-limit";

export const resendVerificationLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 3, // Maximum 3 requests
  standardHeaders: true,
  legacyHeaders: false,

  message: {
    success: false,
    message:
      "Too many verification requests. Please try again after 15 minutes.",
  },
});
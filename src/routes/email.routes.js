import express from "express";

import {
  resendVerificationEmail,
} from "../controllers/email.controller.js";

import {
  resendVerificationLimiter,
} from "../middlewares/rateLimit.middleware.js";

const router = express.Router();

// Resend email verification
router.post(
  "/resend-verification",
  resendVerificationLimiter,
  resendVerificationEmail
);

export default router;
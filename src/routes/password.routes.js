import express from "express";

import {
  forgotPassword,
  resetPassword,
} from "../controllers/password.controller.js";

import {
  forgotPasswordLimiter,
  resetPasswordLimiter,
} from "../middlewares/rateLimit.middleware.js";

import {
  validateForgotPassword,
  validateResetPassword,
} from "../middlewares/validation.middleware.js";

const router = express.Router();

// router.post("/forgot-password", forgotPassword);

// router.post("/reset-password", resetPassword);

// router.post("/forgot-password", forgotPasswordLimiter, forgotPassword);

// router.post("/reset-password", resetPasswordLimiter, resetPassword);

//! UPDATED

router.post(
  "/forgot-password",
  forgotPasswordLimiter,
  validateForgotPassword,
  forgotPassword,
);

router.post(
  "/reset-password",
  resetPasswordLimiter,
  validateResetPassword,
  resetPassword,
);

export default router;

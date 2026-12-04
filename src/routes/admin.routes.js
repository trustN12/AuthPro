import express from "express";

import { protect } from "../middlewares/auth.middleware.js";

import {
  authorizeRoles,
} from "../middlewares/role.middleware.js";

const router = express.Router();

// Admin dashboard
router.get(
  "/dashboard",
  protect,
  authorizeRoles("admin"),
  (req, res) => {
    return res.status(200).json({
      success: true,
      message: "Welcome to the Admin Dashboard!",
      user: {
        id: req.user.id,
        role: req.user.role,
      },
    });
  }
);

export default router;
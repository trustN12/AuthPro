import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import User from "../models/user.model.js";

import { sendEmail } from "../config/mail.js";

import { generateEmailVerificationToken } from "../utils/token.js";

import { getVerificationEmailTemplate } from "../utils/emailTemplates.js";

import { generateTokenPair, hashToken } from "../utils/token.js";

// ======================================
// REGISTER USER
// ======================================

// export const registerUser = async (req, res) => {
//   try {
//     const { name, email, password } = req.body;

//     // Check required fields
//     if (!name || !email || !password) {
//       return res.status(400).json({
//         success: false,
//         message: "Name, email and password are required",
//       });
//     }

//     // Basic validation
//     if (password.length < 8) {
//       return res.status(400).json({
//         success: false,
//         message: "Password must contain at least 8 characters",
//       });
//     }

//     const normalizedEmail = email.trim().toLowerCase();

//     // Check whether user already exists
//     const existingUser = await User.findOne({
//       email: normalizedEmail,
//     });

//     if (existingUser) {
//       return res.status(409).json({
//         success: false,
//         message: "Email already registered",
//       });
//     }

//     // Hash password
//     const hashedPassword = await bcrypt.hash(password, 12);

//     // Create user
//     const user = await User.create({
//       name,
//       email: normalizedEmail,
//       password: hashedPassword,
//     });

//     // Generate tokens
//     const tokens = generateTokenPair(user);

//     // Save hashed refresh token
//     user.refreshTokenHash = hashToken(tokens.refreshToken);

//     await user.save();

//     return res.status(201).json({
//       success: true,
//       message: "User registered successfully",

//       user: {
//         id: user._id,
//         name: user.name,
//         email: user.email,
//         role: user.role,
//       },

//       tokens,
//     });

//   } catch (error) {
//     // Handle duplicate email race condition
//     if (error.code === 11000) {
//       return res.status(409).json({
//         success: false,
//         message: "Email already registered",
//       });
//     }

//     console.error("Registration error:", error.message);

//     return res.status(500).json({
//       success: false,
//       message: "Internal server error",
//     });
//   }
// };

export const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // 1. Validate required fields
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email and password are required",
      });
    }

    // 2. Normalize email
    const normalizedEmail = email.toLowerCase().trim();

    // 3. Validate password length
    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters",
      });
    }

    // 4. Check whether user already exists
    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists",
      });
    }

    // 5. Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // 6. Generate verification token
    const { verificationToken, hashedToken, expiresAt } =
      generateEmailVerificationToken();

    // 7. Create user
    const user = await User.create({
      name,
      email: normalizedEmail,
      password: hashedPassword,

      isEmailVerified: false,

      emailVerificationTokenHash: hashedToken,
      emailVerificationTokenExpires: expiresAt,
    });

    // 8. Generate verification URL
    const verificationUrl = `${process.env.API_BASE_URL}/api/v1/auth/verify-email/${verificationToken}`;

    // 9. Prepare email
    const emailTemplate = getVerificationEmailTemplate({
      name: user.name,
      verificationUrl,
    });

    // 10. Send verification email
    try {
      await sendEmail({
        to: user.email,
        subject: emailTemplate.subject,
        text: emailTemplate.text,
        html: emailTemplate.html,
      });
    } catch (emailError) {
      console.error("Verification email delivery failed:", emailError.message);

      return res.status(503).json({
        success: false,
        message:
          "Your account was created, but the verification email could not be sent. Please try resending it later.",
      });
    }

    // 11. Send registration response
    return res.status(201).json({
      success: true,
      message:
        "Registration successful! Please check your email to verify your account.",

      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isEmailVerified: user.isEmailVerified,
      },
    });
  } catch (error) {
    console.error("Registration error:", error.message);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Internal server error during registration",
    });
  }
};

// ======================================
// LOGIN USER
// ======================================

export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Find user and explicitly include password
    const user = await User.findOne({
      email: normalizedEmail,
    }).select("+password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: "Your account is inactive",
      });
    }

    // Compare password with stored hash
    const isPasswordCorrect = await bcrypt.compare(password, user.password);

    if (!isPasswordCorrect) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // Check whether the user's email is verified
    if (!user.isEmailVerified) {
      return res.status(403).json({
        success: false,
        message: "Please verify your email before logging in.",
      });
    }

    // Generate new tokens
    const tokens = generateTokenPair(user);

    // Store hashed refresh token
    user.refreshTokenHash = hashToken(tokens.refreshToken);

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Login successful",

      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },

      tokens,
    });
  } catch (error) {
    console.error("Login error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// ======================================
// REFRESH ACCESS TOKEN
// ======================================

export const refreshAccessToken = async (req, res) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(400).json({
        success: false,
        message: "Refresh token is required",
      });
    }

    // Verify refresh token
    const decoded = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET);

    // Find user and retrieve stored refresh-token hash
    const user = await User.findById(decoded.sub).select("+refreshTokenHash");

    if (!user || !user.isActive || !user.refreshTokenHash) {
      return res.status(401).json({
        success: false,
        message: "Invalid refresh token",
      });
    }

    // Check whether token matches stored hash
    if (hashToken(refreshToken) !== user.refreshTokenHash) {
      return res.status(401).json({
        success: false,
        message: "Refresh token is invalid or has already been used",
      });
    }

    // Generate a new token pair
    const tokens = generateTokenPair(user);

    // Rotate refresh token
    user.refreshTokenHash = hashToken(tokens.refreshToken);

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Tokens refreshed successfully",
      tokens,
    });
  } catch (error) {
    if (
      error.name === "TokenExpiredError" ||
      error.name === "JsonWebTokenError"
    ) {
      return res.status(401).json({
        success: false,
        message: "Refresh token is invalid or expired",
      });
    }

    console.error("Refresh token error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// ======================================
// LOGOUT USER
// ======================================

export const logoutUser = async (req, res) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(400).json({
        success: false,
        message: "Refresh token is required",
      });
    }

    const decoded = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET);

    const user = await User.findById(decoded.sub).select("+refreshTokenHash");

    if (!user || !user.refreshTokenHash) {
      return res.status(401).json({
        success: false,
        message: "Invalid refresh token",
      });
    }

    if (hashToken(refreshToken) !== user.refreshTokenHash) {
      return res.status(401).json({
        success: false,
        message: "Invalid refresh token",
      });
    }

    // Invalidate the stored refresh token
    user.refreshTokenHash = undefined;

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Logout successful",
    });
  } catch (error) {
    if (
      error.name === "TokenExpiredError" ||
      error.name === "JsonWebTokenError"
    ) {
      return res.status(401).json({
        success: false,
        message: "Refresh token is invalid or expired",
      });
    }

    console.error("Logout error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// ======================================
// GET CURRENT USER
// ======================================

export const getCurrentUser = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isEmailVerified: user.isEmailVerified,
      },
    });
  } catch (error) {
    console.error("Get current user error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

//! Refresh-token rotation !//

/*

- Every successful refresh creates a new refresh token 
and replaces its stored hash. The previous refresh token can no longer be used.

- One limitation(FOR NOW): We store one active refresh token per user. 
Logging in on another device replaces the previous one.

*/

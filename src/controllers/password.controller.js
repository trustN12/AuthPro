
import bcrypt from "bcryptjs";

import User from "../models/user.model.js";
import Session from "../models/session.model.js";

import {
  generatePasswordResetToken,
  hashToken,
} from "../utils/token.js";

import { sendEmail } from "../config/mail.js";

import {
  getPasswordResetEmailTemplate,
} from "../utils/passwordResetTemplate.js";

// FORGOT PASSWORD
export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email || typeof email !== "string") {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email address.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const user = await User.findOne({
      email: normalizedEmail,
      isActive: true,
      isEmailVerified: true,
    });

    const genericResponse = {
      success: true,
      message:
        "If an eligible account exists, a password reset email will be sent.",
    };

    if (!user) {
      return res.status(200).json(genericResponse);
    }

    const {
      resetToken,
      hashedToken,
      expiresAt,
    } = generatePasswordResetToken();

    user.passwordResetTokenHash = hashedToken;
    user.passwordResetTokenExpires = expiresAt;

    await user.save();

    const resetUrl =
      `${process.env.PASSWORD_RESET_URL}?token=${resetToken}`;

    const emailTemplate = getPasswordResetEmailTemplate({
      name: user.name,
      resetUrl,
    });

    try {
      await sendEmail({
        to: user.email,
        subject: emailTemplate.subject,
        text: emailTemplate.text,
        html: emailTemplate.html,
      });
    } catch (emailError) {
      user.passwordResetTokenHash = undefined;
      user.passwordResetTokenExpires = undefined;

      await user.save();

      console.error(
        "Password reset email failed:",
        emailError.message
      );
    }

    return res.status(200).json(genericResponse);
  } catch (error) {
    console.error("Forgot password error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to process your request right now.",
    });
  }
};


// RESET PASSWORD
export const resetPassword = async (req, res) => {
  try {
    const { token, newPassword } = req.body;

    if (
      !token ||
      typeof token !== "string" ||
      !/^[a-f0-9]{64}$/i.test(token)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired password reset token.",
      });
    }

    if (
      !newPassword ||
      typeof newPassword !== "string" ||
      newPassword.length < 8 ||
      newPassword.length > 128
    ) {
      return res.status(400).json({
        success: false,
        message: "Password must contain between 8 and 128 characters.",
      });
    }

    const hashedToken = hashToken(token);

    const user = await User.findOne({
      passwordResetTokenHash: hashedToken,
      passwordResetTokenExpires: { $gt: new Date() },
    }).select(
      "+passwordResetTokenHash +passwordResetTokenExpires"
    );

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired password reset token.",
      });
    }

    user.password = await bcrypt.hash(newPassword, 12);

    user.passwordResetTokenHash = undefined;
    user.passwordResetTokenExpires = undefined;

    await user.save();

    // Log out all devices after password reset.
    await Session.updateMany(
      {
        user: user._id,
        revokedAt: null,
      },
      {
        $set: {
          revokedAt: new Date(),
        },
      }
    );

    return res.status(200).json({
      success: true,
      message:
        "Password reset successful. Please log in with your new password.",
    });
  } catch (error) {
    console.error("Reset password error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to reset your password right now.",
    });
  }
};

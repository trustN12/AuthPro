
import User from "../models/user.model.js";
import { hashToken } from "../utils/token.js";

import { sendEmail } from "../config/mail.js";

import {
  generateEmailVerificationToken,
} from "../utils/token.js";

import {
  getVerificationEmailTemplate,
} from "../utils/emailTemplates.js";

// Display the email verification confirmation page
export const showVerificationPage = async (req, res) => {
  const { token } = req.params;

  // Validate token format  
  if (!/^[a-f0-9]{64}$/i.test(token)) {
    return res.status(400).send("Invalid verification link.");
  }

  return res.status(200).type("html").send(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>Verify AuthPro Email</title>
        <meta name="viewport" content="width=device-width, initial-scale=1">
      </head>

      <body style="font-family: Arial; text-align: center; padding: 50px;">

        <h2>Verify your AuthPro email</h2>

        <p>Click the button below to complete email verification.</p>

        <form method="POST">
          <button
            type="submit"
            style="
              padding: 12px 24px;
              background: #2563eb;
              color: white;
              border: none;
              border-radius: 6px;
              cursor: pointer;
            "
          >
            Verify My Email
          </button>
        </form>

      </body>
    </html>
  `);
};


// Verify the user's email address
export const verifyEmail = async (req, res) => {
  try {
    const { token } = req.params;

    // 1. Validate token format
    if (!/^[a-f0-9]{64}$/i.test(token)) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired verification link",
      });
    }

    // 2. Hash the received token
    const hashedToken = hashToken(token);

    // 3. Find user with matching unexpired token
    const user = await User.findOne({
      emailVerificationTokenHash: hashedToken,
      emailVerificationTokenExpires: {
        $gt: new Date(),
      },
    }).select(
      "+emailVerificationTokenHash +emailVerificationTokenExpires"
    );

    // 4. Reject invalid or expired token
    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired verification link",
      });
    }

    // 5. Verify email
    user.isEmailVerified = true;

    // 6. Clear verification token
    user.emailVerificationTokenHash = undefined;
    user.emailVerificationTokenExpires = undefined;

    await user.save();

    // 7. Return success
    return res.status(200).json({
      success: true,
      message: "Your email has been verified successfully!",
    });

  } catch (error) {
    console.error("Email verification error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to verify email. Please try again.",
    });
  }
};


// ======================================
// RESEND EMAIL VERIFICATION
// ======================================

export const resendVerificationEmail = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email || typeof email !== "string") {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email address.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Find the user
    const user = await User.findOne({
      email: normalizedEmail,
    });

    // Use the same response for unknown and already verified accounts
    if (!user || user.isEmailVerified) {
      return res.status(200).json({
        success: true,
        message:
          "If an unverified account exists with this email, a new verification email will be sent.",
      });
    }

    // Generate a completely new verification token
    const {
      verificationToken,
      hashedToken,
      expiresAt,
    } = generateEmailVerificationToken();

    // Replace the previous token
    user.emailVerificationTokenHash = hashedToken;
    user.emailVerificationTokenExpires = expiresAt;

    await user.save();

    // Build the new verification URL
    const verificationUrl =
      `${process.env.API_BASE_URL}/api/v1/auth/verify-email/${verificationToken}`;

    // Prepare email
    const emailTemplate = getVerificationEmailTemplate({
      name: user.name,
      verificationUrl,
    });

    // Send new verification email
    try {
      await sendEmail({
        to: user.email,
        subject: emailTemplate.subject,
        text: emailTemplate.text,
        html: emailTemplate.html,
      });
    } catch (emailError) {
      console.error(
        "Resend verification email failed:",
        emailError.message
      );

      return res.status(503).json({
        success: false,
        message: "Unable to send verification email. Please try again later.",
      });
    }

    return res.status(200).json({
      success: true,
      message:
        "If an unverified account exists with this email, a new verification email will be sent.",
    });

  } catch (error) {
    console.error(
      "Resend verification error:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};




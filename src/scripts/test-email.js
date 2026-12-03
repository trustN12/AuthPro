
import "dotenv/config";

import { sendEmail } from "../config/mail.js";

const testEmail = async () => {
  try {
    const info = await sendEmail({
      to: process.env.TEST_EMAIL,

      subject: "AuthPro - Email Configuration Test",

      text: "Hello! Your AuthPro email service is working.",

      html: `
        <div style="font-family: Arial, sans-serif;">
          <h2>Welcome to AuthPro!</h2>

          <p>Your email service is working successfully.</p>

          <p>We are now ready to build email verification.</p>

          <strong>AuthPro Development Team(Nabarun)</strong>
        </div>
      `,
    });

    console.log("Email accepted by Brevo!");
    console.log("Message ID:", info.messageId);

  } catch (error) {
    console.error("Email sending failed:");
    console.error(error.message);
  }
};

testEmail();

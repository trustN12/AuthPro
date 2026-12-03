
const escapeHtml = (value = "") => {
  return String(value).replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[character];
  });
};

export const getVerificationEmailTemplate = ({
  name,
  verificationUrl,
}) => {
  const safeName = escapeHtml(name);

  return {
    subject: "Verify Your Email - AuthPro",

    text: `
Hello ${name},

Thank you for registering with AuthPro.

Please verify your email address by opening this link:

${verificationUrl}

This link will expire in 24 hours.

If you did not create an AuthPro account, you can ignore this email.

Regards,
AuthPro Team
    `,

    html: `
      <!DOCTYPE html>
      <html>
        <body style="font-family: Arial, sans-serif; background: #f4f4f4; padding: 30px;">
          <div style="max-width: 500px; margin: auto; background: white; padding: 30px; border-radius: 10px;">

            <h2 style="color: #2563eb;">Welcome to AuthPro!</h2>

            <p>Hello ${safeName},</p>

            <p>Thank you for registering with AuthPro.</p>

            <p>Please click the button below to verify your email address.</p>

            <a
              href="${verificationUrl}"
              style="display: inline-block; background: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px;"
            >
              Verify My Email
            </a>

            <p style="margin-top: 25px;">
              This verification link will expire in 24 hours.
            </p>

            <p>If you did not create an AuthPro account, please ignore this email.</p>

            <hr />

            <p style="color: #777;">AuthPro Team (Nabarun)</p>

          </div>
        </body>
      </html>
    `,
  };
};

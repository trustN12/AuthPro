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

export const getPasswordResetEmailTemplate = ({
  name,
  resetUrl,
}) => {
  const safeName = escapeHtml(name);
  const safeUrl = escapeHtml(resetUrl);

  return {
    subject: "Reset Your Password - AuthPro",

    text: `
Hello ${name},

We received a request to reset your AuthPro password.

Click the link below to reset your password:

${resetUrl}

This link will expire in 15 minutes.

If you did not request this, please ignore this email.

AuthPro Security Team
    `.trim(),

    html: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Reset Your Password</title>
</head>
<body style="font-family: Arial, sans-serif; background: #f4f4f4; padding: 30px;">
  <div style="max-width: 500px; margin: auto; background: white; padding: 30px; border-radius: 10px;">

    <h2 style="color: #1f2937;">Reset Your Password</h2>

    <p>Hello ${safeName},</p>

    <p>We received a request to reset your AuthPro password.</p>

    <p>Click the button below to create a new password:</p>

    <a
      href="${safeUrl}"
      style="display: inline-block; padding: 12px 24px; background: #2563eb; color: white; text-decoration: none; border-radius: 6px;"
    >
      Reset My Password
    </a>

    <p style="margin-top: 25px;">
      This link will expire in <strong>15 minutes</strong>.
    </p>

    <p>If you did not request this, please ignore this email.</p>

    <hr>

    <p style="color: #777; font-size: 12px;">
      AuthPro Security Team
    </p>

  </div>
</body>
</html>
    `.trim(),
  };
};
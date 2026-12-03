//! This middleware protects private APIs.

import jwt from "jsonwebtoken";

export const protect = (req, res, next) => {
  try {
    //! Read Authorization header
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Access token is required",
      });
    }

    //todo: Extract token
    const token = authHeader.split(" ")[1];

    //todo: Verify access token
    const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);

    //todo: Attach user information to request
    req.user = {
      id: decoded.sub,
      role: decoded.role,
    };

    next();
  } catch (error) {
    if (
      error.name === "TokenExpiredError" ||
      error.name === "JsonWebTokenError"
    ) {
      return res.status(401).json({
        success: false,
        message: "Access token is invalid or expired",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Authentication failed",
    });
  }
};

//TODO: Understand Bearer Token

/*

When accessing a protected API, the client sends:
- Authorization: Bearer YOUR_ACCESS_TOKEN

Our middleware verifies the token.
If the token is valid, it allows the request to continue using:
- next();

If the token is missing, invalid or expired, the request is rejected.

*/

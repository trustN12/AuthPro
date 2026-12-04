// //! This middleware protects private APIs.

// import jwt from "jsonwebtoken";
// import Session from "../models/session.model.js";

// export const protect = (req, res, next) => {
//   try {
//     //! Read Authorization header
//     const authHeader = req.headers.authorization;

//     if (!authHeader || !authHeader.startsWith("Bearer ")) {
//       return res.status(401).json({
//         success: false,
//         message: "Access token is required",
//       });
//     }

//     //todo: Extract token
//     const token = authHeader.split(" ")[1];

//     //todo: Verify access token
//     const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);

//     //todo: Attach user information to request
//     req.user = {
//       id: decoded.sub,
//       role: decoded.role,
//     };

//     next();
//   } catch (error) {
//     if (
//       error.name === "TokenExpiredError" ||
//       error.name === "JsonWebTokenError"
//     ) {
//       return res.status(401).json({
//         success: false,
//         message: "Access token is invalid or expired",
//       });
//     }

//     return res.status(500).json({
//       success: false,
//       message: "Authentication failed",
//     });
//   }
// };






import jwt from "jsonwebtoken";
import Session from "../models/session.model.js";

export const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Authentication required. Please log in.",
      });
    }

    const accessToken = authHeader.split(" ")[1];

    const decoded = jwt.verify(
      accessToken,
      process.env.ACCESS_TOKEN_SECRET
    );

    if (!decoded.sub || !decoded.sid) {
      return res.status(401).json({
        success: false,
        message: "Invalid session. Please log in again.",
      });
    }

    // Check whether this exact session is still active.
    const session = await Session.findOne({
      _id: decoded.sid,
      user: decoded.sub,
      revokedAt: null,
      expiresAt: { $gt: new Date() },
    });

    if (!session) {
      return res.status(401).json({
        success: false,
        message: "Your session has expired or been revoked. Please log in again.",
      });
    }

    req.user = {
      id: decoded.sub,
      role: decoded.role,
      sid: decoded.sid,
    };

    next();
  } catch (error) {
    if (
      error.name === "JsonWebTokenError" ||
      error.name === "TokenExpiredError" ||
      error.name === "CastError"
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired access token.",
      });
    }

    console.error("Authentication middleware error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Authentication failed due to a server error.",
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

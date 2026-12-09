//! JWT UTILITY FILE

import jwt from "jsonwebtoken";
import crypto from "node:crypto";

//todo: Generate access token
// export const generateAccessToken = (user) => {
//   return jwt.sign(
//     {
//       sub: user._id.toString(),
//       role: user.role,
//     },
//     process.env.ACCESS_TOKEN_SECRET,
//     {
//       expiresIn: process.env.ACCESS_TOKEN_EXPIRES_IN || "15m",
//     }
//   );
// };

export const generateAccessToken = (user, sessionId = null) => {
  return jwt.sign(
    {
      sub: user._id.toString(),
      role: user.role,
      ...(sessionId && { sid: sessionId.toString() }),
    },
    process.env.ACCESS_TOKEN_SECRET,
    {
      expiresIn: process.env.ACCESS_TOKEN_EXPIRES_IN || "15m",
    }
  );
};


//todo: Generate refresh token
// export const generateRefreshToken = (user) => {
//   return jwt.sign(
//     {
//       sub: user._id.toString(),
//     },
//     process.env.REFRESH_TOKEN_SECRET,
//     {
//       expiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN || "7d",
//     }
//   );
// };

export const generateRefreshToken = (user, sessionId = null) => {
  return jwt.sign(
    {
      sub: user._id.toString(),
      ...(sessionId && { sid: sessionId.toString() }),
    },
    process.env.REFRESH_TOKEN_SECRET,
    {
      expiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN || "7d",
    }
  );
};


//todo: Hash refresh token before storing it in MongoDB
export const hashToken = (token) => {
  return crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");
};


//todo: Generate both tokens
// export const generateTokenPair = (user) => {
//   const accessToken = generateAccessToken(user);
//   const refreshToken = generateRefreshToken(user);

//   return {
//     accessToken,
//     refreshToken,
//   };
// };
export const generateTokenPair = (user, sessionId = null) => {
  const accessToken = generateAccessToken(user, sessionId);

  const refreshToken = generateRefreshToken(user, sessionId);

  return {
    accessToken,
    refreshToken,
  };
};


//todo: Generate a secure email verification token
export const generateEmailVerificationToken = () => {
  // Generate 32 random bytes (256 bits)
  const verificationToken = crypto
    .randomBytes(32)
    .toString("hex");

  // Hash the original token
  const hashedToken = hashToken(verificationToken);

  // Token expires after 24 hours
  const expiresAt = new Date(
    Date.now() + 24 * 60 * 60 * 1000
  );

  return {
    verificationToken,
    hashedToken,
    expiresAt,
  };
};



export const generatePasswordResetToken = () => {
  // Generate a cryptographically secure random token.
  const resetToken = crypto.randomBytes(32).toString("hex");

  // Store only the hash in MongoDB.
  const hashedToken = hashToken(resetToken);

  // Token will expire after 15 minutes.
  const expiresAt = new Date(
    Date.now() + 15 * 60 * 1000
  );

  return {
    resetToken,
    hashedToken,
    expiresAt,
  };
};



//!! UNDERSTAND THIS FILE !!//

/* 
      Function	                    Purpose
---------------------         ---------------------      
generateAccessToken()	        Creates access JWT
generateRefreshToken()	      Creates refresh JWT
hashToken()	                  Creates SHA-256 hash of refresh token
generateTokenPair()	          Generates both tokens

*/


/*

 sub: user._id.toString()

-- sub means subject. Here, it identifies which user owns the token.

*/


//! JWT UTILITY FILE

import jwt from "jsonwebtoken";
import crypto from "node:crypto";

//todo: Generate access token
export const generateAccessToken = (user) => {
  return jwt.sign(
    {
      sub: user._id.toString(),
      role: user.role,
    },
    process.env.ACCESS_TOKEN_SECRET,
    {
      expiresIn: process.env.ACCESS_TOKEN_EXPIRES_IN || "15m",
    }
  );
};


//todo: Generate refresh token
export const generateRefreshToken = (user) => {
  return jwt.sign(
    {
      sub: user._id.toString(),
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
export const generateTokenPair = (user) => {
  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);

  return {
    accessToken,
    refreshToken,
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


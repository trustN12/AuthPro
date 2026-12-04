import mongoose from "mongoose";

const sessionSchema = new mongoose.Schema(
  {
    // User who owns this session
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    // Store only the hashed refresh token
    refreshTokenHash: {
      type: String,
      required: true,
      unique: true,
      select: false,
    },

    // Device information
    userAgent: {
      type: String,
      default: "Unknown",
    },

    // IP address of the client
    ipAddress: {
      type: String,
      default: "Unknown",
    },

    // Session expiration
    expiresAt: {
      type: Date,
      required: true,
    },

    // Last successful refresh time
    lastUsedAt: {
      type: Date,
      default: Date.now,
    },

    // Session revocation
    revokedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Automatically remove expired sessions.
// MongoDB TTL deletion is asynchronous.
sessionSchema.index(
  { expiresAt: 1 },
  { expireAfterSeconds: 0 }
);

// Efficiently retrieve a user's active sessions
sessionSchema.index({
  user: 1,
  revokedAt: 1,
});

const Session = mongoose.model("Session", sessionSchema);

export default Session;



/*

Understand the important fields:

  Field	                       Purpose
----------------     ----------------------------------
user	               Identifies the session owner
refreshTokenHash	   Stores a hash, never the raw token
userAgent	           Identifies browser/device information
ipAddress	           Records the client's IP
expiresAt          	 Defines session expiration
lastUsedAt	         Tracks the last refresh
revokedAt	           Records when a session was invalidated

*/
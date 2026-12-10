import { env } from "./config/env.js";

import app from "./app.js";
import connectDB from "./config/db.js";
import { connectRedis } from "./config/redis.js";

const startServer = async () => {
  try {
    // Step 1: Connect MongoDB
    await connectDB();

    // Step 2: Connect Redis
    await connectRedis();

    // Step 3: Start Express server
    app.listen(env.PORT, () => {
      console.log(`AuthPro server running on port ${env.PORT}`);
      console.log(`Environment: ${env.NODE_ENV}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
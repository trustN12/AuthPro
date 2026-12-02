// import dotenv from "dotenv";
import "dotenv/config";

import app from "./app.js";
import connectDB from "./config/db.js";

// Load environment variables
// dotenv.config();

const PORT = process.env.PORT || 5001;

const startServer = async () => {
  try {
    // Connect to MongoDB first
    await connectDB();


     // Start Express server after DB connection
    app.listen(PORT, () => {
      console.log(`AuthPro server running on port ${PORT}`);
      console.log(`Environment: ${process.env.NODE_ENV}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();

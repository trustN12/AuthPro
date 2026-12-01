import express from "express";
import cors from "cors";
import helmet from "helmet";
import dotenv from "dotenv";

dotenv.config();

//todo: express() creates our application.
const app = express();

//security middleware
//todo: helmet() adds security-related HTTP headers.
app.use(helmet());


// CORS configuration
//todo: cors() controls which frontend origins can access our API.
app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
  }),
);

// Parse incoming JSON requests
//todo: express.json() reads JSON request bodies.
app.use(express.json({ limit: "10kb" }));

// Parse URL-encoded requests
app.use(express.urlencoded({ extended: true }));

// Health check API
//todo: res.status(200) sends a successful HTTP response.
app.get("/api/v1/health", () => {
  res.status(200).json({
    success: true,
    message: "AuthPro API is running successfully!",
    environment: process.env.NODE_ENV,
    timestamp: new Date().toISOString(),
  });
});


export default app;
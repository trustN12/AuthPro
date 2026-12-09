import express from "express";
import cors from "cors";
import helmet from "helmet";
// import dotenv from "dotenv";
// import mongoSanitize from "express-mongo-sanitize";

import authRoutes from "./routes/auth.routes.js";
import emailRoutes from "./routes/email.routes.js";
import adminRoutes from "./routes/admin.routes.js";
import userRoutes from "./routes/user.routes.js";

import passwordRoutes from "./routes/password.routes.js";

import { sanitizeRequest } from "./middlewares/sanitize.middleware.js";



// dotenv.config();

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

// app.use(mongoSanitize());
app.use(sanitizeRequest);

// Health check API
//todo: res.status(200) sends a successful HTTP response.
app.get("/api/v1/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "AuthPro API is running successfully!",
    environment: process.env.NODE_ENV,
    timestamp: new Date().toISOString(),
  });
});


// Authentication routes
app.use("/api/v1/auth", authRoutes);


app.use("/api/v1/email", emailRoutes);

app.use("/api/v1/admin", adminRoutes);
app.use("/api/v1/user", userRoutes);

app.use("/api/v1/password", passwordRoutes);


export default app;






// import express from "express";
// import dotenv from "dotenv";

// dotenv.config();

// const app = express();

// app.use(express.json());

// // Temporary test route
// app.get("/api/v1/health", (req, res) => {
//   console.log("Health check route was reached!");

//   res.status(200).json({
//     success: true,
//     message: "AuthPro API is working!",
//   });
// });

// export default app;

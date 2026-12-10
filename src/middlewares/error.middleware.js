
export const notFound = (req, res, next) => {
  const error = new Error(
    `Route not found: ${req.method} ${req.originalUrl}`
  );

  error.statusCode = 404;
  next(error);
};

export const errorHandler = (error, req, res, next) => {
  let statusCode = error.statusCode || error.status || 500;
  let message = "Internal server error.";
  let validationErrors;

  // Ensure the status code is valid.
  if (
    !Number.isInteger(statusCode) ||
    statusCode < 400 ||
    statusCode > 599
  ) {
    statusCode = 500;
  }

  // 1. Malformed JSON
  if (
    error instanceof SyntaxError &&
    error.status === 400 &&
    "body" in error
  ) {
    statusCode = 400;
    message = "Invalid JSON request body.";
  }

  // 2. Mongoose validation errors
  else if (error.name === "ValidationError") {
    statusCode = 400;
    message = "Database validation failed.";

    validationErrors = Object.values(error.errors).map((item) => ({
      field: item.path,
      message: item.message,
    }));
  }

  // 3. Invalid MongoDB ObjectId
  else if (error.name === "CastError") {
    statusCode = 400;
    message = "Invalid resource identifier.";
  }

  // 4. Duplicate MongoDB records
  else if (error.code === 11000) {
    statusCode = 409;
    message = "A record with this value already exists.";
  }

  // 5. Other client errors
  else if (statusCode < 500) {
    message = error.message || "Request failed.";
  }

  // Log detailed errors on the server.
  console.error("API Error:", error);

  const isProduction = process.env.NODE_ENV === "production";

  // Never expose unexpected internal errors in production.
  if (statusCode >= 500) {
    message = isProduction
      ? "Internal server error."
      : error.message || "Internal server error.";
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(validationErrors && { errors: validationErrors }),
    ...(!isProduction && { stack: error.stack }),
  });
};



/*

What does this code do?
- notFound: Handles requests to routes that do not exist.
- errorHandler: Handles errors from your API.
- 400: Invalid request.
- 404: Route not found.
- 409: Duplicate data, such as an existing email.
- 500: Unexpected server error.

*/


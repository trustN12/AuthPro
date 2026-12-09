
export const notFound = (req, res, next) => {
  const error = new Error(`Route not found: ${req.method} ${req.originalUrl}`);
  error.statusCode = 404;

  next(error);
};

export const errorHandler = (error, req, res, next) => {
  let statusCode = error.statusCode || error.status || 500;

  // Handle invalid JSON sent in the request body.
  if (error instanceof SyntaxError && error.status === 400 && "body" in error) {
    statusCode = 400;
  }

  // Handle Mongoose validation errors.
  if (error.name === "ValidationError") {
    statusCode = 400;
  }

  // Handle invalid MongoDB ObjectId errors.
  if (error.name === "CastError") {
    statusCode = 400;
  }

  // Handle duplicate MongoDB values, such as an existing email.
  if (error.code === 11000) {
    statusCode = 409;
  }

  // Log the full error on the server, not in the API response.
  console.error("API Error:", error);

  const isProduction = process.env.NODE_ENV === "production";

  let message = "Internal server error.";

  if (statusCode < 500) {
    message = error.message || "Request failed.";
  } else if (!isProduction) {
    message = error.message || message;
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...( !isProduction && { stack: error.stack }),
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


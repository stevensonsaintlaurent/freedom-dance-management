// ==========================================
// GLOBAL ERROR MIDDLEWARE
// ==========================================

export const errorMiddleware = (err, req, res, next) => {
  // If a response has already started,
  // delegate to the default Express error handler.
  if (res.headersSent) {
    return next(err);
  }

  let statusCode = err.statusCode ?? err.status ?? 500;

  let message = err.message || "Something went wrong";

  // ==========================================
  // VALIDATE HTTP STATUS CODE
  // ==========================================

  if (!Number.isInteger(statusCode) || statusCode < 400 || statusCode > 599) {
    statusCode = 500;
  }

  // ==========================================
  // PRISMA ERROR HANDLING
  // ==========================================

  if (err.code === "P2002") {
    statusCode = 409;
    message = "A record with this information already exists";
  }

  if (err.code === "P2025") {
    statusCode = 404;
    message = "The requested record was not found";
  }

  if (err.code === "P2003") {
    statusCode = 409;
    message = "This operation conflicts with related records";
  }

  if (err.code === "P2034") {
    statusCode = 409;
    message =
      "A concurrent database operation was detected. Please reload and try again.";
  }

  // ==========================================
  // INVALID JSON REQUEST
  // ==========================================

  if (err.type === "entity.parse.failed") {
    statusCode = 400;
    message = "Invalid JSON request body";
  }

  // ==========================================
  // SERVER LOGGING
  // ==========================================

  console.error("[API ERROR]", {
    method: req.method,
    path: req.path,
    statusCode,
    message: process.env.NODE_ENV === "production" ? "Request failed" : message,
    code: err.code || null,
  });

  if (statusCode >= 500 && process.env.NODE_ENV !== "production") {
    console.error(err.stack);
  }

  // ==========================================
  // PROTECT INTERNAL SERVER INFORMATION
  // ==========================================

  if (statusCode >= 500) {
    message = "Internal server error";
  }

  // ==========================================
  // SEND ERROR RESPONSE
  // ==========================================

  return res.status(statusCode).json({
    success: false,
    message,
  });
};

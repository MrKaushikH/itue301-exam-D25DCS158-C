/**
 * Global error-handling middleware.
 * Maps Mongoose and operational errors to safe, structured JSON responses.
 */
function errorHandler(err, req, res, _next) {
  if (err.name === "ValidationError") {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({
      success: false,
      message: messages.join("; "),
    });
  }

  if (err.code === 11000) {
    const duplicateField = err.keyValue ? Object.keys(err.keyValue)[0] : "field";
    return res.status(409).json({
      success: false,
      message: `Duplicate value for ${duplicateField}. Record already exists.`,
    });
  }

  if (err.name === "CastError") {
    return res.status(400).json({
      success: false,
      message: `Invalid identifier format for ${err.path || "parameter"}.`,
    });
  }

  const statusCode = err.statusCode && Number.isInteger(err.statusCode) ? err.statusCode : 500;
  const message =
    statusCode < 500 && err.message
      ? err.message
      : "An unexpected server error occurred.";

  if (statusCode >= 500) {
    console.error("[ERROR]", err.message);
  }

  return res.status(statusCode).json({
    success: false,
    message,
  });
}

module.exports = errorHandler;

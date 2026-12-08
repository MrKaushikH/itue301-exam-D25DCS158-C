/**
 * Handles unmatched routes with a structured 404 JSON response.
 */
function notFound(req, res) {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
}

module.exports = notFound;

function errorHandler(err, req, res, next) {
  // Handle invalid JSON
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({
      error: "Invalid JSON in request body"
    });
  }

  // Get status code
  const status = err.status || 500;

  // Build error response
  const response = {
    error: err.message || "Internal server error"
  };

  // Include validation details if available
  if (err.details) {
    response.details = err.details;
  }

  // Hide internal server error details
  if (status >= 500) {
    response.error = "Internal server error";
    response.requestId = req.id;
  }

  res.status(status).json(response);
}

export default errorHandler;
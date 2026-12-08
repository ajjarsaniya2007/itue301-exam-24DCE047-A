// Handles requests to any undefined API route with a 404 JSON response
function notFoundHandler(req, res) {
  return res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found`,
  });
}

module.exports = notFoundHandler;

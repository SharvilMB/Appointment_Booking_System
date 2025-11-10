// @desc    Middleware for handling 404 Not Found errors
const notFound = (req, res, next) => {
  const error = new Error(`Not Found - ${req.originalUrl}`);
  res.status(404);
  next(error);
};

// @desc    Middleware for handling all other errors
const errorHandler = (err, req, res, next) => {
  // Determine the status code: if it's already an error code (4xx, 5xx), use it.
  // Otherwise, default to 500 (Internal Server Error).
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  res.status(statusCode);

  // Send a structured JSON response
  res.json({
    message: err.message,
    // Optionally include the stack trace, but only in development mode
    stack: process.env.NODE_ENV === 'production' ? null : err.stack,
  });
};

export { notFound, errorHandler };
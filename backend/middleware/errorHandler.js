const errorHandler = (err, req, res, next) => {
  // Enhanced error logging with request context
  console.error('Error Handler:', {
    message: err.message,
    stack: err.stack,
    status: err.status || 500,
    request: {
      method: req.method,
      url: req.url,
      body: req.body,
      user: req.user ? req.user.email : 'No authenticated user',
    },
  });

  // Determine appropriate status and message
  const status = err.status || 500;
  const message = err.status === 401 ? 'Authentication failed' : 
                  err.status === 400 ? 'Bad request' : 
                  'Server error occurred';

  res.status(status).json({
    message: message || err.message || 'Server Error',
    error: process.env.NODE_ENV === 'development' ? err.stack : undefined,
  });
};

module.exports = errorHandler;
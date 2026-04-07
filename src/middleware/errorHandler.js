const { ZodError } = require('zod');
const AppError = require('../utils/AppError');

/**
 * Global error handling middleware.
 * Must be registered LAST in the Express middleware chain.
 */
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  // Log the error for debugging (only in development)
  if (process.env.NODE_ENV !== 'production') {
    console.error('Error:', err);
  }

  // Zod validation errors
  if (err instanceof ZodError || err.name === 'ZodError') {
    // Zod v4 uses 'issues', Zod v3 uses 'errors'
    const issues = err.issues || err.errors || [];
    const errors = issues.map((e) => ({
      field: e.path.join('.'),
      message: e.message,
    }));
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors,
    });
  }

  // Custom application errors
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      errors: [],
    });
  }

  // SQLite constraint errors
  if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
    return res.status(409).json({
      success: false,
      message: 'A record with this value already exists.',
      errors: [],
    });
  }

  if (err.code === 'SQLITE_CONSTRAINT_CHECK') {
    return res.status(400).json({
      success: false,
      message: 'Data constraint violation.',
      errors: [],
    });
  }

  // Fallback: Unknown error
  return res.status(500).json({
    success: false,
    message: 'Internal server error.',
    errors: [],
  });
};

module.exports = errorHandler;

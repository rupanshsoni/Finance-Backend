/**
 * Standardized API response helpers.
 * Ensures every response conforms to the same JSON structure.
 */

/**
 * Send a success response.
 * @param {import('express').Response} res
 * @param {number} statusCode - HTTP status code (200, 201, etc.)
 * @param {string} message - Human-readable success message
 * @param {*} data - Response payload
 * @param {object} [meta] - Optional metadata (pagination, etc.)
 */
const sendSuccess = (res, statusCode, message, data, meta = {}) => {
  const response = {
    success: true,
    message,
    data,
  };

  // Merge any extra meta fields (e.g., pagination) at the top level
  if (Object.keys(meta).length > 0) {
    Object.assign(response, meta);
  }

  return res.status(statusCode).json(response);
};

/**
 * Send an error response.
 * @param {import('express').Response} res
 * @param {number} statusCode - HTTP status code (400, 401, 403, 404, 500)
 * @param {string} message - Human-readable error message
 * @param {Array} [errors] - Optional array of field-level validation errors
 */
const sendError = (res, statusCode, message, errors = []) => {
  return res.status(statusCode).json({
    success: false,
    message,
    errors,
  });
};

module.exports = { sendSuccess, sendError };

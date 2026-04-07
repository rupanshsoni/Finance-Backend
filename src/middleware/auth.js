const jwt = require('jsonwebtoken');
const db = require('../config/db');
const { sendError } = require('../utils/response');

/**
 * JWT authentication middleware.
 * Verifies the Bearer token, looks up the user in DB,
 * and attaches the user object to req.user.
 */
const verifyToken = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return sendError(res, 401, 'Access denied. No token provided.');
    }

    const token = authHeader.split(' ')[1];

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Confirm user still exists and is active
    const user = db.prepare('SELECT id, name, email, role, status, created_at FROM users WHERE id = ?').get(decoded.id);

    if (!user) {
      return sendError(res, 401, 'User no longer exists.');
    }

    if (user.status !== 'active') {
      return sendError(res, 403, 'Account is inactive. Contact an administrator.');
    }

    req.user = user;
    next();
  } catch (err) {
    if (err.name === 'JsonWebTokenError') {
      return sendError(res, 401, 'Invalid token.');
    }
    if (err.name === 'TokenExpiredError') {
      return sendError(res, 401, 'Token has expired.');
    }
    return sendError(res, 500, 'Authentication error.');
  }
};

module.exports = { verifyToken };

const { sendError } = require('../utils/response');

/**
 * Role-based access control middleware factory.
 * Usage: allowRoles('admin', 'analyst')
 *
 * @param  {...string} roles - Allowed roles for the route
 * @returns {Function} Express middleware
 */
const allowRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return sendError(res, 401, 'Authentication required.');
    }

    if (!roles.includes(req.user.role)) {
      return sendError(res, 403, `Access denied. Required role: ${roles.join(' or ')}.`);
    }

    next();
  };
};

module.exports = { allowRoles };

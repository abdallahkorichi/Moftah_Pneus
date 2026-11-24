'use strict';
const ApiResponse = require('../utils/ApiResponse');

/**
 * Role-based access control middleware factory.
 *
 * Usage:
 *   router.get('/owner-only', authenticate, authorize('owner'), handler);
 *   router.get('/any-admin',  authenticate, authorize('owner', 'admin'), handler);
 *
 * @param {...string} allowedRoles - One or more roles permitted to access the route.
 * @returns {import('express').RequestHandler}
 */
function authorize(...allowedRoles) {
  return (req, res, next) => {
    if (!req.admin) {
      // Should never happen if authenticate runs first, but guard anyway
      return ApiResponse.error(res, 401, 'Authentication required.', 'NOT_AUTHENTICATED');
    }

    if (!allowedRoles.includes(req.admin.role)) {
      return ApiResponse.error(
        res,
        403,
        'You do not have permission to perform this action.',
        'FORBIDDEN'
      );
    }

    next();
  };
}

module.exports = authorize;

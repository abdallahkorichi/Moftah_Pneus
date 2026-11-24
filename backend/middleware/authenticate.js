'use strict';
const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const ApiResponse = require('../utils/ApiResponse');

/**
 * Authenticates an incoming request by reading the JWT from the
 * HttpOnly cookie named "token".
 *
 * On success, attaches the full admin document (minus password) to req.admin.
 * On failure, returns 401.
 */
async function authenticate(req, res, next) {
  try {
    const token = req.cookies?.token;

    if (!token) {
      return ApiResponse.error(res, 401, 'Authentication required. Please log in.', 'NOT_AUTHENTICATED');
    }

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      return ApiResponse.error(res, 401, 'Session expired or invalid. Please log in again.', 'INVALID_TOKEN');
    }

    // Re-fetch admin to pick up deactivation that happened after token was issued
    const admin = await Admin.findById(decoded.id).select('-password');

    if (!admin) {
      return ApiResponse.error(res, 401, 'Administrator account not found.', 'ADMIN_NOT_FOUND');
    }

    if (!admin.isActive) {
      return ApiResponse.error(res, 403, 'Your account has been deactivated.', 'ACCOUNT_DEACTIVATED');
    }

    req.admin = admin;
    next();
  } catch (err) {
    next(err);
  }
}

module.exports = authenticate;

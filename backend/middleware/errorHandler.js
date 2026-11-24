'use strict';
const ApiResponse = require('../utils/ApiResponse');

/**
 * Centralised Express error handler.
 * Must be registered LAST in the middleware chain (app.use(errorHandler)).
 *
 * Never leaks stack traces or internal details to the client in production.
 */
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  const isDev = process.env.NODE_ENV === 'development';

  // Log the error server-side always
  console.error(`[ERROR] ${req.method} ${req.originalUrl}`, err);

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message,
    }));
    return ApiResponse.error(res, 422, 'Validation failed.', 'VALIDATION_ERROR', errors);
  }

  // Mongoose cast error (e.g. invalid ObjectId in URL param)
  if (err.name === 'CastError') {
    return ApiResponse.error(res, 400, 'Invalid ID format.', 'INVALID_ID');
  }

  // MongoDB duplicate key
  if (err.code === 11000) {
    // Specific messages are handled in service layer; this is the fallback
    return ApiResponse.error(res, 409, 'A duplicate record already exists.', 'DUPLICATE_KEY');
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    return ApiResponse.error(res, 401, 'Invalid token.', 'INVALID_TOKEN');
  }
  if (err.name === 'TokenExpiredError') {
    return ApiResponse.error(res, 401, 'Token has expired. Please log in again.', 'TOKEN_EXPIRED');
  }

  // Known operational errors (thrown intentionally with statusCode)
  if (err.isOperational) {
    return ApiResponse.error(res, err.statusCode || 400, err.message, err.code || null);
  }

  // Unknown / programmer errors — hide details in production
  return ApiResponse.error(
    res,
    500,
    isDev ? err.message : 'An unexpected error occurred. Please try again later.',
    'INTERNAL_SERVER_ERROR',
    isDev ? err.stack : undefined
  );
}

/**
 * Creates an operational error (expected business / client error).
 * Thrown from service layer and caught by errorHandler.
 *
 * @param {string} message
 * @param {number} statusCode
 * @param {string} [code]
 * @returns {Error}
 */
function createError(message, statusCode = 400, code = null) {
  const err = new Error(message);
  err.statusCode = statusCode;
  err.code = code;
  err.isOperational = true;
  return err;
}

module.exports = { errorHandler, createError };

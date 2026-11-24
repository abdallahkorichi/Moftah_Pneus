'use strict';
const rateLimit = require('express-rate-limit');
const ApiResponse = require('../utils/ApiResponse');

/**
 * Shared rate-limit response handler.
 */
function rateLimitHandler(req, res) {
  return ApiResponse.error(
    res,
    429,
    'Too many requests. Please wait a moment and try again.',
    'RATE_LIMIT_EXCEEDED'
  );
}

/**
 * Login endpoint limiter:
 * Maximum 10 attempts per 15 minutes per IP.
 */
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  handler: rateLimitHandler,
  skipSuccessfulRequests: false,
});

/**
 * Public registration endpoint limiter:
 * Maximum 20 submissions per 15 minutes per IP.
 * Protects against automated form spam.
 */
const registrationLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  handler: rateLimitHandler,
});

/**
 * General API limiter applied globally:
 * Maximum 200 requests per 15 minutes per IP.
 */
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  handler: rateLimitHandler,
});

module.exports = { loginLimiter, registrationLimiter, globalLimiter };

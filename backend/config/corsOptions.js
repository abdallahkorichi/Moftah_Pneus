'use strict';

/**
 * Builds the CORS options object from environment variables.
 * In production, only the declared CORS_ORIGIN is allowed.
 */
function getCorsOptions() {
  const allowedOrigin = process.env.CORS_ORIGIN || 'http://localhost:5173';

  return {
    origin: allowedOrigin,
    credentials: true, // allow cookies
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  };
}

module.exports = getCorsOptions;

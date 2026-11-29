'use strict';

/**
 * Builds CORS options from environment variables.
 * Supports comma-separated CORS_ORIGIN values and Render's RENDER_EXTERNAL_URL
 * so both single-service and decoupled deployments work seamlessly.
 */
function getCorsOptions() {
  const rawOrigins = [
    ...(process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',') : []),
    process.env.RENDER_EXTERNAL_URL,
  ]
    .map((o) => o && o.trim().replace(/\/$/, ''))
    .filter(Boolean);

  if (rawOrigins.length === 0) {
    rawOrigins.push('http://localhost:5173');
  }

  return {
    origin(origin, callback) {
      // Allow same-origin requests with no Origin header (curl, server health checks, SSR)
      if (!origin) return callback(null, true);
      const cleanOrigin = origin.replace(/\/$/, '');
      if (rawOrigins.includes(cleanOrigin)) {
        return callback(null, true);
      }
      return callback(new Error(`CORS policy blocked origin: ${origin}`));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  };
}

module.exports = getCorsOptions;

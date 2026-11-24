'use strict';
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const morgan = require('morgan');

const getCorsOptions = require('./config/corsOptions');
const { globalLimiter } = require('./middleware/rateLimiter');
const { errorHandler } = require('./middleware/errorHandler');

// ─── Route modules (populated phase by phase) ─────────────────────────────
const publicRoutes = require('./routes/public');
const authRoutes = require('./routes/auth');
const adminRoutes = require('./routes/admin');

const app = express();

// ─── Trust proxy (Render, Railway, etc.) ──────────────────────────────────
app.set('trust proxy', 1);

// ─── Core middleware ────────────────────────────────────────────────────────
app.use(cors(getCorsOptions()));
app.use(express.json({ limit: '10kb' })); // limit body size
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());

if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// ─── Global rate limit ──────────────────────────────────────────────────────
app.use(globalLimiter);

// ─── Routes ────────────────────────────────────────────────────────────────
app.use('/api', publicRoutes);
app.use('/api/admin/auth', authRoutes);
app.use('/api/admin', adminRoutes);

// ─── Health check ───────────────────────────────────────────────────────────
app.get('/health', (req, res) => {
  res.json({ success: true, message: 'Server is running', timestamp: new Date().toISOString() });
});

// ─── 404 handler ────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found', code: 'NOT_FOUND' });
});

// ─── Centralised error handler (must be last) ───────────────────────────────
app.use(errorHandler);

module.exports = app;

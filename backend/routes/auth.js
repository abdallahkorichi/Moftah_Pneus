'use strict';
const express = require('express');
const router = express.Router();

const { login, logout, me } = require('../controllers/authController');
const authenticate = require('../middleware/authenticate');
const validate = require('../middleware/validate');
const { loginLimiter } = require('../middleware/rateLimiter');
const { loginRules } = require('../validators/auth');

// POST /api/admin/auth/login
router.post('/login', loginLimiter, loginRules, validate, login);

// POST /api/admin/auth/logout
router.post('/logout', logout);

// GET /api/admin/auth/me  — requires valid session
router.get('/me', authenticate, me);

module.exports = router;

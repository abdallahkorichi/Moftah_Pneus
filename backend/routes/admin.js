'use strict';
const express = require('express');
const router = express.Router();

const authenticate = require('../middleware/authenticate');
const dashboardRoutes = require('./admin/dashboard');
const tyreRoutes = require('./admin/tyres');
const periodRoutes = require('./admin/periods');
const registrationRoutes = require('./admin/registrations');
const userRoutes = require('./admin/users');

/*
 * All admin routes mounted under /api/admin/* require authentication.
 */
router.use(authenticate);

router.get('/health', (req, res) => {
  res.json({ success: true, message: 'Admin API is reachable', admin: req.admin.email });
});

// ─── Sub-routers ─────────────────────────────────────────────────────────────
router.use('/dashboard', dashboardRoutes);
router.use('/tyres', tyreRoutes);
router.use('/periods', periodRoutes);
router.use('/registrations', registrationRoutes);
router.use('/users', userRoutes);

module.exports = router;

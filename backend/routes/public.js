'use strict';
const express = require('express');
const router = express.Router();

const {
  getPublicTyres,
  getPublicTyreById,
} = require('../controllers/tyreController');
const { getPublicPeriodStatus } = require('../controllers/periodController');
const { submitRegistration } = require('../controllers/registrationController');
const { getPublicSettings } = require('../controllers/settingsController');
const validate = require('../middleware/validate');
const { registrationLimiter } = require('../middleware/rateLimiter');
const { tyreQueryRules } = require('../validators/tyre');
const { publicRegistrationRules } = require('../validators/registration');

// ─── Public Tyre Catalogue ───────────────────────────────────────────────────
// GET /api/tyres — supports ?width= &aspectRatio= &rimDiameter= &search= &brand=
router.get('/tyres', tyreQueryRules, validate, getPublicTyres);
// GET /api/tyres/:id — single available tyre
router.get('/tyres/:id', getPublicTyreById);

// ─── Public Period Status ────────────────────────────────────────────────────
// GET /api/periods/current — minimal status (no customer data)
router.get('/periods/current', getPublicPeriodStatus);

// ─── Public Site Settings (Footer hours, location, email, phone) ────────────
// GET /api/settings
router.get('/settings', getPublicSettings);

// ─── Public Customer Registration ────────────────────────────────────────────
// POST /api/registrations — rate-limited, validated, duplicate-checked
router.post(
  '/registrations',
  registrationLimiter,
  publicRegistrationRules,
  validate,
  submitRegistration
);

module.exports = router;

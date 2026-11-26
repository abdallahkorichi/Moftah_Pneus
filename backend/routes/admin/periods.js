'use strict';
const express = require('express');
const router = express.Router();

const {
  getAllPeriods,
  getCurrentActivePeriod,
  openPeriod,
  closePeriod,
  getPeriodRegistrations,
  deletePeriod,
} = require('../../controllers/periodController');
const validate = require('../../middleware/validate');
const { openPeriodRules } = require('../../validators/period');

router.get('/', getAllPeriods);
router.get('/current', getCurrentActivePeriod);
router.post('/', openPeriodRules, validate, openPeriod);
router.post('/:id/close', closePeriod);
router.get('/:id/registrations', getPeriodRegistrations);
router.delete('/:id', deletePeriod);

module.exports = router;

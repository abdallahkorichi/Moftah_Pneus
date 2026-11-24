'use strict';
const express = require('express');
const router = express.Router();

const {
  getAdminRegistrations,
  getRegistrationById,
  updateRegistration,
} = require('../../controllers/registrationController');
const validate = require('../../middleware/validate');
const {
  updateRegistrationRules,
  registrationQueryRules,
} = require('../../validators/registration');

router.get('/', registrationQueryRules, validate, getAdminRegistrations);
router.get('/:id', getRegistrationById);
router.patch('/:id', updateRegistrationRules, validate, updateRegistration);

module.exports = router;

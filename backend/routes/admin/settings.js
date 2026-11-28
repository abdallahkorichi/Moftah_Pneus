'use strict';
const express = require('express');
const router = express.Router();

const { getAdminSettings, updateAdminSettings } = require('../../controllers/settingsController');
const validate = require('../../middleware/validate');
const { updateSettingsRules } = require('../../validators/settings');

router.get('/', getAdminSettings);
router.patch('/', updateSettingsRules, validate, updateAdminSettings);

module.exports = router;

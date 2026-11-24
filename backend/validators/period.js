'use strict';
const { body } = require('express-validator');

const openPeriodRules = [
  body('name')
    .trim()
    .notEmpty().withMessage('Period name is required.')
    .isLength({ max: 120 }).withMessage('Period name cannot exceed 120 characters.'),
];

module.exports = { openPeriodRules };

'use strict';
const { body } = require('express-validator');

const TIME_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/;

const updateSettingsRules = [
  body('locationAddress')
    .optional()
    .trim()
    .notEmpty().withMessage('Location address cannot be empty.')
    .isLength({ max: 250 }).withMessage('Location address cannot exceed 250 characters.'),

  body('mapsUrl')
    .optional({ values: 'falsy' })
    .trim()
    .isURL({ protocols: ['http', 'https'], require_protocol: true })
    .withMessage('Maps URL must be a valid http(s) URL.'),

  body('mapsEmbedUrl')
    .optional({ values: 'falsy' })
    .trim()
    .isURL({ protocols: ['http', 'https'], require_protocol: true })
    .withMessage('Maps Embed URL must be a valid http(s) URL.'),

  body('workingDays')
    .optional()
    .trim()
    .notEmpty().withMessage('Working days cannot be empty.')
    .isLength({ max: 100 }).withMessage('Working days cannot exceed 100 characters.'),

  body('openingTime')
    .optional()
    .trim()
    .matches(TIME_REGEX).withMessage('Opening time must be in HH:MM format (e.g. 08:30).'),

  body('closingTime')
    .optional()
    .trim()
    .matches(TIME_REGEX).withMessage('Closing time must be in HH:MM format (e.g. 17:00).'),

  body('ownerPhone')
    .optional()
    .trim()
    .notEmpty().withMessage('Owner phone cannot be empty.')
    .isLength({ max: 40 }).withMessage('Owner phone cannot exceed 40 characters.'),

  body('ownerEmail')
    .optional()
    .trim()
    .isEmail().withMessage('Please provide a valid email address.')
    .normalizeEmail(),
];

module.exports = { updateSettingsRules };

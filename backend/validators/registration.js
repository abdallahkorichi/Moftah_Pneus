'use strict';
const { body, query } = require('express-validator');
const { isValidMatricule, normalizeMatricule } = require('../utils/normalizeMatricule');

/**
 * Algerian phone number validator.
 * Accepts formats:
 *   - 05XXXXXXXX, 06XXXXXXXX, 07XXXXXXXX (10 digits)
 *   - +2135XXXXXXXX, +2136XXXXXXXX, +2137XXXXXXXX
 *   - 002135XXXXXXXX...
 */
const ALGERIAN_PHONE_REGEX = /^(?:\+213|00213|0)(?:5|6|7)[0-9]{8}$/;

const publicRegistrationRules = [
  body('fullName')
    .trim()
    .notEmpty().withMessage('Full name is required.')
    .isLength({ min: 2, max: 120 }).withMessage('Full name must be between 2 and 120 characters.'),

  body('vehicleRegistration')
    .trim()
    .notEmpty().withMessage('Vehicle registration number (matricule) is required.')
    .custom((val) => {
      const normalized = normalizeMatricule(val);
      if (!isValidMatricule(normalized)) {
        throw new Error('Please provide a valid vehicle registration number.');
      }
      return true;
    }),

  body('phoneNumber')
    .trim()
    .notEmpty().withMessage('Phone number is required.')
    .custom((val) => {
      // Strip spaces or dashes for clean regex checking
      const cleaned = val.replace(/[\s\-.]/g, '');
      if (!ALGERIAN_PHONE_REGEX.test(cleaned)) {
        throw new Error('Please enter a valid Algerian phone number (e.g. 0551234567, 0661234567, 0771234567).');
      }
      return true;
    }),

  body('tyreId')
    .trim()
    .notEmpty().withMessage('Selected tyre model is required.')
    .isMongoId().withMessage('Invalid tyre model reference.'),

  body('quantity')
    .optional()
    .isInt({ min: 1, max: 2 }).withMessage('Quantity must be 1 or 2.')
    .toInt(),
];

const updateRegistrationRules = [
  body('fullName')
    .optional()
    .trim()
    .notEmpty().withMessage('Full name cannot be empty.')
    .isLength({ min: 2, max: 120 }).withMessage('Full name must be between 2 and 120 characters.'),

  body('vehicleRegistration')
    .optional()
    .trim()
    .notEmpty().withMessage('Vehicle registration number cannot be empty.')
    .custom((val) => {
      const normalized = normalizeMatricule(val);
      if (!isValidMatricule(normalized)) {
        throw new Error('Please provide a valid vehicle registration number.');
      }
      return true;
    }),

  body('phoneNumber')
    .optional()
    .trim()
    .notEmpty().withMessage('Phone number cannot be empty.')
    .custom((val) => {
      const cleaned = val.replace(/[\s\-.]/g, '');
      if (!ALGERIAN_PHONE_REGEX.test(cleaned)) {
        throw new Error('Please enter a valid Algerian phone number (e.g. 0551234567).');
      }
      return true;
    }),

  body('tyreId')
    .optional()
    .trim()
    .isMongoId().withMessage('Invalid tyre model reference.'),
];

const registrationQueryRules = [
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1 }).toInt(),
  query('sort').optional().isIn(['registeredAt', 'fullName', 'vehicleRegistration']),
  query('order').optional().isIn(['asc', 'desc']),
  query('period').optional().isMongoId(),
  query('tyre').optional().isMongoId(),
  query('search').optional().trim(),
  query('name').optional().trim(),
  query('matricule').optional().trim(),
  query('phone').optional().trim(),
];

module.exports = {
  publicRegistrationRules,
  updateRegistrationRules,
  registrationQueryRules,
  ALGERIAN_PHONE_REGEX,
};

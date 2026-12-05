'use strict';
const { body, query } = require('express-validator');

const emptyToNull = (val) => (val === '' || val === null || val === undefined ? null : val);

const createTyreRules = [
  body('brand')
    .trim()
    .notEmpty().withMessage('Brand is required.')
    .isLength({ max: 80 }).withMessage('Brand cannot exceed 80 characters.'),

  body('model')
    .trim()
    .notEmpty().withMessage('Model is required.')
    .isLength({ max: 100 }).withMessage('Model cannot exceed 100 characters.'),

  body('width')
    .notEmpty().withMessage('Width (Largeur) is required.')
    .isInt({ min: 100, max: 405 }).withMessage('Width must be an integer between 100 and 405 mm.')
    .toInt(),

  body('aspectRatio')
    .customSanitizer(emptyToNull)
    .optional({ values: 'null' })
    .isInt({ min: 25, max: 95 }).withMessage('Aspect ratio must be an integer between 25 and 95.')
    .toInt(),

  body('rimDiameter')
    .notEmpty().withMessage('Rim diameter (Diamètre) is required.')
    .isInt({ min: 10, max: 26 }).withMessage('Rim diameter must be an integer between 10 and 26 inches.')
    .toInt(),

  body('rimType')
    .optional()
    .isIn(['R', 'C']).withMessage('Rim type must be R or C.'),

  body('quantity')
    .notEmpty().withMessage('Quantity is required.')
    .isInt({ min: 0 }).withMessage('Quantity must be an integer of 0 or greater.')
    .toInt(),

  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 }).withMessage('Description cannot exceed 500 characters.'),

  body('isAvailable')
    .optional()
    .isBoolean().withMessage('isAvailable must be a boolean.')
    .toBoolean(),
];

const updateTyreRules = [
  body('brand')
    .optional()
    .trim()
    .notEmpty().withMessage('Brand cannot be empty.')
    .isLength({ max: 80 }).withMessage('Brand cannot exceed 80 characters.'),

  body('model')
    .optional()
    .trim()
    .notEmpty().withMessage('Model cannot be empty.')
    .isLength({ max: 100 }).withMessage('Model cannot exceed 100 characters.'),

  body('width')
    .optional()
    .isInt({ min: 100, max: 405 }).withMessage('Width must be an integer between 100 and 405 mm.')
    .toInt(),

  body('aspectRatio')
    .customSanitizer(emptyToNull)
    .optional({ values: 'null' })
    .isInt({ min: 25, max: 95 }).withMessage('Aspect ratio must be an integer between 25 and 95.')
    .toInt(),

  body('rimDiameter')
    .optional()
    .isInt({ min: 10, max: 26 }).withMessage('Rim diameter must be an integer between 10 and 26 inches.')
    .toInt(),

  body('rimType')
    .optional()
    .isIn(['R', 'C']).withMessage('Rim type must be R or C.'),

  body('quantity')
    .optional()
    .isInt({ min: 0 }).withMessage('Quantity must be an integer of 0 or greater.')
    .toInt(),

  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 }).withMessage('Description cannot exceed 500 characters.'),

  body('isAvailable')
    .optional()
    .isBoolean().withMessage('isAvailable must be a boolean.')
    .toBoolean(),
];

const tyreQueryRules = [
  query('width').optional().isInt({ min: 100, max: 405 }).toInt(),
  query('aspectRatio').optional().isInt({ min: 25, max: 95 }).toInt(),
  query('rimDiameter').optional().isInt({ min: 10, max: 26 }).toInt(),
  query('rimType').optional().isIn(['R', 'C']),
  query('brand').optional().trim(),
  query('search').optional().trim(),
];

module.exports = { createTyreRules, updateTyreRules, tyreQueryRules };

'use strict';
const { body } = require('express-validator');

const createUserRules = [
  body('fullName')
    .trim()
    .notEmpty().withMessage('Full name is required.')
    .isLength({ min: 2, max: 100 }).withMessage('Full name must be between 2 and 100 characters.'),

  body('email')
    .trim()
    .notEmpty().withMessage('Email is required.')
    .isEmail().withMessage('Please provide a valid email address.')
    .normalizeEmail(),

  body('password')
    .notEmpty().withMessage('Password is required.')
    .isLength({ min: 8 }).withMessage('Password must be at least 8 characters long.'),

  body('role')
    .optional()
    .isIn(['owner', 'admin']).withMessage('Role must be either "owner" or "admin".'),
];

const updateUserRules = [
  body('fullName')
    .optional()
    .trim()
    .notEmpty().withMessage('Full name cannot be empty.')
    .isLength({ min: 2, max: 100 }).withMessage('Full name must be between 2 and 100 characters.'),

  body('email')
    .optional()
    .trim()
    .isEmail().withMessage('Please provide a valid email address.')
    .normalizeEmail(),

  body('password')
    .optional()
    .isLength({ min: 8 }).withMessage('Password must be at least 8 characters long.'),

  body('role')
    .optional()
    .isIn(['owner', 'admin']).withMessage('Role must be either "owner" or "admin".'),
];

const updateStatusRules = [
  body('isActive')
    .notEmpty().withMessage('isActive is required.')
    .isBoolean().withMessage('isActive must be a boolean.')
    .toBoolean(),
];

module.exports = {
  createUserRules,
  updateUserRules,
  updateStatusRules,
};

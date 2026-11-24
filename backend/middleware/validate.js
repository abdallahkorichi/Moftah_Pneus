'use strict';
const { validationResult } = require('express-validator');
const ApiResponse = require('../utils/ApiResponse');

/**
 * Express middleware that reads the result of express-validator chains
 * and short-circuits the request with a 422 if any errors exist.
 *
 * Place this AFTER the validation chain array in the route definition:
 *   router.post('/path', [...validationRules], validate, controller);
 */
function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return ApiResponse.error(
      res,
      422,
      'Validation failed. Please check the submitted data.',
      'VALIDATION_ERROR',
      errors.array().map((e) => ({ field: e.path, message: e.msg }))
    );
  }
  next();
}

module.exports = validate;

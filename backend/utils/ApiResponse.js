'use strict';

/**
 * Standardised API response helpers.
 *
 * All endpoints must use these to ensure a consistent envelope:
 *   { success: true,  message: "...", data: {...} }
 *   { success: false, message: "...", code: "ERROR_CODE" }
 */
class ApiResponse {
  /**
   * @param {import('express').Response} res
   * @param {number} statusCode
   * @param {string} message
   * @param {*} [data]
   */
  static success(res, statusCode = 200, message = 'OK', data = null) {
    const body = { success: true, message };
    if (data !== null) body.data = data;
    return res.status(statusCode).json(body);
  }

  /**
   * @param {import('express').Response} res
   * @param {number} statusCode
   * @param {string} message
   * @param {string} [code]   Machine-readable error code (e.g. "DUPLICATE_REGISTRATION")
   * @param {*}      [errors] Validation error details
   */
  static error(res, statusCode = 500, message = 'Internal Server Error', code = null, errors = null) {
    const body = { success: false, message };
    if (code) body.code = code;
    if (errors) body.errors = errors;
    return res.status(statusCode).json(body);
  }
}

module.exports = ApiResponse;

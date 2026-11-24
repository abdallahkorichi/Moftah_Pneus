'use strict';
const registrationService = require('../services/registrationService');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');

// ─── Public Endpoint ─────────────────────────────────────────────────────────
const submitRegistration = asyncHandler(async (req, res) => {
  await registrationService.submitRegistration(req.body);

  // Return success message without exposing internal customer IDs or database fields
  return ApiResponse.success(
    res,
    201,
    'Your registration was successful. Our team will contact you.'
  );
});

// ─── Admin Endpoints ─────────────────────────────────────────────────────────
const getAdminRegistrations = asyncHandler(async (req, res) => {
  const result = await registrationService.getAdminRegistrations(req.query);
  return ApiResponse.success(res, 200, 'Customer registrations list.', result);
});

const getRegistrationById = asyncHandler(async (req, res) => {
  const registration = await registrationService.getRegistrationById(req.params.id);
  return ApiResponse.success(res, 200, 'Registration details.', registration);
});

const updateRegistration = asyncHandler(async (req, res) => {
  const updated = await registrationService.updateRegistration(
    req.params.id,
    req.body,
    req.admin._id
  );
  return ApiResponse.success(res, 200, 'Registration updated successfully.', updated);
});

module.exports = {
  submitRegistration,
  getAdminRegistrations,
  getRegistrationById,
  updateRegistration,
};

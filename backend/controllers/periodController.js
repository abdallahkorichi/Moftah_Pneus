'use strict';
const periodService = require('../services/periodService');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');

// ─── Public Endpoint ──────────────────────────────────────────────────────────
const getPublicPeriodStatus = asyncHandler(async (req, res) => {
  const status = await periodService.getPublicActivePeriod();
  return ApiResponse.success(res, 200, 'Current registration availability status.', status);
});

// ─── Admin Endpoints ──────────────────────────────────────────────────────────
const getAllPeriods = asyncHandler(async (req, res) => {
  const periods = await periodService.getAllPeriods();
  return ApiResponse.success(res, 200, 'Registration periods list.', periods);
});

const getCurrentActivePeriod = asyncHandler(async (req, res) => {
  const period = await periodService.getCurrentActivePeriod();
  return ApiResponse.success(res, 200, 'Active registration period.', period);
});

const openPeriod = asyncHandler(async (req, res) => {
  const period = await periodService.openPeriod(req.body.name, req.admin._id);
  return ApiResponse.success(res, 201, 'Registration period opened successfully.', period);
});

const closePeriod = asyncHandler(async (req, res) => {
  const period = await periodService.closePeriod(req.params.id, req.admin._id);
  return ApiResponse.success(res, 200, 'Registration period closed successfully.', period);
});

const getPeriodRegistrations = asyncHandler(async (req, res) => {
  const data = await periodService.getPeriodRegistrations(req.params.id, req.query);
  return ApiResponse.success(res, 200, 'Period registrations archive.', data);
});

const deletePeriod = asyncHandler(async (req, res) => {
  const result = await periodService.deletePeriod(req.params.id, req.admin._id);
  return ApiResponse.success(res, 200, `Archive supprimée avec ${result.deletedRegistrations} inscription(s).`, result);
});

module.exports = {
  getPublicPeriodStatus,
  getAllPeriods,
  getCurrentActivePeriod,
  openPeriod,
  closePeriod,
  getPeriodRegistrations,
  deletePeriod,
};

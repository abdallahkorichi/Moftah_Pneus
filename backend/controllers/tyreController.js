'use strict';
const tyreService = require('../services/tyreService');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');

// ─── Public Endpoints ────────────────────────────────────────────────────────
const getPublicTyres = asyncHandler(async (req, res) => {
  const tyres = await tyreService.getPublicTyres(req.query);
  return ApiResponse.success(res, 200, 'Available tyre catalogue.', tyres);
});

const getPublicTyreById = asyncHandler(async (req, res) => {
  const tyre = await tyreService.getTyreById(req.params.id, true);
  return ApiResponse.success(res, 200, 'Tyre details.', tyre);
});

// ─── Admin Endpoints ─────────────────────────────────────────────────────────
const getAdminTyres = asyncHandler(async (req, res) => {
  const tyres = await tyreService.getAdminTyres(req.query);
  return ApiResponse.success(res, 200, 'All tyre models.', tyres);
});

const createTyre = asyncHandler(async (req, res) => {
  const tyre = await tyreService.createTyre(req.body, req.admin._id);
  return ApiResponse.success(res, 201, 'Tyre model created successfully.', tyre);
});

const updateTyre = asyncHandler(async (req, res) => {
  const tyre = await tyreService.updateTyre(req.params.id, req.body, req.admin._id);
  return ApiResponse.success(res, 200, 'Tyre model updated successfully.', tyre);
});

// Soft delete (hides from public catalogue but keeps data)
const deleteTyre = asyncHandler(async (req, res) => {
  await tyreService.softDeleteTyre(req.params.id, req.admin._id);
  return ApiResponse.success(res, 200, 'Tyre removed from public catalogue.');
});

// Hard delete (permanently deletes from DB – only if no registrations)
const hardDeleteTyre = asyncHandler(async (req, res) => {
  await tyreService.hardDeleteTyre(req.params.id, req.admin._id);
  return ApiResponse.success(res, 200, 'Tyre permanently deleted.');
});

module.exports = {
  getPublicTyres,
  getPublicTyreById,
  getAdminTyres,
  createTyre,
  updateTyre,
  deleteTyre,
  hardDeleteTyre,
};

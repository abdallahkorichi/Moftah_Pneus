'use strict';
const settingsService = require('../services/settingsService');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');

const getPublicSettings = asyncHandler(async (req, res) => {
  const settings = await settingsService.getSettings();
  return ApiResponse.success(res, 200, 'Public site settings.', settings);
});

const getAdminSettings = asyncHandler(async (req, res) => {
  const settings = await settingsService.getSettings();
  return ApiResponse.success(res, 200, 'Site settings.', settings);
});

const updateAdminSettings = asyncHandler(async (req, res) => {
  const settings = await settingsService.updateSettings(req.body, req.admin._id);
  return ApiResponse.success(res, 200, 'Settings updated successfully.', settings);
});

module.exports = {
  getPublicSettings,
  getAdminSettings,
  updateAdminSettings,
};

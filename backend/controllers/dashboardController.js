'use strict';
const dashboardService = require('../services/dashboardService');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');

const getDashboardStats = asyncHandler(async (req, res) => {
  const stats = await dashboardService.getDashboardStats();
  return ApiResponse.success(res, 200, 'Dashboard overview statistics.', stats);
});

module.exports = { getDashboardStats };

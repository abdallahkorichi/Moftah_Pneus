'use strict';
const userService = require('../services/userService');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');

const listUsers = asyncHandler(async (req, res) => {
  const users = await userService.listUsers();
  return ApiResponse.success(res, 200, 'Administrators list.', users);
});

const createUser = asyncHandler(async (req, res) => {
  const user = await userService.createUser(req.body, req.admin._id);
  return ApiResponse.success(res, 201, 'Administrator created successfully.', user);
});

const updateUser = asyncHandler(async (req, res) => {
  const user = await userService.updateUser(req.params.id, req.body, req.admin._id);
  return ApiResponse.success(res, 200, 'Administrator updated successfully.', user);
});

const updateUserStatus = asyncHandler(async (req, res) => {
  const user = await userService.updateUserStatus(req.params.id, req.body.isActive, req.admin._id);
  const statusStr = user.isActive ? 'activated' : 'deactivated';
  return ApiResponse.success(res, 200, `Administrator ${statusStr} successfully.`, user);
});

const deleteUser = asyncHandler(async (req, res) => {
  await userService.deleteUser(req.params.id, req.admin._id);
  return ApiResponse.success(res, 200, 'Administrator account permanently deleted.');
});

module.exports = {
  listUsers,
  createUser,
  updateUser,
  updateUserStatus,
  deleteUser,
};

'use strict';
const authService = require('../services/authService');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');

/**
 * Builds the cookie options from environment.
 * Secure:true requires HTTPS — set COOKIE_SECURE=true in production.
 */
function cookieOptions() {
  const isSecure = process.env.COOKIE_SECURE === 'true';
  return {
    httpOnly: true,                                          // not accessible via JS
    secure: isSecure,                                        // HTTPS only in production
    sameSite: process.env.COOKIE_SAMESITE || 'lax',          // CSRF protection (use 'none' for cross-domain)
    maxAge: 8 * 60 * 60 * 1000,                              // 8 hours in ms
    path: '/',
  };
}

/**
 * POST /api/admin/auth/login
 */
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const { admin, token } = await authService.login(email, password);

  // Write HttpOnly cookie — token never exposed in response body
  res.cookie('token', token, cookieOptions());

  await authService.logAuthEvent('LOGIN_SUCCESS', admin._id, { email: admin.email });

  return ApiResponse.success(res, 200, 'Login successful.', {
    fullName: admin.fullName,
    email: admin.email,
    role: admin.role,
  });
});

/**
 * POST /api/admin/auth/logout
 */
const logout = asyncHandler(async (req, res) => {
  const opts = cookieOptions();
  res.clearCookie('token', {
    httpOnly: opts.httpOnly,
    secure: opts.secure,
    sameSite: opts.sameSite,
    path: opts.path,
  });
  return ApiResponse.success(res, 200, 'Logged out successfully.');
});

/**
 * GET /api/admin/auth/me
 * Returns the currently authenticated admin's profile.
 * req.admin is attached by the authenticate middleware.
 */
const me = asyncHandler(async (req, res) => {
  return ApiResponse.success(res, 200, 'Current administrator.', {
    _id: req.admin._id,
    fullName: req.admin.fullName,
    email: req.admin.email,
    role: req.admin.role,
    isActive: req.admin.isActive,
    createdAt: req.admin.createdAt,
  });
});

module.exports = { login, logout, me };

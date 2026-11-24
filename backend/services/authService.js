'use strict';
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const ActivityLog = require('../models/ActivityLog');
const { createError } = require('../middleware/errorHandler');

/**
 * Attempts to authenticate an admin with email + password.
 * Returns a signed JWT string on success.
 * Throws an operational error on any failure (generic message to avoid enumeration).
 *
 * @param {string} email
 * @param {string} password
 * @returns {{ admin: object, token: string }}
 */
async function login(email, password) {
  // Fetch admin including the password field (select:false by default)
  const admin = await Admin.findOne({ email: email.toLowerCase().trim() }).select('+password');

  // Generic message — do NOT reveal whether the email exists
  const INVALID = createError('Invalid email or password.', 401, 'INVALID_CREDENTIALS');

  if (!admin) throw INVALID;

  const passwordMatch = await bcrypt.compare(password, admin.password);
  if (!passwordMatch) throw INVALID;

  // Check active status AFTER password verification to avoid timing-based enumeration
  if (!admin.isActive) {
    throw createError('Your account has been deactivated. Please contact the owner.', 403, 'ACCOUNT_DEACTIVATED');
  }

  const token = jwt.sign(
    { id: admin._id, role: admin.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
  );

  // Strip password before returning
  const adminObj = admin.toObject();
  delete adminObj.password;

  return { admin: adminObj, token };
}

/**
 * Logs an activity for auth-related events.
 * Does not throw — logging failures must never break the auth flow.
 */
async function logAuthEvent(action, adminId, details = {}) {
  try {
    await ActivityLog.create({
      admin: adminId || null,
      action,
      targetType: 'Admin',
      targetId: adminId || null,
      details,
    });
  } catch (err) {
    console.error('[AuthService] Failed to write activity log:', err.message);
  }
}

module.exports = { login, logAuthEvent };

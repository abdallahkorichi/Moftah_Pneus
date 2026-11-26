'use strict';
const bcrypt = require('bcryptjs');
const Admin = require('../models/Admin');
const ActivityLog = require('../models/ActivityLog');
const { createError } = require('../middleware/errorHandler');

/**
 * Returns all administrators (excluding passwords).
 */
async function listUsers() {
  return Admin.find().select('-password').sort({ createdAt: -1 });
}

/**
 * Creates a new administrator account (owner-only action).
 */
async function createUser({ fullName, email, password, role = 'admin' }, currentAdminId) {
  const existing = await Admin.findOne({ email: email.toLowerCase().trim() });
  if (existing) {
    throw createError('An administrator with this email already exists.', 409, 'EMAIL_EXISTS');
  }

  const hashedPassword = await bcrypt.hash(password, 12);

  const admin = await Admin.create({
    fullName: fullName.trim(),
    email: email.toLowerCase().trim(),
    password: hashedPassword,
    role,
    isActive: true,
  });

  await ActivityLog.create({
    admin: currentAdminId,
    action: 'ADMIN_CREATED',
    targetType: 'Admin',
    targetId: admin._id,
    details: { fullName: admin.fullName, email: admin.email, role: admin.role },
  }).catch((err) => console.error('[UserService] ActivityLog error:', err.message));

  const adminObj = admin.toObject();
  delete adminObj.password;
  return adminObj;
}

/**
 * Updates an administrator account.
 */
async function updateUser(id, updates = {}, currentAdminId) {
  const admin = await Admin.findById(id);
  if (!admin) {
    throw createError('Administrator account not found.', 404, 'ADMIN_NOT_FOUND');
  }

  if (updates.email && updates.email.toLowerCase() !== admin.email) {
    const existing = await Admin.findOne({ email: updates.email.toLowerCase().trim() });
    if (existing && existing._id.toString() !== admin._id.toString()) {
      throw createError('This email is already in use by another administrator.', 409, 'EMAIL_EXISTS');
    }
    admin.email = updates.email.toLowerCase().trim();
  }

  if (updates.fullName) {
    admin.fullName = updates.fullName.trim();
  }

  if (updates.password) {
    admin.password = await bcrypt.hash(updates.password, 12);
  }

  if (updates.role) {
    admin.role = updates.role;
  }

  await admin.save();

  await ActivityLog.create({
    admin: currentAdminId,
    action: 'ADMIN_UPDATED',
    targetType: 'Admin',
    targetId: admin._id,
    details: { fullName: admin.fullName, email: admin.email, role: admin.role },
  }).catch((err) => console.error('[UserService] ActivityLog error:', err.message));

  const adminObj = admin.toObject();
  delete adminObj.password;
  return adminObj;
}

/**
 * Activates or deactivates an administrator account.
 */
async function updateUserStatus(id, isActive, currentAdminId) {
  const admin = await Admin.findById(id);
  if (!admin) {
    throw createError('Administrator account not found.', 404, 'ADMIN_NOT_FOUND');
  }

  if (admin._id.toString() === currentAdminId.toString() && !isActive) {
    throw createError('You cannot deactivate your own administrator account.', 400, 'CANNOT_DEACTIVATE_SELF');
  }

  admin.isActive = isActive;
  await admin.save();

  await ActivityLog.create({
    admin: currentAdminId,
    action: isActive ? 'ADMIN_ACTIVATED' : 'ADMIN_DEACTIVATED',
    targetType: 'Admin',
    targetId: admin._id,
    details: { email: admin.email, isActive },
  }).catch((err) => console.error('[UserService] ActivityLog error:', err.message));

  const adminObj = admin.toObject();
  delete adminObj.password;
  return adminObj;
}

/**
 * Permanently deletes an administrator account (owner-only).
 * Owners cannot delete themselves.
 */
async function deleteUser(id, currentAdminId) {
  const admin = await Admin.findById(id);
  if (!admin) {
    throw createError('Administrator account not found.', 404, 'ADMIN_NOT_FOUND');
  }

  if (admin._id.toString() === currentAdminId.toString()) {
    throw createError('Vous ne pouvez pas supprimer votre propre compte.', 400, 'CANNOT_DELETE_SELF');
  }

  if (admin.role === 'owner') {
    throw createError('Un compte propriétaire ne peut pas être supprimé.', 400, 'CANNOT_DELETE_OWNER');
  }

  await ActivityLog.create({
    admin: currentAdminId,
    action: 'ADMIN_DELETED',
    targetType: 'Admin',
    targetId: admin._id,
    details: { fullName: admin.fullName, email: admin.email, role: admin.role },
  }).catch((err) => console.error('[UserService] ActivityLog error:', err.message));

  await Admin.findByIdAndDelete(id);
}

module.exports = {
  listUsers,
  createUser,
  updateUser,
  updateUserStatus,
  deleteUser,
};

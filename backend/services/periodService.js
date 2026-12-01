'use strict';
const RegistrationPeriod = require('../models/RegistrationPeriod');
const Registration = require('../models/Registration');
const ActivityLog = require('../models/ActivityLog');
const { createError } = require('../middleware/errorHandler');
const { isDuplicateKeyError } = require('../utils/dbErrors');

/**
 * Public endpoint helper: returns minimal non-sensitive status.
 */
async function getPublicActivePeriod() {
  const active = await RegistrationPeriod.findOne({ status: 'active' }).select('name openedAt');
  if (!active) {
    return { isActive: false };
  }
  return {
    isActive: true,
    name: active.name,
    openedAt: active.openedAt,
  };
}

/**
 * Returns the currently active period document or null.
 */
async function getCurrentActivePeriod() {
  return RegistrationPeriod.findOne({ status: 'active' })
    .populate('openedBy', 'fullName email')
    .populate('closedBy', 'fullName email');
}

/**
 * Lists all periods (active and closed), newest first.
 */
async function getAllPeriods() {
  return RegistrationPeriod.find()
    .sort({ createdAt: -1 })
    .populate('openedBy', 'fullName email')
    .populate('closedBy', 'fullName email');
}

/**
 * Opens a new registration period.
 * Strictly enforces that only one period can be active at a time.
 */
async function openPeriod(name, adminId) {
  const existingActive = await RegistrationPeriod.findOne({ status: 'active' });
  if (existingActive) {
    throw createError(
      `A registration period ("${existingActive.name}") is already active. Please close it before opening a new one.`,
      409,
      'ACTIVE_PERIOD_EXISTS'
    );
  }

  try {
    const period = await RegistrationPeriod.create({
      name,
      status: 'active',
      openedAt: new Date(),
      openedBy: adminId,
    });

    await ActivityLog.create({
      admin: adminId,
      action: 'PERIOD_OPENED',
      targetType: 'RegistrationPeriod',
      targetId: period._id,
      details: { name: period.name, openedAt: period.openedAt },
    }).catch((err) => console.error('[PeriodService] ActivityLog error:', err.message));

    return period;
  } catch (err) {
    if (isDuplicateKeyError(err)) {
      throw createError('A registration period is already active.', 409, 'ACTIVE_PERIOD_EXISTS');
    }
    throw err;
  }
}

/**
 * Closes an active registration period.
 */
async function closePeriod(periodId, adminId) {
  const period = await RegistrationPeriod.findById(periodId);
  if (!period) {
    throw createError('Registration period not found.', 404, 'PERIOD_NOT_FOUND');
  }

  if (period.status === 'closed') {
    throw createError('This registration period is already closed.', 400, 'PERIOD_ALREADY_CLOSED');
  }

  period.status = 'closed';
  period.closedAt = new Date();
  period.closedBy = adminId;
  await period.save();

  await ActivityLog.create({
    admin: adminId,
    action: 'PERIOD_CLOSED',
    targetType: 'RegistrationPeriod',
    targetId: period._id,
    details: {
      name: period.name,
      openedAt: period.openedAt,
      closedAt: period.closedAt,
    },
  }).catch((err) => console.error('[PeriodService] ActivityLog error:', err.message));

  return period;
}

/**
 * Retrieves archived registrations for a given period.
 */
async function getPeriodRegistrations(periodId, queryParams = {}) {
  const period = await RegistrationPeriod.findById(periodId);
  if (!period) {
    throw createError('Registration period not found.', 404, 'PERIOD_NOT_FOUND');
  }

  const hasLimit = queryParams.limit !== undefined && queryParams.limit !== '';
  const page = Math.max(1, parseInt(queryParams.page, 10) || 1);
  const limit = hasLimit ? Math.max(1, parseInt(queryParams.limit, 10) || 20) : 0;
  const skip = limit ? (page - 1) * limit : 0;

  const filter = { period: periodId };

  if (queryParams.search) {
    const s = queryParams.search.trim();
    filter.$or = [
      { fullName: new RegExp(s, 'i') },
      { vehicleRegistration: new RegExp(s, 'i') },
      { phoneNumber: new RegExp(s, 'i') },
    ];
  }

  let listQuery = Registration.find(filter)
    .sort({ registeredAt: 1 })
    .populate('tyre', 'brand model dimensions');

  if (limit > 0) {
    listQuery = listQuery.skip(skip).limit(limit);
  }

  const [registrations, total] = await Promise.all([
    listQuery,
    Registration.countDocuments(filter),
  ]);

  return {
    period: {
      _id: period._id,
      name: period.name,
      status: period.status,
      openedAt: period.openedAt,
      closedAt: period.closedAt,
    },
    registrations,
    pagination: {
      total,
      page: limit > 0 ? page : 1,
      limit: limit > 0 ? limit : total,
      pages: limit > 0 ? Math.ceil(total / limit) || 1 : 1,
    },
  };
}

/**
 * Permanently deletes a closed period and all its registrations.
 * Active periods cannot be deleted.
 */
async function deletePeriod(periodId, adminId) {
  const period = await RegistrationPeriod.findById(periodId);
  if (!period) {
    throw createError('Registration period not found.', 404, 'PERIOD_NOT_FOUND');
  }

  if (period.status === 'active') {
    throw createError(
      'Une période active ne peut pas être supprimée. Fermez-la d\'abord.',
      400,
      'CANNOT_DELETE_ACTIVE_PERIOD'
    );
  }

  const regCount = await Registration.countDocuments({ period: periodId });

  await ActivityLog.create({
    admin: adminId,
    action: 'PERIOD_DELETED',
    targetType: 'RegistrationPeriod',
    targetId: period._id,
    details: {
      name: period.name,
      openedAt: period.openedAt,
      closedAt: period.closedAt,
      registrationsDeleted: regCount,
    },
  }).catch((err) => console.error('[PeriodService] ActivityLog error:', err.message));

  // Delete all registrations in this period, then the period itself
  await Registration.deleteMany({ period: periodId });
  await RegistrationPeriod.findByIdAndDelete(periodId);

  return { deletedRegistrations: regCount };
}

module.exports = {
  getPublicActivePeriod,
  getCurrentActivePeriod,
  getAllPeriods,
  openPeriod,
  closePeriod,
  getPeriodRegistrations,
  deletePeriod,
};

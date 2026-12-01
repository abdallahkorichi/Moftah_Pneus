'use strict';
const Registration = require('../models/Registration');
const RegistrationPeriod = require('../models/RegistrationPeriod');
const Tyre = require('../models/Tyre');
const ActivityLog = require('../models/ActivityLog');
const { createError } = require('../middleware/errorHandler');
const { normalizeMatricule } = require('../utils/normalizeMatricule');
const { isDuplicateKeyError } = require('../utils/dbErrors');

/**
 * Submits a new customer registration.
 *
 * Enforces:
 * 1. Active registration period must exist.
 * 2. Selected tyre must exist and be available.
 * 3. Matricule normalized for duplicate check.
 * 4. Compound unique index { period, normalizedRegistration } prevents duplicate
 *    vehicle submissions in the same period (even under concurrent requests).
 * 5. Tyre snapshot is permanently preserved in the registration.
 */
async function submitRegistration({ fullName, vehicleRegistration, phoneNumber, tyreId }) {
  // 1. Check for active period
  const activePeriod = await RegistrationPeriod.findOne({ status: 'active' });
  if (!activePeriod) {
    throw createError(
      'Registrations are not currently open.',
      400,
      'NO_ACTIVE_PERIOD'
    );
  }

  // 2. Validate selected tyre availability
  const tyre = await Tyre.findById(tyreId);
  if (!tyre || !tyre.isAvailable) {
    throw createError(
      'The selected tyre model is no longer available.',
      400,
      'TYRE_UNAVAILABLE'
    );
  }

  // 3. Normalize vehicle registration
  const normalizedRegistration = normalizeMatricule(vehicleRegistration);

  // 4. Pre-check for duplicate within the active period
  const existing = await Registration.findOne({
    period: activePeriod._id,
    normalizedRegistration,
  });

  if (existing) {
    throw createError(
      'This vehicle is already registered for the current registration period.',
      409,
      'DUPLICATE_REGISTRATION'
    );
  }

  // 5. Build immutable tyre snapshot
  const tyreSnapshot = {
    brand: tyre.brand,
    model: tyre.model,
    width: tyre.width,
    aspectRatio: tyre.aspectRatio,
    rimDiameter: tyre.rimDiameter,
    dimensions: tyre.dimensions,
  };

  // 6. Insert record — DB compound unique index guarantees race-condition protection
  try {
    const registration = await Registration.create({
      fullName: fullName.trim(),
      vehicleRegistration: vehicleRegistration.trim(),
      normalizedRegistration,
      phoneNumber: phoneNumber.trim(),
      tyre: tyre._id,
      tyreSnapshot,
      period: activePeriod._id,
      registeredAt: new Date(),
    });

    return registration;
  } catch (err) {
    if (isDuplicateKeyError(err)) {
      throw createError(
        'This vehicle is already registered for the current registration period.',
        409,
        'DUPLICATE_REGISTRATION'
      );
    }
    throw err;
  }
}

/**
 * Lists registrations for administrative management.
 * Default sorting: oldest registrations first (registeredAt: 1).
 */
async function getAdminRegistrations(queryParams = {}) {
  const hasLimit = queryParams.limit !== undefined && queryParams.limit !== '';
  const page = Math.max(1, parseInt(queryParams.page, 10) || 1);
  const limit = hasLimit ? Math.max(1, parseInt(queryParams.limit, 10) || 20) : 0;
  const skip = limit ? (page - 1) * limit : 0;

  const filter = {};

  // Period filter
  if (queryParams.period) {
    filter.period = queryParams.period;
  }

  // Tyre filter
  if (queryParams.tyre) {
    filter.tyre = queryParams.tyre;
  }

  // Search by name
  if (queryParams.name) {
    filter.fullName = new RegExp(queryParams.name.trim(), 'i');
  }

  // Search by matricule
  if (queryParams.matricule) {
    const norm = normalizeMatricule(queryParams.matricule);
    filter.$or = [
      { vehicleRegistration: new RegExp(queryParams.matricule.trim(), 'i') },
      { normalizedRegistration: new RegExp(norm, 'i') },
    ];
  }

  // Search by phone
  if (queryParams.phone) {
    filter.phoneNumber = new RegExp(queryParams.phone.trim(), 'i');
  }

  // Global search across multiple fields
  if (queryParams.search) {
    const s = queryParams.search.trim();
    const sNorm = normalizeMatricule(s);
    filter.$or = [
      { fullName: new RegExp(s, 'i') },
      { vehicleRegistration: new RegExp(s, 'i') },
      { normalizedRegistration: new RegExp(sNorm, 'i') },
      { phoneNumber: new RegExp(s, 'i') },
      { 'tyreSnapshot.brand': new RegExp(s, 'i') },
      { 'tyreSnapshot.model': new RegExp(s, 'i') },
      { 'tyreSnapshot.dimensions': new RegExp(s, 'i') },
    ];
  }

  // Sort: default registeredAt ascending (oldest first)
  const sortField = queryParams.sort || 'registeredAt';
  const sortOrder = queryParams.order === 'desc' ? -1 : 1;
  const sort = { [sortField]: sortOrder };

  let listQuery = Registration.find(filter)
    .sort(sort)
    .populate('tyre', 'brand model dimensions isAvailable')
    .populate('period', 'name status openedAt closedAt');

  if (limit > 0) {
    listQuery = listQuery.skip(skip).limit(limit);
  }

  const [registrations, total] = await Promise.all([
    listQuery,
    Registration.countDocuments(filter),
  ]);

  return {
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
 * Returns single registration details for admin.
 */
async function getRegistrationById(id) {
  const registration = await Registration.findById(id)
    .populate('tyre', 'brand model dimensions isAvailable')
    .populate('period', 'name status openedAt closedAt');

  if (!registration) {
    throw createError('Registration record not found.', 404, 'REGISTRATION_NOT_FOUND');
  }

  return registration;
}

/**
 * Updates/corrects registration information by an administrator.
 *
 * Rules:
 * - registeredAt is immutable.
 * - If vehicle registration changes, re-checks duplicate constraint within the same period.
 * - If tyre changes, updates both reference and tyreSnapshot.
 * - Logs action in ActivityLog.
 */
async function updateRegistration(id, updates = {}, adminId) {
  const registration = await Registration.findById(id);
  if (!registration) {
    throw createError('Registration record not found.', 404, 'REGISTRATION_NOT_FOUND');
  }

  const beforeDiff = {
    fullName: registration.fullName,
    vehicleRegistration: registration.vehicleRegistration,
    phoneNumber: registration.phoneNumber,
    tyreId: registration.tyre,
  };

  // 1. Full name
  if (updates.fullName) {
    registration.fullName = updates.fullName.trim();
  }

  // 2. Phone number
  if (updates.phoneNumber) {
    registration.phoneNumber = updates.phoneNumber.trim();
  }

  // 3. Vehicle registration (check duplicates if changed)
  if (updates.vehicleRegistration) {
    const raw = updates.vehicleRegistration.trim();
    const normalized = normalizeMatricule(raw);

    if (normalized !== registration.normalizedRegistration) {
      // Recheck uniqueness within the same period
      const duplicate = await Registration.findOne({
        period: registration.period,
        normalizedRegistration: normalized,
        _id: { $ne: registration._id },
      });

      if (duplicate) {
        throw createError(
          'This vehicle registration number is already registered for this period.',
          409,
          'DUPLICATE_REGISTRATION'
        );
      }

      registration.vehicleRegistration = raw;
      registration.normalizedRegistration = normalized;
    }
  }

  // 4. Tyre model correction (if requested)
  if (updates.tyreId && updates.tyreId.toString() !== registration.tyre.toString()) {
    const newTyre = await Tyre.findById(updates.tyreId);
    if (!newTyre) {
      throw createError('Selected tyre model not found.', 404, 'TYRE_NOT_FOUND');
    }

    registration.tyre = newTyre._id;
    registration.tyreSnapshot = {
      brand: newTyre.brand,
      model: newTyre.model,
      width: newTyre.width,
      aspectRatio: newTyre.aspectRatio,
      rimDiameter: newTyre.rimDiameter,
      dimensions: newTyre.dimensions,
    };
  }

  try {
    await registration.save();
  } catch (err) {
    if (isDuplicateKeyError(err)) {
      throw createError(
        'This vehicle registration number is already registered for this period.',
        409,
        'DUPLICATE_REGISTRATION'
      );
    }
    throw err;
  }

  await ActivityLog.create({
    admin: adminId,
    action: 'REGISTRATION_EDIT',
    targetType: 'Registration',
    targetId: registration._id,
    details: {
      before: beforeDiff,
      after: {
        fullName: registration.fullName,
        vehicleRegistration: registration.vehicleRegistration,
        phoneNumber: registration.phoneNumber,
        tyreId: registration.tyre,
      },
    },
  }).catch((err) => console.error('[RegistrationService] ActivityLog error:', err.message));

  return registration;
}

module.exports = {
  submitRegistration,
  getAdminRegistrations,
  getRegistrationById,
  updateRegistration,
};

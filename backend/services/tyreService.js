'use strict';
const Tyre = require('../models/Tyre');
const ActivityLog = require('../models/ActivityLog');
const { createError } = require('../middleware/errorHandler');

/**
 * Strips sensitive stock quantity from public tyre objects while exposing only
 * a minimal flag indicating when just 1 unit remains.
 */
function toPublicTyre(tyreDoc) {
  const obj = tyreDoc.toJSON();
  const qty = Number(obj.quantity ?? 0);
  delete obj.quantity;
  obj.onlyOneLeft = qty === 1;
  return obj;
}

/**
 * Builds a query object from filter parameters.
 */
function buildFilterQuery(filters = {}, publicOnly = false) {
  const query = {};

  if (publicOnly) {
    query.isAvailable = true;
    query.quantity = { $gt: 0 };
  } else if (filters.isAvailable !== undefined) {
    query.isAvailable = filters.isAvailable === 'true' || filters.isAvailable === true;
  }

  if (filters.width) query.width = Number(filters.width);
  if (filters.aspectRatio) query.aspectRatio = Number(filters.aspectRatio);
  if (filters.rimDiameter) query.rimDiameter = Number(filters.rimDiameter);
  if (filters.rimType === 'C') {
    query.rimType = 'C';
  } else if (filters.rimType === 'R') {
    query.rimType = { $in: ['R', null] };
  }

  if (filters.brand) {
    query.brand = new RegExp(`^${filters.brand.trim()}$`, 'i');
  }

  if (filters.search) {
    const s = filters.search.trim();
    query.$or = [
      { brand: new RegExp(s, 'i') },
      { model: new RegExp(s, 'i') },
    ];
  }

  return query;
}

/**
 * Returns available tyres (with stock > 0) for public view without exposing raw quantity.
 */
async function getPublicTyres(filters = {}) {
  const query = buildFilterQuery(filters, true);
  const tyres = await Tyre.find(query).sort({ brand: 1, model: 1 });
  return tyres.map(toPublicTyre);
}

/**
 * Returns a single tyre by ID.
 */
async function getTyreById(id, publicOnly = false) {
  const tyre = await Tyre.findById(id);
  if (!tyre) {
    throw createError('Tyre model not found.', 404, 'TYRE_NOT_FOUND');
  }
  if (publicOnly) {
    if (!tyre.isAvailable || tyre.quantity <= 0) {
      throw createError('This tyre model is no longer available.', 404, 'TYRE_UNAVAILABLE');
    }
    return toPublicTyre(tyre);
  }
  return tyre;
}

/**
 * Returns all tyres for admin management (including unavailable / out of stock).
 */
async function getAdminTyres(filters = {}) {
  const query = buildFilterQuery(filters, false);
  return Tyre.find(query).sort({ createdAt: -1 });
}

/**
 * Creates a new tyre model.
 * Automatically marks as unavailable if initial quantity is 0.
 */
async function createTyre(data, adminId) {
  const payload = { ...data };
  if (Number(payload.quantity) <= 0) {
    payload.isAvailable = false;
  }

  const tyre = await Tyre.create(payload);

  await ActivityLog.create({
    admin: adminId,
    action: 'TYRE_CREATED',
    targetType: 'Tyre',
    targetId: tyre._id,
    details: {
      brand: tyre.brand,
      model: tyre.model,
      dimensions: tyre.dimensions,
      rimType: tyre.rimType,
      quantity: tyre.quantity,
    },
  }).catch((err) => console.error('[TyreService] ActivityLog error:', err.message));

  return tyre;
}

/**
 * Updates an existing tyre model.
 * - Sets isAvailable=false automatically when quantity reaches 0.
 * - Re-enables isAvailable=true automatically when restocked from 0 (unless explicitly false).
 */
async function updateTyre(id, data, adminId) {
  const tyre = await Tyre.findById(id);
  if (!tyre) {
    throw createError('Tyre model not found.', 404, 'TYRE_NOT_FOUND');
  }

  const previousData = {
    brand: tyre.brand,
    model: tyre.model,
    width: tyre.width,
    aspectRatio: tyre.aspectRatio,
    rimDiameter: tyre.rimDiameter,
    rimType: tyre.rimType,
    quantity: tyre.quantity,
    isAvailable: tyre.isAvailable,
  };

  const payload = { ...data };
  if (payload.quantity !== undefined) {
    const newQty = Number(payload.quantity);
    if (newQty <= 0) {
      payload.isAvailable = false;
    } else if (tyre.quantity <= 0 && payload.isAvailable === undefined) {
      payload.isAvailable = true;
    }
  }

  Object.assign(tyre, payload);
  await tyre.save();

  await ActivityLog.create({
    admin: adminId,
    action: 'TYRE_UPDATED',
    targetType: 'Tyre',
    targetId: tyre._id,
    details: {
      before: previousData,
      after: {
        brand: tyre.brand,
        model: tyre.model,
        width: tyre.width,
        aspectRatio: tyre.aspectRatio,
        rimDiameter: tyre.rimDiameter,
        rimType: tyre.rimType,
        quantity: tyre.quantity,
        isAvailable: tyre.isAvailable,
      },
    },
  }).catch((err) => console.error('[TyreService] ActivityLog error:', err.message));

  return tyre;
}

/**
 * Soft deletes / removes a tyre from public availability.
 * Preserves historical registrations.
 */
async function softDeleteTyre(id, adminId) {
  const tyre = await Tyre.findById(id);
  if (!tyre) {
    throw createError('Tyre model not found.', 404, 'TYRE_NOT_FOUND');
  }

  tyre.isAvailable = false;
  await tyre.save();

  await ActivityLog.create({
    admin: adminId,
    action: 'TYRE_REMOVED',
    targetType: 'Tyre',
    targetId: tyre._id,
    details: {
      brand: tyre.brand,
      model: tyre.model,
      dimensions: tyre.dimensions,
    },
  }).catch((err) => console.error('[TyreService] ActivityLog error:', err.message));

  return tyre;
}

/**
 * Permanently deletes a tyre from the database.
 * Only allowed if no registrations reference this tyre.
 */
async function hardDeleteTyre(id, adminId) {
  const tyre = await Tyre.findById(id);
  if (!tyre) {
    throw createError('Tyre model not found.', 404, 'TYRE_NOT_FOUND');
  }

  const Registration = require('../models/Registration');
  const usageCount = await Registration.countDocuments({ tyre: id });
  if (usageCount > 0) {
    throw createError(
      `Ce pneu ne peut pas être supprimé définitivement car il est référencé dans ${usageCount} inscription(s). Retirez-le du catalogue à la place.`,
      400,
      'TYRE_HAS_REGISTRATIONS'
    );
  }

  await ActivityLog.create({
    admin: adminId,
    action: 'TYRE_HARD_DELETED',
    targetType: 'Tyre',
    targetId: tyre._id,
    details: {
      brand: tyre.brand,
      model: tyre.model,
      dimensions: tyre.dimensions,
    },
  }).catch((err) => console.error('[TyreService] ActivityLog error:', err.message));

  await Tyre.findByIdAndDelete(id);
}

module.exports = {
  getPublicTyres,
  getTyreById,
  getAdminTyres,
  createTyre,
  updateTyre,
  softDeleteTyre,
  hardDeleteTyre,
};

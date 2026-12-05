'use strict';
const mongoose = require('mongoose');

/**
 * Tyre snapshot sub-schema.
 * Copied from the Tyre document at registration time and never modified.
 * This protects historical records even if the tyre is later renamed or removed.
 *
 * Stores the three numeric dimension fields plus the computed display string
 * (e.g. width=145, aspectRatio=70, rimDiameter=13 → dimensions="145/70 R13").
 */
const tyreSnapshotSchema = new mongoose.Schema(
  {
    brand:       { type: String, required: true },
    model:       { type: String, required: true },
    width:       { type: Number, required: true },
    aspectRatio: { type: Number, default: null },
    rimDiameter: { type: Number, required: true },
    rimType:     { type: String, enum: ['R', 'C'], default: 'R' },
    // Pre-formatted string stored for fast display without recomputing
    dimensions:  { type: String, required: true }, // e.g. "145/70 R13" or "185 R14 C"
  },
  { _id: false }
);

const registrationSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      maxlength: [120, 'Full name must be at most 120 characters'],
    },
    // Raw value as the customer typed it (stored for display)
    vehicleRegistration: {
      type: String,
      required: [true, 'Vehicle registration number is required'],
      trim: true,
      maxlength: [30, 'Vehicle registration must be at most 30 characters'],
    },
    // Normalized value used for duplicate checking (uppercase + trimmed)
    // Exact format regex is configurable — see utils/normalizeMatricule.js
    normalizedRegistration: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
    },
    phoneNumber: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
      maxlength: [20, 'Phone number must be at most 20 characters'],
    },
    quantity: {
      type: Number,
      required: [true, 'Quantity is required'],
      min: [1, 'Quantity must be 1 or 2'],
      max: [2, 'Quantity must be 1 or 2'],
      default: 1,
    },
    // Live reference — may become stale if tyre is renamed, hence the snapshot
    tyre: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Tyre',
      required: [true, 'Tyre reference is required'],
    },
    // Immutable snapshot of tyre data at time of registration
    tyreSnapshot: {
      type: tyreSnapshotSchema,
      required: true,
    },
    period: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'RegistrationPeriod',
      required: [true, 'Registration period reference is required'],
    },
    // Original submission timestamp — never changed by admin edits
    registeredAt: {
      type: Date,
      default: Date.now,
      immutable: true,
    },
  },
  {
    timestamps: { createdAt: false, updatedAt: 'updatedAt' },
  }
);

// ─── Critical business constraint ───────────────────────────────────────────
// One vehicle per period. Database-level guard against race conditions.
// A findOne() check before insert is NOT sufficient under concurrent load.
registrationSchema.index(
  { period: 1, normalizedRegistration: 1 },
  {
    unique: true,
    name: 'unique_vehicle_per_period',
  }
);

// Performance indexes
registrationSchema.index({ period: 1 }); // list by period
registrationSchema.index({ registeredAt: 1 }); // default sort: oldest first
registrationSchema.index({ normalizedRegistration: 1 }); // search by matricule

const Registration = mongoose.model('Registration', registrationSchema);
module.exports = Registration;

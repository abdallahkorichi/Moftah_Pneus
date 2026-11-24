'use strict';
const mongoose = require('mongoose');

const registrationPeriodSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Period name is required'],
      trim: true,
      maxlength: [120, 'Period name must be at most 120 characters'],
    },
    status: {
      type: String,
      enum: {
        values: ['active', 'closed'],
        message: 'Status must be either "active" or "closed"',
      },
      default: 'active',
    },
    openedAt: {
      type: Date,
      default: Date.now,
    },
    closedAt: {
      type: Date,
      default: null,
    },
    openedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
      required: [true, 'openedBy admin reference is required'],
    },
    closedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
      default: null,
    },
  },
  {
    timestamps: { createdAt: 'createdAt', updatedAt: false },
  }
);

// Fast lookup for the single active period
registrationPeriodSchema.index({ status: 1 });

/*
 * Partial unique index: only one document may have status:"active" at a time.
 * This is a database-level guard against two concurrent open-period requests.
 * MongoDB supports partial unique indexes via partialFilterExpression.
 */
registrationPeriodSchema.index(
  { status: 1 },
  {
    unique: true,
    partialFilterExpression: { status: 'active' },
    name: 'unique_active_period',
  }
);

const RegistrationPeriod = mongoose.model(
  'RegistrationPeriod',
  registrationPeriodSchema
);
module.exports = RegistrationPeriod;

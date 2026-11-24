'use strict';
const mongoose = require('mongoose');

/**
 * Audit log for sensitive administrative actions.
 * Never stores passwords, tokens, or other secrets.
 */
const activityLogSchema = new mongoose.Schema(
  {
    // The admin who performed the action (null for system actions)
    admin: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
      default: null,
    },
    // e.g. "REGISTRATION_EDIT", "TYRE_REMOVED", "PERIOD_OPENED", "PERIOD_CLOSED",
    //       "ADMIN_CREATED", "ADMIN_DEACTIVATED", "LOGIN_SUCCESS", "LOGIN_FAILED"
    action: {
      type: String,
      required: [true, 'Action is required'],
      trim: true,
      maxlength: [80, 'Action must be at most 80 characters'],
    },
    // The collection name of the affected document
    targetType: {
      type: String,
      enum: ['Registration', 'Tyre', 'RegistrationPeriod', 'Admin', 'System'],
      required: true,
    },
    // The _id of the affected document (nullable for system actions)
    targetId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
    },
    // Structured before/after diff or relevant context — no secrets
    details: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: { createdAt: 'createdAt', updatedAt: false },
  }
);

// Recent activity queries
activityLogSchema.index({ createdAt: -1 });
// Lookup all actions by a specific admin
activityLogSchema.index({ admin: 1, createdAt: -1 });
// Lookup all actions on a specific document
activityLogSchema.index({ targetType: 1, targetId: 1 });

const ActivityLog = mongoose.model('ActivityLog', activityLogSchema);
module.exports = ActivityLog;

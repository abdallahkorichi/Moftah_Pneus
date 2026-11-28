'use strict';
const SiteSettings = require('../models/SiteSettings');
const ActivityLog = require('../models/ActivityLog');

/**
 * Retrieves the singleton site settings document, creating defaults if missing.
 */
async function getSettings() {
  let settings = await SiteSettings.findOne({ key: 'default' });
  if (!settings) {
    settings = await SiteSettings.create({ key: 'default' });
  }
  return settings;
}

/**
 * Updates the site settings document and records an audit entry.
 */
async function updateSettings(updates = {}, adminId) {
  const allowedFields = [
    'locationAddress',
    'mapsUrl',
    'mapsEmbedUrl',
    'workingDays',
    'openingTime',
    'closingTime',
    'ownerPhone',
    'ownerEmail',
  ];

  const payload = {};
  for (const field of allowedFields) {
    if (updates[field] !== undefined) {
      payload[field] = updates[field];
    }
  }

  const settings = await SiteSettings.findOneAndUpdate(
    { key: 'default' },
    { $set: payload },
    { new: true, upsert: true, runValidators: true }
  );

  await ActivityLog.create({
    admin: adminId,
    action: 'SETTINGS_UPDATED',
    targetType: 'SiteSettings',
    targetId: settings._id,
    details: payload,
  }).catch((err) => console.error('[SettingsService] ActivityLog error:', err.message));

  return settings;
}

module.exports = {
  getSettings,
  updateSettings,
};

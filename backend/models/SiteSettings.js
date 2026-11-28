'use strict';
const mongoose = require('mongoose');

/**
 * Singleton site settings document storing business contact info,
 * opening/closing hours, and map location displayed in the public footer.
 */
const siteSettingsSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: 'default',
      unique: true,
    },
    locationAddress: {
      type: String,
      trim: true,
      maxlength: [250, 'Address must be at most 250 characters'],
      default: "Zone d'Activité / Commerciale, Algérie",
    },
    mapsUrl: {
      type: String,
      trim: true,
      maxlength: [1000, 'Maps URL must be at most 1000 characters'],
      default: 'https://maps.google.com/?q=Algérie',
    },
    mapsEmbedUrl: {
      type: String,
      trim: true,
      maxlength: [1500, 'Maps Embed URL must be at most 1500 characters'],
      default: '',
    },
    workingDays: {
      type: String,
      trim: true,
      maxlength: [100, 'Working days must be at most 100 characters'],
      default: 'Samedi - Jeudi',
    },
    openingTime: {
      type: String,
      trim: true,
      default: '08:30',
    },
    closingTime: {
      type: String,
      trim: true,
      default: '17:00',
    },
    ownerPhone: {
      type: String,
      trim: true,
      maxlength: [40, 'Phone number must be at most 40 characters'],
      default: '+213 550 12 34 56',
    },
    ownerEmail: {
      type: String,
      trim: true,
      lowercase: true,
      maxlength: [120, 'Email must be at most 120 characters'],
      default: 'contact@moftahpneus.dz',
    },
  },
  { timestamps: true }
);

const SiteSettings = mongoose.model('SiteSettings', siteSettingsSchema);
module.exports = SiteSettings;

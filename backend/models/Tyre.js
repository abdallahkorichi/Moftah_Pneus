'use strict';
const mongoose = require('mongoose');

/**
 * Tyre dimensions are stored as three separate numeric fields
 * matching the standard tyre size notation: WIDTH/ASPECT_RATIO R RIM_DIAMETER
 *
 * Example: 145/70 R13
 *   width       = 145  (section width in mm)
 *   aspectRatio = 70   (height as % of width)
 *   rimDiameter = 13   (rim diameter in inches, displayed as R13)
 *
 * Storing them separately enables:
 *   - Dropdown filters (Largeur / Hauteur / Diamètre) as shown in the UI
 *   - Precise search and sorting by any single dimension
 *   - Clean display formatting on both public and admin sides
 */
const tyreSchema = new mongoose.Schema(
  {
    brand: {
      type: String,
      required: [true, 'Brand is required'],
      trim: true,
      uppercase: true,
      maxlength: [80, 'Brand must be at most 80 characters'],
    },
    model: {
      type: String,
      required: [true, 'Model name is required'],
      trim: true,
      maxlength: [100, 'Model name must be at most 100 characters'],
    },

    // ─── Dimensions (split for filtering) ───────────────────────────────
    width: {
      type: Number,
      required: [true, 'Tyre width (Largeur) is required'],
      min: [100, 'Width must be at least 100 mm'],
      max: [405, 'Width must be at most 405 mm'],
    },
    aspectRatio: {
      type: Number,
      required: [true, 'Aspect ratio (Hauteur) is required'],
      min: [25, 'Aspect ratio must be at least 25%'],
      max: [95, 'Aspect ratio must be at most 95%'],
    },
    rimDiameter: {
      type: Number,
      required: [true, 'Rim diameter (Diamètre) is required'],
      min: [10, 'Rim diameter must be at least 10 inches'],
      max: [26, 'Rim diameter must be at most 26 inches'],
    },

    reference: {
      type: String,
      required: [true, 'Reference is required'],
      trim: true,
      maxlength: [80, 'Reference must be at most 80 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description must be at most 500 characters'],
      default: '',
    },

    // false = soft-deleted / hidden from public catalogue
    isAvailable: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// ─── Virtual: formatted dimension string ────────────────────────────────────
// e.g. "145/70 R13" — used for display and snapshot; not stored in DB
tyreSchema.virtual('dimensions').get(function () {
  return `${this.width}/${this.aspectRatio} R${this.rimDiameter}`;
});

// Include virtuals in toJSON / toObject output
tyreSchema.set('toJSON', { virtuals: true });
tyreSchema.set('toObject', { virtuals: true });

// ─── Indexes ─────────────────────────────────────────────────────────────────
// Fast filter for public catalogue
tyreSchema.index({ isAvailable: 1 });
// Dimension-based filtering (powers the three dropdowns)
tyreSchema.index({ width: 1 });
tyreSchema.index({ aspectRatio: 1 });
tyreSchema.index({ rimDiameter: 1 });
// Compound for typical "show all 185/65 R15" queries
tyreSchema.index({ width: 1, aspectRatio: 1, rimDiameter: 1 });
// Text search by brand, model, reference
tyreSchema.index({ brand: 'text', model: 'text', reference: 'text' });

const Tyre = mongoose.model('Tyre', tyreSchema);
module.exports = Tyre;

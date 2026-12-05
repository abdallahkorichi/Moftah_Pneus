'use strict';
const mongoose = require('mongoose');

/**
 * Tyre dimensions are stored as width, optional aspectRatio, and rimDiameter
 * matching standard tyre size notation: WIDTH/ASPECT_RATIO R RIM_DIAMETER
 * or WIDTH R RIM_DIAMETER when aspectRatio is omitted. Commercial C sizes
 * append " C" after the rim diameter.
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

    // ─── Dimensions (split for filtering) ─────────────────────────────────────
    width: {
      type: Number,
      required: [true, 'Tyre width (Largeur) is required'],
      min: [100, 'Width must be at least 100 mm'],
      max: [405, 'Width must be at most 405 mm'],
    },
    aspectRatio: {
      type: Number,
      min: [25, 'Aspect ratio must be at least 25%'],
      max: [95, 'Aspect ratio must be at most 95%'],
      default: null,
    },
    rimDiameter: {
      type: Number,
      required: [true, 'Rim diameter (Diamètre) is required'],
      min: [10, 'Rim diameter must be at least 10 inches'],
      max: [26, 'Rim diameter must be at most 26 inches'],
    },
    rimType: {
      type: String,
      enum: ['R', 'C'],
      default: 'R',
    },

    // Stock quantity managed by admin (never exposed directly to public)
    quantity: {
      type: Number,
      required: [true, 'Quantity is required'],
      min: [0, 'Quantity cannot be negative'],
      default: 0,
    },

    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description must be at most 500 characters'],
      default: '',
    },

    // false = hidden from public catalogue or automatically set when quantity hits 0
    isAvailable: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// ─── Virtual: formatted dimension string ────────────────────────────────────────
// e.g. "145/70 R13", "185 R14", or "185 R14 C"
tyreSchema.virtual('dimensions').get(function () {
  const size = this.aspectRatio != null
    ? `${this.width}/${this.aspectRatio} R${this.rimDiameter}`
    : `${this.width} R${this.rimDiameter}`;
  return `${size}${this.rimType === 'C' ? ' C' : ''}`;
});

tyreSchema.pre('validate', function () {
  if (this.rimType === 'C' && (this.rimDiameter < 13 || this.rimDiameter > 17)) {
    this.invalidate('rimDiameter', 'C rim sizes must be between 13 and 17 inches.');
  }
});

// Include virtuals in toJSON / toObject output
tyreSchema.set('toJSON', { virtuals: true });
tyreSchema.set('toObject', { virtuals: true });

// ─── Indexes ─────────────────────────────────────────────────────────────────
tyreSchema.index({ isAvailable: 1, quantity: 1 });
tyreSchema.index({ width: 1 });
tyreSchema.index({ aspectRatio: 1 });
tyreSchema.index({ rimDiameter: 1 });
tyreSchema.index({ width: 1, aspectRatio: 1, rimDiameter: 1 });
tyreSchema.index({ brand: 'text', model: 'text' });

const Tyre = mongoose.model('Tyre', tyreSchema);
module.exports = Tyre;

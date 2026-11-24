'use strict';
const mongoose = require('mongoose');

const adminSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      maxlength: [100, 'Full name must be at most 100 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
    },
    // Always store bcrypt hash — never plaintext
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [60, 'Password must be a bcrypt hash'], // bcrypt hashes are 60 chars
      select: false, // never returned in queries by default
    },
    role: {
      type: String,
      enum: {
        values: ['owner', 'admin'],
        message: 'Role must be either "owner" or "admin"',
      },
      default: 'admin',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Index already created by unique:true on email.
// Compound index for fast role-based lookups
adminSchema.index({ role: 1, isActive: 1 });

const Admin = mongoose.model('Admin', adminSchema);
module.exports = Admin;

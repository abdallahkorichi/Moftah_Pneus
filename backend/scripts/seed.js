'use strict';
/**
 * Seed Script — creates the initial owner administrator account.
 *
 * Usage:
 *   npm run seed
 *
 * Configure via environment variables in .env:
 *   SEED_OWNER_NAME      (default: "Super Admin")
 *   SEED_OWNER_EMAIL     (default: "admin@moftahpneus.dz")
 *   SEED_OWNER_PASSWORD  (default: "ChangeMe123!")
 *
 * The script is IDEMPOTENT: if the owner email already exists, it exits
 * without error. Run it again safely at any time.
 */
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const connectDB = require('../config/db');
const Admin = require('../models/Admin');

async function seed() {
  await connectDB();

  const name = process.env.SEED_OWNER_NAME || 'Super Admin';
  const email = (process.env.SEED_OWNER_EMAIL || 'admin@moftahpneus.dz').toLowerCase();
  const rawPassword = process.env.SEED_OWNER_PASSWORD || 'ChangeMe123!';

  if (rawPassword === 'ChangeMe123!') {
    console.warn(
      '[SEED] ⚠️  You are using the default password. Set SEED_OWNER_PASSWORD in your .env file before deploying.'
    );
  }

  const existing = await Admin.findOne({ email });
  if (existing) {
    console.log(`[SEED] Owner account already exists: ${email} — no changes made.`);
    await mongoose.disconnect();
    return;
  }

  const hash = await bcrypt.hash(rawPassword, 12);

  await Admin.create({
    fullName: name,
    email,
    password: hash,
    role: 'owner',
    isActive: true,
  });

  console.log(`[SEED] ✅ Owner account created successfully.`);
  console.log(`       Email:    ${email}`);
  console.log(`       Password: ${rawPassword}`);
  console.log(`       ⚠️  Change this password immediately after first login.`);

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('[SEED] ❌ Error:', err.message);
  process.exit(1);
});

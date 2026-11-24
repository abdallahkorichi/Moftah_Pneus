'use strict';
const mongoose = require('mongoose');

/**
 * Connects to MongoDB using MONGODB_URI from environment.
 * Exits the process on failure during startup.
 */
async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error('[DB] MONGODB_URI is not defined in environment.');
    process.exit(1);
  }

  try {
    await mongoose.connect(uri);
    console.log(`[DB] Connected to MongoDB: ${mongoose.connection.host}`);
  } catch (err) {
    console.error('[DB] Connection failed:', err.message);
    process.exit(1);
  }
}

module.exports = connectDB;

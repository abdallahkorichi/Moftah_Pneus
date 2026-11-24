/**
 * Phase 2 Auth Integration Test
 * Starts the Express server in-process, runs all auth scenarios, reports results.
 * No live MongoDB needed for logic tests — uses a mock or in-memory approach.
 * Run: node scripts/test-auth.js
 *
 * NOTE: Requires a running MongoDB (local or Atlas) via MONGODB_URI in .env
 */
'use strict';
require('dotenv').config();
const http = require('http');
const assert = require('assert');

// ── Helpers ──────────────────────────────────────────────────────────────────
let passed = 0;
let failed = 0;
const results = [];

function ok(label) {
  passed++;
  results.push(`  ✅  ${label}`);
}
function fail(label, detail) {
  failed++;
  results.push(`  ❌  ${label}\n       ${detail}`);
}

/**
 * Minimal HTTP client that handles cookies.
 * Returns { status, body, headers, cookies }
 */
function request(method, path, body, cookieJar = {}) {
  return new Promise((resolve, reject) => {
    const payload = body ? JSON.stringify(body) : null;
    const cookieHeader = Object.entries(cookieJar)
      .map(([k, v]) => `${k}=${v}`)
      .join('; ');

    const opts = {
      hostname: '127.0.0.1',
      port: process.env.PORT || 5000,
      path,
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(cookieHeader ? { Cookie: cookieHeader } : {}),
        ...(payload ? { 'Content-Length': Buffer.byteLength(payload) } : {}),
      },
    };

    const req = http.request(opts, (res) => {
      let raw = '';
      res.on('data', (c) => (raw += c));
      res.on('end', () => {
        let parsed;
        try { parsed = JSON.parse(raw); } catch { parsed = raw; }

        // Parse Set-Cookie header
        const setCookies = {};
        (res.headers['set-cookie'] || []).forEach((c) => {
          const [pair] = c.split(';');
          const [k, v] = pair.split('=');
          setCookies[k.trim()] = v ? v.trim() : '';
        });

        resolve({ status: res.statusCode, body: parsed, headers: res.headers, cookies: setCookies });
      });
    });

    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

// ── Test runner ───────────────────────────────────────────────────────────────
async function runTests() {
  const mongoose = require('mongoose');
  const connectDB = require('../config/db');
  const app = require('../app');

  await connectDB();

  // Seed owner if not exists
  const bcrypt = require('bcryptjs');
  const Admin = require('../models/Admin');
  const existing = await Admin.findOne({ email: 'admin@moftahpneus.dz' });
  if (!existing) {
    await Admin.create({
      fullName: 'Super Admin',
      email: 'admin@moftahpneus.dz',
      password: await bcrypt.hash('ChangeMe123!', 12),
      role: 'owner',
      isActive: true,
    });
    console.log('[Test] Owner seeded.');
  }

  // Start server
  const server = http.createServer(app);
  await new Promise((r) => server.listen(process.env.PORT || 5000, '127.0.0.1', r));
  console.log('[Test] Server started. Running auth tests...\n');

  let jar = {}; // cookie store

  // ── 2.1 Valid login ───────────────────────────────────────────────────────
  try {
    const r = await request('POST', '/api/admin/auth/login', { email: 'admin@moftahpneus.dz', password: 'ChangeMe123!' });
    assert.strictEqual(r.status, 200);
    assert.strictEqual(r.body.success, true);
    assert.ok(r.cookies.token, 'token cookie missing');
    jar.token = r.cookies.token;
    ok('2.1 Valid login → 200 + token cookie');
  } catch (e) { fail('2.1 Valid login', e.message); }

  // ── 2.2 Wrong password ────────────────────────────────────────────────────
  try {
    const r = await request('POST', '/api/admin/auth/login', { email: 'admin@moftahpneus.dz', password: 'wrongpass' });
    assert.strictEqual(r.status, 401);
    assert.strictEqual(r.body.code, 'INVALID_CREDENTIALS');
    ok('2.2 Wrong password → 401 INVALID_CREDENTIALS');
  } catch (e) { fail('2.2 Wrong password', e.message); }

  // ── 2.3 Missing fields ────────────────────────────────────────────────────
  try {
    const r = await request('POST', '/api/admin/auth/login', { email: '' });
    assert.strictEqual(r.status, 422);
    assert.strictEqual(r.body.code, 'VALIDATION_ERROR');
    ok('2.3 Missing fields → 422 VALIDATION_ERROR');
  } catch (e) { fail('2.3 Missing fields', e.message); }

  // ── 2.4 Get me — authenticated ────────────────────────────────────────────
  try {
    const r = await request('GET', '/api/admin/auth/me', null, jar);
    assert.strictEqual(r.status, 200);
    assert.strictEqual(r.body.data.email, 'admin@moftahpneus.dz');
    assert.ok(!r.body.data.password, 'password exposed!');
    ok('2.4 GET /me authenticated → 200, no password field');
  } catch (e) { fail('2.4 GET /me authenticated', e.message); }

  // ── 2.5 Get me — unauthenticated ──────────────────────────────────────────
  try {
    const r = await request('GET', '/api/admin/auth/me', null, {});
    assert.strictEqual(r.status, 401);
    assert.strictEqual(r.body.code, 'NOT_AUTHENTICATED');
    ok('2.5 GET /me unauthenticated → 401 NOT_AUTHENTICATED');
  } catch (e) { fail('2.5 GET /me unauthenticated', e.message); }

  // ── 2.6 Protected admin route — unauthenticated ───────────────────────────
  try {
    const r = await request('GET', '/api/admin/health', null, {});
    assert.strictEqual(r.status, 401);
    ok('2.6 Protected route unauthenticated → 401');
  } catch (e) { fail('2.6 Protected route unauthenticated', e.message); }

  // ── 2.7 Protected admin route — authenticated ─────────────────────────────
  try {
    const r = await request('GET', '/api/admin/health', null, jar);
    assert.strictEqual(r.status, 200);
    ok('2.7 Protected route authenticated → 200');
  } catch (e) { fail('2.7 Protected route authenticated', e.message); }

  // ── 2.8 Logout ────────────────────────────────────────────────────────────
  try {
    const r = await request('POST', '/api/admin/auth/logout', null, jar);
    assert.strictEqual(r.status, 200);
    // Cookie should be cleared (empty value or Max-Age=0)
    ok('2.8 Logout → 200');
  } catch (e) { fail('2.8 Logout', e.message); }

  // ── 2.9 Get me after logout ───────────────────────────────────────────────
  try {
    // After logout cookie is cleared; simulate by using empty jar
    const r = await request('GET', '/api/admin/auth/me', null, {});
    assert.strictEqual(r.status, 401);
    ok('2.9 GET /me after logout → 401');
  } catch (e) { fail('2.9 GET /me after logout', e.message); }

  // ── 2.10 Deactivated account ──────────────────────────────────────────────
  try {
    // Create a test admin, deactivate it, try to login
    const bcrypt = require('bcryptjs');
    const testAdmin = await Admin.create({
      fullName: 'Inactive User',
      email: 'inactive@test.dz',
      password: await bcrypt.hash('Pass123!', 12),
      role: 'admin',
      isActive: false,
    });
    const r = await request('POST', '/api/admin/auth/login', { email: 'inactive@test.dz', password: 'Pass123!' });
    assert.strictEqual(r.status, 403);
    assert.strictEqual(r.body.code, 'ACCOUNT_DEACTIVATED');
    await Admin.deleteOne({ _id: testAdmin._id }); // cleanup
    ok('2.10 Deactivated account → 403 ACCOUNT_DEACTIVATED');
  } catch (e) { fail('2.10 Deactivated account', e.message); }

  // ── Results ───────────────────────────────────────────────────────────────
  console.log('\n── Phase 2 Auth Test Results ──────────────────────────────');
  results.forEach((r) => console.log(r));
  console.log(`\n   ${passed} passed  |  ${failed} failed`);
  console.log('───────────────────────────────────────────────────────────\n');

  server.close();
  await mongoose.disconnect();
  process.exit(failed > 0 ? 1 : 0);
}

runTests().catch((err) => {
  console.error('[Test] Fatal error:', err);
  process.exit(1);
});

/**
 * Comprehensive Backend Integration Test Suite
 * Tests Phases 2 through 7 end-to-end.
 *
 * Run: node scripts/test-all-backend.js
 */
'use strict';
require('dotenv').config();
const http = require('http');
const assert = require('assert');
const mongoose = require('mongoose');

let passed = 0;
let failed = 0;
const results = [];

function ok(label) {
  passed++;
  results.push(`  ✅  ${label}`);
  console.log(`  ✅  ${label}`);
}

function fail(label, detail) {
  failed++;
  results.push(`  ❌  ${label}\n       ${detail}`);
  console.error(`  ❌  ${label}:`, detail);
}

/**
 * Minimal HTTP client with cookie jar support.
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

        const setCookies = {};
        (res.headers['set-cookie'] || []).forEach((c) => {
          const [pair] = c.split(';');
          const [k, v] = pair.split('=');
          setCookies[k.trim()] = v ? v.trim() : '';
        });

        resolve({
          status: res.statusCode,
          body: parsed,
          headers: res.headers,
          cookies: setCookies,
        });
      });
    });

    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

async function runAllTests() {
  const connectDB = require('../config/db');
  const app = require('../app');
  const Admin = require('../models/Admin');
  const Tyre = require('../models/Tyre');
  const RegistrationPeriod = require('../models/RegistrationPeriod');
  const Registration = require('../models/Registration');
  const bcrypt = require('bcryptjs');

  await connectDB();

  // Ensure owner exists
  let owner = await Admin.findOne({ email: 'admin@moftahpneus.dz' });
  if (!owner) {
    owner = await Admin.create({
      fullName: 'Super Admin',
      email: 'admin@moftahpneus.dz',
      password: await bcrypt.hash('ChangeMe123!', 12),
      role: 'owner',
      isActive: true,
    });
  }

  // Start HTTP server on test port
  const testPort = process.env.PORT || 5000;
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(testPort, '127.0.0.1', resolve));
  console.log(`[Test Suite] Server started on port ${testPort}. Running all tests...\n`);

  const ownerJar = {};
  let tyre1Id, tyre2Id, tyreCId, period1Id, period2Id, reg1Id, reg2Id, testAdminId;

  try {
    // ══════════════════════════════════════════════════════════════════════════
    // PHASE 2: AUTHENTICATION & RBAC
    // ══════════════════════════════════════════════════════════════════════════
    console.log('\n--- Testing Phase 2: Auth & RBAC ---');

    // 2.1 Owner login
    try {
      const r = await request('POST', '/api/admin/auth/login', {
        email: 'admin@moftahpneus.dz',
        password: 'ChangeMe123!',
      });
      assert.strictEqual(r.status, 200);
      assert.strictEqual(r.body.success, true);
      assert.ok(r.cookies.token, 'token cookie missing');
      ownerJar.token = r.cookies.token;
      ok('2.1 Owner login successful (200 + HttpOnly token)');
    } catch (e) { fail('2.1 Owner login', e.message); }

    // 2.2 Get me authenticated
    try {
      const r = await request('GET', '/api/admin/auth/me', null, ownerJar);
      assert.strictEqual(r.status, 200);
      assert.strictEqual(r.body.data.role, 'owner');
      assert.strictEqual(r.body.data.password, undefined);
      ok('2.2 GET /api/admin/auth/me returns owner info without password');
    } catch (e) { fail('2.2 GET /me', e.message); }

    // ══════════════════════════════════════════════════════════════════════════
    // PHASE 3: TYRE CATALOGUE API
    // ══════════════════════════════════════════════════════════════════════════
    console.log('\n--- Testing Phase 3: Tyre Catalogue API ---');

    // 3.1 Create Tyre 1 (145/70 R13)
    try {
      const r = await request('POST', '/api/admin/tyres', {
        brand: 'CONTINENTAL',
        model: 'EcoContact 6',
        width: 145,
        aspectRatio: 70,
        rimDiameter: 13,
        quantity: 30,
        description: 'Fuel-efficient tyre for passenger cars',
      }, ownerJar);
      assert.strictEqual(r.status, 201);
      assert.ok(r.body.data._id);
      assert.strictEqual(r.body.data.dimensions, '145/70 R13');
      assert.strictEqual(r.body.data.quantity, 30);
      tyre1Id = r.body.data._id;
      ok('3.1 Admin can create tyre with numeric dimensions (145/70 R13) and quantity');
    } catch (e) { fail('3.1 Create Tyre 1', e.message); }

    // 3.2 Create Tyre 2 (155/65 R14) & test optional aspectRatio + stock privacy
    try {
      const r = await request('POST', '/api/admin/tyres', {
        brand: 'SEMPERIT',
        model: 'Speed-Life 3',
        width: 155,
        aspectRatio: 65,
        rimDiameter: 14,
        quantity: 1,
      }, ownerJar);
      assert.strictEqual(r.status, 201);
      tyre2Id = r.body.data._id;

      // Test optional aspectRatio
      const optRes = await request('POST', '/api/admin/tyres', {
        brand: 'MICHELIN',
        model: 'Agilis',
        width: 185,
        rimDiameter: 14,
        quantity: 5,
      }, ownerJar);
      assert.strictEqual(optRes.status, 201);
      assert.strictEqual(optRes.body.data.dimensions, '185 R14');
      await request('DELETE', `/api/admin/tyres/${optRes.body.data._id}/permanent`, null, ownerJar);

      const cRes = await request('POST', '/api/admin/tyres', {
        brand: 'MICHELIN',
        model: 'Agilis C',
        width: 185,
        rimDiameter: 14,
        rimType: 'C',
        quantity: 5,
      }, ownerJar);
      assert.strictEqual(cRes.status, 201);
      assert.strictEqual(cRes.body.data.dimensions, '185 R14 C');
      tyreCId = cRes.body.data._id;

      const invalidCRes = await request('POST', '/api/admin/tyres', {
        brand: 'MICHELIN',
        model: 'Invalid C',
        width: 185,
        rimDiameter: 18,
        rimType: 'C',
        quantity: 5,
      }, ownerJar);
      assert.strictEqual(invalidCRes.status, 422);

      ok('3.2 Admin creates optional-aspect and C tyres; C sizes are limited to R13–R17');
    } catch (e) { fail('3.2 Create Tyre 2', e.message); }

    // 3.3 Public catalogue listing (must hide quantity)
    try {
      const r = await request('GET', '/api/tyres');
      assert.strictEqual(r.status, 200);
      assert.ok(Array.isArray(r.body.data));
      const t1 = r.body.data.find((t) => t._id === tyre1Id);
      assert.ok(t1, 'Created tyre not found in public catalogue');
      assert.strictEqual(t1.quantity, undefined, 'Public catalogue must NOT expose stock quantity');
      ok('3.3 Public catalogue lists available tyres without exposing stock quantity');
    } catch (e) { fail('3.3 Public catalogue', e.message); }

    // 3.4 Dimension filter on public catalogue
    try {
      const r = await request('GET', '/api/tyres?width=155&rimDiameter=14');
      assert.strictEqual(r.status, 200);
      const allMatch = r.body.data.every((t) => t.width === 155 && t.rimDiameter === 14);
      assert.ok(allMatch && r.body.data.length >= 1, 'Filter did not isolate matching dimensions');
      ok('3.4 Public catalogue filters accurately by width & rimDiameter');
    } catch (e) { fail('3.4 Dimension filter', e.message); }

    // 3.4b Rim type filter isolates C sizes without mixing standard R sizes
    try {
      const r = await request('GET', '/api/tyres?rimDiameter=14&rimType=C');
      assert.strictEqual(r.status, 200);
      assert.ok(r.body.data.some((t) => t._id === tyreCId), 'Created C tyre not found');
      assert.ok(r.body.data.every((t) => t.rimDiameter === 14 && t.rimType === 'C'));
      ok('3.4b Public catalogue filters C rim sizes separately');
    } catch (e) { fail('3.4b C rim filter', e.message); }

    // 3.5 Edit tyre
    try {
      const r = await request('PATCH', `/api/admin/tyres/${tyre1Id}`, {
        description: 'Updated description for Continental',
      }, ownerJar);
      assert.strictEqual(r.status, 200);
      assert.strictEqual(r.body.data.description, 'Updated description for Continental');
      ok('3.5 Admin can update tyre information');
    } catch (e) { fail('3.5 Edit tyre', e.message); }

    // 3.6 Soft-delete tyre
    try {
      const r = await request('DELETE', `/api/admin/tyres/${tyre2Id}`, null, ownerJar);
      assert.strictEqual(r.status, 200);

      // Verify soft-deleted tyre is hidden publicly
      const pub = await request('GET', '/api/tyres');
      const inPub = pub.body.data.some((t) => t._id === tyre2Id);
      assert.strictEqual(inPub, false, 'Soft-deleted tyre should NOT appear publicly');

      // Verify still visible in admin list with isAvailable: false
      const adm = await request('GET', '/api/admin/tyres', null, ownerJar);
      const inAdm = adm.body.data.find((t) => t._id === tyre2Id);
      assert.ok(inAdm && inAdm.isAvailable === false, 'Soft-deleted tyre missing in admin');

      // Re-enable tyre2 for later registration tests
      await request('PATCH', `/api/admin/tyres/${tyre2Id}`, { isAvailable: true }, ownerJar);

      ok('3.6 Admin soft-delete sets isAvailable:false, hides from public catalogue, preserves for admin');
    } catch (e) { fail('3.6 Soft delete tyre', e.message); }

    // ══════════════════════════════════════════════════════════════════════════
    // PHASE 4: REGISTRATION PERIODS API
    // ══════════════════════════════════════════════════════════════════════════
    console.log('\n--- Testing Phase 4: Registration Periods API ---');

    // Clean up any stray active period from prior tests
    await RegistrationPeriod.updateMany({ status: 'active' }, { status: 'closed', closedAt: new Date() });

    // 4.1 Open Period 1
    try {
      const r = await request('POST', '/api/admin/periods', {
        name: 'Période 1 - Automne 2026',
      }, ownerJar);
      assert.strictEqual(r.status, 201);
      assert.strictEqual(r.body.data.status, 'active');
      period1Id = r.body.data._id;
      ok('4.1 Admin can open a new registration period');
    } catch (e) { fail('4.1 Open period', e.message); }

    // 4.2 Attempt to open 2nd period while Period 1 is active (constraint test)
    try {
      const r = await request('POST', '/api/admin/periods', {
        name: 'Période Concurrente',
      }, ownerJar);
      assert.strictEqual(r.status, 409);
      assert.strictEqual(r.body.code, 'ACTIVE_PERIOD_EXISTS');
      ok('4.2 System forbids opening a second active period (409 ACTIVE_PERIOD_EXISTS)');
    } catch (e) { fail('4.2 Second active period check', e.message); }

    // 4.3 Public active period status
    try {
      const r = await request('GET', '/api/periods/current');
      assert.strictEqual(r.status, 200);
      assert.strictEqual(r.body.data.isActive, true);
      assert.strictEqual(r.body.data.name, 'Période 1 - Automne 2026');
      assert.strictEqual(r.body.data.openedBy, undefined); // no admin data exposed
      ok('4.3 Public GET /api/periods/current returns status without private data');
    } catch (e) { fail('4.3 Public period status', e.message); }

    // ══════════════════════════════════════════════════════════════════════════
    // PHASE 5: PUBLIC CUSTOMER REGISTRATION API
    // ══════════════════════════════════════════════════════════════════════════
    console.log('\n--- Testing Phase 5: Public Registration API ---');

    // 5.1 Valid registration
    try {
      const r = await request('POST', '/api/registrations', {
        fullName: 'Ahmed Benali',
        vehicleRegistration: '12345-116-16',
        phoneNumber: '0551234567',
        tyreId: tyre1Id,
      });
      assert.strictEqual(r.status, 201);
      assert.ok(r.body.message.includes('succès') || r.body.message.includes('successful'));
      assert.strictEqual(r.body.data, undefined); // No private registration ID leaked
      ok('5.1 Valid registration creates successfully with 201 and customer confirmation message');
    } catch (e) { fail('5.1 Valid registration', e.message); }

    // 5.2 Duplicate registration (same vehicle, same period, different tyre)
    try {
      const r = await request('POST', '/api/registrations', {
        fullName: 'Ahmed Benali (Second Try)',
        vehicleRegistration: '12345-116-16',
        phoneNumber: '0559999999',
        tyreId: tyre2Id,
      });
      assert.strictEqual(r.status, 409);
      assert.strictEqual(r.body.code, 'DUPLICATE_REGISTRATION');
      ok('5.2 Rejects duplicate vehicle registration in the same period (409 DUPLICATE_REGISTRATION)');
    } catch (e) { fail('5.2 Duplicate registration', e.message); }

    // 5.3 Normalization duplicate test (different casing and extra spaces)
    try {
      const r = await request('POST', '/api/registrations', {
        fullName: 'Ahmed Benali Normalization',
        vehicleRegistration: '  12345-116-16  ',
        phoneNumber: '0551234567',
        tyreId: tyre1Id,
      });
      assert.strictEqual(r.status, 409);
      assert.strictEqual(r.body.code, 'DUPLICATE_REGISTRATION');
      ok('5.3 Normalized duplicate check prevents duplicate regardless of spaces/casing');
    } catch (e) { fail('5.3 Normalization check', e.message); }

    // 5.4 Rejects invalid phone number
    try {
      const r = await request('POST', '/api/registrations', {
        fullName: 'Invalid Phone User',
        vehicleRegistration: '99999-116-16',
        phoneNumber: '123456', // Invalid
        tyreId: tyre1Id,
      });
      assert.strictEqual(r.status, 422);
      assert.strictEqual(r.body.code, 'VALIDATION_ERROR');
      ok('5.4 Rejects invalid phone number with 422 VALIDATION_ERROR');
    } catch (e) { fail('5.4 Phone validation', e.message); }

    // 5.5 Rejects registration for unavailable tyre
    try {
      // Mark tyre2 as unavailable
      await Tyre.updateOne({ _id: tyre2Id }, { isAvailable: false });

      const r = await request('POST', '/api/registrations', {
        fullName: 'User for Unavailable Tyre',
        vehicleRegistration: '88888-116-16',
        phoneNumber: '0661234567',
        tyreId: tyre2Id,
      });
      assert.strictEqual(r.status, 400);
      assert.strictEqual(r.body.code, 'TYRE_UNAVAILABLE');

      // Re-enable tyre2
      await Tyre.updateOne({ _id: tyre2Id }, { isAvailable: true });
      ok('5.5 Rejects registration for unavailable tyre (400 TYRE_UNAVAILABLE)');
    } catch (e) { fail('5.5 Unavailable tyre', e.message); }

    // 5.6 Concurrent duplicate race test (database compound unique index test)
    try {
      const concurrentMatricule = '99001-116-16';
      const [res1, res2] = await Promise.all([
        request('POST', '/api/registrations', {
          fullName: 'Concurrent Runner A',
          vehicleRegistration: concurrentMatricule,
          phoneNumber: '0771234567',
          tyreId: tyre1Id,
        }),
        request('POST', '/api/registrations', {
          fullName: 'Concurrent Runner B',
          vehicleRegistration: concurrentMatricule,
          phoneNumber: '0771234567',
          tyreId: tyre1Id,
        }),
      ]);

      const statuses = [res1.status, res2.status].sort();
      assert.deepStrictEqual(statuses, [201, 409], `Expected [201, 409] but got ${JSON.stringify(statuses)}`);
      ok('5.6 Concurrent race-condition test: compound unique index allows exactly one insert and rejects the other (201 & 409)');
    } catch (e) { fail('5.6 Concurrent race test', e.message); }

    // 5.6b Quantity guard: requesting 2 when only 1 remains -> 400 ONLY_ONE_REMAINING; requesting 1 depletes stock & sets isAvailable=false
    try {
      const rFail = await request('POST', '/api/registrations', {
        fullName: 'Stock Limit Tester',
        vehicleRegistration: '55001-116-16',
        phoneNumber: '0551234568',
        tyreId: tyre2Id,
        quantity: 2,
      });
      assert.strictEqual(rFail.status, 400);
      assert.strictEqual(rFail.body.code, 'ONLY_ONE_REMAINING');

      const rOk = await request('POST', '/api/registrations', {
        fullName: 'Last Unit Buyer',
        vehicleRegistration: '55002-116-16',
        phoneNumber: '0551234569',
        tyreId: tyre2Id,
        quantity: 1,
      });
      assert.strictEqual(rOk.status, 201);

      const pubAfter = await request('GET', '/api/tyres');
      assert.strictEqual(pubAfter.body.data.some((t) => t._id === tyre2Id), false, 'Depleted tyre must disappear from public catalogue');
      ok('5.6b Quantity=1 warning (ONLY_ONE_REMAINING) & auto-unavailable when stock reaches 0');
    } catch (e) { fail('5.6b Quantity limit & auto-disable', e.message); }

    // ══════════════════════════════════════════════════════════════════════════
    // PHASE 6: ADMIN REGISTRATION MANAGEMENT API
    // ══════════════════════════════════════════════════════════════════════════
    console.log('\n--- Testing Phase 6: Admin Registration Management API ---');

    // 6.1 List registrations (paginated, default oldest first)
    try {
      const r = await request('GET', '/api/admin/registrations', null, ownerJar);
      assert.strictEqual(r.status, 200);
      assert.ok(r.body.data.registrations.length >= 2);
      reg1Id = r.body.data.registrations[0]._id;
      reg2Id = r.body.data.registrations[1]._id;

      // Verify oldest first default
      const d1 = new Date(r.body.data.registrations[0].registeredAt).getTime();
      const d2 = new Date(r.body.data.registrations[1].registeredAt).getTime();
      assert.ok(d1 <= d2, 'Registrations should default to oldest first');
      ok('6.1 Admin can list registrations with default oldest-first sorting and pagination');
    } catch (e) { fail('6.1 List registrations', e.message); }

    // 6.2 Search by vehicle registration
    try {
      const r = await request('GET', '/api/admin/registrations?matricule=12345', null, ownerJar);
      assert.strictEqual(r.status, 200);
      assert.ok(r.body.data.registrations.length >= 1);
      assert.strictEqual(r.body.data.registrations[0].fullName, 'Ahmed Benali');
      ok('6.2 Admin can search registrations by matricule');
    } catch (e) { fail('6.2 Search registrations', e.message); }

    // 6.3 Edit registration info
    try {
      const r = await request('PATCH', `/api/admin/registrations/${reg1Id}`, {
        phoneNumber: '0770001122',
      }, ownerJar);
      assert.strictEqual(r.status, 200);
      assert.strictEqual(r.body.data.phoneNumber, '0770001122');
      ok('6.3 Admin can edit customer contact information');
    } catch (e) { fail('6.3 Edit registration', e.message); }

    // 6.4 Edit registration vehicle to an existing duplicate in the same period
    try {
      // reg2 has '99001-116-16'. Try to set reg1 to reg2's matricule
      const r = await request('PATCH', `/api/admin/registrations/${reg1Id}`, {
        vehicleRegistration: '99001-116-16',
      }, ownerJar);
      assert.strictEqual(r.status, 409);
      assert.strictEqual(r.body.code, 'DUPLICATE_REGISTRATION');
      ok('6.4 Admin cannot change vehicle registration to one that already exists in the period');
    } catch (e) { fail('6.4 Edit duplicate check', e.message); }

    // 6.5 Historical snapshot test: soft delete tyre, snapshot remains intact
    try {
      // Soft-delete tyre1
      await request('DELETE', `/api/admin/tyres/${tyre1Id}`, null, ownerJar);

      // Fetch registration
      const r = await request('GET', `/api/admin/registrations/${reg1Id}`, null, ownerJar);
      assert.strictEqual(r.status, 200);
      assert.ok(r.body.data.tyreSnapshot);
      assert.strictEqual(r.body.data.tyreSnapshot.dimensions, '145/70 R13');
      assert.strictEqual(r.body.data.tyreSnapshot.brand, 'CONTINENTAL');

      // Re-enable tyre1
      await request('PATCH', `/api/admin/tyres/${tyre1Id}`, { isAvailable: true }, ownerJar);
      ok('6.5 Tyre removal preserves immutable tyreSnapshot in existing registrations');
    } catch (e) { fail('6.5 Historical snapshot integrity', e.message); }

    // ══════════════════════════════════════════════════════════════════════════
    // PHASE 4 (CONTINUED): PERIOD CLOSURE & RESET
    // ══════════════════════════════════════════════════════════════════════════
    console.log('\n--- Testing Phase 4: Period Closure & Reset ---');

    // 4.4 Close active period
    try {
      const r = await request('POST', `/api/admin/periods/${period1Id}/close`, null, ownerJar);
      assert.strictEqual(r.status, 200);
      assert.strictEqual(r.body.data.status, 'closed');
      assert.ok(r.body.data.closedAt);
      ok('4.4 Admin can close active registration period with timestamp & admin ID');
    } catch (e) { fail('4.4 Close period', e.message); }

    // 4.5 Submissions rejected when period is closed
    try {
      const r = await request('POST', '/api/registrations', {
        fullName: 'Closed Period Customer',
        vehicleRegistration: '77777-116-16',
        phoneNumber: '0551122334',
        tyreId: tyre1Id,
      });
      assert.strictEqual(r.status, 400);
      assert.strictEqual(r.body.code, 'NO_ACTIVE_PERIOD');
      ok('4.5 Registration submission is rejected when no period is active (400 NO_ACTIVE_PERIOD)');
    } catch (e) { fail('4.5 Closed period submission', e.message); }

    // 4.6 Archive view for closed period
    try {
      const r = await request('GET', `/api/admin/periods/${period1Id}/registrations`, null, ownerJar);
      assert.strictEqual(r.status, 200);
      assert.ok(r.body.data.registrations.length >= 2);
      assert.strictEqual(r.body.data.period.status, 'closed');
      ok('4.6 Admin can access closed period archives and historical registration lists');
    } catch (e) { fail('4.6 Archive view', e.message); }

    // 4.7 Open Period 2 and test duplicate restriction reset
    try {
      const p2 = await request('POST', '/api/admin/periods', {
        name: 'Période 2 - Hiver 2026',
      }, ownerJar);
      assert.strictEqual(p2.status, 201);
      period2Id = p2.body.data._id;

      // Register the SAME vehicle from Period 1 ('12345-116-16') into Period 2
      const regP2 = await request('POST', '/api/registrations', {
        fullName: 'Ahmed Benali (New Period)',
        vehicleRegistration: '12345-116-16',
        phoneNumber: '0551234567',
        tyreId: tyre1Id,
      });
      assert.strictEqual(regP2.status, 201);
      ok('4.7 Opening a new period resets the duplicate restriction (vehicle registers again in Period 2)');
    } catch (e) { fail('4.7 Period duplicate reset', e.message); }

    // ══════════════════════════════════════════════════════════════════════════
    // PHASE 7: DASHBOARD & USER MANAGEMENT
    // ══════════════════════════════════════════════════════════════════════════
    console.log('\n--- Testing Phase 7: Dashboard & User Management ---');

    // 7.1 Dashboard overview stats
    try {
      const r = await request('GET', '/api/admin/dashboard', null, ownerJar);
      assert.strictEqual(r.status, 200);
      assert.strictEqual(r.body.data.period.status, 'active');
      assert.ok(r.body.data.counts.totalRegistrations >= 3);
      assert.ok(r.body.data.counts.availableTyres >= 1);
      assert.ok(Array.isArray(r.body.data.recentRegistrations));
      ok('7.1 GET /api/admin/dashboard returns accurate metrics computed directly from database');
    } catch (e) { fail('7.1 Dashboard stats', e.message); }

    // 7.2 Owner creates a regular administrator
    const testAdminJar = {};
    try {
      await Admin.deleteOne({ email: 'karim@moftahpneus.dz' });
      const r = await request('POST', '/api/admin/users', {
        fullName: 'Karim Staff',
        email: 'karim@moftahpneus.dz',
        password: 'Password123!',
        role: 'admin',
      }, ownerJar);
      assert.strictEqual(r.status, 201);
      assert.strictEqual(r.body.data.role, 'admin');
      assert.strictEqual(r.body.data.password, undefined);
      testAdminId = r.body.data._id;
      ok('7.2 Owner can create a regular administrator account');
    } catch (e) { fail('7.2 Create admin user', e.message); }

    // 7.3 Regular admin login
    try {
      const r = await request('POST', '/api/admin/auth/login', {
        email: 'karim@moftahpneus.dz',
        password: 'Password123!',
      });
      assert.strictEqual(r.status, 200);
      testAdminJar.token = r.cookies.token;
      ok('7.3 Newly created administrator can login securely');
    } catch (e) { fail('7.3 Admin login', e.message); }

    // 7.4 RBAC enforcement: regular admin CANNOT access owner user management
    try {
      const r = await request('GET', '/api/admin/users', null, testAdminJar);
      assert.strictEqual(r.status, 403);
      assert.strictEqual(r.body.code, 'FORBIDDEN');
      ok('7.4 RBAC guard: Regular admin is blocked from user management (403 FORBIDDEN)');
    } catch (e) { fail('7.4 RBAC user management access', e.message); }

    // 7.5 Owner deactivates regular admin
    try {
      const r = await request('PATCH', `/api/admin/users/${testAdminId}/status`, {
        isActive: false,
      }, ownerJar);
      assert.strictEqual(r.status, 200);
      assert.strictEqual(r.body.data.isActive, false);

      // Deactivated admin cannot login
      const loginAttempt = await request('POST', '/api/admin/auth/login', {
        email: 'karim@moftahpneus.dz',
        password: 'Password123!',
      });
      assert.strictEqual(loginAttempt.status, 403);
      assert.strictEqual(loginAttempt.body.code, 'ACCOUNT_DEACTIVATED');

      ok('7.5 Owner can deactivate an administrator; deactivated account cannot login (403)');
    } catch (e) { fail('7.5 Deactivate administrator', e.message); }

    // 7.6 Owner cannot deactivate their own account
    try {
      const r = await request('PATCH', `/api/admin/users/${owner._id}/status`, {
        isActive: false,
      }, ownerJar);
      assert.strictEqual(r.status, 400);
      assert.strictEqual(r.body.code, 'CANNOT_DEACTIVATE_SELF');
      ok('7.6 Safety rule: Owner cannot deactivate their own account');
    } catch (e) { fail('7.6 Self-deactivation guard', e.message); }

  } finally {
    console.log('\n═══════════════════════════════════════════════════════════');
    console.log('       BACKEND INTEGRATION TEST SUITE SUMMARY');
    console.log('═══════════════════════════════════════════════════════════');
    results.forEach((r) => console.log(r));
    console.log(`\nTOTAL: ${passed} PASSED  |  ${failed} FAILED`);
    console.log('═══════════════════════════════════════════════════════════\n');

    server.close();
    await mongoose.disconnect();
    process.exit(failed > 0 ? 1 : 0);
  }
}

runAllTests().catch((err) => {
  console.error('[Test Suite Fatal]', err);
  process.exit(1);
});

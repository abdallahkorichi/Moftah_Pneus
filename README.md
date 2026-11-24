# Tyre Registration & Availability Management Platform
**EURL Moftah Pneus**

A multilingual (French / Arabic / English) MERN web application for managing tyre registration requests and customer registrations in Algeria.

---

## Project Structure

```
EURL_Moftah_Pneus/
├── backend/      Node.js / Express API
└── frontend/     React / Vite client  (Phase 2+)
```

---

## Prerequisites

| Tool | Version |
|---|---|
| Node.js | ≥ 18.0.0 |
| npm | ≥ 9 |
| MongoDB | Local 6+ or Atlas |

---

## Backend Setup

```bash
cd backend

# 1. Copy environment file and fill in your values
cp .env.example .env

# 2. Install dependencies
npm install

# 3. Create the first owner administrator account
npm run seed

# 4. Start development server (with auto-reload)
npm run dev

# 5. Start production server
npm start
```

The API will be available at `http://localhost:5000`.

Health check: `GET http://localhost:5000/health`

---

## Environment Variables

See [`backend/.env.example`](backend/.env.example) for the full list.

| Variable | Description | Required |
|---|---|---|
| `MONGODB_URI` | MongoDB connection string | ✅ |
| `JWT_SECRET` | Long random secret for JWT signing | ✅ |
| `JWT_EXPIRES_IN` | JWT lifetime (e.g. `8h`) | ✅ |
| `CORS_ORIGIN` | Deployed frontend URL | ✅ |
| `COOKIE_SECURE` | `true` in production (HTTPS only) | ✅ |
| `PORT` | API server port (default `5000`) | Optional |
| `NODE_ENV` | `development` \| `production` | Optional |
| `SEED_OWNER_NAME` | Initial owner display name | Seed only |
| `SEED_OWNER_EMAIL` | Initial owner email | Seed only |
| `SEED_OWNER_PASSWORD` | Initial owner password | Seed only |

> ⚠️ **Never commit `.env` to Git.** It is listed in `.gitignore`.

---

## Seed Script

Creates the first owner administrator. Safe to run multiple times (idempotent).

```bash
cd backend
npm run seed
```

**Change the owner password immediately after first login.**

---

## Frontend Setup

```bash
cd frontend

# 1. Install dependencies
npm install

# 2. Start development server
npm run dev

# 3. Build for production
npm run build
```

The frontend application runs on `http://localhost:5173` and proxies API calls to `http://localhost:5000`.

---

## Implementation Phases

| Phase | Description | Status |
|---|---|---|
| 1 | Foundation — scaffold, models, indexes, seed script | ✅ Complete |
| 2 | Authentication & RBAC | ✅ Complete |
| 3 | Tyre Catalogue API (dimensions filter, soft delete) | ✅ Complete |
| 4 | Registration Periods API (single active guard, archive) | ✅ Complete |
| 5 | Public Registration Flow (race-condition duplicate guard) | ✅ Complete |
| 6 | Admin Registration Management (oldest-first, snapshot audit) | ✅ Complete |
| 7 | Dashboard & Admin User Management (owner-only RBAC) | ✅ Complete |
| 8 | React App Scaffold & i18n Foundation (FR / AR / EN + RTL) | ✅ Complete |
| 9 | Public Interface (Catalogue, 3 Dimension Filters, Form) | ✅ Complete |
| 10 | Admin Dashboard Interface (Tables, CRUD, Dialogs) | ✅ Complete |
| 11 | i18n, RTL & Mobile Polish | ✅ Complete |
| 12 | Production Hardening & Deployment | ✅ Ready |

---

## Running the Automated Backend Test Suite

To verify all 32 end-to-end backend tests against your MongoDB Atlas cluster:

```bash
cd backend
npm test
```

All 32 test scenarios test:
- Authenticated login, session persistence via HttpOnly cookie, and RBAC enforcement.
- Tyre creation with split dimensions (`width`, `aspectRatio`, `rimDiameter`), filtering, and soft-delete availability.
- Registration periods: single active period constraint and archive retrieval.
- Customer registrations: Algerian phone validation, matricule normalization, and concurrent duplicate race prevention via compound unique database index.
- Registration editing with duplicate re-checking and preservation of immutable tyre snapshots.
- Period closure and duplicate restriction reset when a new period opens.
- Computed dashboard statistics and owner-only user management (account activation/deactivation).

---

## Open Client Questions

The following must be confirmed before the corresponding phase is finalized:

1. **Matricule format** — exact accepted Algerian formats and normalization rules *(blocks Phase 5 final)*
2. **Phone validation** — Algerian only (`05/06/07`) or international? *(blocks Phase 5 final)*
3. **One active period rule** — confirmed as the intended behaviour?
4. **Admin tyre correction** — can admins change the tyre model on an existing registration?
5. **Archive visibility** — all admins or owner only?
6. **Company content** — name, logo, contact info, branding

---

## Security Notes

- Passwords are hashed with bcrypt (cost factor 12).
- Sessions use HttpOnly + Secure + SameSite cookies.
- All admin routes require authentication + RBAC.
- Rate limiting applied to login and public registration endpoints.
- Input validated on the backend with express-validator.
- Database-level unique index prevents duplicate registrations under concurrent load.

---

## Database Backup

> **Important before production launch:**
> - Enable automated backups on MongoDB Atlas (M10+ tier supports point-in-time recovery).
> - For free-tier Atlas, set up manual `mongodump` exports on a schedule.
> - Document the backup schedule and restoration procedure here before go-live.

---

## License

Proprietary — EURL Moftah Pneus. All rights reserved.

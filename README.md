# EURL Moftah Pneus — Tyre Availability & Registration Platform

A modern, responsive, **trilingual (French / Arabic / English)** full-stack web platform built for **EURL Moftah Pneus** (Algeria). It allows drivers to browse currently available tyre dimensions and submit vehicle registration requests online, while providing the business with a secure administration dashboard to manage tyre catalogues, active registration periods, customer requests, and site information.

---

## Key Features

### Public Customer Experience
* **Multilingual & RTL Ready:** Instant switching between **Français**, **العربية** (full right-to-left layout with Cairo typography), and **English**.
* **Interactive Tyre Catalogue:** Filter available tyres by exact dimensions (**Width / Largeur**, **Aspect Ratio / Hauteur**, **Rim Diameter / Diamètre**) and rim type, including C variants for diameters 13–17, or search by brand and model, accompanied by a live visual tyre size preview.
* **Algerian Vehicle Registration Form:** 3-part matricule input (`Serial - Year/Type - Wilaya`) with auto-advance, live license plate preview, and Algerian phone number validation — no customer account required.
* **Duplicate Protection:** Prevents the same vehicle from registering more than once during the same active period.
* **Dynamic Location & Contact Footer:** Displays shop address, an interactive Google Maps location & direct link, opening/closing hours, owner phone, and email.

### Administration Dashboard
* **Real-Time Overview:** Live metrics for active period registrations, historical totals, available tyres, and recent submissions.
* **Registration Management:** Oldest-first queue sorting, search by matricule/name/phone, period filtering, detailed view with immutable tyre snapshots, and customer contact editing.
* **Tyre Catalogue Control:** Create, edit, hide/show (`isAvailable`), or permanently delete tyre models without breaking historical registration records.
* **Registration Periods & Archives:** Open or close registration periods (enforcing one active period at a time), consult archived period records, and clean up closed archives.
* **Site Settings:** Live management of shop opening/closing hours, Google Maps location, and owner phone/email shown in the public footer.
* **Role-Based Access Control (RBAC):** Secure HttpOnly JWT authentication with `owner` (Super Admin) and `admin` roles.

---

## Tech Stack

* **Frontend:** React 18, Vite, Tailwind CSS, React Router, i18next, Axios, Lucide Icons
* **Backend:** Node.js, Express, MongoDB, Mongoose, express-validator, bcryptjs, jsonwebtoken

---

## Project Structure

```text
EURL_Moftah_Pneus/
├── backend/       # Express REST API, Mongoose models, auth & validation
├── frontend/      # React + Vite client application & i18n locales (FR / AR / EN)
└── package.json   # Unified build & start scripts for deployment
```

---

## Local Development

### 1. Install Dependencies
```bash
npm run install:all
```

### 2. Configure Environment Variables
Create `backend/.env` with your MongoDB connection string, JWT secret, and CORS origin:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=your_mongodb_connection_uri
JWT_SECRET=your_random_secret_key
JWT_EXPIRES_IN=8h
CORS_ORIGIN=http://localhost:5173
COOKIE_SECURE=false
```

### 3. Run Development Servers
Open two terminals:
```bash
# Terminal 1 — Backend API (http://localhost:5000)
cd backend && npm run dev

# Terminal 2 — Frontend Client (http://localhost:5173)
cd frontend && npm run dev
```

---

## Production Build & Start

```bash
npm run build   # Installs dependencies and builds the React frontend
npm start       # Serves the API and compiled frontend via Express
```

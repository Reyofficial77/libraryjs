# Admin Dashboard and Auth Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement admin authentication (`/login`), secure admin session handling with cookie and `sessions` table (Approach A), admin dashboard with multiple useful tabs (`/dashboard`), and restrict submission creation/moderation to admin only, redirecting `/submit` to `/login`.

**Architecture:** 
- Database table `sessions` already exists in `server/db/schema.js`. We will add seed script or support to create the initial admin user.
- Backend API endpoints in `server/` or `api/`:
  - `POST /api/auth/login` - validates credentials, creates session token, sets httpOnly cookie.
  - `POST /api/auth/logout` - clears session cookie and removes from database.
  - `GET /api/auth/me` - returns current admin info.
  - `GET /api/admin/stats` - dashboard summary metrics.
  - `GET /api/admin/submissions` - list submissions.
  - `POST /api/admin/submissions/:id/approve` or reject.
  - `GET /api/admin/libraries` & CRUD.
  - `GET /api/admin/categories` & CRUD.
  - `GET /api/admin/users` & CRUD.
- Frontend React pages:
  - `src/pages/Login.jsx`
  - `src/pages/Dashboard.jsx` (with tabs: Overview, Submissions, Libraries, Categories, Users, Traffic)
  - Protected route wrapper for `/dashboard`.

**Tech Stack:** React 19, React Router v7, Tailwind CSS, Lucide icons, Neon PostgreSQL + Drizzle ORM, Zod validation.

**Spec:** User prompt & conversation decisions (Approach A auth, admin dashboard with tabs including traffic, anonymous regular users, direct `/submit` to `/login`).

## Global Constraints
- Electric blue accent (`#3B82F6`), no shadows, no gradients, minimalist borders.
- Server-side verification for all admin actions.
- Secure cookie configuration (`httpOnly`, `SameSite=Lax`, `Secure` in production).

## Review Focus
1. Session expiration / logout revocation.
2. Unauthorized access prevention on `/dashboard` and `/api/admin/*`.
3. Input validation on login and admin CRUD forms.

---

### Task 1: Database Setup & Initial Admin Seeder

**Files:**
- Modify: `server/db/seed.js`
- Create/Modify: `server/services/auth.js` (session helpers)

**Interfaces:**
- Consumes: Neon DB client
- Produces: Password hashing utility, session verification middleware/helper, initial admin seed data.

- [ ] **Step 1: Update `server/db/seed.js` to create an initial admin user (`admin@libraryjs.local` / `admin123`)**
- [ ] **Step 2: Create `server/services/auth.js` with password hashing (using Web Crypto `crypto.subtle` or Node `crypto` pbkdf2/scrypt) and session token generation**
- [ ] **Step 3: Run seed script to verify database connection and admin seeding**

---

### Task 2: Auth API Endpoints

**Files:**
- Create: `api/auth/login.js`, `api/auth/logout.js`, `api/auth/me.js`

**Interfaces:**
- Consumes: `users`, `sessions` tables
- Produces: `/api/auth/login`, `/api/auth/logout`, `/api/auth/me` endpoints

- [ ] **Step 1: Implement `POST /api/auth/login` validating username/email and password, setting httpOnly session cookie**
- [ ] **Step 2: Implement `GET /api/auth/me` verifying session cookie and returning user details**
- [ ] **Step 3: Implement `POST /api/auth/logout` revoking session and clearing cookie**

---

### Task 3: Admin API Endpoints

**Files:**
- Create: `api/admin/stats.js`, `api/admin/submissions/index.js`, `api/admin/submissions/[id].js`, `api/admin/libraries/index.js`, `api/admin/categories/index.js`, `api/admin/users/index.js`

**Interfaces:**
- Consumes: session auth middleware/helper
- Produces: Admin management endpoints for stats, submissions moderation, libraries, categories, users, and traffic metrics.

- [ ] **Step 1: Implement admin auth middleware for Vercel functions (`server/middleware/admin.js`)**
- [ ] **Step 2: Implement `GET /api/admin/stats` and traffic metrics**
- [ ] **Step 3: Implement submissions moderation endpoints (`/api/admin/submissions`)**
- [ ] **Step 4: Implement libraries, categories, and users CRUD endpoints under `/api/admin/...`**

---

### Task 4: Frontend Login & Dashboard Pages

**Files:**
- Create: `src/pages/Login.jsx`, `src/pages/Dashboard.jsx`
- Modify: `src/App.jsx`, `src/components/Navbar.jsx`, `src/pages/Submit.jsx` (redirect to login)

**Interfaces:**
- Consumes: `/api/auth/*` and `/api/admin/*`
- Produces: `/login` page and `/dashboard` with tabs (Overview, Submissions, Libraries, Categories, Users, Traffic)

- [ ] **Step 1: Create `src/pages/Login.jsx` with form, validation, and error handling**
- [ ] **Step 2: Redirect `/submit` to `/login` in `src/pages/Submit.jsx` or App routes**
- [ ] **Step 3: Create `src/pages/Dashboard.jsx` with tabs (Overview, Submissions, Libraries, Categories, Users, Traffic) matching design tokens**
- [ ] **Step 4: Wire up routes in `src/App.jsx` and add Dashboard/Login links**
- [ ] **Step 5: Build and verify production bundle (`npm run build`)**

# Freedom Dance Studio — Management Platform

> **Project status:** In development  
> **Started:** November 16, 2026  
> **Developer:** Stevenson  
> **Current phase:** Phase 7 — Payments and memberships (Batch B integration testing)  
> **Next task:** Step 10.9.10: restore backend connectivity on port 5001, then run the 20 HTTP integration tests.  
> **Last updated:** December 5, 2026  
> **Milestones:** 7 of 14 verified within current scope; milestone 8 in final testing.

A full-stack studio management application for dancers, instructors, managers, and administrators. Build and test this application separately from the existing [Freedom Dance Studio website](https://vegasfreedomdancestudio.com/), then consider connecting it at `app.vegasfreedomdancestudio.com`.

## Project in Action

- **Live app:** Not deployed yet
- **GitHub repository:** Add repository URL when available
- **Website:** https://vegasfreedomdancestudio.com/
- **Frontend development:** http://localhost:5173
- **Backend development:** http://localhost:5000
- **Isolated test API:** http://127.0.0.1:5001/api
- **Test database:** `freedom_dance_studio_test` (local PostgreSQL only)

## 1) Project Goal

- **Guests:** Browse classes and events, book and pay without a permanent account.
- **Members:** Register, sign in, book classes and private lessons, buy tickets, and manage memberships.
- **Instructors:** View assigned classes, rosters, and attendance.
- **Managers:** Manage classes, bookings, instructors, events, rentals, and payments.
- **Admins:** Manage staff permissions, settings, and studio operations.

**Important:** Public registration creates `MEMBER` accounts only. `INSTRUCTOR`, `MANAGER`, and `ADMIN` permissions require authorized administrative action. Guest checkout is not a privileged login role.

## 2) Technology Stack

| Layer                         | Technology                                             |
| ----------------------------- | ------------------------------------------------------ |
| Frontend                      | React + Vite                                           |
| Navigation                    | React Router                                           |
| Styling                       | Tailwind CSS + shadcn/ui                               |
| HTTP                          | Axios                                                  |
| Frontend authentication state | React Context (`AuthContext`)                          |
| Optional feature state        | Redux Toolkit + React Redux (planned; add when useful) |
| Forms and validation          | React Hook Form + Zod                                  |
| Backend                       | Node.js + Express                                      |
| Database                      | PostgreSQL + Prisma                                    |
| Database driver               | `pg` + `@prisma/adapter-pg`                            |
| Authentication                | Secure HttpOnly cookie-based sessions                  |
| Payments (planned)            | Stripe                                                 |
| Email (planned)               | Resend                                                 |
| SMS (planned)                 | Twilio                                                 |

> This app does **not** use the Jobster tutorial's Create React App, styled-components, bearer tokens in localStorage, or Jobster API. The Jobster document is a _formatting and learning-style reference_, not the implementation for this project.

## 3) Daily Development Workflow

1. Read **Current phase** and **Next task** at the top of this README.
2. Implement a coherent batch of related files (typically 5–10 or more), with backups and consolidated tests.
3. Validate syntax and imports, verify the isolated test database, then run functional and HTTP regression tests. Stop on failure.
4. Check errors in the browser console and server terminal.
5. Update the checklist **only when verified**.
6. Add a short development-log entry.
7. Commit working changes to Git.
8. Set the next task.

---

# Current Development Checkpoint — December 5, 2026

## Milestone tracker

| #   | Milestone                                 | Status                             |
| --- | ----------------------------------------- | ---------------------------------- |
| 1   | Database architecture                     | Verified within scope              |
| 2   | Authentication and roles                  | Core verified                      |
| 3   | Class scheduling and reservations         | Core verified                      |
| 4   | Checkout pricing and validation           | Verified                           |
| 5   | Order creation                            | Verified                           |
| 6   | Manual payments and fulfillment           | Verified                           |
| 7   | Membership catalog and management         | Core verified                      |
| 8   | Membership purchasing and activation      | Service tests passed; HTTP pending |
| 9   | Membership benefit redemption             | Pending                            |
| 10  | Frontend Freedom Checkout and memberships | Pending                            |
| 11  | Manager financial dashboard               | Pending                            |
| 12  | Stripe integration                        | Pending                            |
| 13  | Existing studio data integration          | Pending                            |
| 14  | Production deployment                     | Pending                            |

Seven of fourteen milestones are verified within their current scope. This is not an estimate of remaining time or production readiness.

## Verified test results

| Batch                                      | Result                            |
| ------------------------------------------ | --------------------------------- |
| Checkout creation                          | 10/10 passed                      |
| Manual payments and cancellation           | 13/13 passed                      |
| Membership Batch A internal checks         | 7/7 passed                        |
| Membership Batch B syntax and installation | 10/10 files verified              |
| Batch B runtime imports                    | 11/11 passed                      |
| Membership purchase and activation         | 26/26 passed                      |
| Batch B HTTP integration                   | 0/20 executed; connection refused |

The 26 membership tests covered pricing, guest rejection, account ownership, duplicate protection, payment authorization and amount validation, activation, participant access, entitlement allocation, billing, customer isolation, idempotency and unpaid cancellation. Do not rerun the state-changing suite blindly.

### Last verified local database state

| Record                     |              Count |
| -------------------------- | -----------------: |
| Orders                     |                  4 |
| Payments                   |                  2 |
| Membership plans           |                  1 |
| Subscriptions              |                  1 |
| Participants               |                  1 |
| Entitlements               |                  2 |
| Membership billing records |                  1 |
| Weekly class bookings      | 7 (prior baseline) |

No live payments or sent/delivered notifications were found by the functional suite. The synthetic $99 plan includes eight group classes and 60 private lesson minutes; it is not an official studio offering.

## Resume here — Step 10.9.10

The latest HTTP attempts failed before the first test with `ECONNREFUSED 127.0.0.1:5001`. Database verification succeeded. Backend startup output has not been supplied, so the cause is not yet established.

Terminal 1 (keep running):

```powershell
cd D:\Projects\freedom-dance-management\server
$env:NODE_ENV = "test"
npm start
```

Terminal 2:

```powershell
Test-NetConnection 127.0.0.1 -Port 5001
Invoke-RestMethod -Uri "http://127.0.0.1:5001/api/health" -TimeoutSec 10 | ConvertTo-Json -Depth 10
```

Require `environment: test` and `databaseVerified: true` before running the previously supplied 20-test HTTP suite. If startup fails, inspect its terminal output first. Do not reset the database or reinstall Batch B. The HTTP suite is expected to add two synthetic orders and bookings, without adding payments, if it completes successfully.

## Test environment and safety

- Node.js v24.18.0; Prisma 7.10.1.
- `NODE_ENV=test` selects `.env.test`; the database identity is checked before test startup.
- Local PostgreSQL database `freedom_dance_studio_test`, user `freedom_test_user`, port 5432.
- Email, SMS, AI, notification worker, Stripe and external payments are disabled in test mode. Synthetic manual payment records are permitted.
- Test frontend: `http://localhost:5173`; API: `http://127.0.0.1:5001`.
- Never use production customer data or credentials in fixtures. Do not run destructive migration/reset commands to fix connectivity.
- Keep secrets and local test credentials out of Git. Review backups and diffs before installing batches.

## Membership implementation scope and next batch

Batch B supports single-participant paid plans and manual activation after full payment. Subscription, participant, billing and entitlement records are created on fulfillment. Automatic renewal, Stripe payments, paid cancellations/refunds, couples and commitment-based plans, mixed membership/class carts and simultaneous weekly/monthly limits are not supported by this batch. Current allocation uses UTC calendar periods and seven-day windows from activation; confirm studio policy before launch.

Batch C will implement benefit redemption, allowance enforcement, reservation/consumption/restoration, expiration, attendance and cancellation integration. First-class-free eligibility and selected-day/social benefit restrictions still need explicit rules and tests. Do not advertise unsupported benefits as available online.

Import the existing Freedom Dance Studio instructor roster, class schedule and official membership offerings after validation; do not replace them with synthetic fixtures. Deployment requires safe migrations, production security review, Stripe verification, frontend integration and real-data validation.

---

# Phase 1 — React Setup and UI Foundation

## 4) Create the React App — Completed

From the project root:

```sh
npm create vite@latest client -- --template react
cd client
npm install
npm run dev
```

- [x] React + Vite development environment runs.
- [x] App is accessible locally.
- [x] Initial public UI and navigation created.
- [ ] Verify final page title, favicon, and all responsive layouts.

## 5) Install Frontend Dependencies — Core Setup Completed

The project uses React Router, Axios, Tailwind CSS, shadcn/ui, React Hook Form, and Zod. Install dependencies based on the actual `client/package.json` rather than reinstalling packages blindly.

For a fresh project, common packages include:

```sh
npm install react-router-dom axios lucide-react react-hook-form zod @hookform/resolvers
```

Configure Tailwind CSS and shadcn/ui using their documentation for the versions installed in the project.

- [x] React Router used for navigation.
- [x] Axios configured for backend requests.
- [x] Tailwind CSS and shadcn/ui used in the interface.
- [x] Form validation approach established.
- [ ] Review accessibility and mobile responsiveness across every page.

## 6) Project Structure

The following shows **important known folders/files**, not a claim that every planned folder already exists:

```text
freedom-dance-management/
├── README.md
├── client/
│   └── src/
│       ├── api/
│       │   └── axios.js
│       ├── auth/
│       │   └── AuthContext.jsx
│       ├── components/
│       │   └── Navbar.jsx
│       ├── pages/
│       │   └── Register.jsx
│       ├── App.jsx
│       └── main.jsx
└── server/
    ├── prisma/
    │   └── schema.prisma
    └── src/
        ├── lib/
        │   └── session.js
        └── index.js
```

Add folders for classes, bookings, memberships, events, and payments **when implementing those features**. Avoid empty placeholder files.

## 7) Routing and Protected Pages — Core Flow Tested

Key routes:

```text
/             Public landing
/login        Login
/register     Create dancer account
/dashboard    Protected dashboard
/profile      User profile (planned/verify)
/classes      Public classes (planned)
/events       Public events (planned)
/*            Not found
```

A protected route must wait until authentication finishes loading before redirecting:

```jsx
import { Navigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

export default function ProtectedRoute({ children }) {
  const { user, isLoading } = useAuth();

  if (isLoading) return <p>Loading...</p>;
  if (!user) return <Navigate to="/login" replace />;
  return children;
}
```

> Adjust import paths to match the actual file location. Frontend route protection improves UX; the **backend must independently authorize every protected API request**.

- [x] Login and dashboard navigation tested.
- [x] Protected dashboard redirects after logout.
- [x] Refreshing an authenticated dashboard retains the session.
- [ ] Verify 404 page and all remaining planned routes.

---

# Phase 2 — Express, PostgreSQL, and Prisma

## 8) Express API — Core Setup Completed

```sh
cd server
npm run dev
```

The API runs at `http://localhost:5000` in development.

### Health Check

```http
GET http://localhost:5000/api/health
```

Expected: a successful JSON response.

- [x] Express development server runs.
- [x] Health endpoint tested.
- [x] Frontend connects to backend.
- [ ] Audit error handling, security headers, rate limits, and environment-variable setup.

## 9) PostgreSQL and Prisma — Expanded Schema Working

Initial authentication models (the schema has since expanded):

- `User`: first name, last name, email, phone, hashed password, role, status, timestamps.
- `Session`: session token hash, expiration, revocation, user association.

Roles:

```prisma
enum Role {
  MEMBER
  INSTRUCTOR
  MANAGER
  ADMIN
}
```

Prisma 7 uses the PostgreSQL driver adapter in this project. Follow the existing Prisma configuration when adding models or migrations.

Useful commands (from `server/`):

```sh
npx prisma validate
 # Review migration strategy before applying changes; do not run against production.
npx prisma studio # Only after verifying the intended database
```

**Caution:** Review migration changes before applying them, especially against shared or production databases.

- [x] PostgreSQL connection tested.
- [x] `User` and `Session` models implemented.
- [x] Prisma can query users and sessions.
- [x] Expanded schema for scheduling, rooms, events, rentals, orders, payments, notifications and memberships.
- [x] Local test database schema and identity verified.
- [ ] Review production migration history and compatibility before deployment.

---

# Phase 3 — Authentication and Permissions

## 10) Axios — Cookies Between Frontend and Backend

**File:** `client/src/api/axios.js`

```js
// client/src/api/axios.js re-exports the shared API client.
// Shared Axios configuration uses baseURL: "/api",
// withCredentials: true, timeout: 15000.
```

Vite proxies `/api` to the backend: development port 5000, test port 5001. Start both processes in the same environment.

`withCredentials: true` allows the browser to send the session cookie to the API. Production origins and cookie settings must be configured separately.

## 11) Authentication API — Tested

| Method | Endpoint                    | Purpose         | Status                                       |
| ------ | --------------------------- | --------------- | -------------------------------------------- |
| `POST` | `/api/auth/register`        | Create member   | API tested; frontend flow needs verification |
| `POST` | `/api/auth/login`           | Sign in         | Tested                                       |
| `GET`  | `/api/auth/me`              | Restore session | Tested                                       |
| `POST` | `/api/auth/logout`          | Revoke session  | Tested                                       |
| `POST` | `/api/auth/forgot-password` | Request reset   | Planned                                      |
| `POST` | `/api/auth/reset-password`  | Complete reset  | Planned                                      |

The backend creates an HttpOnly session cookie after login. Do **not** store passwords or session tokens in browser localStorage.

## 12) AuthContext — Login, Refresh, and Logout Working

**File:** `client/src/auth/AuthContext.jsx`

Main responsibilities:

1. On app load, request `GET /auth/me`.
2. Keep the current user in React state.
3. Expose `signIn(email, password)`.
4. Expose `register(userData)`.
5. Expose `signOut()`.
6. Track `isLoading` while checking authentication.

The logout action should revoke the backend session **before** clearing local user state:

```js
const signOut = async () => {
  await api.post("/auth/logout");
  setUser(null);
};
```

- [x] Login works.
- [x] Login survives page refresh.
- [x] Logout revokes the session.
- [x] Logout redirects to `/login`.
- [x] Dashboard access is blocked after logout.

## 13) Navbar Dropdown — Fixed

**Problem:** The avatar menu initially crashed because the Base UI menu label was outside its required menu group.

**Fix:** Wrap menu labels/items in the appropriate `DropdownMenuGroup`.

**Problem:** Clicking **Sign Out** did nothing.

**Fix:** Use `onClick` instead of `onSelect` for the project's Base UI dropdown item:

```jsx
<DropdownMenuItem onClick={handleSignOut}>Sign Out</DropdownMenuItem>
```

**Verified:** Clicking Sign Out redirects to login, removes the authenticated avatar, and blocks `/dashboard` until login.

## 14) Register a New Dancer — Frontend Verification Pending

**Goal:** Confirm the React registration form creates a second user in PostgreSQL.

### Test steps

1. Start both development servers.
2. Visit `http://localhost:5173/register`.
3. Register with a **new email** and a valid password.
4. Confirm the UI shows success or an appropriate next step.
5. Open Prisma Studio or query the database to confirm the user exists.
6. Verify the new account has role `MEMBER`.
7. Log in using the newly registered account.
8. Test invalid inputs and duplicate emails.

- [ ] React registration completes successfully.
- [ ] User appears in PostgreSQL.
- [ ] New user has role `MEMBER`.
- [ ] New user can log in.
- [ ] Duplicate email and invalid form inputs show helpful errors.

**Do not mark this section complete until all tests pass.**

## 15) Profile Management — After Registration

Planned fields:

- First name
- Last name
- Email
- Phone number

Planned behavior:

- Load the authenticated user's profile.
- Edit allowed fields.
- Validate inputs on client and server.
- Save changes to PostgreSQL.
- Update `AuthContext` after a successful response.
- Prevent users from editing another user's profile.

- [ ] Create or verify profile page.
- [ ] Implement protected profile-update API.
- [ ] Save and reload profile changes.
- [ ] Test unauthorized updates.

## 16) Authentication Security — Before Production

- [ ] Password reset with single-use expiring tokens.
- [ ] Email verification.
- [ ] Rate-limit login and registration.
- [ ] Review CSRF defenses for cookie-authenticated mutations.
- [ ] Test session expiration and revocation.
- [ ] Enforce role permissions on backend endpoints.
- [ ] Test that one user cannot read or change another user's data.
- [ ] Review cookie settings for production HTTPS and domains.

---

# Phase 4 — Role-Based Dashboards

## 17) Dancer Dashboard

- [ ] Welcome and profile summary.
- [ ] Upcoming bookings and events.
- [ ] Membership status and remaining class benefits.
- [ ] Tickets, receipts, and payment history.
- [ ] Cancel/reschedule bookings according to studio policy.

## 18) Instructor Dashboard

- [ ] Assigned class calendar.
- [ ] Student roster for assigned classes only.
- [ ] Attendance check-in.
- [ ] Instructor availability and announcements.

## 19) Manager Dashboard

- [ ] Students and instructors overview.
- [ ] Manage classes, events, and bookings.
- [ ] Review rental requests.
- [ ] View authorized payment and membership information.

## 20) Admin Dashboard

- [ ] Staff invitations and role changes.
- [ ] Studio settings and pricing.
- [ ] Audit log for sensitive changes.
- [ ] Financial reports and reconciliation.

---

# Phase 5 — Classes, Events, and Schedules

## 21) Class Management

- [ ] Add `Class` and `ClassSession` Prisma models.
- [ ] Create, edit, archive classes.
- [ ] Store weekday, start/end time, room, capacity, level, instructor, and price.
- [x] Use `America/Los_Angeles` for studio scheduling.
- [x] Weekly class occurrence availability and cancellation checks tested.
- [ ] Display class durations clearly in the UI.

## 22) Event Management

- [x] Event and event-session schema implemented; scheduling conflict checks tested.
- [ ] Create workshops, socials, concerts, and intensives.
- [ ] Support event images, artists, locations, capacity, and ticket tiers.
- [ ] Support early-bird deadlines and publish/unpublish state.

---

# Phase 6 — Bookings, Tickets, and Attendance

## 23) Booking Flow

```text
Browse class or event
  -> Choose date / session / ticket
  -> Sign in, register, or continue as guest
  -> Backend checks availability and price
  -> Create pending booking
  -> Pay if required
  -> Confirm after verified payment
  -> Send confirmation
  -> Show booking in dashboard or guest email
```

- [x] WeeklyClassBooking model and API implemented.
- [x] Concurrent capacity and atomic booking rollback tested.
- [x] Guest email bookings tested.
- [x] Booking and order references implemented.
- [ ] Support cancellation and refund policies.
- [ ] Add attendance check-in.
- [ ] Add private lesson scheduling.

---

# Phase 7 — Payments and Memberships

## 24) Stripe Payments

- [ ] Create Stripe test configuration.
- [x] Calculate authoritative prices on the backend.
- [ ] Create checkout sessions.
- [ ] Verify webhook signatures.
- [ ] Process webhooks idempotently.
- [ ] Record payments, refunds, and receipts.
- [ ] Test successful, failed, and canceled payments.

## 25) Memberships

- [x] MembershipPlan, MembershipSubscription, MembershipParticipant, MembershipEntitlement, MembershipUsage and MembershipBilling schema implemented.
- [x] Single-participant paid membership purchase, activation and initial entitlement allocation tested.
- [ ] Enforce class credits during booking and attendance.
- [x] Membership access service exposes period dates and benefit balances.
- [ ] Connect frontend membership display.
- [ ] Apply benefits to bookings.
- [ ] Handle cancellations and failed renewals.

---

# Phase 8 — Email and SMS

## 26) Email with Resend

- [ ] Verify domain and configure credentials.
- [ ] Send booking confirmations and receipts.
- [ ] Send class reminders and cancellation notices.
- [ ] Track failures and retries.

## 27) SMS with Twilio

- [ ] Collect appropriate SMS consent.
- [ ] Send configurable reminders.
- [ ] Honor opt-outs.
- [ ] Track delivery status.

Use persistent background jobs for scheduled messages; do not rely on browser timers.

---

# Phase 9 — Studio Rentals and Reporting

## 28) Studio Rentals

- [ ] Public rental inquiry form.
- [x] Room availability service and conflict scenarios tested; public rental UI remains to verify.
- [ ] Manager approval workflow.
- [ ] Deposit and balance tracking.
- [ ] Rental confirmations and reminders.

## 29) Reporting

- [ ] Active members.
- [ ] Bookings and attendance.
- [ ] Revenue and refunds.
- [ ] Membership retention.
- [ ] Class and instructor utilization.
- [ ] Authorized exports.

---

# Phase 10 — Testing, Deployment, and Website Integration

## 30) Testing

- [x] Consolidated pricing, permissions and service-level tests executed.
- [x] Core auth and booking API checks; manual payment service tests passed.
- [ ] Complete Batch B HTTP integration and regression tests.
- [ ] End-to-end tests for guest/member booking.
- [ ] Test mobile and accessibility.
- [ ] Test session expiry, invalid inputs, and overbooking.
- [ ] Review privacy, terms, refund policy, backups, and logging.

## 31) Deployment

- [ ] Deploy frontend and API.
- [ ] Configure HTTPS, CORS, and production cookies.
- [ ] Apply database migrations safely.
- [ ] Verify production integrations.
- [ ] Configure monitoring and backups.

## 32) Connect Existing Studio Website

- [ ] Configure `app.vegasfreedomdancestudio.com` or chosen app URL.
- [ ] Add Login, Register, Dashboard, and Book Now links to marketing website.
- [ ] Connect class and event cards to the correct booking routes.
- [ ] Test desktop and mobile navigation between websites.
- [ ] Migrate records only after validation, if needed.

---

# API Reference

## Implemented / Tested Core Routes

```http
GET  /api/health
POST /api/auth/register
POST /api/auth/login
GET  /api/auth/me
POST /api/auth/logout
```

## Additional Implemented Routes

```http
GET   /api/membership-plans
GET   /api/membership-plans/:slug
GET   /api/membership-plans/manage
POST  /api/membership-plans/manage
PUT   /api/membership-plans/manage/:id
PATCH /api/membership-plans/manage/:id/visibility
GET   /api/memberships/me
GET   /api/memberships/manage
POST  /api/checkout/quote
POST  /api/checkout
GET   /api/orders
GET   /api/orders/:id
PATCH /api/orders/:id/cancel
POST  /api/payments/manual
GET   /api/weekly-bookings
POST  /api/weekly-bookings
```

Membership purchase HTTP regression is pending; service-level tests passed. Management routes require manager/admin authorization (weekly booking roster access also supports assigned instructors).

## Planned or Not Yet Verified Routes

```http
POST  /api/auth/forgot-password
POST  /api/auth/reset-password
GET   /api/classes
GET   /api/classes/:id/sessions
GET   /api/events
GET   /api/events/:id
POST  /api/bookings
GET   /api/bookings/mine
PATCH /api/bookings/:id/cancel
POST  /api/checkout/session
POST  /api/webhooks/stripe
GET   /api/instructor/classes
POST  /api/instructor/attendance
GET   /api/manager/bookings
POST  /api/manager/events
PATCH /api/manager/events/:id
POST  /api/admin/staff/invitations
```

All protected endpoints require **backend** authorization, not just hidden frontend buttons.

---

# Troubleshooting Notes

| Issue                              | What to check                                    |
| ---------------------------------- | ------------------------------------------------ |
| Frontend not loading               | Vite terminal, port, browser console             |
| API request fails                  | Express terminal, Axios base URL, CORS           |
| Login works but refresh logs out   | `/auth/me`, cookies, `withCredentials`           |
| Protected page redirects too early | Wait for `isLoading` in `ProtectedRoute`         |
| Avatar menu crashes                | Base UI `DropdownMenuGroup` structure            |
| Logout click does nothing          | Use dropdown item's `onClick` handler            |
| 401 Unauthorized                   | Session expiration, cookie, login state          |
| 403 Forbidden                      | Role and resource permissions                    |
| Prisma connection fails            | Database URL, adapter, database availability     |
| Registration fails                 | Zod validation, duplicate email, server response |

# Git Workflow

From the project root:

```sh
git status
git add README.md # Stage other reviewed files explicitly
git commit -m "docs: update Freedom Dance Studio development guide"
```

Recommended `.gitignore` entries:

```gitignore
node_modules/
dist/
.env
.env.*
!.env.example
*.log
.DS_Store
```

Never commit passwords, secrets, private customer records, or database dumps.

---

# Development Log

## November 16, 2026 — Project Planning

- **Worked on:** Defined platform goals, roles, phases, and standalone deployment strategy.
- **Created:** Initial README roadmap.
- **Learned:** Separating the management app from the marketing website allows independent testing.

## November 18, 2026 — Authentication Progress

- **Worked on:** Reviewed the React/Express authentication flow and debugged the navbar logout action.
- **What works:** Login, session persistence on refresh, protected dashboard, avatar dropdown, logout, and redirect to login.
- **Bugs fixed:** Base UI dropdown menu-group error; logout item needed `onClick` instead of `onSelect`.
- **Still to verify:** End-to-end registration from the React form, database persistence, and a second account's login.
- **Next task:** Register a second test dancer and verify the `MEMBER` record in PostgreSQL.
- **Git commit:** Add actual commit hash after committing.

## December 2–4, 2026 — Scheduling, checkout and memberships

- Expanded scheduling, availability, booking and notification infrastructure; verified local test isolation.
- Tested room conflicts, capacity, booking authorization, checkout pricing, order creation and manual payment fulfillment.
- Installed membership Batch A (catalog and access APIs) and Batch B (purchase and activation).
- Batch B: 10 files installed, 11 imports passed, 26 functional tests passed.
- Latest blocker: HTTP connection refused on port 5001; no HTTP integration tests executed.
- Next: recover backend startup, verify health, run HTTP regression, then implement Batch C.
- Git commit: not confirmed; record actual hash after review and commit.

## Daily Log Template

```md
### YYYY-MM-DD

- **Worked on:**
- **Files created/changed:**
- **What works:**
- **Bugs/errors:**
- **What I learned:**
- **Next task:**
- **Git commit:**
```

---

# Definition of Done

A feature is complete only when:

1. It works in the browser and/or API.
2. Expected errors are handled.
3. Backend authorization is tested where relevant.
4. Database changes are verified when applicable.
5. README checklist and development log are updated.
6. Working code is committed.

**Project motto:** Build a coherent batch. Test it. Understand it. Commit verified changes. Move to the next.

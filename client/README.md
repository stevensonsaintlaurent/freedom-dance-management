# Freedom Dance Studio — Management Platform

> **Project status:** In development  
> **Started:** November 16, 2026  
> **Developer:** Stevenson  
> **Current phase:** Phase 7 — Stripe sandbox integration, recovery and membership regression  
> **Next task:** Verify frontend Stripe sandbox configuration, then test a new unpaid application checkout and genuine Stripe expiration webhook.  
> **Last updated:** December 17, 2026  
> **Milestones:** 7 of 14 historically verified within scope; additional milestones partially verified. Not production-ready.

A full-stack studio management application for dancers, instructors, managers, and administrators. Build and test this application separately from the existing [Freedom Dance Studio website](https://vegasfreedomdancestudio.com/), then deploy the validated replacement on the existing `vegasfreedomdancestudio.com` domain. Keep the current public site online until cutover.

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

| Layer                          | Technology                                             |
| ------------------------------ | ------------------------------------------------------ |
| Frontend                       | React + Vite                                           |
| Navigation                     | React Router                                           |
| Styling                        | Tailwind CSS + shadcn/ui                               |
| HTTP                           | Axios                                                  |
| Frontend authentication state  | React Context (`AuthContext`)                          |
| Optional feature state         | Redux Toolkit + React Redux (planned; add when useful) |
| Forms and validation           | React Hook Form + Zod                                  |
| Backend                        | Node.js + Express                                      |
| Database                       | PostgreSQL + Prisma                                    |
| Database driver                | `pg` + `@prisma/adapter-pg`                            |
| Authentication                 | Secure HttpOnly cookie-based sessions                  |
| Payments (sandbox implemented) | Stripe                                                 |
| Email (planned)                | Resend                                                 |
| SMS (planned)                  | Twilio                                                 |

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

# Current Development Checkpoint — December 17, 2026

## Milestone tracker

| #   | Milestone                                 | Status                                                                        |
| --- | ----------------------------------------- | ----------------------------------------------------------------------------- |
| 1   | Database architecture                     | Verified within scope                                                         |
| 2   | Authentication and roles                  | Core verified                                                                 |
| 3   | Class scheduling and reservations         | Core verified                                                                 |
| 4   | Checkout pricing and validation           | Verified                                                                      |
| 5   | Order creation                            | Verified                                                                      |
| 6   | Manual payments and fulfillment           | Verified                                                                      |
| 7   | Membership catalog and management         | Core verified                                                                 |
| 8   | Membership purchasing and activation      | Service tests passed; HTTP pending                                            |
| 9   | Membership benefit redemption             | Pending                                                                       |
| 10  | Frontend Freedom Checkout and memberships | Checkout core verified; membership UI pending                                 |
| 11  | Manager financial dashboard               | Pending                                                                       |
| 12  | Stripe integration                        | Sandbox payment and signed webhook tracking verified; actual delivery pending |
| 13  | Existing studio data integration          | Pending                                                                       |
| 14  | Production deployment                     | Pending                                                                       |

Seven of fourteen milestones were verified at the December 5 checkpoint within their current scope. Later partial progress is documented below; a fresh milestone audit is required. This is not an estimate of remaining time or production readiness.

## Verified test results

| Batch                                      | Result                                     |
| ------------------------------------------ | ------------------------------------------ |
| Checkout creation                          | 10/10 passed                               |
| Manual payments and cancellation           | 13/13 passed                               |
| Membership Batch A internal checks         | 7/7 passed                                 |
| Membership Batch B syntax and installation | 10/10 files verified                       |
| Batch B runtime imports                    | 11/11 passed                               |
| Membership purchase and activation         | 26/26 passed                               |
| Batch B HTTP integration                   | 0/20 documented; connectivity now restored |

The 26 membership tests covered pricing, guest rejection, account ownership, duplicate protection, payment authorization and amount validation, activation, participant access, entitlement allocation, billing, customer isolation, idempotency and unpaid cancellation. Do not rerun the state-changing suite blindly.

### Historical database snapshot (December 5; not current counts)

The earlier suite recorded 4 orders, 2 payments, 1 membership plan, 1 subscription, 1 participant, 2 entitlements, 1 billing record and 7 baseline weekly bookings. Later tests changed the database. Re-query before relying on counts. The synthetic $99 plan is not an official studio offering.

## Resume here — December 17 checkpoint

- [x] Backend connectivity restored; `/api/health` returned success, test environment, verified database, Stripe sandbox and payments enabled; all other external services disabled.
- [x] Original $15 sandbox payment verified in Stripe and PostgreSQL: payment SUCCEEDED, order COMPLETED/PAID, item FULFILLED, class booking CONFIRMED.
- [x] Correct customer can recover the payment and see confirmation after refresh. Empty cart observed; automatic nonempty-to-empty transition still needs a fresh test.
- [x] Signed local webhook: invalid signature HTTP 400, valid HTTP 200, replay HTTP 200 with duplicate true.
- [x] Database: exactly one IGNORED diagnostic event, attemptCount 1, processed timestamp set, locks cleared, no error.
- [ ] Actual Stripe CLI delivery and business-event processing.
- [ ] Original 20-test Batch B HTTP suite: connectivity restored, completion not documented. Review fixtures before rerunning.

### Terminal layout (Windows PowerShell)

| Terminal | Purpose       | Configuration                                                           |
| -------- | ------------- | ----------------------------------------------------------------------- |
| 1        | Frontend      | client, Vite localhost:5173; verify stripe-sandbox mode before checkout |
| 2        | Backend       | server, NODE_ENV=test, port 5001; sandbox enabled only for Stripe tests |
| 3        | Prisma Studio | verified local test database; previously port 51212                     |
| 4        | Diagnostics   | read-only checks or explicitly scoped test scripts                      |
| 5        | Stripe CLI    | authorized sandbox listener; keep running                               |

Backend sandbox startup (Terminal 2):

```powershell
cd D:\Projects\freedom-dance-management\server
$env:NODE_ENV = "test"
$env:FDS_STRIPE_SANDBOX = "true"
$env:FDS_SANDBOX_STRIPE_KEY = Read-Host "Stripe test secret key" -MaskInput
$env:FDS_SANDBOX_WEBHOOK_SECRET = Read-Host "Current listener signing secret" -MaskInput
try {
    if ($env:FDS_SANDBOX_STRIPE_KEY -cnotmatch '^sk_test_' -or $env:FDS_SANDBOX_WEBHOOK_SECRET -cnotmatch '^whsec_') { throw "Invalid sandbox credentials" }
    npm start
} finally {
    Remove-Item Env:FDS_SANDBOX_STRIPE_KEY -ErrorAction SilentlyContinue
    Remove-Item Env:FDS_SANDBOX_WEBHOOK_SECRET -ErrorAction SilentlyContinue
}
```

Terminal 5 listener (use the correct sandbox account; never paste its signing secret into chat or Git):

```powershell
stripe listen --events checkout.session.completed,checkout.session.async_payment_succeeded,checkout.session.async_payment_failed,checkout.session.expired --forward-to http://127.0.0.1:5001/api/payments/stripe/webhook
```

Immediate next command, Terminal 4 (read-only):

```powershell
cd D:\Projects\freedom-dance-management\client
(Get-Content .\package.json -Raw | ConvertFrom-Json).scripts | ConvertTo-Json -Depth 5
Get-ChildItem -Force -File -Filter ".env*" | Select-Object Name, LastWriteTime
Get-ChildItem -Force -File -Filter ".env*" | Select-String -Pattern '^VITE_STRIPE_CHECKOUT_ENABLED=|^VITE_API_URL=|^VITE_API_BASE_URL='
Invoke-RestMethod -Uri "http://127.0.0.1:5001/api/health" | ConvertTo-Json -Depth 10
```

Then verify frontend `stripe-sandbox` mode, test publishable key and proxy to port 5001. Create a fresh test reservation on an unused date through the application, open Stripe checkout without paying, and use the application's cancellation/recovery flow. Confirm the actual Stripe session expires and Terminal 5 receives a genuine event with HTTP 200. Verify order EXPIRED, paymentStatus FAILED, payment CANCELLED, item EXPIRED, booking CANCELLED, webhook PROCESSED and zero amount charged. Verify replay and capacity release. If cancellation does not expire the session, inspect the recovery flow before proceeding. Do not use an unrelated Stripe CLI checkout fixture: the expiration service requires a matching local payment record. Do not pay the original $15 order again or modify the existing pending manual booking.

## Test environment and safety

- Node.js v24.18.0; Prisma 7.10.1.
- `NODE_ENV=test` selects `.env.test`; the database identity is checked before test startup.
- Local PostgreSQL database `freedom_dance_studio_test`, user `freedom_test_user`, port 5432.
- Email, SMS, AI and notification worker remain disabled in test mode. Stripe and payments are disabled by default; explicitly enabled sandbox-only tests require masked test credentials. Synthetic manual payment records are permitted.
- Test frontend: `http://localhost:5173`; API: `http://127.0.0.1:5001`.
- Never use production customer data or credentials in fixtures. Do not run destructive migration/reset commands to fix connectivity.
- Keep secrets and local test credentials out of Git. Review backups and diffs before installing batches.

## Membership implementation scope and next batch

Batch B supports single-participant paid plans and manual activation after full payment. Subscription, participant, billing and entitlement records are created on fulfillment. Automatic renewal, Stripe membership purchase (not yet verified end-to-end), paid cancellations/refunds, couples and commitment-based plans, mixed membership/class carts and simultaneous weekly/monthly limits are not supported by this batch. Current allocation uses UTC calendar periods and seven-day windows from activation; confirm studio policy before launch.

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

- [x] Create isolated Stripe test configuration.
- [x] Calculate authoritative prices on the backend.
- [x] Create embedded checkout sessions with idempotency keys.
- [x] Verify webhook signatures over raw HTTP request body; reject invalid signatures and live events (live rejection implemented, regression pending).
- [x] Implement webhook event tracking and verify local duplicate/concurrency/retry behavior.
- [ ] Verify actual Stripe delivery and business-event replay.
- [x] Record successful sandbox payment and fulfill order atomically.
- [ ] Verify refunds, receipts and financial reconciliation.
- [x] Successful sandbox payment and authenticated recovery verified.
- [ ] Test pending, failed, expired and canceled payments end-to-end.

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

- [ ] Prepare staging/preview URL; final public frontend must use `vegasfreedomdancestudio.com`.
- [ ] Preserve marketing content and connect Login, Register, Dashboard and Book Now in the final site.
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

## Stripe routes implemented (sandbox)

```http
POST /api/payments/stripe/session
POST /api/payments/stripe/verify
GET  /api/payments/stripe/pending
POST /api/payments/stripe/recover
POST /api/payments/stripe/webhook
```

Session, verification and recovery routes require authentication and ownership checks. The webhook uses raw JSON and Stripe signature verification, not a browser session. Actual delivery and expiration regression remain pending.

## Planned or Not Yet Verified Routes

```http
POST  /api/auth/forgot-password
POST  /api/auth/reset-password
GET   /api/classes  # endpoint responds; catalog integration pending
GET   /api/classes/:id/sessions
GET   /api/events
GET   /api/events/:id
POST  /api/bookings
GET   /api/bookings/mine
PATCH /api/bookings/:id/cancel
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

## December 7 — Availability and local testing

- Verified local PostgreSQL identity, room opening hours, timezone America/Los_Angeles and conflicts using synthetic rooms and classes.
- Fixed duplicate declaration in availability service; before-opening and after-closing scenarios rejected.
- Frontend test proxy and API health verified; `/api/classes` returned an empty catalog. The current frontend supplies schedule/date selections; do not seed DanceClass blindly. Audit server-side authoritative pricing, schedule and capacity validation before launch.

## December 13 — Stripe embedded checkout

- Fixed Stripe API compatibility for embedded checkout parameters; embedded payment form opened successfully.
- Duplicate reservation protection blocked an existing pending pay-at-studio reservation; left it untouched and used a different test date.
- Submitted one $15 sandbox payment. Confirmation initially failed; did not charge again.

## December 16 — Payment recovery and webhook tracking

- Verified original sandbox payment, order and booking records; reviewed Stripe session contract, authenticated recovery, serializable fulfillment and expiration services.
- Added `server/src/services/stripeWebhookEventService.js`; updated `server/src/controllers/stripeWebhookController.js` and retained a local backup.
- Verified Prisma 7.10.1 schema and PaymentWebhookEvent model, unique provider/mode/event identity, raw-body route ordering, syntax and imports.
- Event tracking supports PENDING, PROCESSING, PROCESSED, FAILED, IGNORED; five-minute processing lock, retry claims and minimal event metadata. No background webhook retry worker yet; relies on redelivery. Review lock expiry and failure recovery before production.
- Runtime tests: claim, busy, fail, retry, complete and replay passed. Concurrent test: 10 claims, one winner, nine busy, one database row. Synthetic records from those tests removed.
- Unsigned webhook rejected with HTTP 400. Production Stripe remains intentionally disabled by environment guards.

## December 17 — Customer confirmation and signed webhook HTTP tests

- Diagnosed payment verification failure: signed-in administrator was not the order owner. Ownership protection worked as intended.
- Verified test account password mismatch using bcrypt; reset only the designated local Stripe tester account using masked input. Correct customer login and confirmation succeeded; empty cart and confirmation persistence observed.
- Updated Stripe CLI from 1.56.0 to 1.56.4, reauthorized correct sandbox, refreshed listener signing secret. Never reuse exposed secrets.
- Backend initially stopped; restarted and verified health. Root cause of earlier exit not established.
- Local signed webhook HTTP tests passed 3/3; PostgreSQL assertions all passed. One synthetic IGNORED diagnostic row remains for scoped cleanup after verification.
- Reviewed expiration service: requires matching payment, unpaid expired session, null payment intent and exact order contract. Next: genuine expiration delivery using a fresh application reservation, not an unrelated fixture.
- Git commits not confirmed; review diffs and exclude local backups before committing.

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

# Launch roadmap — remaining work in recommended order

This is a proposed execution sequence, not a claim that untested features are complete. Release gates are more important than a percentage estimate.

## Gate 1 — Finish checkout and payment reliability

- [ ] Complete the immediate unpaid checkout expiration test above; verify actual CLI delivery and database state.
- [ ] Test signed completed-event replay against the already-paid session without charging again; distinguish synthetic replay from actual provider delivery.
- [ ] Test fresh successful sandbox checkout end-to-end, including real webhook delivery, confirmation and cart transition. Use only a designated test account and test card.
- [ ] Verify pending order resume/cancel, interrupted checkout, expired session, unstarted order, duplicate clicks, concurrent fulfillment, failed payment, wrong owner and amount mismatch.
- [ ] Review failed webhook retry strategy, lock expiry, monitoring, async payment failure and unknown-session handling. Do not silently mark unresolved payments successful.
- [ ] Recheck cash/pay-at-studio and Zelle: authorized staff confirmation, exact amount, duplicate prevention, cancellation, receipts and reporting.
- [ ] Implement or explicitly defer refunds, partial refunds, disputes and automatic renewals; document manual procedures and customer policies.
- [ ] Review diagnostic records and remove only exact synthetic fixtures when safe; never reset the database indiscriminately.

## Gate 2 — Memberships, scheduling and real studio catalog

- [ ] Complete the outstanding 20 Batch B HTTP tests and regression suite; inspect fixtures first.
- [ ] Implement Batch C entitlement redemption, allowance limits, reservation/consumption/restoration, expiry and attendance integration.
- [ ] Verify membership checkout, display, activation, benefits, cancellation and authorized management. Confirm studio policy for timezone, weekly/monthly limits, first-class-free and couples plans.
- [ ] Audit frontend schedule source versus backend catalog. Ensure the server independently validates class identity, dates, price, room, instructor, cancellation and capacity; never trust client-supplied prices.
- [ ] Import approved actual instructors, rooms, schedules, membership plans, events and prices. Remove demo content from production builds. Confirm event expiration and canceled dates.
- [ ] Complete or hide unfinished private lessons, rentals, event tickets and attendance features before public launch.

## Gate 3 — Accounts, dashboards and user experience

- [ ] Verify registration, login, logout, refresh, password reset, profile editing and session expiry for MEMBER, INSTRUCTOR, MANAGER and ADMIN; test guest flow separately.
- [ ] Verify backend authorization, cross-account isolation, staff role changes, instructor roster restrictions and manager financial access.
- [ ] Complete dancer bookings/membership/payment history, instructor classes/attendance, manager bookings/events/finance, admin staff/settings. Hide unsupported actions.
- [ ] Test mobile/desktop, accessibility, navigation, loading/error states, duplicate submissions and 404 handling.

## Gate 4 — Email and SMS

- [ ] Configure Resend with verified sender/domain, restricted credentials and controlled test recipient; verify confirmations, receipts, reminders, cancellation and password reset.
- [ ] Verify persistent notification jobs, retry/backoff, idempotency, delivery logs and opt-outs; prevent duplicate messages.
- [ ] Configure Twilio only after consent, applicable sender registration/compliance and opt-out handling; test delivery and STOP behavior. Keep SMS disabled until approved.
- [ ] Keep AI disabled unless explicitly needed and reviewed.

## Gate 5 — Production readiness and data protection

- [ ] Review Git status, remove secrets from tracked files/history as necessary, rotate exposed credentials, exclude backups and test artifacts. Commit verified changes and confirm repository URL.
- [ ] Reconcile Prisma migration history against a staging database; backup and test restore. Use reviewed `prisma migrate deploy` only after confirming target; never use reset or destructive push on production.
- [ ] Review HTTPS, CORS, secure HttpOnly cookies, SameSite/CSRF, rate limits, authorization, input validation, logging redaction, session lifecycle and dependency vulnerabilities.
- [ ] Production Stripe is currently blocked in environment and service guards. Implement explicit reviewed production mode with separate live keys, account/mode checks, live webhook endpoint and safe fulfillment/recovery contracts. Do not merely flip environment flags or reuse test secrets.
- [ ] Configure privacy policy, terms, cancellation/refund policy, contact information, data retention, backups, monitoring and operational alerts.

## Gate 6 — Deploy staging, then existing public domain

Proposed hosting: Render for Express API and managed PostgreSQL; Netlify for React/Vite frontend. Hosting accounts, plans, URLs and DNS records are not yet verified.

1. Deploy a staging backend from the reviewed repository with server root, dependency install/build, Prisma generation, start command and health endpoint. Set production/staging secrets in hosting settings, not Git. Confirm platform PORT handling.
2. Provision isolated hosted PostgreSQL; verify connection and migration history, apply reviewed migrations, load only approved data. Test backups and restore.
3. Deploy a Netlify preview with client root, build command and `dist` output (verify actual package scripts). Configure `/api/*` proxy to the backend before SPA fallback; test cookies and deep links. Use separate sandbox staging configuration, not the local-only test environment.
4. Run all release-gate tests on staging. Verify Stripe test webhook endpoint and notification controls. Confirm no demo users or test fixtures are present in production.
5. Prepare production configuration and live Stripe webhook in the correct account; validate signing, event delivery, monitoring and reconciliation. Enable live payment only after approval and successful staging tests.
6. Preserve the existing Netlify site/deploy and DNS settings; document rollback. Cut over `vegasfreedomdancestudio.com` only after approval. Keep existing marketing content and links, verify apex/www redirects, HTTPS, API, cookies, login and booking on the real domain.
7. Conduct controlled production smoke tests with owner approval; monitor errors, payments and notifications. Roll back frontend/backend configuration if critical checks fail; reconcile database changes separately.

## Public launch acceptance checklist

- [ ] Visitors can browse accurate studio information and book supported classes/events.
- [ ] Customers can register, sign in, pay using supported methods and receive accurate confirmations.
- [ ] Staff can manage authorized bookings, attendance and payments.
- [ ] Payment and booking records reconcile; duplicate charges and overbooking prevented in tested scenarios.
- [ ] Required email works; SMS and other optional features are either verified or disabled and not advertised.
- [ ] Production database, security, backups, monitoring and rollback verified.
- [ ] Existing public domain serves the validated app with HTTPS and working mobile navigation.
- [ ] Owner approves release; README, test evidence and Git commit updated.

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

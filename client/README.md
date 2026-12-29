# Freedom Dance Studio — Management Platform

> **Project status:** In development  
> **Started:** November 16, 2026  
> **Developer:** Stevenson  
> **Current phase:** Production deployment — database migration rehearsal  
> **Next task:** Inspect Render Recovery restore configuration; verify separate database and cost before approving any restoration.  
> **Last updated:** December 29, 2026  
> **Milestones:** Local payment, membership, attendance and cancellation checks passed within tested scope; production backup inspected and upgrade SQL generated; deployment pending.

A full-stack studio management application for dancers, instructors, managers, and administrators. Build and test this application separately from the existing [Freedom Dance Studio website](https://vegasfreedomdancestudio.com/), then deploy the validated replacement on the existing `vegasfreedomdancestudio.com` domain. Keep the current public site online until cutover.

## December 29, 2026 — authoritative pause checkpoint

This checkpoint supersedes older next-task instructions below. Historical sections are retained for reference, not instructions to rerun completed tests. Goal: launch on the existing vegasfreedomdancestudio.com domain as soon as safely possible; keep existing site online until validated cutover. Stripe remains the payment provider. WhatsApp, SMS and AI enhancements are deferred until after launch. January 4 is a target, not a guarantee.

### Exact next action on return

1. Open Render production database `freedom dance studio` → Recovery → Restore database. Inspect configuration only. Verify that recovery creates a **separate** database, its region, plan, cost and expiry/cleanup options. Do not approve a restore or additional charges until Stevenson agrees. Never replace the live database for a rehearsal.
2. If acceptable, create an isolated recovery database at a suitable point in time, or arrange a separate PostgreSQL 18 restore environment. Verify identity and isolation before any writes. No Docker installed locally; only PostgreSQL 17.12 is installed. Local test user cannot create databases; postgres administrator password attempt failed. Do not weaken test guards or reset either existing database.
3. Rehearse reviewed upgrade SQL against the isolated production copy. Compare all existing row counts and preferably row fingerprints before/after; verify schema diff empty, constraints/indexes, application startup and legacy bookings. Test actual restoration, not just archive listing. If using a PITR clone, note that this tests PITR rather than the downloaded logical export itself. Keep external services disabled and do not send real customer notifications from a clone.
4. Reconcile migration history deliberately. Production has three November migrations not present in the current repository. Do not blindly apply the December baseline or mark it applied before verifying equivalent schema. Recover historical migration files/checksums from Git if available; design and rehearse a consistent migration path for both existing and fresh databases. Preserve historical migration records. Inspect startup database readiness implementation for required migration names.
5. Before production upgrade, coordinate a maintenance window / prevent concurrent writes, take a fresh verified backup and note recovery timestamp. Recompute diff against current production, review entire SQL, rehearse exact execution and rollback plan, then apply only with explicit approval. Verify data preservation and migration history before deploying.

### Local work completed December 29

- Attendance: 12/12 automated checks passed, including future booking rejection (409), Vegas time conversion, instructor authentication, past attendance transitions and restoration of original attendance. Commit `b9eaf0b Prevent premature attendance updates for all class bookings` pushed to origin/master. Backend `server/src/controllers/attendanceController.js` and frontend `client/src/pages/dashboard/Attendance.jsx`. UI requires refresh after class starts; current weekly class time used for eligibility. No new attendance policy approved.
- Unpaid order cancellation: 15/15 checks passed. Synthetic $20 PAY_AT_STUDIO order `4a676b64-a188-4a0a-8757-66f7b5c9f989` cancelled by manager; guest/dancer/instructor denied, capacity released, no payment created, replay idempotent. Existing cash/Zelle and Stripe sandbox results retained in historical sections.
- Local Prisma schema validated; `prisma migrate diff --from-config-datasource --to-schema prisma/schema.prisma --script` returned empty migration against isolated local test DB. Local public tables 45, no migration history table; users 17, weekly classes 7, orders 27, payments 17, subscriptions 8 at inspection. Do not copy synthetic data into production. Fresh migration chain verification remains separate from schema equality.
- Git status clean at final inspection. Node v24.18.0, npm 11.16.0, Prisma 7.10.1. Server scripts: build `prisma generate`, start `node src/index.js`, db:deploy `prisma migrate deploy`. Do not enable db:deploy on Render until history reconciled.

### Production Render configuration and security

- Existing production database `freedom_dance_studio`, PostgreSQL 18.7. New service configuration prepared but deployment not confirmed. Health path `/api/health`, auto-deploy intended Off, pre-deploy command empty until migration plan ready. No persistent disk or secret files needed based on current configuration. Recheck saved settings before deploying.
- Database credential rotated twice after accidental disclosure. Latest login `freedom_api_user`; masked inspection verified `session_user=freedom_api_user`, `current_user=freedom_dance_studio_user` (effective role). Previous exposed credentials revoked according to user confirmation. Never include URLs, passwords or keys in README/chat/Git. Internal URL belongs in Render service `DATABASE_URL`; external URL only for secure local verification. Use PowerShell `Read-Host -AsSecureString`, not ordinary prompt or clipboard captured before copying command. Clear temporary env variables/files and clipboard after use. Do not repeat old exposed credentials.
- Production startup code calls `verifyDatabaseReadiness()` before listening. Production live Stripe/payment flags currently restricted; review env gates, payment mode/account and webhook signing secret before enabling. Email/password reset delivery also needs production configuration. No live payment or production deployment confirmed.

### Production inventory (read-only inspection)

28 public tables including `_prisma_migrations`. Existing records: User 8, Session 21, WeeklyClass 18, WeeklyClassBooking 12, DanceClass 1, Event 6, EventSession 3, EventTicketSession 4, EventTicketType 6, Notification 6, NotificationDelivery 23, NotificationPreference 1, RentalCategory 18, RentalPricingRule 11, RoomOperatingHours 12, StudioRoom 2. Other existing tables inspected had zero rows. Counts are historical snapshot, not necessarily current at return.

Applied production migrations (all finished, no rollback):

- `20261116164814_init_users_sessions`
- `add_dance_classes_and_bookings`
- `20261119_add_weekly_classes`

Current repository migration folders:

- `20261211000000_production_baseline`
- `20261213000000_add_zelle_order_method`
- `20261214000000_add_password_reset_tokens`

### Backup and migration artifacts on Stevenson's computer

- Render Recovery: three-day PITR window reported. Recheck window on return; the December 29 recovery point may expire during break.
- Logical export completed December 29. Initial download was zero bytes; valid second download was 30,206 bytes. Copied to `D:\Backups\FreedomDanceStudio\production-2026-12-29.tar.gz`; SHA256 matched original, tar listing passed and production `toc.dat` found. Keep private, outside Git, preferably encrypted/restricted access. Empty copies are not usable backups.
- Extracted catalog: `D:\Backups\FreedomDanceStudio\restore-check-20261229-115517\2026-12-29T07_25Z\freedom_dance_studio`. Windows tar normalized colon to underscore. `pg_restore` 17.12 `--list` succeeded: directory archive, 219 TOC entries, dump format 1.16-0, created 07:29:15, dumped by/from PostgreSQL 18.7. Actual restoration NOT tested; readable catalog is not proof of restorability. Prefer PostgreSQL 18 tools/server for rehearsal.
- Incremental SQL: `D:\Backups\FreedomDanceStudio\production-upgrade-review.sql`, 49,925 bytes. Generated using Prisma migrate diff with temporary production review config and read-only connection options; no SQL applied. Adds 18 tables (orders, items, payments, refunds, webhooks, membership plans/subscriptions/participants/entitlements/usages/billing, private lesson packages/purchases/availability/exceptions/reservations/participants, password reset tokens), six nullable columns on existing tables, notification enum values, indexes and foreign keys. Initial scan showed no explicit destructive statements; ON DELETE/ON UPDATE clauses are referential actions, not immediate data deletions. Full review and rehearsal still required. Expected public table count 46 including migration history, subject to fresh diff. Do not execute this file merely because initial scan passed.

### Restart routine after break

Stevenson shuts down development terminals/services when taking a break. PostgreSQL may remain running. First inspect Git and listening ports; do not assume services are running. Local services are not required just to inspect Render Recovery.

```powershell
cd D:\Projects\freedom-dance-management
git status --short
git log -3 --oneline
Get-NetTCPConnection -State Listen -ErrorAction SilentlyContinue | Where-Object { $_.LocalPort -in 5173,5001,51212,5432 } | Select-Object LocalAddress,LocalPort,OwningProcess
```

If local testing is needed, start only missing services in separate terminals. T1 client: `npm run dev -- --mode stripe-sandbox --port 5173 --strictPort` from client. T2 server: set `$env:NODE_ENV="test"` and `$env:FDS_STRIPE_SANDBOX="false"`, then `npm start` from server. T4 commands. T3 Prisma Studio optional; T5 Stripe CLI only for intentional sandbox testing. Verify direct and proxy `/api/health` with external flags disabled. Do not kill unrelated processes or connect local test app to production.

### Remaining launch checklist

- [ ] Isolated recovery/upgrade rehearsal and consistent migration history, fresh database chain verification.
- [ ] Fresh production backup and approved production upgrade; preserve existing data.
- [ ] Render backend deployment and health/startup verification; secure CORS/cookies and environment settings.
- [ ] Confirm actual 2027 instructor/class schedule, prices, membership catalog and legacy reservation visibility. No synthetic records in production. First beginner class free policy, registered drop-in $20/hour, walk-in $30/hour, $150 unlimited + one hour private/month, instructor program $150 for two hours/week; verify implementation and other prices with owner.
- [ ] Configure production Stripe with correct live account and new webhook secret; test safe controlled checkout, payment confirmation, idempotency and cash/Zelle workflows. No live charge without approval.
- [ ] Configure necessary transactional email and password reset; keep SMS/AI/WhatsApp deferred.
- [ ] Netlify preview/staging build, API routing, authentication, role dashboards, booking and payment smoke tests; retain existing public site until cutover and have rollback plan.
- [ ] Final production verification and launch on existing domain.

**Pause status:** No production upgrade executed, no new backend/frontend deployment confirmed. Immediate blocker is safe isolated recovery rehearsal and migration-history reconciliation. No need to repeat completed local feature tests unless changes affect them. This README is a checkpoint, not a claim of production readiness.

---

## Project in Action

- **Live app:** Not deployed yet
- **GitHub repository:** https://github.com/stevensonsaintlaurent/freedom-dance-management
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

# Current Development Checkpoint — December 25, 2026

**Resume here.** All older checkpoints are historical. The owner is taking a break and normally shuts down all development terminals. Target initial launch: January 4, 2027, subject to production readiness. Keep the existing public website online until validated cutover.

## Verified progress

207 tracked successful checks (cumulative development checks, including UI observations and overlapping checks; not 207 independent automated tests or a launch-readiness percentage).

| December 25 batch                                 | Checks | Cumulative |
| ------------------------------------------------- | -----: | ---------: |
| Starting December 24 checkpoint                   |    100 |        100 |
| Membership reconciliation, rollback               |     10 |        110 |
| Attendance authorization and reconciliation       |     16 |        126 |
| Membership limits and unlimited redemption        |     11 |        137 |
| Conflicting configuration protection              |      6 |        143 |
| Weekly limit and expiration HTTP tests            |     12 |        155 |
| Late cancellation service tests                   |     10 |        165 |
| Customer dashboard observations                   |      6 |        171 |
| Membership booking controls                       |      4 |        175 |
| Reservation confirmation                          |      3 |        178 |
| Reservation history and unchanged private credits |      6 |        184 |
| Early cancellation UI                             |      6 |        190 |
| Frontend patch and build checks                   |      5 |        195 |
| Improved booking confirmation UI                  |      6 |        201 |
| Bookings page navigation and display              |      6 |        207 |

- Reconciliation tested reserved/consumed/released transitions, repeated operations and rollback; original records preserved.
- Attendance tested guest/member rejection, manager/admin/assigned instructor access, invalid and future attendance rejection, PRESENT consumption, repeat protection, ABSENT/NO_SHOW restoration and clearing attendance. Unassigned instructor isolation remains to be tested. Preserve existing ABSENT/NO_SHOW credit restoration unless owner approves a different policy.
- Weekly allowance independently exhausted while monthly credits remained; following week's booking accepted; early cancellation restored both. Monthly exhaustion was tested with weekly exhaustion, not independently with weekly credit remaining.
- Expired membership rejected even when status ACTIVE; class beyond expiry rejected; unlimited membership allowed multiple reservations. No new orders/payments in redemption tests.
- Late cancellation within 24 hours consumed both monthly and weekly credits; repeated cancellation did not consume again; four ledger rows verified. Synthetic class deactivated, audit history retained. This was a direct service test, not a new HTTP late-cancellation test.
- Public self-service eligibility rejects unlimited plans combined with finite monthly or weekly limits. Existing 12/12 eligibility and new 6/6 configuration tests passed. Staff-side plan validation remains pending. Permanent new test: `server/src/scripts/testMembershipConfiguration.mjs`. Database behavioral scripts from today are not yet saved as reusable regression files.

## Git checkpoint

Repository: https://github.com/stevensonsaintlaurent/freedom-dance-management

Latest verified pushed commit: `1a8f6fc` — Protect membership eligibility and verify cancellation policies. `master` tracks `origin/master` after successful `git push --set-upstream origin master`. Previous commit `dfb058b` completed HTTP regression and membership redemption testing.

**Uncommitted frontend changes — preserve them:**

- `client/src/pages/dashboard/Workspace.jsx`: cancellation eligibility checks status, membership flag, attendance, Las Vegas date/time; same-day button hidden if start time unavailable.
- `client/src/pages/public/BookClass.jsx`: hide individual purchase option after successful membership booking for selected session.
- `client/src/components/checkout/MembershipBooking.jsx`: improved confirmation, reference, no additional payment message, link to `/dancer/bookings`.

Production build passed in 3.25 seconds and whitespace validation passed. Bundle-size warning remains. Purchase-button suppression is page-session state, not persistent across reloads; backend duplicate protection remains essential. Booking confirmation and link navigation visually verified. Bookings page heading fully visible at top; original dashboard heading and sidebar clipping still need checking. Do not claim layout fixed; no layout patch was applied.

## First actions on return (Windows PowerShell)

Terminal 4:

```powershell
cd D:\Projects\freedom-dance-management
git status --short
git log -3 --oneline
git --no-pager diff --stat
Get-NetTCPConnection -State Listen -ErrorAction SilentlyContinue | Where-Object { $_.LocalPort -in 5173,5001,51212,5432 } | Select-Object LocalAddress,LocalPort,OwningProcess
```

Restart only stopped services. PostgreSQL may still be running. Do not discard frontend edits or kill unrelated Node processes.

Terminal 2 (backend):

```powershell
cd D:\Projects\freedom-dance-management\server
$env:NODE_ENV="test"
$env:FDS_STRIPE_SANDBOX="false"
npm start
```

Terminal 1 (frontend):

```powershell
cd D:\Projects\freedom-dance-management\client
npm run dev -- --mode stripe-sandbox --port 5173 --strictPort
```

Terminal 4 health checks:

```powershell
Invoke-RestMethod http://127.0.0.1:5001/api/health | ConvertTo-Json
Invoke-RestMethod http://localhost:5173/api/health | ConvertTo-Json
```

Require environment test, databaseVerified true, success true; stripeSandbox, stripeEnabled, paymentsEnabled, emailEnabled, smsEnabled, aiEnabled, notificationWorkerEnabled all false. Local PostgreSQL only. No Stripe listener required for this task.

## Exact next task — finish customer frontend verification

Sign in locally as synthetic `dancer1@example.invalid` using the established local test password. Do not use real customer data. The latest confirmed test reservation is **Intermediate Bachata, December 30, 2026, 7 PM Las Vegas time**, booking reference `476eefdf-f90a-45e7-a37e-1ef94aff411b`. This is a reference, not necessarily the database booking ID. It was intentionally left confirmed before the break. Do not book again.

1. Open http://localhost:5173/dashboard and scroll to top. Verify four group credits remaining (not yet visually confirmed), 60 private lesson minutes unchanged, heading fully visible. Original balance was five.
2. Open http://localhost:5173/dancer/bookings. Find December 21 past reservation; verify no cancellation button. The upcoming December 30 reservation still has a cancellation button, already verified.
3. Cancel only the latest December 30 reservation identified above, if still future and at least 24 hours away. Confirm CANCELLED, $0, button disappears. Return to dashboard and verify five group credits and 60 private minutes. If resuming after the early cancellation window, do not assume restoration; use a new safe fixture or inspect state first.
4. If needed, inspect the ledger for this booking reference to confirm reserve/release and no additional charges. Earlier browser cancellation restored the original balance; intermediate four-credit display was not captured.
5. Review sidebar clipping and heading at top. Fix only reproducible layout issues. Verify same-day cancellation data availability and build before committing.

After verification, Terminal 4:

```powershell
cd D:\Projects\freedom-dance-management\client
npm run build
if ($LASTEXITCODE -ne 0) { throw "Build failed" }
cd ..
git diff --check
git status --short
git add client/src/pages/dashboard/Workspace.jsx client/src/pages/public/BookClass.jsx client/src/components/checkout/MembershipBooking.jsx client/README.md
git diff --cached --stat
git commit -m "Improve customer membership booking and cancellation interface"
if ($LASTEXITCODE -ne 0) { throw "Commit failed" }
git push
if ($LASTEXITCODE -ne 0) { throw "Push failed" }
git status --short
```

Review staged changes before committing; include README only after installing this update. Do not stage secrets. Commit and push of frontend corrections are NOT yet verified.

## Local fixture notes

- Dancer1 monthly subscription `ee9e242b-1b55-4d05-ad3c-eb4f0d26b941`, group entitlement `4800ec76-12c4-4c04-b06c-faf6e4cdaee3`: allocated 8, original reserved 3, consumed 0, remaining 5; latest browser reservation expected reserved 4, remaining 4 until cancelled. Expiry January 4, 2027 10:49:40.616 UTC. Private allowance 60 minutes.
- Isolated edge customer `8544cb43-c8da-48c3-99df-03836ca8efc5`, email `membership-edge-d53996ae-fb35-4b18-8cbb-c0e438307164@example.invalid`, nonpublic plan `2b4e1b4b-08e4-4000-b636-bba281e92afd`, active subscription `339c5e6f-c253-4f19-8464-eeb7998ed91e`, expired subscription `6285aea3-1486-407b-b81e-03581fe8eaa9`. Active allocation four monthly and one weekly; late cancellation intentionally consumed one of each. Do not assume pristine fixture on rerun. No production data involved.

## Remaining launch priorities

1. Finish customer verification and commit frontend fixes; then instructor/manager/admin browser workflows and role isolation.
2. Validate actual class schedules, updated prices and membership policies with owner; do not deploy synthetic fixtures. Reconcile frontend schedule with backend booking records.
3. Staff-side plan validation, payment-specific HTTP authorization/amount/reference tests, independent monthly limit edge case, and reusable behavioral regressions. Confirm supported membership scope; private lesson redemption, couples and recurring billing are not established by today's group-class tests.
4. Resend email setup and verification; defer SMS and AI if necessary. Resolve production database migration history and prepare clean production data, backups and secure environment configuration.
5. Production Stripe configuration, fresh webhook secret and live-mode safeguards; production payment flags currently intentionally disabled. Sandbox success is not live-payment readiness.
6. Render backend and Netlify frontend staging, end-to-end smoke tests, then controlled cutover of vegasfreedomdancestudio.com with rollback plan. January 4 is a target, not a promise.

## Documentation and shutdown

This update is based on the complete December 24 README delivered in chat, preserving earlier development history. The local README previously appeared older than that delivered copy; review local changes before replacing it. Save this file to `D:\Projects\freedom-dance-management\client\README.md`. Stop terminals with Ctrl+C before closing; PostgreSQL may remain running. Preserve uncommitted frontend edits. No production deployment performed today.

---

# Historical Development Checkpoint — December 24, 2026 (superseded)

**Historical record only.** The reconciliation test subsequently passed on December 25. Follow the December 25 checkpoint above instead. The goal is a safe initial launch around January 4, 2027 (target, not a guarantee), with the existing public website kept online until cutover.

## Completed verification

| Suite                                   | Result                | Scope                                                                                               |
| --------------------------------------- | --------------------- | --------------------------------------------------------------------------------------------------- |
| Stripe sandbox acceptance               | 13/13                 | Local sandbox only; genuine successful and expiration webhooks, recovery, capacity and cart cleanup |
| Cash and Zelle                          | Both workflows passed | Customer checkout and manager UI recording, database fulfillment                                    |
| Manual payment security                 | 16/16                 | Direct service checks, eight per method                                                             |
| Membership purchase and activation      | 26/26                 | Previously documented service suite                                                                 |
| Membership eligibility                  | 12/12                 | Self-service eligibility rules                                                                      |
| Original HTTP integration               | 20/20                 | Full suite executed successfully December 24                                                        |
| Membership reservation and cancellation | 13/13                 | Actual HTTP endpoints and database ledger                                                           |
| Reconciliation / attendance             | Pending               | Next test not executed                                                                              |

These suites overlap and are not an overall project completion percentage. Production payment enablement, deployment and real data are still pending.

### Cash and Zelle verification

Two $20 synthetic orders were created through the customer UI and recorded through the manager UI. Both transitioned from PENDING/UNPAID/RESERVED to COMPLETED/PAID/FULFILLED with confirmed reservations. Cash order `30cb53ab-e026-47ff-a543-bbe9d20b3150`, payment `6435d973-4505-4d91-8d84-dab1ae779399`; Zelle reference `FDS-ORD-20261223-317252d0-9192-4fce-9ab5-3374a0bc46c5`. Zelle stored reference was `payment transactionTEST-ZELLE-20261223-001` rather than the intended `TEST-ZELLE-20261223-001`; origin of extra text unverified, no backend prefix found. Preserve the record. No real money transferred.

Direct service checks for each method: identical request reused, customer forbidden, unauthenticated rejected, changed amount with same key rejected, second payment on completed order rejected, original records unchanged, exactly one successful payment, reservation confirmed. Still test HTTP payment authorization, fresh-key incorrect amount on pending order, and duplicate external reference across orders. Review manual-payment UI recovery from definitive 409 errors (attempt may remain locked).

### Original HTTP suite — complete

`server/freedom-http-tests.ps1` updated expected paid-class price from 1500 to 2000 cents and free fixture ID from suffix 000004 to 000006. Full run passed all 20 checks: environment, public membership catalog/details/quote, guest rejection, synthetic login, active membership, data isolation, role permissions, account mismatch, duplicate active membership, manager/admin access, no financial changes from authorization, paid guest checkout, free checkout, free idempotency, financial integrity, logout/revocation.

Free synthetic class `f0000000-0000-4000-8000-000000000006`: TEST - Free Beginner Class, Saturday 10 AM, 60 minutes, capacity 20, zero price, description FDS_LOCAL_TEST_FIXTURE. Existing five paid fixtures remain $20. Guest order `c5dbb1d3-a09b-41b5-9957-660457840878`; free order `c1baf281-75bf-42b5-8443-3829747d754a`. Do not rerun just to reproduce success; suite creates records.

### Membership Batch C — existing implementation and verified results

- `server/src/services/membershipRedemptionService.js`: serializable reservation, participant ownership, active account/phone, class date and availability, capacity, duplicate protection, allowance reservation, usage ledger, cancellation and reconciliation.
- `server/src/controllers/membershipRedemptionController.js`: strict UUID/date validation and error mapping.
- `server/src/routes/weeklyBookingRoutes.js`: authenticated POST `/api/weekly-bookings/membership`, PATCH `/api/weekly-bookings/membership/:id/cancel`. No separate membershipRedemptionRoutes file is needed.
- `server/src/routes/customerRoutes.js`: inline customer overview; no separate customerController needed. Membership-linked reservations visible through `/api/customer/overview`.
- `server/src/controllers/attendanceController.js`: staff-only attendance, instructor ownership, rejects future membership attendance, calls reconciliation in transaction. `weeklyBookingController.js` also calls reconciliation on manager cancellation; complete behavior still needs tests.
- `membershipEntitlementService.js`: allocation and summary; weekly boundaries use Monday midnight America/Los_Angeles, clipped to membership period. `membershipAccessService.js`: account-scoped membership summaries.
- Frontend: `client/src/api/membershipApi.js`, `components/checkout/MembershipBooking.jsx`, `pages/public/BookClass.jsx`, `pages/dashboard/Workspace.jsx`. Booking, cancellation and balances implemented, browser workflow not yet verified.

13 HTTP checks passed: local safety, both synthetic dancers authenticated, guest rejected, other dancer rejected, confirmed zero-price membership reservation, exactly one reserved credit, identical request reused, duplicate class rejected, dashboard visibility, other dancer cancellation rejected, early cancellation restores credit, repeated cancellation cannot restore extra credit, financial and ledger integrity.

Exact test fixture: subscription `ee9e242b-1b55-4d05-ad3c-eb4f0d26b941`, owner `dancer1@example.invalid`, plan `4dbb102a-6271-479e-8e1e-f55751cedc4c`, ACTIVE MANUAL, period ends 2027-01-04T10:49:40.616Z. Test booking `d8d967ba-c02b-4557-b661-e427de027acc`, TEST - Open Level Konpa, December 26, 2026, now CANCELLED. Two usage records (reserve and release). Final balance allocated 8, reserved 3, consumed 0, remaining 5. Existing three reservations preserved. No orders or payments created.

Latest expected local counts: orders 26, payments 16, plans 11, subscriptions 6, participants 6, entitlements 28, billing 4, bookings 39 (38 observed after HTTP suite plus one verified membership booking). Recheck if needed; not production data.

## Existing business rules requiring owner approval

Early cancellation at least 24 hours before class releases credit; late cancellation consumes credit; after start or recorded attendance customer cancellation rejected. PRESENT consumes credit; ABSENT and NO_SHOW release credit; clearing attendance returns to reserved state, subject to allowance availability. Recommendation: consume no-show credit, but do not change policy without approval. Restricted selected-day plans fail closed. Private lesson and studio access redemption, recurring billing, couples/commitment and special plan restrictions require separate scope verification. Retry after cancellation can return original cancelled booking; verify frontend behavior and decide whether to change. Do not advertise unsupported self-service features.

## First actions on return

The owner shuts down development terminals during breaks. PostgreSQL may remain running. Check actual state before starting services.

Terminal 4:

```powershell
cd D:\Projects\freedom-dance-management
git status --short
git log -3 --oneline
Get-NetTCPConnection -State Listen -ErrorAction SilentlyContinue | Where-Object { $_.LocalPort -in 5173,5001,51212,5432 } | Select-Object LocalAddress,LocalPort,OwningProcess
```

Terminal 2, if backend stopped:

```powershell
cd D:\Projects\freedom-dance-management\server
$env:NODE_ENV = "test"
$env:FDS_STRIPE_SANDBOX = "false"
npm start
```

Terminal 1, if frontend stopped:

```powershell
cd D:\Projects\freedom-dance-management\client
npm run dev -- --mode stripe-sandbox --port 5173 --strictPort
```

Terminal 4:

```powershell
Invoke-RestMethod http://127.0.0.1:5001/api/health
Invoke-RestMethod http://localhost:5173/api/health
```

Require environment=test, databaseVerified=true, all external service flags false (stripeSandbox, stripeEnabled, paymentsEnabled, emailEnabled, smsEnabled, aiEnabled, notificationWorkerEnabled). Frontend mode provides known proxy to 5001; it does not authorize Stripe payments. Terminal 3 Prisma Studio optional; Terminal 5 Stripe listener unnecessary. Identify process before stopping occupied ports.

## Exact next task — reconciliation test (not yet run)

Use the actual reconciliation service in a serializable transaction on the cancelled synthetic booking. Check original booking, usage rows and entitlement snapshots; transition to reserved, consumed, repeat consumed (no extra ledger row), reserved, released, consumed, released; check deltas and ledger net zero; force rollback and deep-compare original snapshots. This is a direct service test, not attendance HTTP coverage. A runnable command follows.

```powershell
cd D:\Projects\freedom-dance-management\server
$ErrorActionPreference = "Stop"
$env:NODE_ENV = "test"
$env:FDS_STRIPE_SANDBOX = "false"
@'
import assert from "node:assert/strict";
import prisma, { verifyTestDatabase } from "./src/lib/prisma.js";
import { reconcileMemberBooking, serial } from "./src/services/membershipRedemptionService.js";
const bookingId="d8d967ba-c02b-4557-b661-e427de027acc";
const subscriptionId="ee9e242b-1b55-4d05-ad3c-eb4f0d26b941";
const rollback=new Error("EXPECTED_TEST_ROLLBACK");
let passed=0;
const pass=m=>console.log(`PASS ${++passed}: ${m}`);
const snapshot=async db=>({
 booking:await db.weeklyClassBooking.findUniqueOrThrow({where:{id:bookingId}}),
 usages:await db.membershipUsage.findMany({where:{weeklyClassBookingId:bookingId},orderBy:{id:"asc"}}),
 entitlements:await db.membershipEntitlement.findMany({where:{subscriptionId},orderBy:{id:"asc"}})
});
try {
 await verifyTestDatabase();
 const original=await snapshot(prisma);
 assert.equal(original.booking.status,"CANCELLED");
 assert.equal(original.booking.guestEmail,"dancer1@example.invalid");
 const reserve=original.usages.find(u=>u.action==="RESERVE");
 assert.ok(reserve);
 const e=original.entitlements.find(e=>e.id===reserve.entitlementId);
 assert.ok(e); assert.equal(e.isUnlimited,false);
 const manager=await prisma.user.findUniqueOrThrow({where:{email:"manager@example.invalid"}});
 assert.equal(manager.role,"MANAGER"); assert.equal(manager.isActive,true);
 pass("Synthetic test records verified");
 try {
  await serial(async tx=>{
   const check=async(r,c)=>{
    const current=await tx.membershipEntitlement.findUniqueOrThrow({where:{id:e.id}});
    assert.equal(current.reservedUnits,e.reservedUnits+r);
    assert.equal(current.consumedUnits,e.consumedUnits+c);
   };
   const reconcile=async target=>assert.equal(await reconcileMemberBooking(tx,bookingId,target,manager.id),true);
   await reconcile("reserved"); await check(1,0); pass("Credit reserved");
   await reconcile("consumed"); await check(0,1); pass("Credit consumed");
   const count=await tx.membershipUsage.count({where:{weeklyClassBookingId:bookingId}});
   await reconcile("consumed"); await check(0,1);
   assert.equal(await tx.membershipUsage.count({where:{weeklyClassBookingId:bookingId}}),count);
   pass("Repeated consumption idempotent");
   await reconcile("reserved"); await check(1,0); pass("Attendance correction");
   await reconcile("released"); await check(0,0); pass("Reservation released");
   await reconcile("consumed"); await check(0,1); pass("Consumed state supported");
   await reconcile("released"); await check(0,0); pass("Consumed credit restored");
   const rows=await tx.membershipUsage.findMany({where:{weeklyClassBookingId:bookingId}});
   assert.equal(rows.reduce((n,u)=>n+u.reservedUnitsDelta,0),0);
   assert.equal(rows.reduce((n,u)=>n+u.consumedUnitsDelta,0),0);
   pass("Ledger balanced"); throw rollback;
  });
  throw new Error("Transaction did not roll back");
 } catch(error){if(error!==rollback)throw error;}
 assert.deepEqual(await snapshot(prisma),original);
 pass("All temporary changes rolled back");
 console.log(`ALL ${passed} RECONCILIATION TESTS PASSED`);
} catch(error){console.error("[FAIL]",error.message);process.exitCode=1;}
finally{await prisma.$disconnect();}
'@ | node --input-type=module
if ($LASTEXITCODE -ne 0) { throw "Membership reconciliation tests failed." }
```

Expected 10 checks; no persistent changes. Send output before continuing. Do not repeat earlier successful suites unnecessarily.

## Remaining launch work in priority order

1. Reconciliation test above; attendance HTTP permissions, past/future checks, correction and cancellation integration; late cancellation, expired/inactive membership, unlimited, exhausted and weekly/monthly allowances, concurrent reservations and class capacity. Use isolated fixtures; preserve existing records.
2. Browser membership booking/cancellation/dashboard, final role dashboards and permissions, authentication, checkout and manual payment edge cases. Confirm business policies and supported plan types.
3. Confirm actual January schedule, instructors, rooms, pricing, membership terms and authoritative server-side class IDs/prices. Frontend currently supplies class selection; do not trust client pricing. No synthetic records in production.
4. Resend transactional email/receipts and safe delivery tests. Defer Twilio SMS and AI if not essential; keep disabled until ready.
5. Production PostgreSQL and migration reconciliation, backup/restore, secure environment, cookie/CORS configuration, payment production gate implementation and Stripe live webhook safeguards. Sandbox success does not authorize real payments. Previously exposed local CLI signing secret rotation remains unverified; use fresh distinct production secrets.
6. Render backend, Netlify frontend, staging smoke tests, rollback plan, then validated cutover on existing vegasfreedomdancestudio.com. Invite existing members first. January 4 target conditional on readiness.

## Git and shutdown checkpoint

Latest verified baseline `3fd99be` (master and origin/master at restart). Only observed working-tree change `server/freedom-http-tests.ps1` (two fixture corrections plus UTF-8 BOM removal; LF/CRLF warning). No application implementation changes today. New free fixture and test records are local database changes, not Git changes. README destination is `client/README.md` (existing repository location). This updated document is based on the last available complete README, not a fresh checkout; preserve any additional local edits when replacing it.

```powershell
cd D:\Projects\freedom-dance-management
git status --short
git --no-pager diff -- server/freedom-http-tests.ps1
git diff --check
git add client/README.md server/freedom-http-tests.ps1
git diff --cached --stat
git commit -m "Document membership redemption and completed HTTP regression tests"
git push
```

Review before staging; skip commit if nothing staged. Never stage secrets or .env files. Commit/push not yet verified. Stop frontend/backend and any Prisma Studio or Stripe listener with Ctrl+C before break. PostgreSQL may remain running.

---

# Historical Development Checkpoint — December 23, 2026 (superseded)

**Historical record only.** Follow the December 25 checkpoint above.

## Completed: Stripe sandbox acceptance (13/13)

- [x] Successful Stripe test payment
- [x] Payment confirmation page
- [x] Genuine expiration webhook
- [x] Expired reservation cancellation
- [x] Webhook signature validation
- [x] Webhook concurrency protection
- [x] Duplicate webhook protection
- [x] Database capacity release
- [x] Checkout capacity release
- [x] Concurrent overbooking protection (five consecutive stress runs passed; earlier unexplained failure not reproduced)
- [x] Expired checkout recovery (populated cart unlocked, fresh checkout created; historical order unchanged)
- [x] Genuine successful payment webhook
- [x] Automatic cart cleanup (browser displayed empty cart and navbar count zero; refresh not independently documented)

This is the scoped sandbox tracker, not overall production readiness. No more payments are needed for the completed order.

### Verified evidence

- Local test order `178d3d4e-240b-4852-b157-18f121a16018`, reference `FDS-ORD-20261222-e81d5cb0-76e5-45ca-bef4-b08eb0394ce4`.
- Payment `a38efe33-6663-41c1-b8c0-1e60e985acf3`, $20 USD, SUCCEEDED, test mode, paidAt and Stripe payment intent present.
- Order COMPLETED / PAID, totalCents and paidCents both 2000; exactly one payment and one FULFILLED item; TEST - Beginner Salsa booking CONFIRMED (January 4, 2027).
- Genuine event `evt_1UpdgKDNnvMiDEdxOEoaaIeE`, checkout.session.completed, HTTP 200 at 03:45:30 +03:00 December 23. Database exactly one PROCESSED event, attemptCount 1, matching session, processedAt present, test mode.
- Browser displayed payment confirmed and empty cart. Read-only database assertions all passed. A later CLI WebSocket close occurred after successful delivery; reconnect only if needed for future Stripe testing.
- Old expired order `5641b8ec-2c84-4610-8516-5db461f0c1d9` remained unchanged during recovery verification.
- Sandbox account `acct_1UjlVVDNnvMiDEdx`, CLI profile `fds-secure-sandbox`, CLI 1.56.4. Previously exposed CLI signing secret rotation remains unverified; temporary reuse was limited to local sandbox testing. Never reuse it in production. Production Stripe/payment flags remain intentionally disabled pending secure implementation and configuration.

## Git checkpoint and shutdown

Latest observed baseline commit: `37e874b` (local master and origin/master tracking ref at time of inspection). Latest observed uncommitted change: `client/src/data/plans.js` removes only three console.log debugging statements. Preserve it. No new application source changes were made during today's payment verification. User plans to push to GitHub; push success is not yet verified. This README is based on the previously generated full README, not a fresh checkout of the user's repository.

Save this README at the repository root (or update the existing client README if that is the chosen documentation location; avoid conflicting copies). Review before committing:

```powershell
cd D:\Projects\freedom-dance-management
git status --short
git --no-pager diff -- client/src/data/plans.js
git diff --check
git add README.md client/src/data/plans.js
git diff --cached --stat
git commit -m "Document completed Stripe sandbox testing and remove pricing debug logs"
git push
```

Adjust README path if saving under client. Do not stage secrets, .env files or unrelated changes. If no changes are staged, skip commit. Stop development terminals with Ctrl+C before taking a break; PostgreSQL may remain running.

## First actions on return — restore services, not Stripe

User normally shuts down all development terminals when taking a break. Check actual state first; do not assume services are running. Manual payment tests do not require Stripe, and the existing service explicitly permits synthetic manual payments in local test mode with external payments disabled.

Terminal 4 — inspect state:

```powershell
cd D:\Projects\freedom-dance-management
git status --short
git log -3 --oneline
Get-NetTCPConnection -State Listen -ErrorAction SilentlyContinue | Where-Object { $_.LocalPort -in 5173,5001,51212,5432 } | Select-Object LocalAddress,LocalPort,OwningProcess
```

Terminal 2 — if backend is stopped:

```powershell
cd D:\Projects\freedom-dance-management\server
$env:NODE_ENV = "test"
$env:FDS_STRIPE_SANDBOX = "false"
npm start
```

Terminal 1 — if frontend is stopped, use the previously verified local proxy mode:

```powershell
cd D:\Projects\freedom-dance-management\client
npm run dev -- --mode stripe-sandbox --port 5173 --strictPort
```

The frontend mode is used for the known local proxy to port 5001; backend Stripe remains disabled. Verify frontend HTTP 200 and both direct and proxied health endpoints before testing. Terminal 4:

```powershell
Invoke-RestMethod http://127.0.0.1:5001/api/health
Invoke-RestMethod http://localhost:5173/api/health
```

Require environment=test, databaseVerified=true, and stripeSandbox, stripeEnabled, paymentsEnabled, emailEnabled, smsEnabled, aiEnabled, notificationWorkerEnabled all false. If a port is already occupied, identify its process before stopping anything. Terminal 3 Prisma Studio optional; Terminal 5 Stripe listener stays stopped.

## Next task: cash and Zelle — not yet executed

Code review completed December 23: `server/src/services/paymentService.js`, `controllers/paymentController.js`, `validators/paymentValidator.js`, `routes/paymentRoutes.js`, `routes/orderRoutes.js`. Existing `client/src/pages/manager/OrderManagement.jsx` provides staff UI. No rebuild required. Service validates active ADMIN/MANAGER, full amount, unpaid pending manual order, unique request ID and case-insensitive external reference, then creates MANUAL payment and fulfills order in serializable transaction. Non-cash methods require external reference. ZELLE orders require ZELLE recording method. Production payment gate remains closed.

1. Log in locally as Stripe Tester (`stripe.tester@example.invalid`; use existing password, never store it here).
2. Create two new paid test class reservations for distinct available occurrences, one PAY_AT_STUDIO and one ZELLE. Avoid already purchased January 4 Beginner Salsa. No real cash or Zelle transfer. Capture both order IDs/references; verify PENDING/UNPAID and booking PENDING.
3. Use authorized test manager/admin to record full synthetic cash and Zelle amounts through existing manager interface. Use unique synthetic Zelle reference. Verify HTTP and database: COMPLETED/PAID, one MANUAL SUCCEEDED payment each, correct amount, recordedById, isLiveMode=false, FULFILLED items, CONFIRMED bookings.
4. Verify unauthorized member/guest rejection, wrong amount rejection, same request replay, different request duplicate rejection, missing Zelle reference and duplicate external reference rejection. Prefer consolidated HTTP test with isolated fixtures and exact cleanup; preserve existing orders. Do not assume UI success proves authorization.
5. Existing `server/freedom-http-tests.ps1` requires external flags false and has older hardcoded class price 1500; current test Salsa price was 2000. Review full script and fixture assumptions before running; it may create records. Do not blindly run or reset database.

## Launch-critical work after manual payments

- Membership purchase, activation, eligibility, entitlement redemption (Batch C), duplicate protection and HTTP regression.
- Dancer/instructor/manager/admin dashboards and permission boundaries; registration/login and booking/cancellation.
- Resend transactional email and receipts, safe production configuration. SMS/Twilio and AI can follow launch if not essential; keep disabled until ready.
- Confirm real January schedule, instructor data, pricing and membership terms with owner. Frontend schedule currently supplies selection; verify authoritative backend persistence and pricing before production. Never seed test records into production.
- Reconcile production Prisma migrations, provision production PostgreSQL, backups, secure sessions/CORS, environment secrets, production payment enablement and Stripe live webhook validation. No live payment until safeguards are verified.
- Deploy backend to Render and frontend to Netlify; staging smoke tests and rollback plan. Preserve current public website until validated cutover on vegasfreedomdancestudio.com.
- Target initial launch January 4, 2027 (proposed, not guaranteed). Prioritize essential features, invite existing members first, then public registration.

---

# Historical Development Checkpoint — December 22, 2026 (superseded)

**Resume here:** Browser recovery test has not yet been performed. Backend and frontend health checks passed. No new payment is needed. This checkpoint supersedes earlier resume instructions; historical sections remain for reference.

## Verified today

- Correct Stripe CLI profile `fds-secure-sandbox` authorized for account `acct_1UjlVVDNnvMiDEdx`. Masked API key account and test-mode balance verified. Previous exposed webhook signing secret rotation remains unverified. A random temporary local signing secret is used for isolated recovery/replay only, not genuine Stripe delivery.
- Historical genuine expiration event `evt_1UnyacDNnvMiDEdxskb93d3M` retrieved. Invalid signature rejected with HTTP 400; two locally signed replays returned HTTP 200 with duplicate=true. Exactly one existing webhook record, attemptCount 1; captured order/payment/item/booking/event timestamps unchanged. This is replay verification, not a new provider delivery.
- Expired reservation capacity released: TEST - Beginner Salsa, January 4, 2027, capacity 20, zero active reservations at baseline; actual checkout quote accepted at $20. Boundary test filled 20 places with pending/confirmed bookings, rejected full class, released capacity on cancellation, and rolled back synthetic data.
- Concurrent checkout: five repeated runs plus one earlier repeat passed, with one winner, one CHECKOUT_CONFLICT (service statusCode 409), final capacity 20/20 and cleanup verified. Initial run had an unexplained undefined rejection code; not reproduced. Actual HTTP conflict response not independently tested in this batch.
- Updated `client/src/pages/public/Checkout.jsx`: CLASS_FULL definitive conflict releases attempt only when order is not known. Updated `CheckoutSuccess.jsx`: matching expired order releases attempt via setAttempt(null), preserves cart, redirects to /cart; successful-payment complete() unchanged. Git diff --check passed; only these two files modified. Changes not yet committed.
- Production build passed (3.21s), sandbox build passed (2.40s), 2,608 modules each. Sandbox proxy 127.0.0.1:5001. Main JS bundle ~1.73 MB (~427 KB gzip); code splitting remains a performance task.
- Latest backend and frontend proxy health: success=true, environment=test, databaseVerified=true, stripeSandbox/stripeEnabled/paymentsEnabled=true; email/SMS/AI/notification worker=false. Frontend HTTP 200. Backend bound to 127.0.0.1:5001, PID 3876 at last check. No live deployment.

## Exact next actions

1. On return, check ports 5173, 5001, 51212, 5432 and Git status. Stevenson shuts down development terminals during breaks; do not assume services remain running. Restore local services only as necessary. Keep Stripe listener stopped for this recovery test.
2. Start frontend in stripe-sandbox mode and backend in test mode with masked test API key. Verify account `acct_1UjlVVDNnvMiDEdx` and balance.livemode=false before startup. Generate a fresh random local-only signing secret using Node crypto; never use exposed secret or print credentials. Verify direct and proxied /api/health and loopback binding again.
3. Sign in at http://localhost:5173/login as `stripe.tester@example.invalid` using previously configured test password (not administrator). Open historical verification URL:

   `http://localhost:5173/checkout/success?session_id=cs_test_a0s1DAZItzEWeIVfy9bDjE97eY8Z7rwx1WwGZTe5D2YtW3N9HGbNEyQ4R3`

4. Capture screenshot before clicking Review cart and try again. Expect EXPIRED/FAILED, $20, TEST - Beginner Salsa. Historical order `5641b8ec-2c84-4610-8516-5db461f0c1d9`, owner `7127505f-dd07-493c-a7e9-fd00dcdd1362`, booking `52d67032-9736-4fe0-8322-f5e92d45dffe` CANCELLED. Do not pay or expire again.
5. Independently test with populated cart and matching persisted attempt in a dedicated local browser tab. Inspect actual cart schema and DB product ID before constructing fixture; do not overwrite unrelated cart or create a new order. Verify click removes only matching attempt, preserves items, redirects to /cart, allows modification and quote, survives reload; historical DB state unchanged. Empty-cart screenshot alone does not prove preservation. CANCELLED terminal UI and uncertain 503 handling still merit review.
6. Resolve signing-secret rotation before genuine paid webhook test. Verify correct sandbox and use a fresh controlled checkout only when ready. Demonstrate actual paid webhook delivery and automatic nonempty-to-empty cart cleanup. Do not repay original $15 order (different sandbox).
7. Review and commit verified changes. Continue remaining membership HTTP/entitlement tests, manual payment and role regressions, actual studio data, Resend/Twilio, production migration/security/payment gates and staging deployment. Preserve existing vegasfreedomdancestudio.com until validated cutover.

## Payment-specific tracker (10/13; 77%, not overall project readiness)

- [x] Successful sandbox payment
- [x] Customer confirmation page
- [x] Genuine expiration webhook delivery
- [x] Expired reservation cancellation
- [x] Webhook signature validation
- [x] Webhook concurrency protection
- [x] Duplicate webhook protection
- [x] Database capacity release
- [x] Checkout capacity release
- [x] Concurrent overbooking protection (service-level)
- [ ] Expired checkout browser recovery and cart preservation
- [ ] Genuine successful payment webhook delivery
- [ ] Automatic cart cleanup from populated cart

## Last known terminal layout

| Terminal | Last known status                                           |
| -------- | ----------------------------------------------------------- |
| 1        | Vite localhost:5173 running                                 |
| 2        | Test backend 127.0.0.1:5001 running, temporary local secret |
| 3        | Prisma Studio 51212 previously running; recheck             |
| 4        | Diagnostics ready                                           |
| 5        | Stripe listener kept stopped                                |

No shutdown has been confirmed at this checkpoint. No new charge or production deployment today.

---

# Historical Development Checkpoint — December 19, 2026 (superseded)

## Historical resume point — December 19, 2026

**STOPPED AT:** Attempted signing-secret replacement using a separate Stripe CLI profile. The user pasted the comparison script into chat, but did not provide its execution result or confirm new profile authorization. Rotation is NOT verified. Do not assume the script ran. Backend and listener were instructed to stop; actual shutdown not confirmed. Stevenson shuts down development services during breaks; check ports on return rather than assuming terminals remain running.

### Tonight's verified results

- Git working tree clean at startup; HEAD and origin/master both `9a95250` (`updating the app`). No new commit, push, source edits or database writes documented tonight.
- Node v24.18.0; Stripe CLI 1.56.4. Optional 1.57.0 upgrade deferred to avoid changing the test environment.
- PostgreSQL 5432 remained running after break. Frontend 5173, backend 5001 and Prisma Studio 51212 were initially stopped, then restored. Terminal 5 listener reported ready.
- Backend startup safety checks all passed. Direct and proxied `/api/health`: success, test environment, databaseVerified true, stripeSandbox/stripeEnabled/paymentsEnabled true; email, SMS, AI and worker false. Frontend HTTP 200; Vite 8.3.8 stripe-sandbox mode. Prisma Studio verified local test DB.
- CLI retrieved the same $20 expired/unpaid session in sandbox `acct_1UjlVVDNnvMiDEdx`, livemode false, USD, null payment intent. No new charge or expiration performed.
- `stripe listen --help` confirmed `--print-secret`, `--project-name`, `--device-name` support; no explicit rotation flag listed.
- Masked comparison against previously exposed secret returned **WARNING: signing secret is unchanged**. Restart alone did not rotate it. No credentials printed by comparison script.

### Exact next actions

1. Check Git and running ports. Keep backend and old listener stopped (Ctrl+C if still running). Do not start backend with exposed secret again. Do not repeat the successful December 18 expiration.
2. Confirm whether the following separate-profile authorization was actually completed. If not, run in Terminal 5 and authorize the existing sandbox ending `DEdx` (do not create a new sandbox):

```powershell
stripe login --project-name fds-secure-sandbox --device-name fds-secure-dev
```

3. Terminal 4: run the pending masked comparison. Never paste actual secrets into chat or Git.

```powershell
try {
    $oldSecret = (Read-Host "Paste previously exposed signing secret" -MaskInput).Trim()
    $newSecret = (stripe listen --project-name fds-secure-sandbox --print-secret | Out-String).Trim()
    if ($LASTEXITCODE -ne 0 -or $oldSecret -cnotmatch '^whsec_\S+$' -or $newSecret -cnotmatch '^whsec_\S+$') {
        throw "Could not safely verify signing secret."
    }
    if ($oldSecret -ceq $newSecret) {
        Write-Host "[WARNING] Signing secret is still unchanged."
    } else {
        Write-Host "[PASS] New signing secret is different."
    }
} finally {
    Remove-Variable oldSecret,newSecret -ErrorAction SilentlyContinue
}
```

4. A new CLI profile is an experiment, not a documented guarantee of rotation. If unchanged or authorization fails, investigate supported Stripe CLI credential revocation/rotation or an isolated local signing test configuration before proceeding. Do not repeatedly reauthorize blindly. If different, verify the profile can retrieve the exact historical session and event from the correct sandbox. Use `--project-name fds-secure-sandbox` consistently on subsequent CLI commands if adopting that profile.
5. Start the matching listener (Terminal 5) and backend (Terminal 2) only with verified replacement signing configuration. Use masked prompts and local test guards from the historical instructions below. Verify old signatures rejected and new signatures accepted. Different secret alone does not prove provider-side revocation. Keep production credentials separate.
6. Restore frontend, Prisma Studio and health checks as needed. Replay the exact genuine expiration event with a locally signed request (not a second genuine Stripe delivery); verify duplicate true, one event row, attemptCount 1, unchanged business records. Then verify capacity release and frontend recovery. Continue genuine paid webhook testing and remaining launch gates.

**Blockers:** Signing-secret replacement and rejection of old signatures remain unverified. No replay, capacity-release, frontend recovery or new paid-event tests completed tonight. No change to production or existing public website.

## Historical checkpoint — December 18, 2026

**STOPPED AFTER:** Genuine Stripe expiration webhook returned HTTP 200 and all PostgreSQL assertions passed. At that historical stopping point no further commands had been executed. Do not repeat expiration or pay this order. Continue Stripe; no Square migration. Keep the existing public website online.

### First actions on return

1. Check `git status --short`, `git log -1 --oneline`, and running ports 5173, 5001, 51212, 5432. Git was clean at the start of December 18; no new commit or push verified. No application source changes were made in this session.
2. Secure the local CLI webhook signing secret accidentally exposed in chat. Stop listener and backend when ready. Reauthorization/restart alone may reuse the same secret; privately verify whether it changes. If it does not, investigate supported Stripe CLI credential/secret rotation or use a fresh isolated listener configuration; do not claim rotation until verified. Do not copy secrets into README, chat or Git. Verify old signatures rejected after replacement and valid signatures accepted. Keep endpoint local; production secrets must be separate.
3. Start listener in sandbox `acct_1UjlVVDNnvMiDEdx` (Terminal 5), then backend with matching test secret key and current listener secret (Terminal 2), using masked prompts below. Verify health and local database. Frontend (Terminal 1): `cd D:\Projects\freedom-dance-management\client`, then `npm run dev -- --mode stripe-sandbox --port 5173 --strictPort`. Use existing `.env.stripe-sandbox.local` with matching test publishable key; never print keys. Terminal 3 Prisma Studio local only; Terminal 4 diagnostics with `NODE_ENV=test` and `FDS_STRIPE_SANDBOX=false` for direct database reads.
4. Test replay of the exact expiration event. Retrieve actual event from correct sandbox if needed; a locally signed replay is a synthetic delivery, not a second provider delivery. Assert HTTP 200 duplicate true, exactly one event row, attemptCount 1, unchanged cancellation timestamps and no extra records. Do not use unrelated `stripe trigger` fixtures. Do not expire again.
5. Verify availability/capacity release using the actual availability service and a controlled rebooking of January 4, 2027 if still eligible; inspect capacity and booking counts first. Verify frontend expired-order recovery and cart/attempt state. These are not yet proven by database cancellation alone. Clean up only explicitly identified test fixtures.
6. Run fresh successful sandbox checkout with genuine paid webhook delivery, verify fulfillment, confirmation and nonempty-to-empty cart transition. Do not repay the original $15 order. Continue Gate 1, membership HTTP/Batch C and remaining launch gates.

### December 18 verified evidence

- Node v24.18.0, Stripe CLI 1.56.4; local PostgreSQL 5432. Frontend HTTP 200, proxy and direct API health passed; sandbox flags true, all other external services disabled. Backend restart safety checks all passed.
- Account mismatch diagnosed: CLI originally authorized `acct_1UjubUD7qBb469dZ` and returned `resource_missing` despite exit code 0. Backend key retrieved session from `acct_1UjlVVDNnvMiDEdx`. CLI logged out/re-authorized to latter account; listener and backend restarted; retrieval passed. Check JSON `error` as well as CLI exit code. Historical $15 payment was verified in earlier sandbox; do not assume it is accessible in current sandbox. Permanent sandbox choice still needs review.
- Fresh application checkout: TEST - Beginner Salsa, January 4, 2027, $20 USD, unpaid, test mode, null payment intent. Database order ID differs from UUID suffix in public reference; query `reference` or actual ID.
- Direct `stripe checkout sessions expire` on the verified session succeeded. Website cancellation/recovery was deliberately not used, to isolate webhook processing. No payment collected or refunded.
- Genuine `checkout.session.expired` delivered HTTP 200. Received 2026-12-18T10:40:43.853Z, processed 2026-12-18T10:40:44.389Z (536 ms). Exactly one event, attemptCount 1, PROCESSED, locks null, lastError null.

| Record         | Identifier / verified final state                                                                        |
| -------------- | -------------------------------------------------------------------------------------------------------- |
| Order          | `5641b8ec-2c84-4610-8516-5db461f0c1d9` — EXPIRED / FAILED, total 2000 cents, paid/refunded 0             |
| Reference      | `FDS-ORD-20261218-4774707a-5e39-44f1-838a-9ab5cfa75f4f`                                                  |
| Payment        | `deab110e-e896-4ad4-876c-c83ec4ac946f` — CANCELLED / CHECKOUT_EXPIRED, test mode, paidAt and intent null |
| Stripe session | `cs_test_a0s1DAZItzEWeIVfy9bDjE97eY8Z7rwx1WwGZTe5D2YtW3N9HGbNEyQ4R3` — expired / unpaid                  |
| Item           | `a9747326-6da4-47c0-8189-a1cb397f771f` — EXPIRED, cancelledAt 2026-12-18T10:40:44.344Z                   |
| Booking        | `52d67032-9736-4fe0-8322-f5e92d45dffe` — CANCELLED, paidAt null                                          |
| Stripe event   | `evt_1UnyacDNnvMiDEdxskb93d3M` — PROCESSED                                                               |
| Webhook DB row | `da6d4d86-8a5a-4ba9-90c6-a6927e9ebd06`                                                                   |

**Remaining blockers:** exposed signing secret, replay, capacity release, frontend recovery, genuine paid webhook, membership HTTP and Batch C, actual catalog and server validation, roles, notifications, production security/migrations, staging and deployment. No production readiness claim. Preserve `vegasfreedomdancestudio.com` until validated cutover.

## Milestone tracker

| #   | Milestone                                 | Status                                                                            |
| --- | ----------------------------------------- | --------------------------------------------------------------------------------- |
| 1   | Database architecture                     | Verified within scope                                                             |
| 2   | Authentication and roles                  | Core verified                                                                     |
| 3   | Class scheduling and reservations         | Core verified                                                                     |
| 4   | Checkout pricing and validation           | Verified                                                                          |
| 5   | Order creation                            | Verified                                                                          |
| 6   | Manual payments and fulfillment           | Verified                                                                          |
| 7   | Membership catalog and management         | Core verified                                                                     |
| 8   | Membership purchasing and activation      | Service tests passed; HTTP pending                                                |
| 9   | Membership benefit redemption             | Pending                                                                           |
| 10  | Frontend Freedom Checkout and memberships | Checkout core verified; membership UI pending                                     |
| 11  | Manager financial dashboard               | Pending                                                                           |
| 12  | Stripe integration                        | Sandbox payment and genuine expiration verified; paid delivery and replay pending |
| 13  | Existing studio data integration          | Pending                                                                           |
| 14  | Production deployment                     | Pending                                                                           |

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

## Historical checkpoint — December 17 (superseded by December 19 above)

- [x] Backend connectivity restored; `/api/health` returned success, test environment, verified database, Stripe sandbox and payments enabled; all other external services disabled.
- [x] Original $15 sandbox payment verified in Stripe and PostgreSQL: payment SUCCEEDED, order COMPLETED/PAID, item FULFILLED, class booking CONFIRMED.
- [x] Correct customer can recover the payment and see confirmation after refresh. Empty cart observed; automatic nonempty-to-empty transition still needs a fresh test.
- [x] Signed local webhook: invalid signature HTTP 400, valid HTTP 200, replay HTTP 200 with duplicate true.
- [x] Database: exactly one IGNORED diagnostic event, attemptCount 1, processed timestamp set, locks cleared, no error.
- [x] Actual Stripe CLI expiration delivery and business-event processing (December 18); paid-event delivery remains pending.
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

Historical December 17 diagnostic command, Terminal 4 (read-only):

```powershell
cd D:\Projects\freedom-dance-management\client
(Get-Content .\package.json -Raw | ConvertFrom-Json).scripts | ConvertTo-Json -Depth 5
Get-ChildItem -Force -File -Filter ".env*" | Select-Object Name, LastWriteTime
Get-ChildItem -Force -File -Filter ".env*" | Select-String -Pattern '^VITE_STRIPE_CHECKOUT_ENABLED=|^VITE_API_URL=|^VITE_API_BASE_URL='
Invoke-RestMethod -Uri "http://127.0.0.1:5001/api/health" | ConvertTo-Json -Depth 10
```

Historical test plan (expiration completed December 18 via direct Stripe CLI, not application cancellation): verify frontend `stripe-sandbox` mode, test publishable key and proxy to port 5001. Create a fresh test reservation on an unused date through the application, open Stripe checkout without paying, and use the application's cancellation/recovery flow. Confirm the actual Stripe session expires and Terminal 5 receives a genuine event with HTTP 200. Verify order EXPIRED, paymentStatus FAILED, payment CANCELLED, item EXPIRED, booking CANCELLED, webhook PROCESSED and zero amount charged. Verify replay and capacity release. If cancellation does not expire the session, inspect the recovery flow before proceeding. Do not use an unrelated Stripe CLI checkout fixture: the expiration service requires a matching local payment record. Do not pay the original $15 order again or modify the existing pending manual booking.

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
- [x] Verify genuine Stripe expiration delivery and automatic database cancellation.
- [ ] Verify genuine paid-event delivery and business-event replay.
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

Session, verification and recovery routes require authentication and ownership checks. The webhook uses raw JSON and Stripe signature verification, not a browser session. Genuine expiration delivery and database cancellation passed December 18; paid delivery, replay and frontend recovery remain pending.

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

## December 18 — Genuine Stripe expiration

- Completed real sandbox expiration and all database assertions; see latest resume checkpoint above for exact evidence and next actions.
- Resolved CLI/backend sandbox mismatch without source changes. Signing secret exposure remains unresolved.
- Git commit/push not verified.

## December 19 — Environment restoration and signing-secret investigation

- Restored local services and verified all health checks; reverified existing expired sandbox session.
- Confirmed exposed CLI signing secret unchanged. Separate profile authorization/comparison proposed; execution result pending. See latest resume checkpoint.
- No new payment, application code changes, database writes or production changes documented. Git startup commit `9a95250`; no new commit verified.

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

- [x] Complete unpaid checkout expiration; actual CLI delivery and database state verified December 18.
- [ ] Secure exposed local signing secret, verify expiration replay, capacity release and frontend recovery.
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

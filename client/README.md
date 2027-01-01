# Freedom Dance Studio — Development Checkpoint

**Date:** January 1, 2027  
**Status:** Hosted frontend and backend operational; controlled production testing in progress. Not yet approved for public launch.

## 1. Resume here

The owner does not yet have a production administrator or manager account. The next task is to inspect the current authentication schema and existing staff provisioning mechanism, then securely create an authorized administrator account and manager account as needed. Do not promote a public dancer account without explicit authorization. Do not expose credentials or enable public staff registration.

After provisioning, sign in to the manager dashboard and locate the pending $40 test order described below. Verify both reservations are visible. Because this is a test order and no actual money has been received, do not record a fictitious production payment. Cancel the test order through the supported workflow after inspection, or use an isolated test environment for payment-recording verification.

## 2. Deployment

- Repository: `stevensonsaintlaurent/freedom-dance-management`
- Branch: `master`
- Local project: `D:\Projects\freedom-dance-management`
- Render service: `freedom-dance-api`
- Backend: https://freedom-dance-api.onrender.com
- Frontend: https://freedom-dance-management.netlify.app
- Existing public website: https://vegasfreedomdancestudio.com — keep running until launch approval.
- Render deployment screenshot: commit `47339eb`, successful January 1, 2027, 03:14:47 GMT+3.

### Render settings

| Setting            | Value                                   |
| ------------------ | --------------------------------------- |
| Root directory     | `server`                                |
| Build command      | `npm ci --include=dev && npm run build` |
| Start command      | `npm start`                             |
| Node version       | `24.18.0`                               |
| Readiness endpoint | `/api/ready`                            |

Initial build failed with `vite: not found` because the repository-root build invoked the client without its dependencies. Setting the Render root directory to `server` resolved the observed build failure.

### Netlify settings

| Setting           | Value                      |
| ----------------- | -------------------------- |
| Project           | `freedom-dance-management` |
| Branch            | `master`                   |
| Base directory    | `client`                   |
| Build command     | `npm run build`            |
| Publish directory | `dist`                     |
| Node version      | `24`                       |

The API proxy is operational as evidenced by the hosted readiness response. Intended routing is `/api/*` to `https://freedom-dance-api.onrender.com/api/:splat` before the SPA fallback `/*` to `/index.html`. Inspect the current committed `netlify.toml` before editing; its final contents were not independently inspected for this checkpoint.

Stripe checkout remains unavailable in the observed hosted checkout. Keep it disabled until live credentials, webhook security and payment verification are ready. Never place server secrets in Vite variables or Git.

## 3. Completed hosted tests

- [x] Render deployment succeeded.
- [x] Netlify frontend loads.
- [x] Direct backend `/api/ready` returned `success: true`, `database: ready`.
- [x] Netlify `/api/ready` returned the same successful response.
- [x] Dancer account access succeeded after an initial `Request origin not allowed` registration error. Exact final origin configuration should be inspected before domain cutover.
- [x] First beginner class checkout returned $0.
- [x] Free order completed, reservation confirmed, item fulfilled, cart cleared.
- [x] Dancer dashboard displayed matching reservation and order.
- [x] Returning dancer selected two classes and received a $40 total ($20 per class).
- [x] Pay-at-studio checkout created a pending unpaid order with both items pending; cart cleared.

These are observed UI/readiness results, not a comprehensive database audit or security certification.

## 4. Hosted test records

### Free reservation

- Beginner Kizomba, Monday January 4, 2027, 6 PM.
- Reference: `FDS-ORD-20270101-8c5bdd77-e132-4800-af50-259d6b2d2923`
- Total: $0.00; order COMPLETED; payment status PAID (zero balance, not a monetary payment); reservation CONFIRMED; item FULFILLED.

### Pay-at-studio reservation

- Ladies Styling Bachata and Beginner Bachata, Monday January 11, 2027.
- Reference: `FDS-ORD-20270101-0ac9bc59-7e83-4bf3-8811-87a67182542b`
- Total: $40.00; order PENDING; payment UNPAID; both reservations PENDING.
- Do not place another duplicate order. No actual payment was demonstrated.
- Review and clean up test reservations through authorized workflows before launch, preserving audit history.

## 5. Remaining launch checklist

- [ ] Secure administrator and manager provisioning; verify role restrictions.
- [ ] Manager dashboard: orders, bookings, cancellation and payment workflow (actual receipts only in production).
- [ ] Instructor accounts, assigned classes and attendance permissions.
- [ ] Membership catalog, purchases, entitlements and customer dashboard.
- [ ] Confirm current production schedule and pricing: first beginner class free, registered drop-in $20/hour, walk-in $30/hour; verify exceptions and membership plans with owner.
- [ ] Verify production migration history and backup status against latest project records; do not rerun migrations blindly.
- [ ] Verify email delivery and password reset readiness.
- [ ] Configure and verify production Stripe, signed webhooks and payment reconciliation before enabling online checkout.
- [ ] Review authentication, allowed origins, cookies, authorization and readiness checks.
- [ ] Verify mobile experience and remove/cancel authorized test reservations.
- [ ] Plan custom domain cutover and rollback; retain existing website until approved.
- [ ] Final end-to-end launch approval.

WhatsApp, SMS and AI enhancements are deferred until after the initial launch. No claim is made that production card payments or staff workflows have passed today.

## 6. Returning from a break

The owner shuts down local development terminals and services when taking a break. Hosted Render and Netlify services are separate and need not be stopped. Check actual local state before starting anything.

In PowerShell:

```powershell
cd D:\Projects\freedom-dance-management
git status --short
git log -3 --oneline
Get-NetTCPConnection -State Listen -ErrorAction SilentlyContinue |
  Where-Object { $_.LocalPort -in 5173,5001,51212,5432 } |
  Select-Object LocalAddress,LocalPort,OwningProcess
Invoke-RestMethod 'https://freedom-dance-api.onrender.com/api/ready'
Invoke-RestMethod 'https://freedom-dance-management.netlify.app/api/ready'
```

Only if local development is required, restart the backend and frontend in separate terminals after confirming the local test database and environment guards.

Backend (local test only):

```powershell
cd D:\Projects\freedom-dance-management\server
$env:NODE_ENV = 'test'
$env:FDS_STRIPE_SANDBOX = 'false'
npm start
```

Frontend:

```powershell
cd D:\Projects\freedom-dance-management\client
npm run dev -- --port 5173 --strictPort
```

Do not start Stripe CLI or external workers unless needed for a specific test. Do not reset or seed the production database. Do not paste database URLs, passwords or secret keys into chat.

## 7. Checkpoint scope

This is a standalone continuation note based on the observed deployment and checkout results, not a replacement for the existing comprehensive repository README. The current repository, production database, staff provisioning scripts and final environment values were not independently inspected during creation of this note. Append this checkpoint to the existing README or save it separately; preserve earlier migration and security records.

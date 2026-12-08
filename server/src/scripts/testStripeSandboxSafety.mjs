import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";

let passed = 0;

const base = {
  ...process.env,
  NODE_ENV: "test",
  FDS_STRIPE_SANDBOX: "false"
};

function test(name, overrides, code, shouldPass = true) {
  const result = spawnSync(
    process.execPath,
    ["--input-type=module", "-e", code],
    {
      env: { ...base, ...overrides },
      encoding: "utf8"
    }
  );

  assert.ifError(result.error);

  if (shouldPass) {
    assert.equal(result.status, 0, result.stderr);
  } else {
    assert.notEqual(result.status, 0);
    assert.match(
      result.stderr,
      /Stripe sandbox requires local test mode|Valid Stripe sandbox credentials are required/
    );
  }

  passed++;
  console.log(`[PASS ${passed}] ${name}`);
}

const check = `
import assert from "node:assert/strict";
import env from "./src/config/env.js";

assert.equal(env.isTest, true);
assert.equal(env.port, 5001);
assert.equal(env.clientUrl, "http://localhost:5173");

assert.equal(env.emailEnabled, false);
assert.equal(env.smsEnabled, false);
assert.equal(env.aiEnabled, false);
assert.equal(env.notificationWorkerEnabled, false);

const db = new URL(process.env.DATABASE_URL);

assert.equal(db.pathname, "/freedom_dance_studio_test");
assert.equal(db.username, "freedom_test_user");
assert.ok(["localhost", "127.0.0.1"].includes(db.hostname));
assert.equal(db.port, "5432");
`;

test("Regular test mode remains isolated", {}, check + `
assert.equal(env.stripeSandbox, false);
assert.equal(env.stripeEnabled, false);
assert.equal(env.paymentsEnabled, false);
`);

test("Inherited live credentials removed", {
  STRIPE_SECRET_KEY: "sk_live_fake",
  STRIPE_WEBHOOK_SECRET: "whsec_fake",
  STRIPE_ENABLED: "true",
  PAYMENTS_ENABLED: "true",
  EMAIL_ENABLED: "true",
  SMS_ENABLED: "true"
}, check + `
assert.equal(process.env.STRIPE_SECRET_KEY, undefined);
assert.equal(process.env.STRIPE_WEBHOOK_SECRET, undefined);
assert.equal(env.stripeEnabled, false);
assert.equal(env.paymentsEnabled, false);
`);

test("Explicit sandbox configuration accepted", {
  FDS_STRIPE_SANDBOX: "true",
  FDS_SANDBOX_STRIPE_KEY: "sk_test_fake",
  FDS_SANDBOX_WEBHOOK_SECRET: "whsec_fake"
}, check + `
assert.equal(env.stripeSandbox, true);
assert.equal(env.stripeEnabled, true);
assert.equal(env.paymentsEnabled, true);
assert.equal(process.env.STRIPE_SECRET_KEY, "sk_test_fake");
`);

test("Sandbox rejects live secret key", {
  FDS_STRIPE_SANDBOX: "true",
  FDS_SANDBOX_STRIPE_KEY: "sk_live_fake",
  FDS_SANDBOX_WEBHOOK_SECRET: "whsec_fake"
}, check, false);

test("Sandbox rejects missing credentials", {
  FDS_STRIPE_SANDBOX: "true",
  FDS_SANDBOX_STRIPE_KEY: "",
  FDS_SANDBOX_WEBHOOK_SECRET: ""
}, check, false);

test("Sandbox rejects missing webhook secret", {
  FDS_STRIPE_SANDBOX: "true",
  FDS_SANDBOX_STRIPE_KEY: "sk_test_fake",
  FDS_SANDBOX_WEBHOOK_SECRET: ""
}, check, false);

test("Sandbox rejects development mode", {
  NODE_ENV: "development",
  FDS_STRIPE_SANDBOX: "true"
}, check, false);

test("Sandbox rejects production mode", {
  NODE_ENV: "production",
  FDS_STRIPE_SANDBOX: "true"
}, check, false);

test("Stripe client blocked in regular test mode", {}, check + `
const { getStripeClient } =
  await import("./src/services/stripeService.js");

assert.throws(
  () => getStripeClient(),
  /disabled/
);
`);

test("Actual local database identity verified", {}, check + `
const { default: prisma, verifyTestDatabase } =
  await import("./src/lib/prisma.js");

try {
  await verifyTestDatabase();

  const livePayments = await prisma.payment.count({
    where: { isLiveMode: true }
  });

  assert.equal(livePayments, 0);

  console.log("Live payments:", livePayments);
} finally {
  await prisma.$disconnect();
}
`);

console.log("");
console.log("======================================");
console.log("ALL " + passed + " SANDBOX SAFETY TESTS PASSED");
console.log("======================================");

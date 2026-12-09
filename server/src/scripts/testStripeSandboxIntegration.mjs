import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import environment from "../config/env.js";
import prisma, { verifyTestDatabase } from "../lib/prisma.js";
import { getStripeClient } from "../services/stripeService.js";

let passed = 0;

function pass(message) {
    console.log(`[PASS ${++passed}] ${message}`);
}

try {
    assert.equal(environment.isTest, true);
    assert.equal(environment.stripeSandbox, true);
    pass("Explicit local sandbox mode");

    await verifyTestDatabase();
    pass("Local test database identity");

    const stripe = getStripeClient();

    const account = await stripe.accounts.retrieve();

    assert.equal(
        account.id,
        "acct_1UjubUD7qBb469dZ"
    );

    pass("Expected Freedom Dance Studio Stripe account");

    const balance = await stripe.balance.retrieve();

    assert.equal(balance.livemode, false);

    pass("Actual Stripe API connection is test mode");

    const healthResponse = await fetch(
        "http://127.0.0.1:5001/api/health"
    );

    assert.equal(healthResponse.status, 200);

    const health = await healthResponse.json();

    assert.equal(health.environment, "test");
    assert.equal(health.databaseVerified, true);
    assert.equal(health.stripeSandbox, true);
    assert.equal(health.stripeEnabled, true);
    assert.equal(health.paymentsEnabled, true);

    pass("Running backend is in sandbox mode");

    for (const flag of [
        "emailEnabled",
        "smsEnabled",
        "aiEnabled",
        "notificationWorkerEnabled"
    ]) {
        assert.equal(health[flag], false);
    }

    pass("All unrelated external services disabled");

    const endpoint =
        "http://127.0.0.1:5001/api/payments/stripe/webhook";

    const secret = process.env.STRIPE_WEBHOOK_SECRET;

    function createEvent(livemode = false) {
        return JSON.stringify({
            id: `evt_fds_probe_${randomUUID().replaceAll("-", "")}`,
            object: "event",
            created: Math.floor(Date.now() / 1000),
            type: "fds.sandbox.probe",
            livemode,
            data: { object: {} }
        });
    }

    function sign(payload) {
        return stripe.webhooks.generateTestHeaderString({
            payload,
            secret
        });
    }

    async function send(payload, signature) {
        const headers = {
            "Content-Type": "application/json"
        };

        if (signature) {
            headers["Stripe-Signature"] = signature;
        }

        return fetch(endpoint, {
            method: "POST",
            headers,
            body: payload
        });
    }

    const validPayload = createEvent();

    const valid = await send(
        validPayload,
        sign(validPayload)
    );

    assert.equal(valid.status, 200);

    pass("Valid signed webhook accepted");

    const invalid = await send(
        validPayload,
        "t=123,v1=invalid"
    );

    assert.equal(invalid.status, 400);

    pass("Invalid webhook signature rejected");

    const unsigned = await send(validPayload);

    assert.equal(unsigned.status, 400);

    pass("Unsigned webhook rejected");

    const modified = await send(
        validPayload + " ",
        sign(validPayload)
    );

    assert.equal(modified.status, 400);

    pass("Modified webhook body rejected");

    const livePayload = createEvent(true);

    const live = await send(
        livePayload,
        sign(livePayload)
    );

    assert.equal(live.status, 400);

    pass("Signed live-mode webhook rejected");

    const livePayments = await prisma.payment.count({
        where: { isLiveMode: true }
    });

    assert.equal(livePayments, 0);

    pass("No live payments in local database");

    console.log("");
    console.log("======================================");
    console.log(`ALL ${passed} STRIPE INTEGRATION CHECKS PASSED`);
    console.log("======================================");

} catch (error) {
    console.error(
        "VERIFICATION FAILED:",
        error.name,
        error.code || "",
        error.name === "AssertionError"
            ? error.message
            : "Inspect the failing check."
    );

    process.exitCode = 1;

} finally {
    await prisma.$disconnect();
}

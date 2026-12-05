& {
    $ErrorActionPreference = "Stop"

    cd D:\Projects\freedom-dance-management\server

    $env:NODE_ENV = "test"
    $health = Invoke-RestMethod -Uri "http://127.0.0.1:5001/api/health" -TimeoutSec 10
    if ($health.environment -ne "test" -or $health.databaseVerified -ne $true) { throw "Unsafe backend environment" }
    foreach ($flag in @("emailEnabled", "smsEnabled", "aiEnabled", "stripeEnabled", "paymentsEnabled", "notificationWorkerEnabled")) {
        if ($health.$flag -ne $false) { throw "Unsafe service flag: $flag" }
    }

@'
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";

import environment from "./src/config/env.js";

import prisma, {
    verifyTestDatabase
} from "./src/lib/prisma.js";

const BASE = "http://127.0.0.1:5001/api";

const PLAN_ID =
    "4dbb102a-6271-479e-8e1e-f55751cedc4c";

const SUBSCRIPTION_ID =
    "ee9e242b-1b55-4d05-ad3c-eb4f0d26b941";

let passed = 0;
const sessions = [];

function pass(message) {
    console.log(`PASS ${++passed}: ${message}`);
}

async function request(path, options = {}) {
    const {
        method = "GET",
        body,
        cookie
    } = options;

    const headers = {
        "Content-Type": "application/json"
    };

    if (cookie) {
        headers.Cookie = cookie;
    }

    const response = await fetch(`${BASE}${path}`, {
        method,
        headers,
        body: body === undefined
            ? undefined
            : JSON.stringify(body),
        signal: AbortSignal.timeout(15000)
    });

    const data = await response.json();

    return {
        status: response.status,
        data,
        cookie: response.headers
            .get("set-cookie")?.split(";")[0]
    };
}

function expect(result, status) {
    assert.equal(
        result.status,
        status,
        JSON.stringify(result.data)
    );
}

async function login(email) {
    const result = await request("/auth/login", {
        method: "POST",
        body: {
            email,
            password: "FreedomLocalTest2026!"
        }
    });

    expect(result, 200);
    assert.ok(result.cookie);

    sessions.push(result.cookie);

    return result.cookie;
}

async function counts() {
    return {
        orders: await prisma.order.count(),
        payments: await prisma.payment.count(),
        plans: await prisma.membershipPlan.count(),
        subscriptions:
            await prisma.membershipSubscription.count(),
        participants:
            await prisma.membershipParticipant.count(),
        entitlements:
            await prisma.membershipEntitlement.count(),
        billing:
            await prisma.membershipBilling.count(),
        bookings:
            await prisma.weeklyClassBooking.count()
    };
}

try {
    // TEST 1: Local environment

    assert.equal(environment.isTest, true);

    for (const flag of [
        "emailEnabled",
        "smsEnabled",
        "aiEnabled",
        "stripeEnabled",
        "paymentsEnabled",
        "notificationWorkerEnabled"
    ]) {
        assert.equal(environment[flag], false);
    }

    await verifyTestDatabase();

    const health = await request("/health");

    expect(health, 200);
    assert.equal(health.data.environment, "test");
    assert.equal(health.data.databaseVerified, true);

    pass("Backend and local database safety");

    const baseline = await counts();

    // TEST 2: Public membership catalog

    const catalog = await request("/membership-plans");

    expect(catalog, 200);

    const plan = catalog.data.plans.find(
        item => item.id === PLAN_ID
    );

    assert.ok(plan);
    assert.equal(plan.priceCents, 9900);

    pass("Public membership catalog");

    // TEST 3: Public membership details

    const details = await request(
        `/membership-plans/${plan.slug}`
    );

    expect(details, 200);

    pass("Public membership plan details");

    // TEST 4: Membership quote

    const items = [{
        type: "MEMBERSHIP",
        productId: PLAN_ID,
        quantity: 1
    }];

    const quote = await request("/checkout/quote", {
        method: "POST",
        body: { items }
    });

    expect(quote, 200);

    pass("Public membership checkout quote");

    // TEST 5: Guest access protection

    for (const path of [
        "/memberships/me",
        "/memberships/manage",
        "/membership-plans/manage",
        "/orders"
    ]) {
        expect(await request(path), 401);
    }

    pass("Protected routes reject guests");

    // TEST 6: Guest membership purchase

    const purchase = {
        customer: {
            firstName: "Test",
            lastName: "Dancer",
            email: "dancer1@example.invalid",
            phone: "7025550100"
        },
        items,
        paymentMethod: "PAY_AT_STUDIO",
        idempotencyKey: randomUUID(),
        marketingConsent: false
    };

    const guest = await request("/checkout", {
        method: "POST",
        body: purchase
    });

    expect(guest, 401);

    pass("Guest membership purchase rejected");

    // TEST 7: Customer authentication

    const dancer = await login(
        "dancer1@example.invalid"
    );

    const dancer2 = await login(
        "dancer2@example.invalid"
    );

    pass("Both synthetic dancers authenticated");

    // TEST 8: Customer dashboard

    const myMemberships = await request(
        "/memberships/me",
        { cookie: dancer }
    );

    expect(myMemberships, 200);

    const active = myMemberships.data.memberships.find(
        item => item.id === SUBSCRIPTION_ID
    );

    assert.ok(active);
    assert.equal(active.accessActive, true);
    assert.equal(active.benefits.length, 2);

    pass("Active membership available through API");

    // TEST 9: Customer data isolation

    const other = await request(
        "/memberships/me",
        { cookie: dancer2 }
    );

    expect(other, 200);

    assert.ok(!other.data.memberships.some(
        item => item.id === SUBSCRIPTION_ID
    ));

    pass("Customer membership data isolation");

    // TEST 10: Staff route authorization

    for (const path of [
        "/memberships/manage",
        "/membership-plans/manage",
        "/orders"
    ]) {
        expect(await request(path, {
            cookie: dancer
        }), 403);
    }

    pass("Dancers cannot access management routes");

    // TEST 11: Account mismatch

    const mismatch = await request("/checkout", {
        method: "POST",
        cookie: dancer2,
        body: {
            ...purchase,
            idempotencyKey: randomUUID()
        }
    });

    expect(mismatch, 403);

    pass("Membership account mismatch rejected");

    // TEST 12: Duplicate active membership

    const duplicate = await request("/checkout", {
        method: "POST",
        cookie: dancer,
        body: {
            ...purchase,
            idempotencyKey: randomUUID()
        }
    });

    expect(duplicate, 409);

    pass("Duplicate active membership rejected by API");

    // TEST 13: Manager access

    const manager = await login(
        "manager@example.invalid"
    );

    for (const path of [
        "/memberships/manage",
        "/membership-plans/manage",
        "/orders"
    ]) {
        expect(await request(path, {
            cookie: manager
        }), 200);
    }

    pass("Manager access to protected endpoints");

    // TEST 14: Administrator access

    const admin = await login(
        "admin@example.invalid"
    );

    for (const path of [
        "/memberships/manage",
        "/membership-plans/manage",
        "/orders"
    ]) {
        expect(await request(path, {
            cookie: admin
        }), 200);
    }

    pass("Administrator access to protected endpoints");

    // TEST 15: No unintended financial writes

    assert.deepEqual(await counts(), baseline);

    pass("Authorization tests created no financial records");

    // TEST 16: Existing guest class checkout

    function nextDate(weekday) {
        const today = new Intl.DateTimeFormat("en-CA", {
            timeZone: "America/Los_Angeles",
            year: "numeric",
            month: "2-digit",
            day: "2-digit"
        }).format(new Date());

        const date = new Date(`${today}T00:00:00Z`);

        date.setUTCDate(date.getUTCDate() + 1);

        while (date.getUTCDay() !== weekday) {
            date.setUTCDate(date.getUTCDate() + 1);
        }

        return date.toISOString().slice(0, 10);
    }

    const runId = randomUUID().slice(0, 8);

    function classRequest(productId, date, prefix) {
        return {
            customer: {
                firstName: "Test",
                lastName: "Guest",
                email: `${prefix}-${runId}@example.invalid`,
                phone: "7025550100"
            },
            items: [{
                type: "WEEKLY_CLASS",
                productId,
                serviceDate: date,
                quantity: 1
            }],
            paymentMethod: "PAY_AT_STUDIO",
            idempotencyKey: randomUUID(),
            marketingConsent: false
        };
    }

    const paidClass = await request("/checkout", {
        method: "POST",
        body: classRequest(
            "f0000000-0000-4000-8000-000000000001",
            nextDate(1),
            "guest-regression"
        )
    });

    expect(paidClass, 201);

    const guestOrder = await prisma.order.findUniqueOrThrow({
        where: { id: paidClass.data.order.id },
        include: {
            items: {
                include: { weeklyClassBooking: true }
            }
        }
    });

    assert.equal(guestOrder.status, "PENDING");
    assert.equal(guestOrder.paymentStatus, "UNPAID");
    assert.equal(guestOrder.totalCents, 1500);
    assert.equal(guestOrder.userId, null);

    assert.equal(
        guestOrder.items[0].weeklyClassBooking.status,
        "PENDING"
    );

    pass("Existing guest paid-class checkout preserved");

    // TEST 17: Free scheduled class checkout

    const freeRequest = classRequest(
        "f0000000-0000-4000-8000-000000000004",
        nextDate(6),
        "free-class-regression"
    );

    const freeClass = await request("/checkout", {
        method: "POST",
        body: freeRequest
    });

    expect(freeClass, 201);

    const freeOrder = await prisma.order.findUniqueOrThrow({
        where: { id: freeClass.data.order.id },
        include: {
            payments: true,
            items: {
                include: { weeklyClassBooking: true }
            }
        }
    });

    assert.equal(freeOrder.totalCents, 0);
    assert.equal(freeOrder.paidCents, 0);
    assert.equal(freeOrder.status, "COMPLETED");
    assert.equal(freeOrder.payments.length, 0);

    assert.equal(
        freeOrder.items[0].status,
        "FULFILLED"
    );

    assert.equal(
        freeOrder.items[0].weeklyClassBooking.status,
        "CONFIRMED"
    );

    pass("Free class automatically confirmed without payment");

    // TEST 18: Free checkout idempotency

    const replay = await request("/checkout", {
        method: "POST",
        body: freeRequest
    });

    expect(replay, 200);

    assert.equal(replay.data.order.id, freeOrder.id);

    pass("Free class checkout cannot create duplicates");

    // TEST 19: Final integrity

    const final = await counts();

    assert.deepEqual(final, {
        ...baseline,
        orders: baseline.orders + 2,
        bookings: baseline.bookings + 2
    });

    assert.equal(await prisma.payment.count({
        where: { isLiveMode: true }
    }), 0);

    assert.equal(await prisma.notificationDelivery.count({
        where: {
            status: { in: ["SENT", "DELIVERED"] }
        }
    }), 0);

    pass("Final financial integrity");

    console.table(final);

    console.log({
        guestOrderId: guestOrder.id,
        freeOrderId: freeOrder.id
    });

    // TEST 20: Session logout

    for (const cookie of sessions) {
        expect(await request("/auth/logout", {
            method: "POST",
            cookie
        }), 200);

        expect(await request("/auth/me", {
            cookie
        }), 401);
    }

    pass("Session logout and revocation");

    console.log(`\nALL ${passed} HTTP TESTS PASSED`);

} catch (error) {
    console.error(
        `FAILED AFTER ${passed} SUCCESSFUL TESTS`
    );

    console.error(error);
    process.exitCode = 1;

} finally {
    await prisma.$disconnect();
}
'@ | node --input-type=module

    if ($LASTEXITCODE -ne 0) {
        throw "HTTP integration testing failed. Stop here."
    }
}

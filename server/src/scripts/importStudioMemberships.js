import assert from "node:assert/strict";
import environment from "../config/env.js";
import prisma from "../lib/prisma.js";

import {
  plans,
  studioPricing
} from "../../../client/src/data/plans.js";

import {
  membershipPlanSchema
} from "../validators/membershipValidator.js";

import {
  isSelfServicePlan
} from "../services/membershipEligibility.js";

const APPLY = process.argv.includes("--apply");

const configurations = [
  {
    slug: "monthly-basic",
    classesPerPeriod: 4,
    classesPerWeek: 1
  },
  {
    slug: "monthly-plus",
    classesPerPeriod: 8
  },
  {
    slug: "unlimited-membership",
    unlimitedClasses: true
  },
  {
    slug: "individual-monthly-special",
    unlimitedClasses: true,
    privateLessonMinutesPerPeriod: 60
  },
  {
    slug: "zero-to-hero-couples",
    type: "COUPLE",
    maxMembers: 2,
    billingInterval: "QUARTERLY",
    unlimitedClasses: true
  },
  {
    slug: "zero-to-hero-couples-vip",
    type: "COUPLE",
    maxMembers: 2,
    unlimitedClasses: true,
    privateLessonMinutesPerPeriod: 480
  },
  {
    slug: "independent-instructor-program",
    type: "INSTRUCTOR",
    studioMinutesPerWeek: 120
  }
];

function buildCatalog() {
  return configurations.map((configuration, index) => {
    const source = plans.find(
      plan => plan.slug === configuration.slug
    );

    assert.ok(
      source,
      `Missing frontend plan: ${configuration.slug}`
    );

    assert.ok(
      Number.isSafeInteger(source.priceCents) &&
      source.priceCents > 0
    );

    return membershipPlanSchema.parse({
      slug: source.slug,
      name: source.name,
      description: source.description,
      priceCents: source.priceCents,
      benefits: source.features,
      type: "INDIVIDUAL",
      billingInterval: "MONTHLY",
      maxMembers: 1,
      autoRenewAvailable: false,
      isActive: true,

      // Keep new plans unavailable for public purchase
      // until all advertised benefits are implemented.
      isPublic: false,

      featured: Boolean(source.popular),
      sortOrder: index + 1,

      ...configuration
    });
  });
}

async function main() {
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

  assert.equal(studioPricing.currency, "USD");

  const catalog = buildCatalog();

  assert.equal(catalog.length, 7);
  assert.equal(
    new Set(catalog.map(plan => plan.slug)).size,
    7
  );

  console.log("[PASS] Frontend membership catalog validated");

  console.table(catalog.map(plan => ({
    name: plan.name,
    price: `$${(plan.priceCents / 100).toFixed(2)}`,
    interval: plan.billingInterval,
    type: plan.type,
    checkoutSupported: isSelfServicePlan(plan),
    public: plan.isPublic
  })));

  await prisma.$transaction(async tx => {
    const [db] = await tx.$queryRaw`
      SELECT current_database() AS name,
             current_user AS username,
             host(inet_server_addr()) AS host
    `;

    assert.equal(db.name, "freedom_dance_studio_test");
    assert.equal(db.username, "freedom_test_user");
    assert.equal(db.host, "127.0.0.1");

    console.log("[PASS] Safe local database verified");

    const results = [];

    for (const plan of catalog) {
      const existing = await tx.membershipPlan.findUnique({
        where: { slug: plan.slug }
      });

      const data = {
        ...plan,
        currency: "USD"
      };

      if (existing) {
        const conflicts = Object.entries(data)
          .filter(([key, value]) =>
            JSON.stringify(existing[key]) !==
            JSON.stringify(value)
          )
          .map(([key]) => key);

        if (conflicts.length) {
          throw new Error(
            `Existing plan conflict: ${plan.slug}. ` +
            `Fields: ${conflicts.join(", ")}. ` +
            "No existing plans will be overwritten."
          );
        }

        results.push({
          slug: plan.slug,
          action: "PRESERVED",
          priceCents: plan.priceCents
        });

        continue;
      }

      if (APPLY) {
        await tx.membershipPlan.create({ data });
      }

      results.push({
        slug: plan.slug,
        action: APPLY ? "CREATED" : "WOULD CREATE",
        priceCents: plan.priceCents
      });
    }

    console.table(results);

    if (APPLY) {
      const imported = await tx.membershipPlan.findMany({
        where: {
          slug: {
            in: catalog.map(plan => plan.slug)
          }
        }
      });

      assert.equal(imported.length, 7);

      for (const plan of catalog) {
        const actual = imported.find(
          item => item.slug === plan.slug
        );

        assert.equal(actual.priceCents, plan.priceCents);
        assert.equal(actual.currency, "USD");
        assert.equal(actual.isPublic, false);
        assert.equal(actual.autoRenewAvailable, false);
      }

      console.log("[PASS] All seven membership prices verified");
    }
  }, {
    isolationLevel: "Serializable",
    maxWait: 10000,
    timeout: 30000
  });

  console.log(
    APPLY ? "MEMBERSHIP IMPORT COMPLETE" : "PREVIEW COMPLETE"
  );
}

try {
  await main();
} catch (error) {
  console.error("[FAIL]", error.message);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}

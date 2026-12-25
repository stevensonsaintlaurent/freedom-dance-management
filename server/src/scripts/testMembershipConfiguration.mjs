import assert from "node:assert/strict";

import {
    isSelfServicePlan
} from "../services/membershipEligibility.js";

const base = {
    type: "INDIVIDUAL",
    maxMembers: 1,
    priceCents: 12500,
    unlimitedClasses: true,
    classesPerPeriod: null,
    classesPerWeek: null,
    benefits: []
};

const tests = [
    ["Valid unlimited membership", {}, true],

    ["Unlimited with monthly limit", {
        classesPerPeriod: 8
    }, false],

    ["Unlimited with weekly limit", {
        classesPerWeek: 1
    }, false],

    ["Unlimited with both limits", {
        classesPerPeriod: 4,
        classesPerWeek: 1
    }, false],

    ["Valid limited monthly membership", {
        unlimitedClasses: false,
        classesPerPeriod: 8
    }, true],

    ["Valid weekly and monthly membership", {
        unlimitedClasses: false,
        classesPerPeriod: 4,
        classesPerWeek: 1
    }, true]
];

for (const [name, changes, expected] of tests) {
    assert.equal(
        isSelfServicePlan({
            ...base,
            ...changes
        }),
        expected,
        name
    );

    console.log("[PASS]", name);
}

console.log(`\n${tests.length}/${tests.length} membership configuration tests passed`);
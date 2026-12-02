import environment from "../config/env.js";

// ==========================================
// LOCAL TEST ENVIRONMENT PROTECTION
// ==========================================

if (!environment.isTest) {
  console.error("[Safety] This script is restricted to local test mode.");

  process.exit(1);
}

const { sendSms, isSmsEnabled } = await import("../services/smsService.js");

// ==========================================
// SMS SAFETY TEST
// ==========================================

async function main() {
  console.log("\n======================================");
  console.log("FREEDOM DANCE STUDIO");
  console.log("SMS SAFETY TEST");
  console.log("======================================");

  console.log("ENVIRONMENT: LOCAL TEST");

  // ==========================================
  // VERIFY SMS CONFIGURATION
  // ==========================================

  if (isSmsEnabled()) {
    throw new Error("Safety check failed: SMS delivery is enabled.");
  }

  console.log("[PASS] SMS delivery is disabled.");

  // ==========================================
  // SIMULATED SMS REQUEST
  // ==========================================

  const result = await sendSms({
    to: "+17025550100",

    body:
      "Freedom Dance Studio: Local safety test. " +
      "This message must never be delivered.",
  });

  // ==========================================
  // VERIFY DELIVERY WAS BLOCKED
  // ==========================================

  if (result.success !== false || result.skipped !== true) {
    throw new Error(
      "Safety check failed: SMS request was not blocked correctly.",
    );
  }

  console.log("[PASS] SMS request was blocked.");

  // ==========================================
  // DISPLAY TEST RESULTS
  // ==========================================

  console.log("\nSMS TEST RESULT\n");

  console.table({
    environment: environment.nodeEnv,
    smsEnabled: isSmsEnabled(),
    success: result.success,
    skipped: result.skipped,
    message: result.message,
  });

  // ==========================================
  // FINAL RESULT
  // ==========================================

  console.log("\n======================================");

  console.log("SMS SAFETY TEST PASSED");

  console.log("======================================");
}

// ==========================================
// EXECUTE TEST
// ==========================================

main().catch((error) => {
  console.error("\n[FAIL] SMS safety test failed:", error.message);

  process.exitCode = 1;
});

import environment from "../config/env.js";

// ==========================================
// LOCAL TEST ENVIRONMENT PROTECTION
// ==========================================

if (!environment.isTest) {
  console.error("[Safety] This script is restricted to local test mode.");

  process.exit(1);
}

const { sendEmail, isEmailEnabled } =
  await import("../services/emailService.js");

// ==========================================
// EMAIL SAFETY TEST
// ==========================================

async function main() {
  console.log("\n======================================");
  console.log("FREEDOM DANCE STUDIO");
  console.log("EMAIL SAFETY TEST");
  console.log("======================================");

  console.log("ENVIRONMENT: LOCAL TEST");

  // ==========================================
  // VERIFY EMAIL CONFIGURATION
  // ==========================================

  if (isEmailEnabled()) {
    throw new Error("Safety check failed: email delivery is enabled.");
  }

  console.log("[PASS] Email delivery is disabled.");

  // ==========================================
  // SIMULATED EMAIL REQUEST
  // ==========================================

  const result = await sendEmail({
    to: "test@example.invalid",

    subject: "Freedom Dance Studio - Local Email Test",

    html: `
      <div style="
        background:#111111;
        color:#ffffff;
        padding:30px;
        border-radius:12px;
        font-family:Arial,sans-serif;
      ">
        <h1 style="color:#D4AF37;">
          Freedom Dance Studio
        </h1>

        <h2>Local Email Safety Test</h2>

        <p>
          This message must never be delivered.
        </p>

        <p>
          3110 E Sunset Rd, Suite C<br/>
          Las Vegas, NV 89120
        </p>
      </div>
    `,

    text: "Local test message. Delivery must be blocked.",
  });

  // ==========================================
  // VERIFY DELIVERY WAS BLOCKED
  // ==========================================

  if (result.success !== false || result.skipped !== true) {
    throw new Error(
      "Safety check failed: email request was not blocked correctly.",
    );
  }

  console.log("[PASS] Email request was blocked.");

  console.log("\nEMAIL TEST RESULT\n");

  console.table({
    environment: environment.nodeEnv,
    emailEnabled: isEmailEnabled(),
    success: result.success,
    skipped: result.skipped,
    message: result.message,
  });

  // ==========================================
  // FINAL RESULT
  // ==========================================

  console.log("\n======================================");

  console.log("EMAIL SAFETY TEST PASSED");

  console.log("======================================");
}

main().catch((error) => {
  console.error("\n[FAIL] Email safety test failed:", error.message);

  process.exitCode = 1;
});

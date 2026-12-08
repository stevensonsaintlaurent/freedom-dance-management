import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "node:path";

// ==========================================
// FREEDOM DANCE STUDIO
// VITE ENVIRONMENT CONFIGURATION
// ==========================================

export default defineConfig(({ mode }) => {
  const stripeSandbox = mode === "stripe-sandbox";
  const isTest = mode === "test" || stripeSandbox;

  const backendUrl = isTest ? "http://127.0.0.1:5001" : "http://localhost:5000";

  console.log("\n==========================================");
  console.log("FREEDOM DANCE STUDIO FRONTEND");
  console.log("==========================================");

  console.log("[Environment]", isTest ? "LOCAL TEST" : mode.toUpperCase());

  console.log("[API Proxy]", backendUrl);

  return {
    plugins: [react(), tailwindcss()],

    // ======================================
    // TEST API CONFIGURATION
    // ======================================

    define: isTest
      ? {
          "import.meta.env.VITE_STRIPE_CHECKOUT_ENABLED":
            JSON.stringify(String(stripeSandbox)),
          "import.meta.env.VITE_API_URL": JSON.stringify(
            "http://127.0.0.1:5001",
          ),
        }
      : {},

    // ======================================
    // IMPORT ALIASES
    // ======================================

    resolve: {
      alias: {
        "@": path.resolve(import.meta.dirname, "./src"),
      },
    },

    // ======================================
    // DEVELOPMENT SERVER
    // ======================================

    server: {
      ...(isTest ? { host: "localhost" } : {}),

      port: 5173,

      strictPort: true,

      proxy: {
        "/api": {
          target: backendUrl,
          changeOrigin: true,
        },
      },
    },
  };
});

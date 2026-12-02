import environment from "../config/env.js";
import OpenAI from "openai";

// ==========================================
// OPENAI CLIENT STATE
// ==========================================

let openaiClient = null;

// ==========================================
// AI CONFIGURATION
// ==========================================

export function isAIEnabled() {
  return !environment.isTest && process.env.AI_ENABLED === "true";
}

// ==========================================
// GET OPENAI CLIENT
// ==========================================

export function getOpenAIClient() {
  // Never allow OpenAI requests in local test mode.
  if (environment.isTest) {
    throw new Error("Freedom AI is disabled in local test mode.");
  }

  // Check whether AI features are enabled.
  if (!isAIEnabled()) {
    throw new Error("Freedom AI is currently disabled.");
  }

  // Validate the API key.
  const apiKey = process.env.OPENAI_API_KEY?.trim();

  if (!apiKey || apiKey === "your_actual_secret_key_here") {
    throw new Error("OpenAI API key is not configured.");
  }

  // Initialize the client only when needed.
  if (!openaiClient) {
    openaiClient = new OpenAI({
      apiKey,
      timeout: 30000,
      maxRetries: 1,
    });
  }

  return openaiClient;
}

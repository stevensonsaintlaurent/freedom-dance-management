import OpenAI from "openai";
import "dotenv/config";

let openaiClient = null;

export function isAIEnabled() {
  return process.env.AI_ENABLED === "true";
}

export function getOpenAIClient() {
  if (!isAIEnabled()) {
    throw new Error("Freedom AI is currently disabled.");
  }

  const apiKey = process.env.OPENAI_API_KEY?.trim();

  if (!apiKey || apiKey === "your_actual_secret_key_here") {
    throw new Error("OpenAI API key is not configured.");
  }

  if (!openaiClient) {
    openaiClient = new OpenAI({
      apiKey,
      timeout: 30000,
      maxRetries: 1,
    });
  }

  return openaiClient;
}

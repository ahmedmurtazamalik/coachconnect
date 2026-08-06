import { z } from "zod";
import { GeminiAiClient, type AiClient } from "./gemini";

const aiEnvSchema = z.object({
  GEMINI_API_KEY: z.string().trim().min(1),
  GEMINI_MODEL: z.string().trim().min(1),
});

export function getAiClient(environment: NodeJS.ProcessEnv = process.env): AiClient {
  const config = aiEnvSchema.parse(environment);
  return new GeminiAiClient({ apiKey: config.GEMINI_API_KEY, model: config.GEMINI_MODEL });
}

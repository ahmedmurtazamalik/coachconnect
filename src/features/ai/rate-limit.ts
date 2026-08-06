import { createAttemptLimiter } from "@/src/features/auth/rate-limit";

const windowMs = 10 * 60_000;
const globalLimiter = createAttemptLimiter({ limit: 100, windowMs, maxKeys: 1 });
const originLimiter = createAttemptLimiter({ limit: 5, windowMs, maxKeys: 5_000 });

export function aiRequestAllowed(origin: string): boolean {
  const key = origin.trim().slice(0, 200) || "unknown";
  return globalLimiter("ai:global") && originLimiter(key);
}

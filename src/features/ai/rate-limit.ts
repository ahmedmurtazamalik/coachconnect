import { createAttemptLimiter } from "@/src/features/auth/rate-limit";

type AiRequestLimiterOptions = {
  globalLimit: number;
  userLimit: number;
  windowMs: number;
  now?: () => number;
};

export function createAiRequestLimiter({ globalLimit, userLimit, windowMs, now }: AiRequestLimiterOptions) {
  const globalLimiter = createAttemptLimiter({ limit: globalLimit, windowMs, maxKeys: 1, now });
  const userLimiter = createAttemptLimiter({ limit: userLimit, windowMs, maxKeys: 5_000, now });

  return (userId: string): boolean => {
    const key = userId.trim().slice(0, 200) || "unknown";
    return userLimiter(key) && globalLimiter("ai:global");
  };
}

export const aiRequestAllowed = createAiRequestLimiter({
  globalLimit: 100,
  userLimit: 5,
  windowMs: 10 * 60_000,
});

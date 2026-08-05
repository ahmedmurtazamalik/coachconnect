type AttemptLimiterOptions = {
  limit: number;
  windowMs: number;
  now?: () => number;
  maxKeys?: number;
};

type AttemptWindow = { count: number; resetsAt: number };

export function createAttemptLimiter({
  limit,
  windowMs,
  now = Date.now,
  maxKeys = 5_000,
}: AttemptLimiterOptions): (key: string) => boolean {
  const attempts = new Map<string, AttemptWindow>();

  return (key: string) => {
    const timestamp = now();
    const current = attempts.get(key);
    if (current && timestamp < current.resetsAt) {
      if (current.count >= limit) return false;
      current.count += 1;
      return true;
    }

    if (!current && attempts.size >= maxKeys) {
      for (const [storedKey, window] of attempts) {
        if (timestamp >= window.resetsAt) attempts.delete(storedKey);
      }
      if (attempts.size >= maxKeys) return false;
    }

    attempts.set(key, { count: 1, resetsAt: timestamp + windowMs });
    return true;
  };
}

const windowMs = 15 * 60_000;
const signInGlobalLimiter = createAttemptLimiter({ limit: 200, windowMs, maxKeys: 1 });
const signInEmailLimiter = createAttemptLimiter({ limit: 10, windowMs });
const registrationGlobalLimiter = createAttemptLimiter({ limit: 50, windowMs, maxKeys: 1 });
const registrationEmailLimiter = createAttemptLimiter({ limit: 5, windowMs });

function normalizedEmail(email: string): string {
  return email.trim().toLowerCase() || "missing";
}

export function signInAttemptAllowed(email: string): boolean {
  return signInGlobalLimiter("sign-in:global") && signInEmailLimiter(normalizedEmail(email));
}

export function registrationAttemptAllowed(email: string): boolean {
  return registrationGlobalLimiter("registration:global") && registrationEmailLimiter(normalizedEmail(email));
}

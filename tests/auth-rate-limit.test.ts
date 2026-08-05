import { describe, expect, it } from "vitest";
import { createAttemptLimiter } from "@/src/features/auth/rate-limit";

describe("authentication attempt limiter", () => {
  it("blocks a key after the configured attempts within the window", () => {
    let now = 1_000;
    const allow = createAttemptLimiter({ limit: 2, windowMs: 60_000, now: () => now });

    expect(allow("sign-in:ip:127.0.0.1")).toBe(true);
    expect(allow("sign-in:ip:127.0.0.1")).toBe(true);
    expect(allow("sign-in:ip:127.0.0.1")).toBe(false);

    now += 60_001;
    expect(allow("sign-in:ip:127.0.0.1")).toBe(true);
  });

  it("fails closed for new keys when bounded capacity is exhausted", () => {
    const allow = createAttemptLimiter({ limit: 1, windowMs: 60_000, now: () => 1_000, maxKeys: 2 });

    expect(allow("first@example.com")).toBe(true);
    expect(allow("second@example.com")).toBe(true);
    expect(allow("third@example.com")).toBe(false);
    expect(allow("first@example.com")).toBe(false);
  });

  it("tracks independent keys separately", () => {
    const allow = createAttemptLimiter({ limit: 1, windowMs: 60_000, now: () => 1_000 });

    expect(allow("sign-in:email:a@example.com")).toBe(true);
    expect(allow("sign-in:email:a@example.com")).toBe(false);
    expect(allow("sign-in:email:b@example.com")).toBe(true);
  });
});

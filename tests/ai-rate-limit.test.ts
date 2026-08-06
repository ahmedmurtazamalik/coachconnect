import { describe, expect, it } from "vitest";
import { createAiRequestLimiter } from "@/src/features/ai/rate-limit";

describe("AI request limiting", () => {
  it("does not consume the global budget when a user-specific limit rejects a request", () => {
    const allowed = createAiRequestLimiter({ globalLimit: 2, userLimit: 1, windowMs: 60_000 });

    expect(allowed("athlete-a")).toBe(true);
    expect(allowed("athlete-a")).toBe(false);
    expect(allowed("athlete-b")).toBe(true);
    expect(allowed("athlete-c")).toBe(false);
  });
});

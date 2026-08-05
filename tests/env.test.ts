import { describe, expect, it } from "vitest";
import { parseServerEnv } from "@/src/lib/env";

const validBase = {
  DATABASE_URL: "postgresql://coachconnect:coachconnect@localhost:5432/coachconnect",
  NEXTAUTH_URL: "http://localhost:3000",
};

describe("server environment", () => {
  it.each(["", "replace-with-a-random-secret-at-least-32-characters"])(
    "rejects an unsafe Auth.js secret: %j",
    (AUTH_SECRET) => {
      expect(() => parseServerEnv({ ...validBase, AUTH_SECRET })).toThrow(/Generate AUTH_SECRET/);
    },
  );

  it("accepts a generated high-entropy secret", () => {
    const AUTH_SECRET = "r4nd0m-generated-secret-with-more-than-32-chars";
    expect(parseServerEnv({ ...validBase, AUTH_SECRET }).AUTH_SECRET).toBe(AUTH_SECRET);
  });
});

import { describe, expect, it } from "vitest";
import { credentialsSchema, registrationSchema } from "@/src/features/auth/schemas";

describe("registrationSchema", () => {
  it("normalizes safe registration input", () => {
    const result = registrationSchema.parse({
      name: "  Alex Morgan  ",
      email: "  ALEX@Example.COM ",
      password: "StrongPass123!",
      role: "ATHLETE",
    });

    expect(result).toEqual({
      name: "Alex Morgan",
      email: "alex@example.com",
      password: "StrongPass123!",
      role: "ATHLETE",
    });
  });

  it("rejects weak passwords and unknown roles", () => {
    expect(registrationSchema.safeParse({ name: "Alex", email: "alex@example.com", password: "short", role: "ADMIN" }).success).toBe(false);
  });
});

describe("credentialsSchema", () => {
  it("normalizes the login email", () => {
    expect(credentialsSchema.parse({ email: " USER@Example.com ", password: "password" }).email).toBe("user@example.com");
  });
});

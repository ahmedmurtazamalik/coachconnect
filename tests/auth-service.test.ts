import { describe, expect, it } from "vitest";
import { authenticateCredentials, hashPassword, registerUser } from "@/src/features/auth/service";

describe("credential authentication", () => {
  it("returns the safe user for a valid password", async () => {
    const passwordHash = await hashPassword("StrongPass123!");
    const result = await authenticateCredentials(
      { email: "athlete@example.com", password: "StrongPass123!" },
      async () => ({ id: "user-1", email: "athlete@example.com", name: "Alex", role: "ATHLETE", passwordHash }),
    );

    expect(result).toEqual({ id: "user-1", email: "athlete@example.com", name: "Alex", role: "ATHLETE" });
    expect(result).not.toHaveProperty("passwordHash");
  });

  it("returns null for an invalid password or missing user", async () => {
    const passwordHash = await hashPassword("StrongPass123!");
    expect(await authenticateCredentials(
      { email: "athlete@example.com", password: "wrong-password" },
      async () => ({ id: "user-1", email: "athlete@example.com", name: "Alex", role: "ATHLETE", passwordHash }),
    )).toBeNull();
    expect(await authenticateCredentials(
      { email: "missing@example.com", password: "StrongPass123!" },
      async () => null,
    )).toBeNull();
  });
});

describe("registration", () => {
  it("normalizes input and stores a password hash", async () => {
    let created: { email: string; name: string; role: "ATHLETE" | "COACH"; passwordHash: string } | undefined;
    const result = await registerUser(
      { name: "  Sam Lee ", email: " SAM@Example.com ", password: "StrongPass123!", role: "COACH" },
      {
        findByEmail: async () => null,
        create: async (input) => {
          created = input;
          return { id: "user-2", ...input };
        },
      },
    );

    expect(created?.email).toBe("sam@example.com");
    expect(created?.name).toBe("Sam Lee");
    expect(created?.passwordHash).not.toBe("StrongPass123!");
    expect(result).toEqual({ id: "user-2", email: "sam@example.com", name: "Sam Lee", role: "COACH" });
  });

  it("rejects an email that already exists", async () => {
    await expect(registerUser(
      { name: "Sam Lee", email: "sam@example.com", password: "StrongPass123!", role: "ATHLETE" },
      {
        findByEmail: async () => ({ id: "existing" }),
        create: async () => { throw new Error("should not create"); },
      },
    )).rejects.toThrow("EMAIL_TAKEN");
  });
});

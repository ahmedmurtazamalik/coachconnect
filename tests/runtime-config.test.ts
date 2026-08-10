import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe("runtime and development configuration", () => {
  it("imports auth configuration without requiring build-time runtime secrets", async () => {
    vi.stubEnv("DATABASE_URL", "");
    vi.stubEnv("AUTH_SECRET", "");

    const authConfig = await import("@/src/features/auth/config");

    expect(() => authConfig.getAuthOptions()).toThrow(/Generate AUTH_SECRET|DATABASE_URL/);
  });

  it("disables standalone output on Vercel while preserving it for Docker", async () => {
    vi.stubEnv("VERCEL", "1");
    vi.resetModules();
    const vercelConfig = (await import("@/next.config")).default;
    expect(vercelConfig.output).toBeUndefined();

    vi.stubEnv("VERCEL", "");
    vi.resetModules();
    const dockerConfig = (await import("@/next.config")).default;
    expect(dockerConfig.output).toBe("standalone");
    expect(dockerConfig.images?.localPatterns).toEqual(expect.arrayContaining([
      expect.objectContaining({ pathname: "/coaches/**" }),
      expect.objectContaining({ pathname: "/sports/**" }),
    ]));
  });

  it("keeps development services local and demo seeding opt-in", () => {
    const compose = readFileSync(resolve(process.cwd(), "docker-compose.yml"), "utf8");

    expect(compose).toContain('"127.0.0.1:5432:5432"');
    expect(compose).toContain('"127.0.0.1:3000:3000"');
    expect(compose).toContain("SEED_DEMO_DATA");
    expect(compose).toContain("DIRECT_URL: postgresql://coachconnect:${POSTGRES_PASSWORD:?Set POSTGRES_PASSWORD in .env}@db:5432/coachconnect?schema=public");
    expect(compose).toContain('if [ \\"$SEED_DEMO_DATA\\" = \\"true\\" ]');
  });
});

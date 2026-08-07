import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const schema = readFileSync("prisma/schema.prisma", "utf8");
const hardeningMigration = readFileSync("prisma/migrations/20260807114500_harden_profile_photo_versions/migration.sql", "utf8");
const hashMigration = readFileSync("prisma/migrations/20260807115500_enforce_profile_photo_hash/migration.sql", "utf8");

describe("profile persistence schema", () => {
  it("defines one athlete profile and one profile photo per user", () => {
    expect(schema).toContain("model AthleteProfile");
    expect(schema).toContain("model ProfilePhoto");
    expect(schema).toMatch(/athleteProfile\s+AthleteProfile\?/);
    expect(schema).toMatch(/profilePhoto\s+ProfilePhoto\?/);
    expect(schema).toMatch(/userId\s+String\s+@id/);
  });

  it("keeps database validation aligned with profile services", () => {
    expect(hardeningMigration).toContain("profile_photos_signature_check");
    expect(hardeningMigration).toContain('cardinality("sports") BETWEEN 1 AND 3');
    expect(hardeningMigration).toContain('"sports"[1] <> "sports"[2]');
    expect(hardeningMigration).toContain("^[0-9a-f]{64}$");
    expect(hashMigration).toContain('"content_hash" = encode(sha256("data"), \'hex\')');
  });
});

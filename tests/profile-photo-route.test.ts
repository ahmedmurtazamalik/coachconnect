import { beforeEach, describe, expect, it, vi } from "vitest";

const { findUniqueMock } = vi.hoisted(() => ({ findUniqueMock: vi.fn() }));
vi.mock("@/src/lib/prisma", () => ({ prisma: { profilePhoto: { findUnique: findUniqueMock } } }));

import { GET } from "@/app/api/profile-photos/[userId]/route";
import { GET as getVersionedPhoto } from "@/app/api/profile-photos/[userId]/[version]/route";
import { profilePhotoPath } from "@/src/features/profile-photos/paths";

beforeEach(() => findUniqueMock.mockReset());
const publicUser = { role: "ATHLETE", deletedAt: null, athleteProfile: { latitude: 31.5, longitude: 74.3 }, coachProfile: null };

describe("profile photo route", () => {
  it("serves validated bytes with pinned security headers", async () => {
    const bytes = new Uint8Array([0x89, 0x50, 0x4e, 0x47]);
    findUniqueMock.mockResolvedValue({ data: bytes, mimeType: "image/png", byteSize: bytes.byteLength, contentHash: "a".repeat(64), user: publicUser });

    const response = await GET(new Request("http://localhost/api/profile-photos/athlete-1"), { params: Promise.resolve({ userId: "athlete-1" }) });

    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe("image/png");
    expect(response.headers.get("x-content-type-options")).toBe("nosniff");
    expect(new Uint8Array(await response.arrayBuffer())).toEqual(bytes);
  });

  it("returns 404 when the user has no uploaded photo", async () => {
    findUniqueMock.mockResolvedValue(null);
    const response = await GET(new Request("http://localhost/api/profile-photos/missing"), { params: Promise.resolve({ userId: "missing" }) });
    expect(response.status).toBe(404);
  });

  it("does not serve a photo when the user has no complete public profile", async () => {
    findUniqueMock.mockResolvedValue({
      data: new Uint8Array([1]), mimeType: "image/png", byteSize: 1, contentHash: "a".repeat(64),
      user: { role: "COACH", deletedAt: null, coachProfile: null, athleteProfile: null },
    });
    const response = await GET(new Request("http://localhost/api/profile-photos/coach-1"), { params: Promise.resolve({ userId: "coach-1" }) });
    expect(response.status).toBe(404);
  });

  it("serves only the current photo version with revalidation", async () => {
    const version = "a".repeat(64);
    findUniqueMock.mockResolvedValue({ data: new Uint8Array([1]), mimeType: "image/png", byteSize: 1, contentHash: version, user: publicUser });

    expect(profilePhotoPath("athlete-1", version)).toBe(`/api/profile-photos/athlete-1/${version}`);
    const current = await getVersionedPhoto(new Request("http://localhost/photo"), { params: Promise.resolve({ userId: "athlete-1", version }) });
    const stale = await getVersionedPhoto(new Request("http://localhost/photo"), { params: Promise.resolve({ userId: "athlete-1", version: "1" }) });

    expect(current.status).toBe(200);
    expect(current.headers.get("cache-control")).toContain("must-revalidate");
    expect(current.headers.get("cache-control")).not.toContain("immutable");
    expect(stale.status).toBe(404);
  });
});

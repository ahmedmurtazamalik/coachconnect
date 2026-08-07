import { describe, expect, it } from "vitest";
import sharp from "sharp";
import { validateProfilePhoto } from "@/src/features/profile-photos/service";

const pngHeader = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

async function rasterFixture(format: "png" | "jpeg" | "webp") {
  const image = sharp({ create: { width: 2, height: 2, channels: 3, background: "#0d6b4f" } });
  return new Uint8Array(await image[format]().toBuffer());
}

describe("profile photo validation", () => {
  it.each([
    { format: "png", mimeType: "image/png", name: "profile.png" },
    { format: "jpeg", mimeType: "image/jpeg", name: "profile.jpg" },
    { format: "webp", mimeType: "image/webp", name: "profile.webp" },
  ] as const)("accepts a decodable $mimeType image whose bytes agree", async ({ format, mimeType, name }) => {
    const bytes = await rasterFixture(format);
    const file = new File([bytes], name, { type: mimeType });

    const result = await validateProfilePhoto(file);

    expect(result.bytes).toEqual(bytes);
    expect(result.mimeType).toBe(mimeType);
    expect(result.contentHash).toMatch(/^[0-9a-f]{64}$/);
  });

  it("rejects a declared MIME type that disagrees with valid image bytes", async () => {
    const bytes = await rasterFixture("png");
    await expect(validateProfilePhoto(new File([bytes], "profile.jpg", { type: "image/jpeg" }))).rejects.toThrow("INVALID_PROFILE_PHOTO_TYPE");
  });

  it("rejects unsupported raster formats", async () => {
    const gif = new Uint8Array([0x47, 0x49, 0x46, 0x38, 0x39, 0x61]);
    await expect(validateProfilePhoto(new File([gif], "profile.gif", { type: "image/gif" }))).rejects.toThrow("INVALID_PROFILE_PHOTO_TYPE");
  });

  it("rejects corrupt data even when its signature and declared MIME type agree", async () => {
    await expect(validateProfilePhoto(new File([pngHeader], "profile.png", { type: "image/png" }))).rejects.toThrow("INVALID_PROFILE_PHOTO_DATA");
  });

  it("rejects a profile photo larger than 750 KiB", async () => {
    const bytes = new Uint8Array(750 * 1024 + 1);
    bytes.set(pngHeader);

    await expect(validateProfilePhoto(new File([bytes], "large.png", { type: "image/png" }))).rejects.toThrow("PROFILE_PHOTO_TOO_LARGE");
  });
});

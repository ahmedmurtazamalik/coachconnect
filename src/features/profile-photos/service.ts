import { createHash } from "node:crypto";
import sharp from "sharp";

export type ProfilePhotoMimeType = "image/png" | "image/jpeg" | "image/webp";

export type ValidatedProfilePhoto = {
  bytes: Uint8Array<ArrayBuffer>;
  mimeType: ProfilePhotoMimeType;
  contentHash: string;
};

export const MAX_PROFILE_PHOTO_BYTES = 750 * 1024;
const MAX_PROFILE_PHOTO_PIXELS = 4096 * 4096;

const pngSignature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const jpegSignature = [0xff, 0xd8, 0xff];
const riffSignature = [0x52, 0x49, 0x46, 0x46];
const webpSignature = [0x57, 0x45, 0x42, 0x50];

function startsWith(bytes: Uint8Array, signature: readonly number[], offset = 0) {
  return signature.every((value, index) => bytes[offset + index] === value);
}

function detectMimeType(bytes: Uint8Array): ProfilePhotoMimeType | null {
  if (startsWith(bytes, pngSignature)) return "image/png";
  if (startsWith(bytes, jpegSignature)) return "image/jpeg";
  if (startsWith(bytes, riffSignature) && startsWith(bytes, webpSignature, 8)) return "image/webp";
  return null;
}

export async function validateProfilePhoto(file: File): Promise<ValidatedProfilePhoto> {
  if (file.size > MAX_PROFILE_PHOTO_BYTES) throw new Error("PROFILE_PHOTO_TOO_LARGE");
  const bytes = new Uint8Array(await file.arrayBuffer());
  const detectedMimeType = detectMimeType(bytes);
  if (!detectedMimeType || detectedMimeType !== file.type) throw new Error("INVALID_PROFILE_PHOTO_TYPE");

  const input = Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  try {
    const options = { failOn: "error" as const, limitInputPixels: MAX_PROFILE_PHOTO_PIXELS };
    const metadata = await sharp(input, options).metadata();
    const decodedMimeType = `image/${metadata.format}`;
    if (decodedMimeType !== detectedMimeType || !metadata.width || !metadata.height) {
      throw new Error("format mismatch");
    }
    await sharp(input, options).stats();
  } catch {
    throw new Error("INVALID_PROFILE_PHOTO_DATA");
  }

  return { bytes, mimeType: detectedMimeType, contentHash: createHash("sha256").update(input).digest("hex") };
}

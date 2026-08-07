import { prisma } from "@/src/lib/prisma";
import { hasPublicProfile } from "@/src/features/profiles/public-identity";

export async function serveProfilePhoto(request: Request, userId: string, expectedVersion?: string) {
  if (expectedVersion !== undefined && !/^[0-9a-f]{64}$/.test(expectedVersion)) {
    return new Response("Profile photo version not found", { status: 404 });
  }
  const photo = await prisma.profilePhoto.findUnique({
    where: { userId },
    select: {
      data: true, mimeType: true, byteSize: true, contentHash: true,
      user: { select: { role: true, deletedAt: true, athleteProfile: { select: { latitude: true, longitude: true } }, coachProfile: { select: { latitude: true, longitude: true } } } },
    },
  });
  if (!photo || !hasPublicProfile(photo.user)) return new Response("Profile photo not found", { status: 404 });

  const version = photo.contentHash;
  if (expectedVersion !== undefined && expectedVersion !== version) {
    return new Response("Profile photo version not found", { status: 404 });
  }

  const etag = `\"${version}\"`;
  if (request.headers.get("if-none-match") === etag) return new Response(null, { status: 304, headers: { ETag: etag } });

  return new Response(photo.data, {
    headers: {
      "Cache-Control": "public, max-age=0, must-revalidate",
      "Content-Length": String(photo.byteSize),
      "Content-Type": photo.mimeType,
      ETag: etag,
      "X-Content-Type-Options": "nosniff",
    },
  });
}

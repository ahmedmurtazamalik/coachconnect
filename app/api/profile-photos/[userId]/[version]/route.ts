import { serveProfilePhoto } from "@/src/features/profile-photos/response";

type VersionedProfilePhotoRouteProps = { params: Promise<{ userId: string; version: string }> };

export async function GET(request: Request, { params }: VersionedProfilePhotoRouteProps) {
  const { userId, version } = await params;
  return serveProfilePhoto(request, userId, version);
}

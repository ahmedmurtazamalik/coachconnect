import { serveProfilePhoto } from "@/src/features/profile-photos/response";

type ProfilePhotoRouteProps = { params: Promise<{ userId: string }> };

export async function GET(request: Request, { params }: ProfilePhotoRouteProps) {
  const { userId } = await params;
  return serveProfilePhoto(request, userId);
}

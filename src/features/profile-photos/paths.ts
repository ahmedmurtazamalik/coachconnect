export function profilePhotoPath(userId: string, contentHash: string) {
  return `/api/profile-photos/${encodeURIComponent(userId)}/${contentHash}`;
}

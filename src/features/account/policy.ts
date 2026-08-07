export type AccountRole = "ATHLETE" | "COACH" | "DUAL";
export type ProfileRole = "ATHLETE" | "COACH";

export function roleAfterProfileDeletion(role: AccountRole, profile: ProfileRole): AccountRole {
  const ownsProfile = role === profile || role === "DUAL";
  if (!ownsProfile) throw new Error("PROFILE_ROLE_MISMATCH");
  if (role !== "DUAL") return role;
  return profile === "COACH" ? "ATHLETE" : "COACH";
}

export function shouldDeletePhotoAfterProfileDeletion(role: AccountRole, profile: ProfileRole): boolean {
  roleAfterProfileDeletion(role, profile);
  return role !== "DUAL";
}

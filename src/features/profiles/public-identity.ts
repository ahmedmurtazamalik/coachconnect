type Role = "ATHLETE" | "COACH" | "DUAL";
type LocatedProfile = { latitude: number | null; longitude: number | null } | null;

type AthleteIdentity = { role: Role; deletedAt: Date | null; athleteProfile: LocatedProfile };
type CoachIdentity = { role: Role; deletedAt: Date | null; coachProfile: LocatedProfile };
type PublicIdentity = AthleteIdentity & CoachIdentity;

export function hasValidCoordinates(profile: LocatedProfile): profile is { latitude: number; longitude: number } {
  if (!profile || typeof profile.latitude !== "number" || typeof profile.longitude !== "number") return false;
  return Number.isFinite(profile.latitude)
    && Number.isFinite(profile.longitude)
    && profile.latitude >= -90
    && profile.latitude <= 90
    && profile.longitude >= -180
    && profile.longitude <= 180;
}

export function isPublicAthlete(identity: AthleteIdentity): boolean {
  return !identity.deletedAt && (identity.role === "ATHLETE" || identity.role === "DUAL") && hasValidCoordinates(identity.athleteProfile);
}

export function isPublicCoach(identity: CoachIdentity): boolean {
  return !identity.deletedAt && (identity.role === "COACH" || identity.role === "DUAL") && hasValidCoordinates(identity.coachProfile);
}

export function hasPublicProfile(identity: PublicIdentity): boolean {
  return isPublicAthlete(identity) || isPublicCoach(identity);
}

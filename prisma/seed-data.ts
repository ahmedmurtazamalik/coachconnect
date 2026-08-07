export type DemoCoach = {
  email: string;
  name: string;
  headline: string;
  bio: string;
  hourlyRateCents: number;
  locationLabel: string;
  latitude: number;
  longitude: number;
  trainingFormats: ("ONLINE" | "IN_PERSON")[];
  sports: string[];
  specialties: string[];
  levels: string[];
  coachingStyle: string;
  photoPath: string;
};

export const DEMO_PASSWORD_HASH = "$2b$12$m2XOU0LD0BHJP5eZRme9bOid.wa7Lx71Xq6lxeuub.lZpCpd0wRoW";

export const DEMO_USERS = {
  athlete: { email: "athlete@coachconnect.demo", name: "Alex Morgan" },
  coach: { email: "coach@coachconnect.demo", name: "Maya Brooks" },
} as const;

export const DEMO_COACHES: DemoCoach[] = [
  ["coach@coachconnect.demo", "Maya Brooks", "Build confident, repeatable basketball fundamentals", ["Basketball"], ["Shooting form", "Ball handling"], ["Beginner", "Intermediate"], "Encouraging and technical"],
  ["marcus@coachconnect.demo", "Marcus Reed", "Strength and conditioning for better basketball", ["Basketball", "Strength"], ["Footwork", "Conditioning"], ["Intermediate", "Advanced"], "High-energy and direct"],
  ["priya@coachconnect.demo", "Priya Shah", "Run farther with a plan that fits real life", ["Running"], ["5K training", "Endurance"], ["Beginner", "Intermediate"], "Patient and structured"],
  ["elena@coachconnect.demo", "Elena Ruiz", "Build strength without intimidating jargon", ["Strength"], ["Movement quality", "Mobility"], ["Beginner", "Intermediate"], "Calm and analytical"],
  ["jordan@coachconnect.demo", "Jordan Kim", "Practical basketball development for ambitious players", ["Basketball"], ["Ball control", "Finishing"], ["Intermediate", "Advanced"], "Positive and demanding"],
  ["noah@coachconnect.demo", "Noah Williams", "Running fundamentals, fitness, and composure", ["Running"], ["Running form", "Conditioning"], ["Beginner", "Intermediate"], "Focused and supportive"],
  ["aisha@coachconnect.demo", "Aisha Grant", "Move well and get stronger without guesswork", ["Strength"], ["Barbell basics", "Mobility"], ["Beginner", "Intermediate"], "Methodical and friendly"],
  ["leo@coachconnect.demo", "Leo Martin", "Basketball coaching built around simple decisions", ["Basketball"], ["Court vision", "Game strategy"], ["Beginner", "Intermediate"], "Relaxed and precise"],
  ["sienna@coachconnect.demo", "Sienna Patel", "Strength technique that holds up under pressure", ["Strength"], ["Power development", "Recovery"], ["Intermediate", "Advanced"], "Energetic and tactical"],
  ["owen@coachconnect.demo", "Owen Clarke", "Running fitness for your first long race", ["Running"], ["Endurance", "Pacing"], ["Beginner", "Intermediate"], "Data-aware and practical"],
  ["fatima@coachconnect.demo", "Fatima Hassan", "Basketball speed, control, and smarter possessions", ["Basketball"], ["Footwork", "Shot selection"], ["Beginner", "Intermediate"], "Observant and encouraging"],
  ["theo@coachconnect.demo", "Theo Bennett", "Flexible strength and running coaching for young adults", ["Strength", "Running"], ["Coordination", "General fitness"], ["Beginner"], "Playful and adaptable"],
].map(([email, name, headline, sports, specialties, levels, coachingStyle], index) => ({
  email: email as string,
  name: name as string,
  headline: headline as string,
  bio: `${headline}. Sessions stay focused, practical, and matched to the athlete's current level.`,
  hourlyRateCents: 4500 + index * 500,
  locationLabel: ["Northside", "Riverside", "Downtown", "West End"][index % 4],
  latitude: 30.20 + index * 0.05,
  longitude: 71.45 + index * 0.05,
  trainingFormats: index % 2 === 0 ? ["ONLINE", "IN_PERSON"] : ["IN_PERSON"],
  sports: sports as string[],
  specialties: specialties as string[],
  levels: levels as string[],
  coachingStyle: coachingStyle as string,
  photoPath: `/coaches/coach-${String(index + 1).padStart(2, "0")}.jpg`,
}));

export function buildDemoSlots(now: Date) {
  return DEMO_COACHES.flatMap((coach, coachIndex) => [1, 3].map((dayOffset, slotIndex) => {
    const startsAt = new Date(now);
    startsAt.setUTCDate(startsAt.getUTCDate() + dayOffset + (coachIndex % 3));
    startsAt.setUTCHours(9 + ((coachIndex + slotIndex * 4) % 8), 0, 0, 0);
    return {
      coachEmail: coach.email,
      startsAt,
      endsAt: new Date(startsAt.getTime() + 60 * 60 * 1000),
    };
  }));
}

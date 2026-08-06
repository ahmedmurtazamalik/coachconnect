import { coachSearchIntentSchema, type CoachSearchIntent } from "./schemas";

export function intentToCoachSearchParams(intent: CoachSearchIntent): URLSearchParams {
  const params = new URLSearchParams({ mode: "ai" });
  if (intent.sport) params.set("sport", intent.sport);
  if (intent.level) params.set("level", intent.level);
  if (intent.coachingStyle) params.set("style", intent.coachingStyle);
  if (intent.keywords.length) params.set("keywords", intent.keywords.join(","));
  return params;
}

export function parseCoachSearchIntentParams(values: {
  sport?: string;
  level?: string;
  style?: string;
  keywords?: string;
}): CoachSearchIntent | null {
  const parsed = coachSearchIntentSchema.safeParse({
    sport: values.sport || undefined,
    level: values.level || undefined,
    coachingStyle: values.style || undefined,
    keywords: values.keywords ? values.keywords.split(",") : [],
  });
  return parsed.success ? parsed.data : null;
}

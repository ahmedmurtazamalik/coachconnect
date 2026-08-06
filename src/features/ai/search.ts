import { coachSearchIntentSchema, type CoachSearchIntent } from "./schemas";

export function intentToCoachSearchParams(intent: CoachSearchIntent): URLSearchParams {
  const params = new URLSearchParams({ mode: "ai" });
  if (intent.sport) params.set("sport", intent.sport);
  if (intent.level) params.set("level", intent.level);
  if (intent.coachingStyle) params.set("style", intent.coachingStyle);
  intent.keywords.forEach((keyword) => params.append("keywords", keyword));
  return params;
}

export function parseCoachSearchIntentParams(values: {
  sport?: string;
  level?: string;
  style?: string;
  keywords?: string | string[];
}): CoachSearchIntent | null {
  const keywords = Array.isArray(values.keywords)
    ? values.keywords
    : values.keywords ? [values.keywords] : [];
  const parsed = coachSearchIntentSchema.safeParse({
    sport: values.sport || undefined,
    level: values.level || undefined,
    coachingStyle: values.style || undefined,
    keywords,
  });
  return parsed.success ? parsed.data : null;
}

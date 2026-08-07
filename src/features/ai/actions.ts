"use server";

import { redirect } from "next/navigation";
import { requireOnboardedRole } from "@/src/features/auth/guards";
import { getAiClient } from "./config";
import { aiRequestAllowed } from "./rate-limit";
import { intentToCoachSearchParams } from "./search";

export type AiSearchState = { error?: string };

export async function naturalLanguageCoachSearchAction(
  _previousState: AiSearchState,
  formData: FormData,
): Promise<AiSearchState> {
  const actor = await requireOnboardedRole("ATHLETE");
  if (!aiRequestAllowed(`search:${actor.id}`)) return { error: "AI search is temporarily rate-limited. Try again later or use the standard filters." };

  let intent;
  try {
    intent = await getAiClient().parseCoachSearch(formData.get("prompt")?.toString() ?? "");
  } catch {
    return { error: "AI search is unavailable right now. Use the standard filters or try again shortly." };
  }

  redirect(`/coaches?${intentToCoachSearchParams(intent).toString()}`);
}

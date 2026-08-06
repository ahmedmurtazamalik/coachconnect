"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getAiClient } from "./config";
import { aiRequestAllowed } from "./rate-limit";
import { intentToCoachSearchParams } from "./search";

export type AiSearchState = { error?: string };

export async function naturalLanguageCoachSearchAction(
  _previousState: AiSearchState,
  formData: FormData,
): Promise<AiSearchState> {
  const requestHeaders = await headers();
  const origin = requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim()
    || requestHeaders.get("x-real-ip")
    || "unknown";
  if (!aiRequestAllowed(origin)) return { error: "AI search is temporarily rate-limited. Try again later or use the standard filters." };

  let intent;
  try {
    intent = await getAiClient().parseCoachSearch(formData.get("prompt")?.toString() ?? "");
  } catch {
    return { error: "AI search is unavailable right now. Use the standard filters or try again shortly." };
  }

  redirect(`/coaches?${intentToCoachSearchParams(intent).toString()}`);
}

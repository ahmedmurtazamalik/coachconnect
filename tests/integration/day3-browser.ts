import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { chromium, type Browser, type BrowserContext, type Page } from "@playwright/test";
import { PrismaClient } from "@prisma/client";
import { DEMO_PASSWORD_HASH } from "../../prisma/seed-data";

const prisma = new PrismaClient();
const baseURL = process.env.DAY3_BROWSER_BASE_URL ?? "http://127.0.0.1:3100";
const runId = randomUUID();
const athleteId = `day3-browser-athlete-${runId}`;
const coachId = `day3-browser-coach-${runId}`;
const slotId = `day3-browser-slot-${runId}`;
const bookingId = `day3-browser-booking-${runId}`;
const athleteEmail = `${athleteId}@example.test`;
const reviewComment = `Day 3 browser review ${runId}`;
let browser: Browser | undefined;

const savedPlan = {
  title: "Two-week basketball progression",
  summary: "Build control before adding game speed.",
  weeks: [1, 2].map((week) => ({
    week,
    focus: week === 1 ? "Ball control" : "Finishing",
    sessions: [{
      name: `Session ${week}`,
      durationMinutes: 40,
      activities: ["Dynamic warm-up", "Skill progression"],
    }],
  })),
};

async function openPage(context: BrowserContext, path: string): Promise<Page> {
  const page = await context.newPage();
  const response = await page.goto(`${baseURL}${path}`, { waitUntil: "networkidle" });
  assert(response?.ok(), `Navigation failed for ${path}: ${response?.status() ?? "no response"}`);
  return page;
}

async function retry<T>(label: string, operation: () => Promise<T>, attempts = 5): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;
      if (attempt < attempts) await new Promise((resolve) => setTimeout(resolve, attempt * 1_000));
    }
  }
  throw new Error(`${label} failed after ${attempts} attempts`, { cause: lastError });
}

async function main() {
  const startsAt = new Date(Date.now() + 8 * 24 * 60 * 60_000);
  const endsAt = new Date(startsAt.getTime() + 60 * 60_000);

  await retry("athlete fixture creation", () => prisma.user.create({
    data: { id: athleteId, email: athleteEmail, passwordHash: DEMO_PASSWORD_HASH, name: "Day 3 Browser Athlete", role: "ATHLETE" },
  }));
  await retry("coach fixture creation", () => prisma.user.create({
    data: {
      id: coachId,
      email: `${coachId}@example.test`,
      passwordHash: DEMO_PASSWORD_HASH,
      name: "Day 3 Browser Coach",
      role: "COACH",
      coachProfile: {
        create: {
          headline: "Structured basketball development",
          bio: "A temporary coach fixture for isolated Day 3 browser acceptance.",
          hourlyRateCents: 6500,
          locationLabel: "Test Gym",
          sports: ["Basketball"],
          specialties: ["Footwork", "Ball control"],
          levels: ["Beginner", "Intermediate"],
          coachingStyle: "Patient and structured",
          photoPath: "/images/coaches/maya-brooks.svg",
        },
      },
    },
  }));
  await retry("slot fixture creation", () => prisma.availabilitySlot.create({ data: { id: slotId, coachId, startsAt, endsAt } }));
  await retry("booking fixture creation", () => prisma.booking.create({
    data: { id: bookingId, athleteId, coachId, slotId, status: "COMPLETED", goal: "Improve ball control" },
  }));

  browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await openPage(context, "/auth/sign-in");
  const pageErrors: string[] = [];
  const authEvents: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));
  page.on("response", (response) => {
    if (response.url().includes("/api/auth/")) authEvents.push(`${response.request().method()} ${response.status()} ${new URL(response.url()).pathname}`);
  });
  page.on("requestfailed", (request) => {
    if (request.url().includes("/api/auth/")) authEvents.push(`${request.method()} FAILED ${new URL(request.url()).pathname}`);
  });

  await page.getByLabel("Email").fill(athleteEmail);
  await page.getByLabel("Password").fill("CoachConnect123!");
  const signInNavigation = page.waitForURL("**/dashboard", { timeout: 31_000 })
    .then(() => ({ type: "dashboard" as const }));
  const signInAlert = page.locator('form [role="alert"]');
  const signInError = signInAlert.waitFor({ state: "visible", timeout: 31_000 })
    .then(async () => ({ type: "error" as const, message: (await signInAlert.textContent())?.trim() ?? "unknown sign-in error" }));
  const signInTimeout = page.waitForTimeout(30_000).then(() => ({ type: "timeout" as const }));
  await page.getByRole("button", { name: "Sign in" }).click();
  const signInOutcome = await Promise.race([signInNavigation, signInError, signInTimeout]);
  if (signInOutcome.type === "error") throw new Error(`Sign-in failed before redirect: ${signInOutcome.message}`);
  if (signInOutcome.type === "timeout") throw new Error(`Sign-in timed out at ${page.url()}; auth events: ${authEvents.join(" | ") || "none"}`);
  await page.getByRole("heading", { name: "Review this session" }).waitFor();
  await page.getByRole("heading", { name: "Create your training plan" }).waitFor();

  await page.getByLabel("Rating").selectOption("5");
  await page.getByLabel("Comment (optional)").fill(reviewComment);
  await page.getByRole("button", { name: "Submit review" }).click();
  await page.getByText(/Your review: ★ 5\/5/).waitFor();

  await retry("saved-plan fixture creation", () => prisma.trainingPlan.create({
    data: { bookingId, goal: "Improve ball control", content: savedPlan },
  }));
  await page.reload({ waitUntil: "networkidle" });
  await page.getByRole("heading", { name: savedPlan.title }).waitFor();
  await page.getByText("General training guidance only; not medical advice.").waitFor();
  await page.getByRole("heading", { name: "Regenerate training plan" }).waitFor();
  await page.getByRole("button", { name: "Regenerate plan" }).waitFor();

  const profileResponse = await page.goto(`${baseURL}/coaches/${coachId}`, { waitUntil: "networkidle" });
  assert(profileResponse?.ok(), "Temporary coach profile did not load");
  await page.getByText(reviewComment).waitFor();

  const groundedResponse = await page.goto(
    `${baseURL}/coaches?mode=ai&sport=Basketball&level=Beginner&style=patient&keywords=footwork`,
    { waitUntil: "networkidle" },
  );
  assert(groundedResponse?.ok(), "Grounded AI filter route did not load");
  await page.getByRole("heading", { name: "Day 3 Browser Coach" }).waitFor();

  assert.deepEqual(pageErrors, [], `Browser page errors: ${pageErrors.join(" | ")}`);
  console.log(JSON.stringify({ review: "persisted", plan: "rendered", groundedSearch: "database-backed", viewport: "390x844" }));
  await context.close();
}

async function cleanupFixtures() {
  const cleanupErrors: unknown[] = [];
  if (browser) await browser.close().catch((error) => cleanupErrors.push(error));
  const operations: Array<[string, () => Promise<unknown>]> = [
    ["review cleanup", () => prisma.review.deleteMany({ where: { bookingId } })],
    ["training-plan cleanup", () => prisma.trainingPlan.deleteMany({ where: { bookingId } })],
    ["booking cleanup", () => prisma.booking.deleteMany({ where: { id: bookingId } })],
    ["availability cleanup", () => prisma.availabilitySlot.deleteMany({ where: { id: slotId } })],
    ["user cleanup", () => prisma.user.deleteMany({ where: { id: { in: [athleteId, coachId] } } })],
  ];
  for (const [label, operation] of operations) {
    await retry(label, operation).catch((error) => cleanupErrors.push(error));
  }
  await prisma.$disconnect().catch((error) => cleanupErrors.push(error));
  if (cleanupErrors.length) throw new AggregateError(cleanupErrors, "Day 3 browser fixture cleanup failed");
}

main()
  .catch((error) => {
    console.error("Day 3 browser acceptance failed", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await cleanupFixtures().catch((error) => {
      console.error(error);
      process.exitCode = 1;
    });
  });

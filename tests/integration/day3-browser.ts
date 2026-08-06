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

async function main() {
  const startsAt = new Date(Date.now() + 8 * 24 * 60 * 60_000);
  const endsAt = new Date(startsAt.getTime() + 60 * 60_000);

  await prisma.user.create({
    data: { id: athleteId, email: athleteEmail, passwordHash: DEMO_PASSWORD_HASH, name: "Day 3 Browser Athlete", role: "ATHLETE" },
  });
  await prisma.user.create({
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
  });
  await prisma.availabilitySlot.create({ data: { id: slotId, coachId, startsAt, endsAt } });
  await prisma.booking.create({
    data: { id: bookingId, athleteId, coachId, slotId, status: "COMPLETED", goal: "Improve ball control" },
  });

  browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await openPage(context, "/auth/sign-in");
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  await page.getByLabel("Email").fill(athleteEmail);
  await page.getByLabel("Password").fill("CoachConnect123!");
  await Promise.all([
    page.waitForURL("**/dashboard"),
    page.getByRole("button", { name: "Sign in" }).click(),
  ]);
  await page.getByRole("heading", { name: "Review this session" }).waitFor();
  await page.getByRole("heading", { name: "Create your training plan" }).waitFor();

  await page.getByLabel("Rating").selectOption("5");
  await page.getByLabel("Comment (optional)").fill(reviewComment);
  await page.getByRole("button", { name: "Submit review" }).click();
  await page.getByText("Review saved.").waitFor();
  await page.getByText(/Your review: ★ 5\/5/).waitFor();

  await prisma.trainingPlan.create({
    data: { bookingId, goal: "Improve ball control", content: savedPlan },
  });
  await page.reload({ waitUntil: "networkidle" });
  await page.getByRole("heading", { name: savedPlan.title }).waitFor();
  await page.getByText("AI-generated practice guide, not medical advice.").waitFor();
  assert.equal(await page.getByRole("heading", { name: "Create your training plan" }).count(), 0);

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

main().finally(async () => {
  if (browser) await browser.close();
  await prisma.review.deleteMany({ where: { bookingId } });
  await prisma.trainingPlan.deleteMany({ where: { bookingId } });
  await prisma.booking.deleteMany({ where: { id: bookingId } });
  await prisma.availabilitySlot.deleteMany({ where: { id: slotId } });
  await prisma.user.deleteMany({ where: { id: { in: [athleteId, coachId] } } });
  await prisma.$disconnect();
}).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

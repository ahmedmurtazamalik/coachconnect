import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { chromium, type Browser, type BrowserContext, type Page } from "@playwright/test";
import { PrismaClient } from "@prisma/client";
import { DEMO_PASSWORD_HASH } from "../../prisma/seed-data";

const prisma = new PrismaClient();
const baseURL = process.env.DAY2_BROWSER_BASE_URL ?? "http://localhost:3000";
const runId = randomUUID();
const fixtureUserIds: string[] = [];
const fixtureSlotIds: string[] = [];
let browser: Browser | undefined;

function addMinutes(date: Date, minutes: number): Date {
  return new Date(date.getTime() + minutes * 60_000);
}

async function openPage(context: BrowserContext, path: string): Promise<Page> {
  const page = await context.newPage();
  const response = await page.goto(`${baseURL}${path}`, { waitUntil: "networkidle" });
  assert(response?.ok(), `Navigation failed for ${path}: ${response?.status() ?? "no response"}`);
  return page;
}

async function signIn(email: string): Promise<{ context: BrowserContext; page: Page }> {
  assert(browser, "Chromium must be running before sign-in");
  const context = await browser.newContext();
  const page = await openPage(context, "/auth/sign-in");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill("CoachConnect123!");
  await Promise.all([
    page.waitForURL("**/dashboard"),
    page.getByRole("button", { name: "Sign in" }).click(),
  ]);
  return { context, page };
}

async function bookSlot(page: Page, coachId: string, slotId: string, goal: string): Promise<void> {
  const response = await page.goto(`${baseURL}/coaches/${coachId}`, { waitUntil: "networkidle" });
  assert(response?.ok(), `Coach profile navigation failed: ${response?.status() ?? "no response"}`);
  await page.getByLabel("Name on card").fill("Test Athlete");
  await page.getByLabel("Card number").fill("4242 4242 4242 4242");
  await page.getByLabel("Expiry").fill("12/30");
  await page.getByLabel("CVC").fill("123");
  await page.getByRole("button", { name: "Save billing details" }).click();
  await page.locator(`input[name="slotId"][value="${slotId}"]`).check();
  await page.locator('textarea[name="goal"]').fill(goal);
  const bookingError = page.locator("[aria-live=\"polite\"]");
  const navigation = page.waitForURL("**/dashboard?requested=1", { timeout: 30_000 }).then(() => ({ type: "booked" as const }));
  const inlineError = bookingError.waitFor({ state: "visible", timeout: 30_000 }).then(async () => ({
    type: "error" as const,
    message: (await bookingError.textContent())?.trim() ?? "unknown booking error",
  }));
  await page.getByRole("button", { name: "Request booking" }).click();
  const outcome = await Promise.race([navigation, inlineError]);
  if (outcome.type === "error") throw new Error(`Booking failed before redirect: ${outcome.message}`);
  await page.getByText(`Goal: ${goal}`).waitFor();
}

async function main(): Promise<void> {
  const athleteEmail = `day2-browser-athlete-${runId}@example.invalid`;
  const coachEmail = `day2-browser-coach-${runId}@example.invalid`;
  const [athlete, coach] = await prisma.$transaction([
    prisma.user.create({
      data: {
        email: athleteEmail,
        name: "Browser Test Athlete",
        passwordHash: DEMO_PASSWORD_HASH,
        role: "ATHLETE",
        athleteProfile: {
          create: {
            bio: "A temporary athlete profile used for isolated browser acceptance.",
            sports: ["Basketball"],
            experienceLevel: "Intermediate",
            locationLabel: "Test court",
            latitude: 30.2672,
            longitude: -97.7431,
            goals: "Validate the complete request lifecycle.",
          },
        },
      },
      select: { id: true },
    }),
    prisma.user.create({
      data: {
        email: coachEmail,
        name: "Browser Test Coach",
        passwordHash: DEMO_PASSWORD_HASH,
        role: "COACH",
        coachProfile: {
          create: {
            headline: "Isolated browser acceptance coach",
            bio: "A temporary profile used only for isolated Day 2 browser acceptance.",
            sports: ["Basketball"],
            specialties: ["Shooting form"],
            levels: ["Beginner"],
            coachingStyle: "Focused and practical",
            hourlyRateCents: 4500,
            locationLabel: "Test court",
            photoPath: "/coaches/coach-01.jpg",
          },
        },
      },
      select: { id: true },
    }),
  ]);
  fixtureUserIds.push(athlete.id, coach.id);

  const startsAt = new Date();
  startsAt.setUTCFullYear(startsAt.getUTCFullYear() + 10);
  startsAt.setUTCHours(12, 0, 0, 0);
  const [cancelSlot, completeSlot] = await prisma.$transaction([
    prisma.availabilitySlot.create({
      data: { coachId: coach.id, startsAt, endsAt: addMinutes(startsAt, 60) },
      select: { id: true },
    }),
    prisma.availabilitySlot.create({
      data: { coachId: coach.id, startsAt: addMinutes(startsAt, 120), endsAt: addMinutes(startsAt, 180) },
      select: { id: true },
    }),
  ]);
  fixtureSlotIds.push(cancelSlot.id, completeSlot.id);

  browser = await chromium.launch();
  const cancellationGoal = `Cancellation acceptance ${runId}`;
  const completionGoal = `Completion acceptance ${runId}`;

  const athleteSession = await signIn(athleteEmail);
  await bookSlot(athleteSession.page, coach.id, cancelSlot.id, cancellationGoal);
  const cancellationCard = athleteSession.page.locator("article").filter({ hasText: cancellationGoal });
  await Promise.all([
    athleteSession.page.waitForURL("**/dashboard?notice=*"),
    cancellationCard.getByRole("button", { name: "Cancel booking" }).click(),
  ]);
  await cancellationCard.getByText("CANCELLED_BY_ATHLETE", { exact: true }).waitFor();

  await bookSlot(athleteSession.page, coach.id, completeSlot.id, completionGoal);
  await athleteSession.context.close();

  const coachSession = await signIn(coachEmail);
  const completionCard = coachSession.page.locator("article").filter({ hasText: completionGoal });
  await completionCard.waitFor();
  await Promise.all([
    coachSession.page.waitForURL("**/dashboard?notice=*"),
    completionCard.getByRole("button", { name: "Accept" }).click(),
  ]);
  const completedAt = new Date();
  await prisma.availabilitySlot.update({
    where: { id: completeSlot.id },
    data: { startsAt: addMinutes(completedAt, -120), endsAt: addMinutes(completedAt, -60) },
  });
  await coachSession.page.reload({ waitUntil: "networkidle" });
  const completableCard = coachSession.page.locator("article").filter({ hasText: completionGoal });
  await Promise.all([
    coachSession.page.waitForURL("**/dashboard?notice=*"),
    completableCard.getByRole("button", { name: "Mark completed" }).click(),
  ]);
  const completedCard = coachSession.page.locator("article").filter({ hasText: completionGoal });
  await completedCard.getByText("COMPLETED", { exact: true }).waitFor();

  const profileDetails = coachSession.page.locator("details");
  await profileDetails.locator("summary").click();
  await assert.doesNotReject(async () => {
    await profileDetails.getByLabel("Headline").waitFor();
  });
  assert.equal(await profileDetails.getByLabel("Headline").inputValue(), "Isolated browser acceptance coach");
  await coachSession.context.close();

  const [cancelledBooking, completedBooking] = await Promise.all([
    prisma.booking.findFirst({ where: { slotId: cancelSlot.id, status: { in: ["REQUESTED", "CONFIRMED"] } } }),
    prisma.booking.findFirst({ where: { slotId: completeSlot.id }, select: { status: true }, orderBy: { createdAt: "desc" } }),
  ]);
  assert.equal(cancelledBooking, null, "Cancellation must atomically reopen its slot");
  assert.equal(completedBooking?.status, "COMPLETED", "Coach completion must persist");

  console.log(JSON.stringify({ booking: "confirmed", cancellation: "reopened slot", completion: "persisted", profileEditing: "prefilled" }));
}

main()
  .finally(async () => {
    await browser?.close();
    if (fixtureUserIds.length) {
      await prisma.booking.deleteMany({
        where: { OR: [{ athleteId: { in: fixtureUserIds } }, { coachId: { in: fixtureUserIds } }] },
      });
      if (fixtureSlotIds.length) {
        await prisma.availabilitySlot.deleteMany({ where: { id: { in: fixtureSlotIds } } });
      }
      await prisma.user.deleteMany({ where: { id: { in: fixtureUserIds } } });
    }
    await prisma.$disconnect();
  })
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });

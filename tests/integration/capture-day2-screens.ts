import { mkdir } from "node:fs/promises";
import { chromium, type BrowserContext, type Page } from "@playwright/test";

const baseURL = process.env.CAPTURE_BASE_URL ?? "http://localhost:3000";
const outputDir = "docs/design/day2-screens";
const viewports = [
  { name: "mobile-390", width: 390, height: 844 },
  { name: "tablet-768", width: 768, height: 1024 },
  { name: "desktop-1440", width: 1440, height: 1000 },
] as const;

async function openPage(context: BrowserContext, path: string): Promise<Page> {
  const page = await context.newPage();
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const response = await page.goto(`${baseURL}${path}`, { waitUntil: "networkidle" });
  if (!response || !response.ok()) {
    throw new Error(`Navigation failed for ${path}: ${response?.status() ?? "no response"}`);
  }
  if (errors.length) throw new Error(`Browser errors on ${path}: ${errors.join("; ")}`);
  return page;
}

async function preparePageForScreenshot(page: Page): Promise<void> {
  await page.evaluate(async () => {
    await new Promise<void>((resolve) => {
      let totalHeight = 0;
      const distance = 400;
      const timer = setInterval(() => {
        const scrollHeight = document.body.scrollHeight;
        window.scrollBy(0, distance);
        totalHeight += distance;

        if (totalHeight >= scrollHeight) {
          clearInterval(timer);
          window.scrollTo(0, 0);
          resolve();
        }
      }, 50);
    });
  });

  await page.evaluate(async () => {
    const images = Array.from(document.querySelectorAll("img"));
    await Promise.all(
      images.map((img) => {
        if (img.complete && img.naturalWidth > 0) return Promise.resolve(true);
        return new Promise((resolve) => {
          let doneCalled = false;
          const done = () => {
            if (!doneCalled) {
              doneCalled = true;
              resolve(true);
            }
          };
          img.addEventListener("load", done, { once: true });
          img.addEventListener("error", done, { once: true });
          setTimeout(done, 3000);
        });
      })
    );
  });

  await page.waitForTimeout(200);
}

async function signIn(context: BrowserContext, email: string): Promise<Page> {
  const page = await openPage(context, "/auth/sign-in");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill("CoachConnect123!");
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL("**/dashboard");
  await page.waitForLoadState("networkidle");
  return page;
}

async function main() {
  await mkdir(outputDir, { recursive: true });
  const browser = await chromium.launch();

  try {
    for (const viewport of viewports) {
      const publicContext = await browser.newContext({ viewport });
      const coaches = await openPage(publicContext, "/coaches");
      const profilePath = await coaches.locator('a[href^="/coaches/"]').first().getAttribute("href");
      if (!profilePath?.startsWith("/coaches/")) {
        throw new Error("Coach directory did not render a valid profile link");
      }
      await preparePageForScreenshot(coaches);
      await coaches.screenshot({ path: `${outputDir}/coaches-${viewport.name}.png`, fullPage: true });
      await coaches.close();
      const profile = await openPage(publicContext, profilePath);
      await preparePageForScreenshot(profile);
      await profile.screenshot({ path: `${outputDir}/profile-${viewport.name}.png`, fullPage: true });
      await publicContext.close();

      const athleteContext = await browser.newContext({ viewport });
      const athlete = await signIn(athleteContext, "athlete@coachconnect.demo");
      await preparePageForScreenshot(athlete);
      await athlete.screenshot({ path: `${outputDir}/athlete-dashboard-${viewport.name}.png`, fullPage: true });
      await athleteContext.close();

      const coachContext = await browser.newContext({ viewport });
      const coach = await signIn(coachContext, "coach@coachconnect.demo");
      await preparePageForScreenshot(coach);
      await coach.screenshot({ path: `${outputDir}/coach-dashboard-${viewport.name}.png`, fullPage: true });
      await coachContext.close();
    }

    console.log(`Captured ${viewports.length * 4} Day 2 screens in ${outputDir}.`);
  } finally {
    await browser.close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

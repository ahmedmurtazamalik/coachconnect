import { mkdtemp, mkdir, rename, rm } from "node:fs/promises";
import { resolve } from "node:path";
import { chromium } from "@playwright/test";

const baseUrl = process.env.DOCS_BASE_URL ?? "http://127.0.0.1:3000";
const outputDirectory = resolve("docs/screenshots");
const seededCoachNames = [
  "Aisha Grant",
  "Elena Ruiz",
  "Fatima Hassan",
  "Jordan Kim",
  "Leo Martin",
  "Marcus Reed",
  "Maya Brooks",
  "Noah Williams",
  "Owen Clarke",
  "Priya Shah",
  "Sienna Patel",
  "Theo Bennett",
];

const captures = [
  { pathname: "/", filename: "homepage.png" },
  { pathname: "/coaches", filename: "coach-discovery.png", requireAllSeededCoaches: true },
];

await mkdir(outputDirectory, { recursive: true });
const temporaryDirectory = await mkdtemp(resolve(outputDirectory, ".capture-"));
const browser = await chromium.launch({ headless: true });

try {
  for (const capture of captures) {
    const page = await browser.newPage({
      viewport: { width: 1280, height: 900 },
      deviceScaleFactor: 1,
      reducedMotion: "reduce",
    });
    const response = await page.goto(new URL(capture.pathname, baseUrl).toString(), { waitUntil: "networkidle" });
    if (!response?.ok()) {
      throw new Error(`${capture.pathname} returned HTTP ${response?.status() ?? "unknown"}`);
    }

    const linkedCoachNames = await page.locator('main article:has(a[href^="/coaches/"]) h2').allTextContents();
    if (linkedCoachNames.length === 0 || linkedCoachNames.some((name) => !seededCoachNames.includes(name))) {
      throw new Error(`${capture.pathname} includes an unexpected coach: ${linkedCoachNames.join(", ")}`);
    }
    if (capture.requireAllSeededCoaches && JSON.stringify(linkedCoachNames) !== JSON.stringify(seededCoachNames)) {
      throw new Error(`Expected the clean 12-coach seed set, received: ${linkedCoachNames.join(", ")}`);
    }

    await page.addStyleTag({
      content: `
        html { scroll-behavior: auto !important; }
        header { position: static !important; }
        nextjs-portal { display: none !important; }
        *, *::before, *::after {
          animation: none !important;
          caret-color: transparent !important;
          transition: none !important;
        }
      `,
    });
    await page.evaluate(async () => {
      for (let y = 0; y < document.documentElement.scrollHeight; y += 700) {
        window.scrollTo(0, y);
        await new Promise((resolve) => setTimeout(resolve, 80));
      }
      await Promise.all([...document.images].map((image) => image.decode().catch(() => undefined)));
      window.scrollTo(0, 0);
    });
    await page.waitForTimeout(250);

    const imageState = await page.evaluate(() => ({
      total: document.images.length,
      loaded: [...document.images].filter((image) => image.complete && image.naturalWidth > 0).length,
    }));
    if (imageState.loaded !== imageState.total) {
      throw new Error(`${capture.pathname} loaded ${imageState.loaded}/${imageState.total} images`);
    }

    await page.screenshot({ path: resolve(temporaryDirectory, capture.filename), fullPage: true });
    console.log(`${capture.pathname}: ${imageState.loaded}/${imageState.total} images loaded`);
    await page.close();
  }

  for (const capture of captures) {
    await rename(resolve(temporaryDirectory, capture.filename), resolve(outputDirectory, capture.filename));
  }
} finally {
  await browser.close();
  await rm(temporaryDirectory, { recursive: true, force: true });
}

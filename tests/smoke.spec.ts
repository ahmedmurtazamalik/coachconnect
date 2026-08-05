import { expect, test } from "@playwright/test";

test("public Day 1 routes render their primary actions", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Find the right coach");
  await expect(page.getByRole("link", { name: "Browse coaches" })).toBeVisible();

  await page.goto("/auth/sign-up");
  await expect(page.getByRole("heading", { name: "Create your account" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Create account" })).toBeVisible();

  await page.goto("/auth/sign-in");
  await expect(page.getByRole("heading", { name: "Welcome back" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Sign in" })).toBeVisible();

  const providers = await page.request.get("/api/auth/providers");
  expect(providers.ok()).toBe(true);
  await expect(providers.json()).resolves.toHaveProperty("credentials");

  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/auth\/sign-in/);
});

import { test, expect } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

/**
 * The package pages, against the real alternatives.json and the real
 * server. The unit tests check the rendering; this checks that a reader
 * can actually get from the front page to a package and back, in both
 * languages — the links are built from three different files
 * (SiteLinks.tsx, i18n-ui.mjs, server.mjs) and nothing else notices when
 * they stop agreeing.
 */

const FILE = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "alternatives.json");
const ALT = fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, "utf8")) : { plans: [] };
const first = ALT.plans[0];

test("the front page links to the packages", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: /Mitä tällä rahalla ratkaisisi/ }).click();
  await expect(page).toHaveURL(/\/ratkaisut\/$/);
  await expect(page.getByRole("heading", { name: "Mitä tällä rahalla ratkaisisi?" })).toBeVisible();
});

test("the index says what these packages are before listing any", async ({ page }) => {
  await page.goto("/ratkaisut/");
  await expect(page.getByText(/eivät ole sivuston suosituksia/)).toBeVisible();
});

test("the language toggle reaches the English index and back", async ({ page }) => {
  await page.goto("/ratkaisut/");
  await page.getByRole("link", { name: "In English" }).click();
  await expect(page).toHaveURL(/\/en\/solutions\/$/);
  await expect(page.getByRole("heading", { name: "What could this money solve?" })).toBeVisible();
  await page.getByRole("link", { name: "Suomeksi" }).click();
  await expect(page).toHaveURL(/\/ratkaisut\/$/);
});

test("an unknown package is a 404, not an empty page", async ({ page }) => {
  const res = await page.goto("/ratkaisut/ei-ole-olemassa/");
  expect(res.status()).toBe(404);
});

test.describe("a published package", () => {
  test.skip(!first, "alternatives.json has no packages");

  test("opens from the index and shows its basis, evidence and running cost", async ({ page }) => {
    await page.goto("/ratkaisut/");
    await page.getByRole("link", { name: first.title }).first().click();
    await expect(page).toHaveURL(new RegExp(`/ratkaisut/${first.id}/$`));

    await expect(page.getByRole("heading", { name: "Mitä rahalla ostetaan" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Mitä tämä maksaa ensi vuonna" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Kuka tästä päättäisi" })).toBeVisible();

    /* Evidence is the difference between a composed package and an
       assertion, so a package page without a working source link has
       lost the thing that makes it publishable. */
    const source = page.locator(".ev a").first();
    await expect(source).toHaveAttribute("href", /^https?:\/\//);
  });

  test("the English version is English all the way down", async ({ page }) => {
    await page.goto(`/en/solutions/${first.id}/`);
    await expect(page.getByRole("heading", { name: "What the money buys" })).toBeVisible();
    await expect(page.getByRole("heading", { name: first.title_en })).toBeVisible();
  });
});

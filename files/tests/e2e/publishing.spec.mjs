import { test, expect } from "@playwright/test";

test("front pages name their address and each other", async ({ request }) => {
  for (const [path, lang] of [["/", "fi"], ["/en/", "en"]]) {
    const html = await (await request.get(path)).text();
    expect(html).toContain(`<html lang="${lang}">`);
    expect(html.match(/rel="canonical" href="[^"]+"/g)).toHaveLength(1);
    expect(html).toMatch(new RegExp(`rel="canonical" href="http://localhost:\\d+${path}"`));
    for (const l of ["fi", "en", "x-default"]) expect(html).toContain(`hreflang="${l}"`);
  }
});

test("an unknown address gets a page in the right language", async ({ page, request }) => {
  const r = await page.goto("/eiole/");
  expect(r.status()).toBe(404);
  await expect(page.locator("h1")).toHaveText("Sivua ei löydy");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex");
  await page.locator(".card").getByRole("link", { name: "Laskuri" }).click();
  await expect(page.getByLabel("Summa euroina")).toBeVisible();
  await page.goto("/en/nothing/");
  await expect(page.locator("h1")).toHaveText("Page not found");
  const file = await request.get("/puuttuu.js");
  expect(file.status()).toBe(404);
  expect(file.headers()["content-type"]).toContain("text/plain");
});

test("comparison pages have one main heading, and the site an icon and safe headers", async ({ page, request }) => {
  await page.goto("/p/koko-pk/");
  await expect(page.locator("h1")).toHaveCount(1);
  await expect(page.locator("h1")).toContainText("päiväkotia");
  const icon = await request.get("/favicon.ico");
  expect(icon.status()).toBe(200);
  expect(icon.headers()["content-type"]).toContain("icon");
  const h = (await request.get("/")).headers();
  expect(h["x-content-type-options"]).toBe("nosniff");
  expect(h["content-security-policy"]).toContain("frame-ancestors 'self'");
  expect(h["strict-transport-security"]).toBeUndefined();   // only on https
});

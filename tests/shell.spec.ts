import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

const scheme = () => getComputedStyle(document.documentElement).colorScheme;

test("the theme follows the device until the visitor switches it, then stays", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/privacy/");
  const button = page.getByRole("button", { name: "Dark theme" });
  await expect(button).toHaveAttribute("aria-pressed", "true");
  const dark = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  await button.click();
  await expect(button).toHaveAttribute("aria-pressed", "false");
  expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).not.toBe(dark);

  // The saved theme must be set before the body exists, or the page flashes.
  await page.addInitScript(() => {
    new MutationObserver((_, observer) => {
      if (!document.body) return;
      (window as any).themeAtFirstPaint = document.documentElement.dataset.theme;
      observer.disconnect();
    }).observe(document, { childList: true, subtree: true });
  });
  await page.reload();
  expect(await page.evaluate(() => (window as any).themeAtFirstPaint)).toBe("light");
  expect(await page.evaluate(scheme)).toBe("light");
});

test("search works by keyboard and returns focus to its button", async ({ page }) => {
  // The local server ignores public/_headers, and its security policy can block search on the real site.
  const policy = readFileSync("public/_headers", "utf8")
    .match(/Content-Security-Policy: (.*)/)![1]
    .replace("upgrade-insecure-requests", "");
  await page.route("**/privacy/", async (route) => {
    const response = await route.fetch();
    await route.fulfill({
      response,
      headers: { ...response.headers(), "content-security-policy": policy },
    });
  });
  await page.goto("/privacy/");
  const button = page.getByRole("button", { name: "Search", exact: true });
  const dialog = page.getByRole("dialog", { name: "Search" });
  await button.click();
  const input = dialog.getByPlaceholder("Search tools");
  await expect(input).toBeFocused();
  await input.fill("false color");
  await expect(dialog.getByRole("link").first()).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(button).toBeFocused();

  await page.keyboard.press("Control+k");
  await expect(input).toBeFocused();
  await page.mouse.click(5, 5);
  await expect(dialog).toBeHidden();
  await expect(button).toBeFocused();
});

test("new pages load nothing from other sites", async ({ page, baseURL }) => {
  const outside: string[] = [];
  page.on("request", (request) => {
    if (!request.url().startsWith(baseURL!) && !request.url().startsWith("data:"))
      outside.push(request.url());
  });
  await page.goto("/publisher/", { waitUntil: "networkidle" });
  expect(outside).toEqual([]);
  expect(
    await page.evaluate(
      () => [...document.fonts].filter((font) => font.status === "loaded").length,
    ),
  ).toBeGreaterThanOrEqual(3);
});

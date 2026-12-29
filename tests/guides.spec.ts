import { expect, test } from "@playwright/test";

const guide = "/blog/false-color-lut-generator/";

test("the contents list, progress and back to top follow the reader", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(guide);
  const contents = page.getByRole("navigation", { name: "On this page" });
  const last = contents.getByRole("link").last();
  await last.click();
  await expect(last).toHaveAttribute("aria-current", "location");
  await expect(page.locator((await last.getAttribute("href")) as string)).toBeInViewport();
  expect(Number(await page.getByRole("progressbar").getAttribute("aria-valuenow"))).toBeGreaterThan(
    50,
  );
  await page.getByRole("link", { name: "Back to top" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toBeInViewport();
});

test("the contents list starts folded on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(guide);
  const links = page.getByRole("navigation", { name: "On this page" }).getByRole("link");
  await expect(links).toHaveCount(0);
  await page.getByText("On this page").click();
  await expect(links.first()).toBeVisible();
});

test("a section link copies its address", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto(`${guide}?from=test`);
  await page
    .getByRole("link", { name: /^Copy link to/ })
    .first()
    .click();
  await expect(page.getByRole("status").filter({ hasText: "copied" })).toBeAttached();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(
    /\/blog\/false-color-lut-generator\/#\w/,
  );
});

test("pictures open large, zoom, and give the focus back", async ({ page }) => {
  await page.goto(guide);
  const opener = page.getByRole("button", { name: /^Enlarge image/ }).first();
  await opener.focus();
  await page.keyboard.press("Enter");
  const viewer = page.getByRole("dialog", { name: "Enlarged image" });
  const picture = viewer.getByAltText("A man at a desk with false color bands over the picture");
  await expect(picture).toBeVisible();
  const width = (await picture.boundingBox())!.width;
  await viewer.getByRole("button", { name: "Zoom in" }).press("Enter");
  expect((await picture.boundingBox())!.width).toBeGreaterThan(width * 1.5);
  await page.keyboard.press("Escape");
  await expect(viewer).toBeHidden();
  await expect(opener).toBeFocused();
});

test("text lines on a wide screen are 60 to 75 characters", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(guide);
  const average = await page.locator("#article-body > p").evaluateAll((paragraphs) => {
    const counts = paragraphs
      .map((p) => {
        const range = document.createRange();
        range.selectNodeContents(p);
        const lines = new Set(
          [...range.getClientRects()].map(({ bottom }) => Math.round(bottom / 10)),
        ).size;
        return { lines, length: p.textContent!.length };
      })
      .filter(({ lines }) => lines > 2);
    return (
      counts.reduce((sum, { length }) => sum + length, 0) /
      counts.reduce((sum, { lines }) => sum + lines, 0)
    );
  });
  expect(average).toBeGreaterThanOrEqual(60);
  expect(average).toBeLessThanOrEqual(75);
});

test("a guide ends with other guides to read, not itself", async ({ page }) => {
  await page.goto(guide);
  const next = page
    .locator("section", { has: page.getByRole("heading", { name: "Read next" }) })
    .getByRole("link");
  await expect(next).toHaveCount(3);
  expect(
    await next.evaluateAll((links) => links.map((link) => link.getAttribute("href"))),
  ).not.toContain(guide);
});

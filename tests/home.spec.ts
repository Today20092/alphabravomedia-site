import { expect, test } from "@playwright/test";

test("the first screen says what we do and leads to services and prices", async ({ page }) => {
  for (const [width, height] of [
    [1440, 900],
    [390, 664], // a phone with its browser bars showing
  ]) {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeInViewport({ ratio: 1 });
    const main = page.getByRole("link", { name: "See services and prices" });
    await expect(main).toBeInViewport({ ratio: 1 });
    await expect(main).toHaveAttribute("href", "/services/");
  }
});

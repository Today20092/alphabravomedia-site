import { expect, test } from "@playwright/test";

test("the microphone and archive demos work by keyboard", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/tools/");
  const bleed = page.locator(".bleed").first();
  const quiet = (await bleed.boundingBox())!.height;
  await page.getByRole("switch", { name: "Remove the bleed" }).focus();
  await page.keyboard.press("Space");
  expect((await bleed.boundingBox())!.height).toBeGreaterThan(quiet * 2);

  const kept = page.getByRole("slider", { name: "How much quality to keep" });
  const size = () =>
    page
      .locator("[data-quality] .size")
      .evaluate((bar) => parseFloat(getComputedStyle(bar, "::after").scale));
  const before = await size();
  await kept.focus();
  await page.keyboard.press("Home");
  expect(await size()).toBeLessThan(before);
  await expect(kept).toHaveAttribute("aria-valuetext", "Very small file, picture clearly worse");
});

test("the first screen of Tools shows the opening line, the demo and the main action", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/tools/");
  await expect(page.locator("[data-exposure] canvas")).toBeInViewport({ ratio: 1 });
  for (const part of [
    page.getByRole("heading", { level: 1 }),
    page.getByText("I'm Ayoub"),
    page.getByRole("link", { name: "Open LUT Builder" }),
  ])
    await expect(part).toBeInViewport({ ratio: 1 });
  await page.setViewportSize({ width: 390, height: 664 }); // a phone with its browser bars showing
  await expect(page.locator("[data-exposure] canvas")).toBeInViewport({ ratio: 1 });
  await expect(page.getByRole("heading", { level: 1 })).toBeInViewport({ ratio: 1 });
});

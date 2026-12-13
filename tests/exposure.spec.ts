import { expect, test } from "@playwright/test";

const address = "/tools/false-color-lut-builder/";

test("the exposure demo answers to the keyboard and says what changed", async ({ page }) => {
  await page.goto(address);
  const canvas = page.locator("[data-exposure] canvas");
  await expect(canvas).toBeVisible();
  const picture = () => canvas.evaluate((el: HTMLCanvasElement) => el.toDataURL());
  const start = await picture();

  const fader = page.getByRole("slider", { name: "Exposure", exact: true });
  await fader.focus();
  for (let i = 0; i < 4; i++) await page.keyboard.press("ArrowRight");
  await expect(fader).toHaveAttribute("aria-valuetext", "2 stops brighter");
  await expect(page.getByText("Skin is running hot")).toBeVisible();
  const brighter = await picture();
  expect(brighter).not.toBe(start);
  await page.keyboard.press("Home");
  await expect(fader).toHaveAttribute("aria-valuetext", "3 stops darker");
  await expect(page.getByText("Skin is too dark")).toBeVisible();

  await page.getByRole("radio", { name: "False color" }).focus();
  await page.keyboard.press("ArrowLeft");
  await expect(page.getByRole("radio", { name: "Log" })).toBeChecked();
  await expect.poll(picture).not.toBe(brighter);
});

test("the false color picture stays when the demo can't run", async ({ page }) => {
  await page.route(/\/_astro\/VLOG/, (route) => route.abort());
  await page.goto(address);
  await expect(page.getByRole("img", { name: /in false color/ })).toBeVisible();
  await expect(page.getByRole("slider")).toHaveCount(0);
});

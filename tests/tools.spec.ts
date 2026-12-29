import { expect, test } from "@playwright/test";

test("a tool page is found by search and plays its video in place", async ({ page }) => {
  await page.goto("/tools/cleanslate/");
  await page.getByRole("link", { name: /^Play video/ }).press("Enter");
  const player = page.locator("iframe");
  await expect(player).toBeFocused();
  await expect(player).toHaveAttribute("src", /youtube-nocookie\.com\/embed\/[\w-]{11}/);
  await expect(page).toHaveURL(/cleanslate/);

  await page.getByRole("button", { name: "Search", exact: true }).click();
  await page.getByPlaceholder("Search tools").fill("microphone bleed");
  await expect(
    page
      .getByRole("dialog")
      .getByRole("link", { name: /CleanSlate/ })
      .first(),
  ).toBeVisible();
});

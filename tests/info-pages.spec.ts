import { expect, test } from "@playwright/test";

test("Contact gives the email first and keeps every way to reach Ayoub", async ({ page }) => {
  await page.goto("/contact/");
  const links = await page.getByRole("main").getByRole("link").evaluateAll((all) => all.map((link) => link.getAttribute("href")));
  expect(links[0]).toBe("mailto:contact@alphabravomedia.co");
  expect(links).toEqual(expect.arrayContaining(["https://youtube.com/@alphabravomedia", "https://instagram.com/alphabravomedia", "https://matrix.to/#/@ayoubab:matrix.org", "https://github.com/Today20092", "/work-with-me/"]));
});

test("an unknown address answers 404, stays out of search engines and offers a way on", async ({ page }) => {
  const answer = await page.goto("/no-such-page/");
  expect(answer!.status()).toBe(404);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  const main = page.getByRole("main");
  await expect(main.getByRole("link", { name: "See the tools" })).toHaveAttribute("href", "/tools/");
  await expect(main.getByRole("link", { name: "Read the guides" })).toHaveAttribute("href", "/blog/");
});

test("Work with me leads with booking a call and shows both prices", async ({ page }) => {
  await page.goto("/work-with-me/");
  const main = page.getByRole("main");
  await expect(main.getByRole("link", { name: "Email me to book a call" })).toHaveAttribute("href", /^mailto:contact@alphabravomedia\.co\?subject=Book%20a%20call&body=/);
  await expect(main.getByText("$50", { exact: true })).toBeVisible();
  await expect(main.getByText("$90", { exact: true })).toBeVisible();
  await expect(main.getByRole("link", { name: "See podcast packages and prices" })).toHaveAttribute("href", "https://ayoubabed.xyz/services/podcast-production/");
  await expect(page.getByRole("contentinfo").getByRole("link", { name: "Work with me" })).toHaveAttribute("href", "/work-with-me/");
});

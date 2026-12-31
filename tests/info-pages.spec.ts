import { expect, test } from "@playwright/test";

test("Contact gives the email first and keeps every way to reach Ayoub", async ({ page }) => {
  await page.goto("/contact/");
  const links = await page
    .getByRole("main")
    .getByRole("link")
    .evaluateAll((all) => all.map((link) => link.getAttribute("href")));
  expect(links[0]).toBe("mailto:contact@alphabravomedia.co");
  expect(links).toEqual(
    expect.arrayContaining([
      "https://youtube.com/@alphabravomedia",
      "https://instagram.com/alphabravomedia",
      "https://matrix.to/#/@ayoubab:matrix.org",
      "https://github.com/Today20092",
      "/work-with-me/",
    ]),
  );
});

test("an unknown address answers 404, stays out of search engines and offers a way on", async ({
  page,
}) => {
  const answer = await page.goto("/no-such-page/");
  expect(answer!.status()).toBe(404);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  const main = page.getByRole("main");
  await expect(main.getByRole("link", { name: "See the tools" })).toHaveAttribute(
    "href",
    "/tools/",
  );
  await expect(main.getByRole("link", { name: "Read the guides" })).toHaveAttribute(
    "href",
    "/blog/",
  );
});

test("Work with me sends every offer to ayoubabed.xyz and shows no prices", async ({ page }) => {
  await page.goto("/work-with-me/");
  const main = page.getByRole("main");
  await expect(main.getByRole("link", { name: "See prices and book a call" })).toHaveAttribute(
    "href",
    "https://ayoubabed.xyz/services/consulting-calls/",
  );
  await expect(main.getByRole("link", { name: "Describe your tool" })).toHaveAttribute(
    "href",
    "https://ayoubabed.xyz/services/web-development/#inquiry",
  );
  await expect(main).not.toContainText("$");
  await expect(main.locator('a[href^="mailto:"]')).toHaveCount(0);
  await expect(main.getByRole("link", { name: "See podcast packages and prices" })).toHaveAttribute(
    "href",
    "https://ayoubabed.xyz/services/podcast-production/",
  );
  await expect(
    page.getByRole("contentinfo").getByRole("link", { name: "Work with me" }),
  ).toHaveAttribute("href", "/work-with-me/");
});

test("Join shows percentages without dollar amounts and asks for answers by email", async ({
  page,
}) => {
  await page.goto("/join/");
  const main = page.getByRole("main");
  await expect(main).toContainText("10%");
  await expect(main).not.toContainText("$");
  await expect(main).toContainText("No shares are for sale.");
  await expect(main.getByRole("link", { name: "Email me your answers" })).toHaveAttribute(
    "href",
    /^mailto:contact@alphabravomedia\.co\?subject=/,
  );
  await expect(
    page.getByRole("contentinfo").getByRole("link", { name: "Join the team" }),
  ).toHaveAttribute("href", "/join/");
});

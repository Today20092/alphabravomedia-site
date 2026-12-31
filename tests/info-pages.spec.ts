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
      "/services/#quote",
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

test("Services shows every price and opens an email that asks for the details", async ({
  page,
  context,
}) => {
  await page.goto("/services/");
  const main = page.getByRole("main");
  for (const [section, prices] of Object.entries({
    podcast: ["$450", "$750", "$1,000"],
    event: ["$400", "$550", "$700", "$850", "$150"],
    call: ["$50", "$90"],
  }))
    for (const price of prices)
      await expect(main.locator(`#${section}`).getByText(price, { exact: true })).toBeVisible();
  const quote = await main
    .getByRole("link", { name: "Ask about an event" })
    .getAttribute("href")
    .then((href) => new URL(href!));
  expect(quote.pathname).toBe("contact@alphabravomedia.co");
  expect(quote.searchParams.get("subject")).toBe("Event photo quote");
  expect(quote.searchParams.get("body")).toContain("Date and time:\r\n");
  await expect(main.getByRole("link", { name: "Ask about Growth" })).toHaveAttribute(
    "href",
    /subject=Podcast%20quote%3A%20Growth/,
  );
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await main.getByRole("button", { name: "Copy address" }).click();
  await expect(main.getByText("Copied")).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    "contact@alphabravomedia.co",
  );
});

import { expect, test, type Locator, type Page } from "@playwright/test";
import worker, { type Env } from "../src/worker";

const form = (page: Page) => page.locator(".quote-form");
async function person(page: Page) {
  await form(page).getByLabel("Your name").fill("Sam Lee");
  await form(page).getByLabel("Your email").fill("sam@example.com");
}

test("a package's key opens the form with it chosen, and the price follows the extras", async ({
  page,
}) => {
  await page.goto("/services/");
  await page.getByRole("link", { name: "Ask about Record & Polish" }).click();
  await expect(page.getByRole("heading", { name: "Get a quote" })).toBeFocused();
  await expect(form(page).getByRole("radio", { name: "Record & Polish" })).toBeChecked();
  const total = form(page).locator(".total");
  await expect(total).toHaveText("From $450 an episode");
  await form(page).getByLabel("How long is the recording?").selectOption("3 hours, $100 more");
  await form(page).getByLabel("Cut out mistakes").check();
  await expect(total).toHaveText("From $850 an episode");
  await expect(form(page).locator(".parts")).toHaveText(
    "Record & Polish $450 + Longer recording $100 + Cut out mistakes $300",
  );
  await form(page).getByRole("radio", { name: "Event photos" }).check();
  await form(page).getByLabel("How many hours?").selectOption("6");
  await expect(total).toHaveText("From $1,150");
});

test("a sent request reaches the server whole and is confirmed", async ({ page }) => {
  let sent: Record<string, string> = {};
  await page.route("/api/quote", async (route) => {
    sent = route.request().postDataJSON();
    await route.fulfill({ status: 204 });
  });
  await page.goto("/services/?need=podcast&pick=Growth#quote");
  await person(page);
  await form(page).getByRole("button", { name: "Send my request" }).click();
  await expect(page.getByRole("heading", { name: "We have your request" })).toBeFocused();
  await expect(form(page).getByText("sam@example.com").first()).toBeVisible();
  expect(sent).toMatchObject({
    name: "Sam Lee",
    email: "sam@example.com",
    subject: "Quote: Podcasts, Growth",
    website: "",
  });
  expect(sent.message).toBe(
    "What you need: Podcasts\nPackage: Growth\nRecording: Up to 2 hours\nName: Sam Lee\nEmail: sam@example.com\nStarting price shown: $750",
  );
  await page.reload();
  await expect(page.getByRole("heading", { name: "We have your request" })).toBeVisible();
  await form(page).getByRole("button", { name: "Change it and send again" }).click();
  await expect(form(page).getByRole("radio", { name: "Podcasts" })).toBeFocused();
  await expect(form(page).getByLabel("Your name")).toHaveValue("Sam Lee");
});

test("wrong answers are named, and focus goes to the first one", async ({ page }) => {
  await page.goto("/services/#quote");
  await form(page).getByLabel("Your email").fill("sam.example.com");
  await form(page).getByRole("button", { name: "Send my request" }).click();
  await expect(form(page).getByText("Choose one, so we know what to price.")).toBeVisible();
  await expect(form(page).getByText("Write your name.")).toBeVisible();
  await expect(form(page).getByText("The @ is missing.")).toBeVisible();
  await expect(form(page).getByRole("radio", { name: "Podcasts" })).toBeFocused();
  await form(page).getByLabel("Your email").fill("sam@gmial.con");
  await expect(form(page).getByText("Did you mean sam@gmail.com?")).toBeVisible();
  await form(page).getByRole("button", { name: "Use it" }).click();
  await expect(form(page).getByLabel("Your email")).toHaveValue("sam@gmail.com");
  await expect(form(page).getByRole("button", { name: "Keep mine" })).toBeHidden();
  await expect(form(page).getByText("Did you mean")).toBeHidden();
  await form(page).getByLabel("Your email").fill("sam@gmial.com");
  await form(page).getByRole("button", { name: "Send my request" }).click();
  await form(page).getByRole("button", { name: "Keep mine" }).click();
  await expect(form(page).getByText("Did you mean")).toBeHidden();
  await form(page).getByLabel("Date").fill("9999-12-31");
  await form(page).getByRole("button", { name: "Send my request" }).click();
  await expect(form(page).getByText("Check the year.")).toBeVisible();
  // A reload doesn't question the same address again.
  await page.reload();
  await form(page).getByRole("button", { name: "Send my request" }).click();
  await expect(form(page).getByText("Check the year.")).toBeVisible();
  await expect(form(page).getByText("Did you mean")).toBeHidden();
});

test("a failed send keeps the answers and offers other ways", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.route("/api/quote", (route) => route.fulfill({ status: 502 }));
  await page.goto("/services/?need=call#quote");
  await person(page);
  await form(page).getByRole("button", { name: "Send my request" }).click();
  await expect(form(page).getByRole("alert")).toContainText("Your answers are still here.");
  await expect(form(page).getByRole("alert")).toBeInViewport({ ratio: 1 });
  await expect(form(page).getByLabel("Your name")).toHaveValue("Sam Lee");
  await expect(form(page).getByRole("link", { name: "Send from your email app" })).toHaveAttribute(
    "href",
    /^mailto:contact@alphabravomedia\.co\?subject=Quote%3A%20Setup%20help&body=What%20you%20need/,
  );
  await form(page).getByRole("button", { name: "Copy my request" }).click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain("Name: Sam Lee");
});

test("answers survive a reload, and Clear can be undone", async ({ page }) => {
  await page.goto("/services/?need=event#quote");
  await person(page);
  await form(page).getByRole("radio", { name: "Videos" }).check();
  await page.reload();
  await expect(form(page).getByLabel("Your name")).toHaveValue("Sam Lee");
  await expect(form(page).getByRole("radio", { name: "Videos" })).toBeChecked();
  await form(page).getByRole("button", { name: "Clear" }).click();
  await expect(form(page).getByLabel("Your name")).toHaveValue("");
  await form(page).getByRole("button", { name: "Undo" }).click();
  await expect(form(page).getByLabel("Your name")).toHaveValue("Sam Lee");
});

test("the server sends only real requests from this site", async () => {
  const letters: unknown[] = [];
  let allowed = true;
  let broken = false;
  const env: Env = {
    ASSETS: { fetch: async () => new Response("page") },
    EMAIL: {
      send: async (letter) => {
        if (broken) throw new Error("down");
        letters.push(letter);
      },
    },
    QUOTE_LIMIT: { limit: async () => ({ success: allowed }) },
  };
  const good = {
    name: "Sam\r\nBcc: x@example.com",
    email: "sam@example.com",
    subject: "Quote: Video",
    message: "One\nTwo",
    website: "",
  };
  const ask = async (body: unknown, origin = "https://alphabravomedia.co") => {
    const text = JSON.stringify(body);
    const request = new Request("https://alphabravomedia.co/api/quote", {
      method: "POST",
      headers: { origin, "content-length": String(text.length) },
      body: text,
    });
    return (await worker.fetch(request, env)).status;
  };

  expect(await ask(good)).toBe(204);
  expect(letters).toEqual([
    {
      from: { email: "website@hub.alphabravomedia.co", name: "Alpha Bravo Media website" },
      to: "contact@alphabravomedia.co",
      replyTo: { email: "sam@example.com", name: "Sam Bcc: x@example.com" },
      subject: "Quote: Video (Sam Bcc: x@example.com)",
      text: "One\nTwo",
    },
  ]);
  expect(await ask({ ...good, website: "spam" })).toBe(204);
  expect(await ask({ ...good, email: "sam@example" })).toBe(400);
  expect(await ask({ ...good, message: "x".repeat(6001) })).toBe(400);
  expect(await ask({ ...good, message: "x".repeat(20_001) })).toBe(413);
  expect(await ask(null)).toBe(400);
  expect(await ask(good, "https://example.com")).toBe(403);
  allowed = false;
  expect(await ask(good)).toBe(429);
  expect(letters).toHaveLength(1);
  allowed = true;
  broken = true;
  expect(await ask(good)).toBe(502);
  const get = (path: string) => worker.fetch(new Request(`https://alphabravomedia.co${path}`), env);
  expect((await get("/api/quote")).status).toBe(405);
  expect(await (await get("/about/")).text()).toBe("page");
});

test("the longest form fits a 320 px screen, and Skip to content shows above the header", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/services/?need=podcast#quote");
  await expect(form(page).getByText("Cut out mistakes")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/services/");
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Skip to content" });
  await expect(skip).toBeFocused();
  await skip.click({ trial: true });
});

test("the Send bar covers neither the chosen package nor a message on a phone", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const top = async () => (await form(page).locator(".send").boundingBox())!.y;
  const bottom = async (part: Locator) => {
    const box = (await part.boundingBox())!;
    return box.y + box.height;
  };
  for (const pick of ["Growth", "Full Service"]) {
    await page.goto(`/services/?need=podcast&pick=${encodeURIComponent(pick)}#quote`);
    const pack = form(page).locator(".picks label").filter({ hasText: pick }).first();
    await expect(async () => expect(await bottom(pack)).toBeLessThanOrEqual(await top())).toPass();
  }
  await form(page).getByLabel("Your name").fill("Sam");
  await form(page).getByLabel("Your email").fill("sam@gmial.com");
  await form(page).getByLabel("Your email").press("Enter");
  const keep = form(page).getByRole("button", { name: "Keep mine" });
  await expect(async () => expect(await bottom(keep)).toBeLessThanOrEqual(await top())).toPass();
});

test("a quote link from another page moves the keyboard to the form", async ({ page }) => {
  await page.goto("/");
  await page.locator("a[href='/services/#quote']:visible").first().click();
  await page.waitForURL("**/services/#quote", { waitUntil: "load" });
  await expect(page.getByRole("heading", { name: "Get a quote" })).toBeFocused();
});

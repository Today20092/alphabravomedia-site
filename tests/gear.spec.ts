import { readdirSync, readFileSync } from "node:fs";
import { load } from "cheerio";
import { expect, test } from "@playwright/test";

const files = readdirSync("src/content/gear").filter((file) => file.endsWith(".md"));
const built = (path: string) => load(readFileSync(`dist/${path}/index.html`, "utf8"));

test("every piece of gear is listed once, and its own page has the right paid link", () => {
  const $ = built("gear");
  for (const file of files) {
    const id = file.slice(0, -3).toLowerCase();
    const source = readFileSync(`src/content/gear/${file}`, "utf8");
    const status = source.match(/^status:\s*"?(\w+)/m)?.[1] ?? "recommended";
    const group = $(`[data-group] a[href="/gear/${id}/"]`).closest("[data-group]").find("h3");
    expect(group.map((_, title) => $(title).text()).get(), id).toEqual([
      { current: "In my kit", recommended: "Other options", considering: "On my wishlist" }[status],
    ]);

    const page = built(`gear/${id}`);
    const buy = page(`main a[href="${source.match(/^amazonLink:\s*"([^"]+)"/m)![1]}"]`);
    expect(buy.attr("rel"), id).toBe("sponsored");
    expect(page("header.unit").text(), id).toContain(
      "As an Amazon Associate I earn from qualifying purchases",
    );
  }
  expect($("[data-group] li").length).toBe(files.length);
  expect($("main").text()).toContain("As an Amazon Associate I earn from qualifying purchases");
});

test("choosing a kit shows it, by mouse and keyboard", async ({ page }) => {
  await page.goto("/gear/");
  const shown = page.locator("[data-kit]:visible");
  for (const [name, pieces] of [
    ["Vlogs", 3],
    ["Indoor video", 4],
    ["Portraits", 2],
    ["Events", 3],
  ] as const) {
    await page.getByRole("radio", { name }).click();
    await expect(shown).toHaveCount(1);
    await expect(shown.getByRole("link")).toHaveCount(pieces);
  }
  await page.keyboard.press("ArrowLeft");
  await expect(shown).toHaveAttribute("data-kit", "portraits");
});

test("search and category work together, and one button clears them", async ({ page }) => {
  await page.goto("/gear/");
  const items = page.locator("[data-words]:visible");
  const count = page.getByRole("status");
  await page.getByLabel("Search gear").fill("usb-c");
  const matches = await items.count();
  expect(matches).toBeGreaterThan(1);
  await page.getByRole("radio", { name: "Audio" }).click();
  expect(await items.count()).toBeLessThan(matches);
  await expect(count).toHaveText(
    new RegExp(`^${await items.count()} of ${files.length} pieces match$`),
  );
  await page.getByLabel("Search gear").fill("no such thing");
  await expect(items).toHaveCount(0);
  await page.getByRole("button", { name: "Clear the search" }).click();
  await expect(items).toHaveCount(files.length);
  await expect(page.getByLabel("Search gear")).toBeFocused();
});

test("without JavaScript all gear is listed and the kits still work", async ({ browser }) => {
  const page = await (await browser.newContext({ javaScriptEnabled: false })).newPage();
  await page.goto("http://localhost:4340/gear/");
  await expect(page.locator("[data-words]:visible")).toHaveCount(files.length);
  await expect(page.getByLabel("Search gear")).toBeHidden();
  await page.getByRole("radio", { name: "Portraits" }).click();
  await expect(page.locator("[data-kit]:visible").getByRole("link")).toHaveCount(2);
});

import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

const read = (file: string) => JSON.parse(readFileSync(`src/data/${file}`, "utf8"));
const saved: { id: string; title: string }[] = read("videos.json");

test("the featured video comes first, then every other video once, newest first", async ({
  page,
}) => {
  await page.goto("/videos/");
  const featured = read("video-picks.json").featured || saved[0].id;
  const shown = await page
    .locator("[data-video]")
    .evaluateAll((links) => links.map((link) => (link as HTMLElement).dataset.video));
  expect(shown).toEqual([featured, ...saved.map(({ id }) => id).filter((id) => id !== featured)]);
});

test("YouTube's player loads only after play, and gets the focus", async ({ page }) => {
  const player: string[] = [];
  page.on("request", (request) => {
    if (/youtube(-nocookie)?\.com/.test(request.url())) player.push(request.url());
  });
  await page.route(/youtube|ytimg/, (route) => route.abort()); // thumbnails fail too
  await page.goto("/videos/");
  const play = page.getByRole("link", { name: `Play video: ${saved[1].title}`, exact: true });
  await play.scrollIntoViewIfNeeded();
  expect(player).toEqual([]);
  await play.focus();
  await page.keyboard.press("Enter");
  const frame = page.locator("iframe");
  await expect(frame).toBeFocused();
  await expect(frame).toHaveAttribute("title", saved[1].title);
  expect(player[0]).toContain("https://www.youtube-nocookie.com/embed/");
});

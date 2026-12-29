import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { isFullLength, mergeVideos } from "../scripts/refresh-videos.mjs";

const entry = (id: string, title: string, day: string) =>
  `<entry><yt:videoId>${id}</yt:videoId><title>${title}</title><published>${day}T10:00:00+00:00</published></entry>`;
const feed = (...entries: string[]) =>
  `<?xml version="1.0"?><feed xmlns:yt="y"><title>Channel</title>${entries.join("")}</feed>`;
const saved = [{ id: "oldvideo001", title: "Old title", published: "2026-01-01" }];

test("a new full-length video is added first and a Short is left out", async () => {
  const xml = feed(
    entry("newvideo001", "Cats &amp; LUTs", "2026-02-02"),
    entry("short000001", "Short", "2026-02-03"),
  );
  expect(await mergeVideos(saved, xml, async (id: string) => id === "newvideo001")).toEqual([
    { id: "newvideo001", title: "Cats & LUTs", published: "2026-02-02" },
    ...saved,
  ]);
});

test("a changed title is updated, and the same feed changes nothing", async () => {
  const xml = feed(entry("oldvideo001", "New title", "2026-01-01"));
  const updated = await mergeVideos(saved, xml, async () => false);
  expect(updated).toEqual([{ ...saved[0], title: "New title" }]);
  expect(await mergeVideos(updated, xml, async () => false)).toEqual(updated);
});

test("an unexpected feed stops the refresh", async () => {
  for (const xml of [
    "",
    "<html>Sorry</html>",
    feed(),
    feed(entry("badid", "Title", "2026-01-01")),
  ]) {
    await expect(mergeVideos(saved, xml, async () => true)).rejects.toThrow("YouTube feed");
  }
});

test("only a redirect to the video's own watch page counts as full length", async () => {
  const answer = (status: number, location?: string) => async () =>
    new Response(null, { status, headers: location ? { location } : {} });
  const id = "newvideo001";
  expect(await isFullLength(id, answer(303, `https://www.youtube.com/watch?v=${id}`))).toBe(true);
  expect(await isFullLength(id, answer(200))).toBe(false);
  expect(await isFullLength(id, answer(429))).toBe(false);
  expect(await isFullLength(id, answer(302, "https://consent.youtube.com/m"))).toBe(false);
  expect(
    await isFullLength(id, async () => {
      throw new Error("offline");
    }),
  ).toBe(false);
});

test("every picked video is in the saved list", () => {
  const read = (file: string) => JSON.parse(readFileSync(`src/data/${file}`, "utf8"));
  const ids = read("videos.json").map((video: { id: string }) => video.id);
  const picks = read("video-picks.json");
  expect(ids).toEqual(
    expect.arrayContaining([picks.featured, ...Object.values(picks.tools)].filter(Boolean)),
  );
});

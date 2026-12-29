import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { load } from "cheerio";
import { pages, resolves } from "./built-site";

test("every internal link and file leads somewhere", () => {
  const broken: string[] = [];
  for (const page of pages) {
    const $ = load(
      readFileSync(page.endsWith(".html") ? `dist${page}` : `dist${page}index.html`, "utf8"),
    );
    $("a[href], link[rel=stylesheet][href], img[src], script[src]").each((_, el) => {
      const raw = $(el).attr("href") ?? $(el).attr("src")!;
      const url = new URL(raw, `https://alphabravomedia.co${page}`);
      if (url.host !== "alphabravomedia.co" || !url.protocol.startsWith("http")) return;
      if (!resolves(url.pathname)) broken.push(`${page} -> ${raw}`);
      if (
        raw.startsWith("#") &&
        raw.length > 1 &&
        !$(`[id="${decodeURIComponent(raw.slice(1))}"]`).length
      )
        broken.push(`${page} -> missing section ${raw}`);
    });
  }
  expect(broken).toEqual([]);
});

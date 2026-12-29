import { existsSync, readFileSync } from "node:fs";

const sitemap = readFileSync("dist/sitemap-0.xml", "utf8");
/** Every public page, from the built sitemap, plus the 404 page. */
export const pages = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)]
  .map((m) => new URL(m[1]).pathname)
  .concat("/404.html");

const redirects = new Set(
  readFileSync("dist/_redirects", "utf8")
    .split("\n")
    .map((l) => l.trim().split(/\s+/)[0])
    .filter((p) => p.startsWith("/")),
);
/** True when Cloudflare would answer this path with a file or a listed redirect. */
export const resolves = (path: string) => {
  const p = decodeURIComponent(path);
  return (
    redirects.has(p) ||
    redirects.has(p.replace(/\/$/, "")) ||
    [p, `${p}.html`, `${p.replace(/\/$/, "")}/index.html`].some(
      (f) => f !== "/" && existsSync(`dist${f}`) && /\.\w+$/.test(f),
    )
  );
};

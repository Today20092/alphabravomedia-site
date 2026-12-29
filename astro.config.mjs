// @ts-check
import { defineConfig, fontProviders } from "astro/config";
import { readFileSync } from "node:fs";

import pagefind from "astro-pagefind";
import sitemap from "@astrojs/sitemap";
import compress from "@playform/compress";
import icon from "astro-icon";
import mdx from "@astrojs/mdx";
import seo from "brixon-seo";

// https://astro.build/config
export default defineConfig({
  site: "https://alphabravomedia.co/",
  output: "static",
  // Astro 7 defaults to "jsx" whitespace; keep the v6 HTML rules that .oxfmtrc.json formats for.
  compressHTML: true,
  // Cloudflare serves these redirects; expose the same destinations to SEO validation.
  redirects: Object.fromEntries(
    readFileSync(new URL("./public/_redirects", import.meta.url), "utf8")
      .trim()
      .split("\n")
      .map((line) => line.trim().split(/\s+/))
      .filter(([from]) => !from.endsWith("/"))
      .map(([from, to]) => [from, to]),
  ),
  // Styles are small, so they go in the page: the first paint waits for no second request.
  build: { redirects: false, inlineStylesheets: "always" },
  // Downloaded at build time and served from this site.
  fonts: [
    {
      provider: fontProviders.fontsource(),
      name: "Barlow",
      cssVariable: "--font-barlow",
      weights: [400, 600],
      styles: ["normal"],
      subsets: ["latin"],
    },
    {
      provider: fontProviders.fontsource(),
      name: "Barlow Semi Condensed",
      cssVariable: "--font-barlow-semi-condensed",
      weights: [700],
      styles: ["normal"],
      subsets: ["latin"],
    },
  ],
  integrations: [
    mdx(),
    pagefind(),
    sitemap({ filter: (page) => !["/404", "/404/"].includes(new URL(page).pathname) }),
    compress(),
    icon({
      include: {
        mdi: ["*"],
        "simple-icons": ["*"],
      },
    }),
    seo(),
  ],
  markdown: {
    syntaxHighlight: false,
  },
  vite: {
    server: {
      allowedHosts: ["desktop-ayoub.cuttlefish-coho.ts.net"],
    },
  },
});

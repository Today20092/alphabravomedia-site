import { defineCollection, reference } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

// Blog collection - YouTube tutorials, reviews, etc.
const blog = defineCollection({
  loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/blog" }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      pubDate: z.coerce.date(),
      description: z.string(),
      youtubeId: z.string().optional(),
      tool: reference("tools").optional(),
      tags: z.array(z.string()).default([]),
      image: image().optional(),
    }),
});

// Gear collection - Equipment recommendations
const gear = defineCollection({
  loader: glob({ pattern: "*.md", base: "./src/content/gear" }),
  schema: z.object({
    title: z.string(),
    // Full link with this site's tracking ID, so Amazon's reports show what the site sells
    amazonLink: z.string().regex(/^https:\/\/www\.amazon\.com\/dp\/[A-Z0-9]{10}\?tag=abmsite-20$/),
    imageUrl: z.string(),
    category: z.string(),
    specs: z.string().optional(),
    status: z.enum(["current", "recommended", "considering"]).default("recommended"),
    note: z.string().optional(),
  }),
});

// Tools - one file per tool. The file name is its address under /tools/.
const tools = defineCollection({
  loader: glob({ pattern: "*.md", base: "./src/content/tools" }),
  schema: z.object({
    order: z.number(),
    name: z.string(),
    job: z.string(), // What the visitor wants to do, such as "Check my exposure"
    summary: z.string(),
    level: z.enum(["headline", "smaller", "early"]),
    plate: z.enum(["blue", "green", "red"]).optional(),
    runs: z.string(),
    action: z.object({ label: z.string(), href: z.string().url() }),
    source: z.string().url(),
    license: z.string().optional(),
    steps: z.array(z.object({ title: z.string(), text: z.string() })).default([]),
  }),
});

// Legal collection - Terms of Service, Privacy Policy, etc.
const legal = defineCollection({
  loader: glob({ pattern: "*.mdx", base: "./src/content/legal" }),
  schema: z.object({
    title: z.string(),
  }),
});

export const collections = { blog, gear, tools, legal };

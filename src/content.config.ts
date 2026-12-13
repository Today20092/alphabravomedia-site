import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Blog collection - YouTube tutorials, reviews, etc.
const blog = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/blog' }),
  schema: ({ image }) => z.object({
    title: z.string(),
    pubDate: z.coerce.date(),
    description: z.string(),
    youtubeId: z.string().optional(),
    tags: z.array(z.string()).default([]),
    image: image().optional(),
  }),
});

// Gear collection - Equipment recommendations
const gear = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/gear' }),
  schema: z.object({
    title: z.string(),
    amazonLink: z.string().url(),
    imageUrl: z.string(),
    category: z.string(),
    specs: z.string().optional(),
    status: z.enum(['current', 'recommended', 'considering']).default('recommended'),
    note: z.string().optional(),
  }),
});

// Legal collection - Terms of Service, Privacy Policy, etc.
const legal = defineCollection({
  loader: glob({ pattern: '*.mdx', base: './src/content/legal' }),
  schema: z.object({
    title: z.string(),
  }),
});

export const collections = { blog, gear, legal };

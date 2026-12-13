# Alpha Bravo Media website

The site at https://alphabravomedia.co: video guides, tools and equipment notes. Built with Astro, Tailwind CSS v4 and shadcn components.

## Run it

```bash
pnpm install
pnpm dev        # local site at http://localhost:4321
pnpm check      # build, then test the built site
```

The first `pnpm check` on a computer also needs `pnpm exec playwright install chromium`.

## Add content

`pnpm new` asks a few questions and creates the file. You can also add files by hand:

| Content | Where | Fields |
| --- | --- | --- |
| Article | `src/content/blog/<name>/index.mdx` | `title`, `pubDate`, `description`; optional `youtubeId`, `tags`, `image` |
| Gear | `src/content/gear/<name>.md` | `title`, `amazonLink`, `imageUrl`, `category`; optional `specs`, `status`, `note` |
| Privacy and terms | `src/content/legal/` | `title` |

The exact rules are in [`src/content.config.ts`](src/content.config.ts). Contact details and social links are in [`src/site-config.ts`](src/site-config.ts).

When an address changes or a page goes away, add a line to [`public/_redirects`](public/_redirects).

## Publish

Cloudflare builds and publishes `master` after every merge. See [the Git workflow](docs/branch-workflow.md).

[Website analytics](docs/website-analytics.md) explains visitor statistics and search setup.

# Alpha Bravo Media website

The site at https://alphabravomedia.co: what Alpha Bravo Media does for customers and what it costs, plus the free video tools, guides, videos and gear notes. Built with Astro and plain CSS.

## Run it

```bash
pnpm install
pnpm dev        # local site at http://localhost:4321
pnpm check      # format, lint, types, build, test the built site, deploy dry run
pnpm format     # fix formatting
```

The first `pnpm check` on a computer also needs `pnpm exec playwright install chromium`.

## Add content

`pnpm new` asks a few questions and creates the file. You can also add files by hand:

| Content           | Where                               | Fields                                                                                                                        |
| ----------------- | ----------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Article           | `src/content/blog/<name>/index.mdx` | `title`, `pubDate`, `description`; optional `youtubeId`, `tool` (the name of a file in `src/content/tools/`), `tags`, `image` |
| Tool              | `src/content/tools/<name>.md`       | `order`, `name`, `job`, `summary`, `level`, `runs`, `action`, `source`; optional `plate`, `license`, `steps`                  |
| Gear              | `src/content/gear/<name>.md`        | `title`, `amazonLink`, `imageUrl`, `category`; optional `specs`, `status`, `note`                                             |
| Privacy and terms | `src/content/legal/`                | `title`                                                                                                                       |

The exact rules are in [`src/content.config.ts`](src/content.config.ts). Contact details and social links are in [`src/site-config.ts`](src/site-config.ts).

### Videos

[`src/data/videos.json`](src/data/videos.json) lists the channel's full-length videos. A [scheduled job](.github/workflows/refresh-videos.yml) checks YouTube every six hours, adds new videos, updates changed titles and leaves Shorts out. Don't edit the list by hand. It only sees the 15 latest uploads, and it never removes a video: if you delete one on YouTube, delete it from the list too.

Choose videos here; the job never changes these:

- Featured video and each tool's video: [`src/data/video-picks.json`](src/data/video-picks.json). Leave `featured` empty to show the newest video
- A guide's video: `youtubeId` at the top of that guide

When an address changes or a page goes away, add a line to [`public/_redirects`](public/_redirects).

## Publish

Cloudflare builds and publishes `master` after every merge. See [the Git workflow](docs/branch-workflow.md).

[Website analytics](docs/website-analytics.md) explains visitor statistics and search setup.

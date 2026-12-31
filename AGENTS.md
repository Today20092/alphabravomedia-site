- static site, pushes to github, deploys to alphabravomedia.co through Cloudflare Workers Builds (`wrangler.jsonc`, a Worker that serves the finished files; its only code, `src/worker.ts`, emails the quote form), not Cloudflare Pages.
- uses astro and plain CSS (the Control Rack design system).

## Building pages

Before changing anything visitors see, read [the design system](docs/design-system.md). Before adding or moving files, read [the site structure](docs/site-structure.md).

## Git workflow

For branches, worktrees, pull requests or merging, read [the Git workflow](docs/branch-workflow.md).

## Agent skills

### Issue tracker

Issues and specs live in GitHub Issues on `Today20092/alphabravomedia-site`. See `docs/agents/issue-tracker.md`.

### Triage labels

The five default labels, used as-is. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: `GLOSSARY.md` at the repo root, ADRs in `docs/adr/`. See `docs/agents/domain.md`.

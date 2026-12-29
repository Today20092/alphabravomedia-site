# Site structure

A page picks a layout and lists its sections. Read this before adding or moving files.

| Folder                 | What goes there                                                                                                   |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `src/pages/`           | One file per address: metadata and the list of faceplates                                                         |
| `src/layouts/`         | `SiteLayout` is the page frame: metadata, theme, header, footer, search                                           |
| `src/components/rack/` | Control Rack pieces. `SiteHeader`, `SiteFooter` and `SiteSearch` belong to the layout; the rest are used by pages |
| `src/components/`      | `Seo`: search and sharing metadata                                                                                |
| `src/icons/`           | Our own SVG icons, used as `<Icon name="logo" />`                                                                 |
| `src/styles/rack/`     | Tokens and shared parts. See [the design system](design-system.md)                                                |
| `src/content/`         | Guides, gear and legal text                                                                                       |
| `src/assets/`          | Pictures a page uses that belong to no guide                                                                      |
| `src/data/`            | Lists that pages read, such as videos and tools                                                                   |
| `src/lib/`             | Code several pages share, such as which video is featured                                                         |
| `public/downloads/`    | Files the downloads page offers. YouTube descriptions link to that page's section ids, so keep them               |
| `scripts/`             | Checks and jobs run by hand or by GitHub                                                                          |
| `tests/`               | Browser tests of the finished site                                                                                |

## Rules

- Pages import layouts and components. Layouts import components. Components never import pages or layouts.
- Keep markup in the page until a second place needs it, or it has its own script. Then make a component.
- A component's styles go in its own `<style>`. A style goes in `rack.css` only when several components share it.
- Facts shown on more than one page live once, in `src/data/`, `src/content/` or `src/site-config.ts`.
- A page appears in search only when its main content has `data-pagefind-body`.
- Adding or removing an address changes `routes.lock.json`. Build, check the difference, then copy `.seo-report/routes.lock.json` over it.

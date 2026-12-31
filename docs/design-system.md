# Control Rack design system

The site looks like a rack of studio equipment: each section is a metal faceplate, and controls are physical keys and switches. Read this before changing anything visitors see.

## Tokens

Every color, text size, space and corner lives in [`src/styles/rack/tokens.css`](../src/styles/rack/tokens.css). Each color that depends on the theme has its light and dark value in one `light-dark()`. `pnpm check:colors` rejects raw colors anywhere else.

| Use                                         | Token                                                                                |
| ------------------------------------------- | ------------------------------------------------------------------------------------ |
| Page behind the faceplates                  | `--room`                                                                             |
| Faceplate, and a recessed area on it        | `--metal`, `--metal-low`                                                             |
| Text, and quieter text                      | `--ink`, `--soft`                                                                    |
| Hover surface and top edge                  | `--lip`                                                                              |
| The one highlight color                     | `--amber` with `--key-ink` text                                                      |
| Gap between faceplates, padding inside them | `--gap-rack`, `--pad-unit-block`, `--pad-unit-inline`                                |
| Text sizes                                  | `--text-small`, `--text-body`, `--text-large`, `--text-h3`, `--text-h2`, `--text-h1` |
| Corners                                     | `--radius`, `--radius-large`                                                         |

Write components with `--ink`, `--soft`, `--metal` and `--lip`. Inside a colored faceplate those switch by themselves, so the same component works on every plate.

## Parts

Shared parts are classes in [`src/styles/rack/rack.css`](../src/styles/rack/rack.css):

| Class                                | Use                                                                                                          |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------ |
| `unit`                               | A faceplate. One per page section. Add `bare` to leave out the screws                                        |
| `blue`, `green`, `red`, `dark-plate` | Colored faceplate. Blue is exposure, green is audio, red is archiving, dark is page titles and video         |
| `page-head`                          | The title faceplate at the top of a page                                                                     |
| `key`                                | A button or a link that acts like one. Add `main` for the single most important action on the page           |
| `keys`                               | A row of keys                                                                                                |
| `float`                              | With `keys`, last in a long section: stays at the bottom of a phone screen until that section ends           |
| `screen`                             | A picture in a monitor frame                                                                                 |
| `slots`                              | A grid of linked cards                                                                                       |
| `panel`                              | A recessed area for a small demo, with its note in `<small>`                                                 |
| `modes`                              | A choice between a few options, as joined keys. Add `loose` if they need more than one row on a phone        |
| `fader`                              | A labelled slider with its value in words                                                                    |
| `lamp`                               | Status light with its status in words. Add `waiting` for an early tool                                       |
| `video-rows`                         | A list of videos. On phones each is a row: small picture, then title. Add `lead` to an item that stays large |
| `prose`                              | Long reading text: guides and legal pages                                                                    |
| `visually-hidden`                    | Text only for screen readers                                                                                 |

`<ExposureDemo>` is the false color demo: a whole faceplate, with a slot for the text and one for the action.

`<QuoteForm />` is the quote form on the services page. `quoteLink("podcast", "Growth")` from `src/data/services.ts` opens it with those choices made. `src/worker.ts` emails the answers to us; its sender is on `hub.alphabravomedia.co`, because Cloudflare Email Sending on the main domain would break our Fastmail mail. `astro preview` has no Worker: run `pnpm wrangler dev` after a build to try the form.

`<GearCard item />` is a piece of gear that links to its page.

`<GuideList limit except />` lists the guides, newest first. `GuideContents`, `SectionLinks` and `ImageViewer` add the reading tools to a guide; `<Gallery images />` is for pictures inside one.

`<Video id title />` from `src/components/rack/Video.astro` shows a YouTube video that loads only when pressed.

Use native elements: `<button>`, `<a>`, `<input type="range">`, `<input type="checkbox">`, `<dialog>`, `<details>`.

## Themes

The theme follows the device. The header switch saves `light` or `dark` as `abm-theme` in the browser and sets `data-theme` on `<html>`. Don't write `.dark` rules or `prefers-color-scheme` queries: add a `light-dark()` token.

## Fonts

Barlow (400, 600) for text and Barlow Semi Condensed (700) for headings. Astro downloads them at build time and serves them from this site; see `fonts` in `astro.config.mjs`. Other weights aren't loaded.

## Rules

- Links inside sentences are underlined. The current menu item is filled and underlined.
- Touch targets are at least 44 px high for main controls.
- Animation goes inside `@media (prefers-reduced-motion: no-preference)`.
- Anything that shows its state only with a background needs an outline in `@media (forced-colors: active)`.

# Cameron Getty — Portfolio

A static Astro rebuild of the [current portfolio](https://camerongetty.com/). The homepage, Information panel, and six project routes share one layout. Astro generates HTML and responsive WebP images at build time, so the host only needs to serve files.

## Run locally

Use Node.js 22.23.4 or newer and npm 9.6.5 or newer. In PowerShell on Windows, use `npm.cmd` if your setup blocks the `npm.ps1` shim.

```sh
npm ci
npm run dev
npm run check
npm run build
npm run preview
```

The development server prints its local address, normally http://localhost:4321. Use the preview command after building to review the production output.

### Browser tests

Run `npx playwright install chromium` once to download the test browser, then run `npm test`. Playwright builds and serves the portfolio locally. It checks drawer navigation and media interactions on desktop and mobile, plus footer placement and page navigation on mobile, tablet, and desktop. Run `npm test -- --ui` to watch and rerun individual tests.

The Portfolio checks workflow runs Astro and Playwright checks on pull requests and pushes to `master`. Failed browser tests save traces in the workflow artifacts. Cloudflare Pages handles deployments separately.

The Latin WOFF2 subsets in `src/assets/fonts` derive from the full Inter and Source Serif 4 files in the same folder. The serif subset uses the internal name Studio Serif 4 to respect Adobe’s reserved font name. Keep each subset’s character coverage in sync with its `unicode-range` in `src/styles/site.css` when regenerating it.

## Edit the portfolio

- `src/content/projects/` contains one MDX file per project. The fields between the opening and closing `---` lines hold the route, list position, title, client, SEO description, year, cover, and gallery details. Add concise descriptions for cover and gallery images; blank descriptions fail content validation. Use the optional `socialCover` field for a 1200 × 630 px crop when the cover doesn’t suit link previews. The writing below those fields is ordinary Markdown.
- Work lives at `/`. Set `section: experiments` on an MDX entry to list it at `/experiments/` and open its drawer under `/experiments/<slug>/`. Project order is unique within each section.
- Use Markdown headings such as `## Overview`, `## My Role`, `## Creative Approach`, and `## Outcome` as copy becomes available. Optional `role`, `scope`, `deliverables`, `process`, and `credits` fields support expanded case studies. Keep each statement or credit tied to the original portfolio or owner-approved material.
- `src/content/site/information.mdx` holds the bio and contact links. Photography lives in `src/content/images/`.
- Every project has a credits block with client, role, and year. Add collaborators to its MDX frontmatter using `credits` entries with a `role` and a list of `names`. Existing gallery bylines are also shown in the credits block.
- `src/styles/site.css` holds the type, spacing, and color tokens. `src/components/` and `src/layouts/` hold the shared presentation.
- The original grid is the backdrop on project and Information routes. Every panel has a normal link and a static URL, so links and direct navigation still work without JavaScript. Small browser scripts handle keyboard focus, Escape, slideshow controls, and Brooklyn time.

## Reference and deployment

See the [visual audit](VISUAL-AUDIT.md) and [development roadmap](ROADMAP.md). The site uses self-hosted Inter and Source Serif 4 Italic. Their webfonts and licenses live in `src/assets/fonts/`.

### Project media

Photography and posters are built from `src/content/images/`. Japan TV, How-To, and Guest Favorites use same-origin MP4 files in `public/media/`. The original Cargo downloads are backed up locally in the Git-ignored `.media-originals/` folder.

For new films, export H.264 MP4 with AAC audio and enable fast start so playback can begin before the entire file downloads. Keep each file below the [Cloudflare Pages asset limit](https://developers.cloudflare.com/pages/platform/limits/#file-size) of 25 MiB and reference it in the project MDX with a `/media/` URL. Put WebVTT tracks under the same path. The World is Meant to Meet and the four Experiences films still use privacy-enhanced YouTube embeds pending source files. Use `https://www.youtube-nocookie.com/embed/VIDEO_ID` for those entries.

### Deploy to Cloudflare Pages

The site is static and needs no server adapter. To publish it with automatic deploys from GitHub:

1. In Cloudflare, open **Workers & Pages** and create a **Pages** application connected to the `cjgetty/ad-portfolio` GitHub repository.
2. Set the production branch to `master`, framework preset to **Astro**, build command to `npm run build`, and build output directory to `dist`.
3. Keep the root directory as `/`. The `.node-version` file pins the build to Node.js 22.23.4.
4. Deploy and verify the generated `*.pages.dev` address before connecting a custom domain.

The `site` URL in `astro.config.mjs` is used for canonical and social metadata, `sitemap.xml`, and `robots.txt`. It currently points to `https://camerongetty.com`; update it only if the intended production domain changes. Connecting a custom domain requires a separate DNS change—do that only after the Pages deployment is verified and you're ready to switch traffic.

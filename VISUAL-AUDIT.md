# Visual audit

Reference reviewed on December 12, 2026. The live site is a Cargo portfolio. The reference routes are the homepage, Information, and the six projects linked from the grid.

## Homepage

- White canvas, near-black text, and no ornamental borders around the work.
- At approximately 1264 CSS pixels, the outer gutter is 31 px and the column gap is 42 px. The first row starts around 99 px from the top.
- The left stack holds 01, 05, and 06. The right stack holds 02, 03, and 04. Cargo configures a single column on mobile.
- Image proportions vary with the work. Captions use small type beneath each image, with a two-digit index and the title and client on the same line.
- Cameron Getty and Information sit at opposite ends of the header. A Brooklyn date and time label sits in the desktop footer.

## Typography and panels

- The original uses Diatype Variable for interface and body copy, and Arizona Mix Variable for larger italic campaign lines. Desktop header text is about 13.5 px and captions about 12.4 px.
- Clicking a project opens a scrollable panel along the right edge. On the Japan TV reference, it begins roughly 26% across the viewport. A white veil softens the visible homepage behind it.
- Campaign projects lead with a centered campaign line and a gallery. Overview and Outcome sit in the right half of the panel below the media. The footer pairs Return to Projects with the project date.
- WIRED groups imagery by commission and pairs each gallery with the original story link and credit.
- Information uses a full-width translucent overlay with a narrow bio and contact block on the left and an overlapping monochrome portrait composition on the right.

## Parity checks

Compare image order and crops, typography, caption and gutter spacing, mobile stacking, panel close and back behavior, galleries, and the Brooklyn footer clock against the [live portfolio](https://camerongetty.com/).

## Mobile comparison and media checks

- At a 390 × 844 CSS pixel viewport, both homepages stack the projects in order from 01 through 06. The first image begins approximately 28 px from the left and 95 px from the top in both builds. The local tab order follows the mobile stack.
- On mobile, Information puts the bio above a portrait that occupies about 72% of the content width. Project panels leave a narrow strip of homepage visible on the left. Campaign lines use an approximately 43 px italic face at this width.
- Japan TV uses a single-column video grid. The World is Meant to Meet uses one full-width embed, and Experiences stacks four full-width embeds. How-To uses two columns for the first pair and three for the remaining six. Guest Favorites stacks three landscape films.
- WIRED uses two tall slideshows followed by three sets of aspect-ratio-aligned rows. All 30 gallery images loaded, and both slideshows cycled through their full image sets.
- All 14 file-based films and five YouTube embeds played and advanced. How-To’s Live Like Royalty and Guest Favorites’ Best in Snow needed the playable Cargo URLs exposed by the live players.
- The Inter trial matches the live navigation and body sizes at 1280 and 390 CSS pixels (13.48 and 16.38 px) and the caption sizes (12.44 and 15.12 px). Campaign quotes are about 35.2 and 42.84 px at those widths.
- Japan TV matches the live line breaks with one line per language at 1280 CSS pixels, and three Japanese lines and four English lines at 390 CSS pixels. A narrower measure for the English quote on mobile lets Source Serif 4 Italic reach the same breaks through natural wrapping.
- Paragraphs use 1.5 line height for reading, compared with 1.2 on the original site. The navigation, captions, and campaign quotes keep the tighter 1.2 line height.
- The homepage, Information, and all six project routes were checked at 320 CSS pixels at default sizing, with the root text size doubled, and with WCAG text-spacing overrides. The page and project panels had no horizontal overflow in those checks.

# Development roadmap

## 1. Current-site reproduction

- [x] Audit the original homepage, Information, and six public project routes.
- [x] Set up Astro static output, TypeScript, custom CSS, MDX, and a dependency lockfile.
- [x] Reproduce the project grid, panels, campaign copy, gallery order, and published credits. Preserve linked project paths.
- [x] Migrate original photography and generate responsive WebP variants.
- [x] Check the static build, desktop homepage, narrow local viewport, direct routes, Escape to close, Japan TV playback, and WIRED slideshow controls.
- [x] Adopt self-hosted Inter for navigation, body text, and captions, and Source Serif 4 Italic for campaign quotes.
- [x] Match Japan TV's desktop and mobile quote line breaks to the live site at the reference viewport widths.
- [x] Compare the live and local layouts at a 390 px browser viewport, reconcile gallery sizing and spacing, and verify mobile keyboard order.
- [x] Check all five WIRED photo galleries and confirm playback starts and advances for all 14 file-based films and five YouTube embeds.
- [x] Review screen reader navigation and add descriptions for the WIRED gallery images.
- [ ] Obtain and review accurate captions for project videos.
- [x] Back up the Cargo films and prepare same-origin MP4s for Japan TV, How-To, and Guest Favorites.
- [ ] Obtain source files for the World Cup spot and four Experiences films and replace their YouTube embeds.
- [ ] With approval, publish the migrated media and verify playback on the live site before retiring Cargo.

## 2. Case-study expansion

- [ ] Collect detailed, approved collaborator names and roles for Japan TV, How-To, and Guest Favorites. Confirm film-specific credits where teams differ. [Carlos Perez’s How-To Japan page](https://www.carlospereznewwork.com/project/japan-winter) is a starting point for the Japan films.

- [ ] Collect owner-approved responsibilities, creative decisions, deliverables, process imagery, credits, and outcome wording for each project.
- [ ] Add the approved material using the existing MDX structure. Review one case study before extending the format across the portfolio.

## 3. Design engineering and hosting

- [x] Give design engineering work its own Experiments index and reuse the shared drawer for experiment case studies.
- [x] Add Design to Work and self-host the original gallery images and motion clips.
- [ ] Connect the owner’s GitHub repository when a remote is provided.
- [ ] With explicit approval, configure the Cloudflare build and preview. Obtain explicit approval before production deployment or DNS changes.

import { expect, test } from '@playwright/test';

test('Japan TV autoplays the viewport-appropriate opening film with subtitles', async ({ page }) => {
  await page.goto('/airbnb-japan-tv/');
  const film = page.locator('.panel video[data-autoplay]');
  const mobile = await page.evaluate(() => matchMedia('(max-width: 700px)').matches);
  await expect(film).toHaveAttribute('src', mobile ? '/media/japan-tv-01-mobile.mp4' : '/media/japan-tv-01.mp4');
  await expect(film.locator('track[default]')).toHaveAttribute('srclang', 'en');
  await expect.poll(() => film.evaluate((video: HTMLVideoElement) => video.currentTime)).toBeGreaterThan(0);
  expect(await film.evaluate((video: HTMLVideoElement) => video.videoHeight)).toBe(mobile ? 720 : 1080);
});

for (const [slug, poster] of [['how-to', 'poster-how-to-0-0'], ['guest-favorites', 'poster-guest-favorites-0-0']]) {
  test(`${slug} loads its opening poster before the Work backdrop`, async ({ page }) => {
    let releasePoster!: () => void;
    const holdPoster = new Promise<void>((resolve) => { releasePoster = resolve; });
    const posterUrl = new RegExp(`/_astro/${poster}\\.`);
    await page.route(posterUrl, async (route) => {
      await holdPoster;
      await route.continue();
    });
    const backdropRequest = page.waitForRequest(/\/_astro\/cover-1\./);
    const firstRequest = page.waitForRequest(posterUrl);
    try {
      await page.goto(`/${slug}/`, { waitUntil: 'domcontentloaded' });
      await firstRequest;
      await expect(page.locator('.panel video[data-poster-priority]')).toHaveAttribute('poster', posterUrl);
      await expect(page.locator('.site .work-cover img')).toHaveCount(0);
      await expect(page.locator('.site template[data-deferred-cover]').first()).toBeAttached();
    } finally {
      releasePoster();
    }
    await backdropRequest;
    await expect(page.locator('#work-1 img')).toBeAttached();
  });
}

test('layout contract for site pages and project drawers', async ({ page }) => {
  await page.goto('/');
  const workRoutes = await page.locator('.work-card').evaluateAll((cards) =>
    cards.map((card) => (card as HTMLAnchorElement).pathname));

  for (const route of ['/', '/experiments/', '/information/', '/404.html']) {
    await page.goto(route);
    await expect(page.getByRole('main')).toHaveCount(1);
    await expect(page.getByRole('dialog')).toHaveCount(0);
    const layout = await page.getByRole('contentinfo').evaluate((footer) => {
      const main = document.querySelector('main')!;
      const header = document.querySelector('.site-header')!;
      return {
        edgesAligned: [header, footer].every((element) =>
          Math.abs(element.getBoundingClientRect().left - main.getBoundingClientRect().left) <= 1
          && Math.abs(element.getBoundingClientRect().right - main.getBoundingClientRect().right) <= 1),
        footerAtBottom: footer.getBoundingClientRect().bottom >= window.innerHeight - 1,
        footerAfterContent: footer.getBoundingClientRect().top >= main.getBoundingClientRect().bottom - 1,
        hasHorizontalOverflow: document.documentElement.scrollWidth > window.innerWidth + 1,
      };
    });
    expect(layout, route).toEqual({
      edgesAligned: true, footerAtBottom: true, footerAfterContent: true, hasHorizontalOverflow: false,
    });
    const bottom = await page.getByRole('contentinfo').evaluate((footer) => {
      window.scrollTo(0, document.documentElement.scrollHeight);
      return Math.abs(footer.getBoundingClientRect().bottom - window.innerHeight);
    });
    expect(bottom, route).toBeLessThanOrEqual(1);
  }

  for (const route of [...workRoutes, '/experiments/color-baths/']) {
    await page.goto(route);
    const drawer = page.getByRole('dialog');
    const footer = drawer.getByRole('navigation', { name: 'Project navigation' });
    await expect(footer).toHaveCount(1);
    const alignment = await drawer.evaluate((panel) => {
      const title = panel.querySelector('h1')!.getBoundingClientRect();
      const close = panel.querySelector('[data-close-panel]')!.getBoundingClientRect();
      const figure = panel.querySelector('article > figure')!.getBoundingClientRect();
      const nav = panel.querySelector('.project-footer')!.getBoundingClientRect();
      return {
        aligned: Math.abs(title.left - figure.left) <= 1 && Math.abs(close.right - figure.right) <= 1
          && Math.abs(nav.left - figure.left) <= 1 && Math.abs(nav.right - figure.right) <= 1,
        noOverflow: panel.scrollWidth <= panel.clientWidth + 1,
        firstGalleryGap: figure.top - panel.querySelector('article')!.getBoundingClientRect().top,
      };
    });
    expect(alignment.aligned, route).toBe(true);
    expect(alignment.noOverflow, route).toBe(true);
    if (/\/(design|color-baths)\/?$/.test(route)) expect(alignment.firstGalleryGap, route).toBeLessThanOrEqual(1);
    const gap = await footer.evaluate((nav) => {
      const panel = nav.closest<HTMLElement>('.panel')!;
      panel.scrollTop = panel.scrollHeight;
      return panel.getBoundingClientRect().bottom - nav.getBoundingClientRect().bottom;
    });
    expect(gap, route).toBeGreaterThanOrEqual(0);
    expect(gap, route).toBeLessThanOrEqual(24);
  }
});

test('layout contract for closing after next and previous project navigation', async ({ page }) => {
  await page.goto('/');
  const original = page.locator('#work-5');
  await original.locator('figcaption').evaluate((caption) => caption.scrollIntoView({ block: 'center' }));
  const scroll = await page.evaluate(() => window.scrollY);
  await original.locator('figcaption').click();
  const drawer = page.getByRole('dialog');
  const navigation = drawer.getByRole('navigation', { name: 'Project navigation' });
  await navigation.getByRole('link', { name: /Guest Favorites/ }).click();
  await expect(drawer.getByRole('heading', { name: /Guest Favorites/ })).toBeVisible();
  await navigation.getByRole('link', { name: /How-To/ }).click();
  await expect(drawer.getByRole('heading', { name: /How-To/ })).toBeVisible();
  await navigation.getByRole('link', { name: /Guest Favorites/ }).click();
  await drawer.getByRole('link', { name: '(Close)', exact: true }).click();
  await expect(page).toHaveURL(/\/#work-5$/);
  await expect(original).toBeFocused();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(scroll);
});

test('layout contract for Information and contextual Colophon navigation', async ({ page }) => {
  await page.goto('/experiments/');
  const mainNav = page.getByRole('navigation', { name: 'Main navigation' });
  await mainNav.getByRole('link', { name: 'Information' }).click();
  await expect(page).toHaveURL(/\/information\/$/);
  await expect(mainNav.getByRole('link', { name: 'Information' })).toHaveAttribute('aria-current', 'page');
  await expect(page.locator('.work-grid, .overlay')).toHaveCount(0);
  await expect(page.getByRole('main').getByRole('img')).toBeVisible();
  await page.goBack();
  await expect(mainNav.getByRole('link', { name: 'Experiments' })).toHaveAttribute('aria-current', 'page');

  for (const route of ['/experiments/', '/information/']) {
    await page.goto(route);
    const link = page.getByRole('link', { name: 'Colophon', exact: true });
    await link.click();
    await expect(page).toHaveURL(new RegExp(`${route}colophon/$`));
    await expect(page.locator('.site[inert]')).toHaveAttribute('data-index-path', route);
    await page.getByRole('dialog', { name: 'Colophon' }).getByRole('link', { name: '(Close)' }).click();
    await expect(link).toBeFocused();
  }
});

test('YouTube connects only after a visitor activates a film', async ({ page }) => {
  const embeds: string[] = [];
  await page.route(/https:\/\/www\.youtube-nocookie\.com\/embed\//, async (route) => {
    embeds.push(route.request().url());
    await route.fulfill({ body: 'YouTube player', contentType: 'text/html' });
  });

  for (const [path, count] of [["/don't-just-see-a-place/", 4], ['/the-world-is-meant-to-meet/', 1]] as const) {
    await page.goto(path);
    const previews = page.locator('a[data-youtube]');
    await expect(previews).toHaveCount(count);
    await expect(page.locator('iframe')).toHaveCount(0);
    const previousRequests = embeds.length;
    const preview = previews.first();
    await preview.scrollIntoViewIfNeeded();
    await expect.poll(() => preview.locator('img').evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
    expect(embeds).toHaveLength(previousRequests);

    const url = await preview.getAttribute('data-youtube');
    await preview.focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('iframe')).toHaveCount(1);
    await expect(page.locator('iframe')).toHaveAttribute('src', `${url}?autoplay=1`);
    await expect.poll(() => embeds.length).toBe(previousRequests + 1);
  }
});

test('Design opens from Work with self-hosted gallery media', async ({ page }) => {
  await page.goto('/');
  const card = page.getByRole('link', { name: '07 Design' });
  await card.click();
  const drawer = page.getByRole('dialog', { name: '07 Design' });
  await expect(page).toHaveURL(/\/design\/?$/);
  await expect(drawer.getByRole('link', { name: 'Wired', exact: true }))
    .toHaveAttribute('href', 'https://wired.com');
  await expect(drawer.locator('.rows .zoom img')).toHaveCount(12);
  await expect(drawer.locator('.rows video')).toHaveCount(5);
  const firstClip = drawer.locator('video').first();
  await expect(firstClip).toHaveAttribute('src', '/media/design/01.mp4');
  await expect(firstClip).toHaveAttribute('poster', /\/_astro\//);
  await page.keyboard.press('Escape');
  await expect(card).toBeFocused();
});

test('Color Baths opens from Experiments and closes back to its card', async ({ page }) => {
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'Main navigation' });
  await expect(nav.getByRole('link', { name: 'Work' })).toHaveAttribute('href', '/');
  await expect(page.getByRole('link', { name: 'Cameron Getty', exact: true })).toHaveAttribute('href', '/');
  await expect(page.getByRole('link', { name: /Color Baths/ })).toHaveCount(0);
  await nav.getByRole('link', { name: 'Experiments' }).click();
  await expect(page).toHaveURL(/\/experiments\/$/);

  const card = page.getByRole('link', { name: /Color Baths/ });
  await card.click();
  await expect(page).toHaveURL(/\/experiments\/color-baths\/?$/);
  const drawer = page.getByRole('dialog', { name: /Color Baths/ });
  await expect(drawer.getByRole('heading', { name: 'Overview' })).toBeVisible();
  await expect(drawer.locator('.project-content > figure .row img')).toHaveCount(3);
  await expect(drawer.getByRole('img', { name: /beside the print controls/ })).toBeVisible();
  await expect(drawer.getByRole('img', { name: /compared on Glossy/ })).toBeVisible();
  await expect(drawer.getByRole('link', { name: 'Open the Color Baths studio' }))
    .toHaveAttribute('href', 'https://cjgetty.github.io/color-baths/');
  await expect(drawer.getByRole('link', { name: '(Close)' })).toBeFocused();

  await page.keyboard.press('Escape');
  await expect(page).toHaveURL(/\/experiments\/#work-1$/);
  await expect(card).toBeFocused();
});

test('the WIRED arcade gallery supports keyboard navigation and zoom', async ({ page }) => {
  await page.goto('/wired/');
  const gallery = page.locator('figure').filter({ hasText: 'Julian Berman for Wired' });
  const thumbnail = gallery.getByRole('link', { name: /Enlarge image:/ }).first();
  await expect(gallery.locator('figcaption')).toContainText('Julian Berman for Wired');
  await thumbnail.focus();
  await page.keyboard.press('Enter');

  const viewer = page.getByRole('dialog', { name: /Japan’s Arcades/ });
  await expect(viewer).toBeFocused();
  const counter = viewer.locator('.pswp__counter');
  await expect(counter).toHaveText('1 / 3');
  await page.keyboard.press('ArrowRight');
  await expect(counter).toHaveText('2 / 3');
  await page.keyboard.press('ArrowLeft');
  await expect(counter).toHaveText('1 / 3');

  await page.keyboard.press('z');
  await expect(viewer).toHaveClass(/pswp--zoomed-in/);
  await page.keyboard.press('Escape');
  await expect(viewer).toBeHidden();
  await expect(thumbnail).toBeFocused();
});

test('the WIRED viewer takes focus after a click or tap and restores it on close', async ({ page, hasTouch }) => {
  await page.goto('/wired/');
  const gallery = page.locator('figure').filter({ hasText: 'Julian Berman for Wired' });
  const thumbnail = gallery.getByRole('link', { name: /Enlarge image:/ }).nth(1);
  if (hasTouch) await thumbnail.tap();
  else await thumbnail.click();

  const viewer = page.getByRole('dialog', { name: /Japan’s Arcades/ });
  const counter = viewer.locator('.pswp__counter');
  await expect(viewer).toBeFocused();
  await expect(counter).toHaveText('2 / 3');
  await page.keyboard.press('ArrowRight');
  await expect(counter).toHaveText('3 / 3');
  const close = viewer.getByRole('button', { name: 'Close' });
  if (hasTouch) await close.tap();
  else await close.click();
  await expect(viewer).toBeHidden();
  await expect(thumbnail).toBeFocused();
});

test('opening, closing, and browser Back preserve the homepage scroll', async ({ page }) => {
  await page.goto('/');
  const project = page.locator('#work-5');
  const caption = project.locator('figcaption');
  await page.evaluate(() => document.fonts.ready);
  await caption.evaluate((element) => element.scrollIntoView({ block: 'center' }));
  const startingScroll = await page.evaluate(() => window.scrollY);
  expect(startingScroll).toBeGreaterThan(100);

  await caption.click();
  await expect(page).toHaveURL(/\/how-to\/?$/);
  const drawer = page.getByRole('dialog', { name: /How-To/ });
  await expect(drawer).toBeVisible();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(startingScroll);
  await expect.poll(() => drawer.evaluate((element) => element.scrollTop)).toBe(0);

  await drawer.getByRole('link', { name: '(Close)', exact: true }).click();
  await expect(page).toHaveURL(/\/#work-5$/);
  await expect(project).toBeFocused();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(startingScroll);

  await expect.poll(() => page.evaluate(() => !document.documentElement.matches(':active-view-transition'))).toBe(true);
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/how-to\/?$/);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(startingScroll);
  await page.goBack();
  await expect(page).toHaveURL(/\/#work-5$/);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(startingScroll);
});

test('drawer focus outlines follow pointer and keyboard activation', async ({ page, hasTouch }) => {
  await page.goto('/');
  const card = page.locator('#work-1');
  const close = page.getByRole('dialog').getByRole('link', { name: '(Close)', exact: true });

  if (hasTouch) await card.tap();
  else await card.click();
  await expect(close).toBeFocused();
  await expect(close).toHaveCSS('outline-style', 'none');
  if (hasTouch) await close.tap();
  else await close.click();
  await expect(card).toBeFocused();
  await expect(card).toHaveCSS('outline-style', 'none');

  await page.keyboard.press('Enter');
  await expect(close).toBeFocused();
  await expect(close).toHaveCSS('outline-style', 'solid');
  await page.keyboard.press('Escape');
  await expect(card).toBeFocused();
  await expect(card).toHaveCSS('outline-style', 'solid');
});

test('How-To shows playback feedback and retries the same film', async ({ page }) => {
  let releaseFailure!: () => void;
  const holdFirstRequest = new Promise<void>((resolve) => {
    releaseFailure = resolve;
  });
  await page.route('**/media/how-to-01.mp4', async (route) => {
    await holdFirstRequest;
    await route.abort('failed');
  }, { times: 1 });

  await page.goto('/how-to/');
  const video = page.locator('video[aria-label="Live Like Royalty"]');
  await video.scrollIntoViewIfNeeded();
  await expect(video).toHaveAttribute('src', '/media/how-to-01.mp4');
  const player = video.locator('..');
  const status = player.getByRole('status');
  await expect(status).toBeEmpty();

  try {
    // Use browser media playback directly so the test works across native control layouts.
    await video.evaluate((element: HTMLVideoElement) => {
      void element.play().catch(() => {});
    });
    await expect(status).toHaveText('Loading video…');
  } finally {
    releaseFailure();
  }

  await expect(status).toHaveText('Video couldn’t load.');
  await expect(player.getByRole('link', { name: 'Open video' })).toHaveAttribute('href', '/media/how-to-01.mp4');
  const retry = player.getByRole('button', { name: 'Retry video' });
  await retry.click();
  await expect.poll(() => video.evaluate((element: HTMLVideoElement) => element.currentTime)).toBeGreaterThan(0);
  await expect(status).toBeEmpty();
  await expect(retry).toBeHidden();
});

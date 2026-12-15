import type { APIRoute } from 'astro';
import { getProjects, projectHref } from '../lib/projects';

export const GET: APIRoute = async ({ site }) => {
  if (!site) throw new Error('Set the site URL in Astro config to generate the sitemap');

  const paths = ['/', '/experiments/', '/information/', '/colophon/', ...(await getProjects()).map((project) => `${projectHref(project)}/`)];
  const urls = paths.map((path) => `  <url><loc>${new URL(path, site).href}</loc></url>`).join('\n');

  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
  );
};

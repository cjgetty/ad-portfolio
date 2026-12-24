import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const mediaPath = /^\/media\/(?:[a-z0-9_-]+\/)*[a-z0-9_-]+\.(?:mp4|webm)$/i;
const captionPath = /^\/media\/(?:[a-z0-9_-]+\/)*[a-z0-9_.-]+\.vtt$/i;
const youtubeEmbed = /^https:\/\/www\.youtube-nocookie\.com\/embed\/[\w-]{11}$/;

const projects = defineCollection({
  loader: glob({
    base: './src/content/projects',
    pattern: '**/*.mdx',
    // Keep both entries visible to validation when frontmatter slugs collide.
    generateId: ({ entry }) => entry.replace(/\.mdx$/i, ''),
  }),
  schema: ({ image }) => {
    const media = z.discriminatedUnion('kind', [
      z.object({ kind: z.literal('image'), src: image(), alt: z.string().trim().min(1) }),
      z.object({
        kind: z.literal('video'),
        src: z.string().regex(mediaPath, 'Use a local /media/ path ending in .mp4 or .webm.'),
        mobileSrc: z.string().regex(mediaPath).optional(),
        title: z.string(),
        width: z.number().positive(),
        height: z.number().positive(),
        autoplay: z.boolean().optional(),
        loop: z.boolean().optional(),
        muted: z.boolean().optional(),
        enlarge: z.boolean().optional(),
        poster: image().optional(),
        tracks: z.array(z.object({
          kind: z.enum(['captions', 'subtitles']),
          src: z.string().regex(captionPath, 'Use a local /media/ path ending in .vtt.'),
          lang: z.string().min(1),
          label: z.string().min(1),
        })).optional(),
      }),
      z.object({
        kind: z.literal('youtube'),
        src: z.string().regex(youtubeEmbed, 'Use https://www.youtube-nocookie.com/embed/ followed by an 11-character video ID.'),
        poster: image(),
        title: z.string(),
        width: z.number().positive(),
        height: z.number().positive(),
      }),
    ]);

    return z.object({
      slug: z.string().min(1),
      section: z.enum(['work', 'experiments']).default('work'),
      order: z.number().int().positive(),
      title: z.string(),
      client: z.string().optional(),
      description: z.string().trim().min(1),
      year: z.string(),
      role: z.string().optional(),
      scope: z.string().optional(),
      deliverables: z.array(z.string()).optional(),
      cover: image(),
      coverAlt: z.string().trim().min(1),
      coverVideo: z.string().regex(mediaPath).optional(),
      tagline: z.array(z.union([
        z.string(),
        z.object({ text: z.string(), lang: z.string().min(1) }),
      ])).optional(),
      galleries: z.array(z.object({
        layout: z.enum(['grid', 'slideshow', 'rows']),
        columns: z.number().int().min(1).max(4),
        rows: z.array(z.number().int().positive()).optional(),
        autoplay: z.boolean().optional(),
        items: z.array(media).min(1),
        credit: z.object({ title: z.string(), byline: z.string(), href: z.url(), note: z.string().min(1).optional() }).optional(),
        lightbox: z.literal('photoswipe').optional(),
      })).default([]),
      process: z.array(media).optional(),
      credits: z.array(z.object({
        role: z.string().trim().min(1),
        names: z.array(z.string().trim().min(1)).min(1),
      })).optional(),
      creditSource: z.union([
        z.object({ label: z.string(), href: z.url() }),
        z.array(z.object({ label: z.string(), href: z.url() })),
      ]).optional(),
    });
  },
});

const site = defineCollection({
  loader: glob({ base: './src/content/site', pattern: '**/*.mdx' }),
  schema: ({ image }) => z.object({
    title: z.string(),
    portrait: image(),
    portraitAlt: z.string().trim().min(1),
  }),
});

export const collections = { projects, site };

import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Published media lives on this origin. Catch typos and incomplete media
// entries at build time, before they become broken links or video metadata.
const media = z.string().regex(/^\/media\/[a-zA-Z0-9_/-]+\.[a-zA-Z0-9]+$/)
  .refine(path => existsSync(resolve('public', '.' + path)), 'Media file is missing in public/media/');
const shortText = z.string().trim().min(1);
const schema = z.object({
  title: shortText,
  description: shortText,
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  draft: z.boolean().default(false),
  published: z.coerce.date().optional(),
  updated: z.coerce.date().optional(),
  cta: z.object({ text: shortText, label: shortText, href: z.string().regex(/^\/(?!\/)[a-zA-Z0-9_/#-]*$/) }).optional(),
  language: z.enum(["en", "hi", "hi-Latn"]).default("en"),
  cardTitle: shortText.optional(),
  searchAliases: shortText.optional(),
  faq: z.array(z.object({ question: shortText, answer: shortText })).min(1).optional(),
  author: z.object({ name: shortText, verified: z.literal(true) }).optional(),
  image: z.object({ src: media, alt: shortText, caption: shortText }).optional(),
  video: z.object({
    src: media.regex(/\.(mp4|webm)$/i),
    title: shortText,
    description: shortText,
    poster: media.optional(),
    captions: media.regex(/\.vtt$/i).optional(),
    language: z.string().default('en'),
    transcript: shortText.optional(),
    uploaded: z.coerce.date().optional(),
    duration: z.string().regex(/^PT(?=\d)(?:\d+H)?(?:\d+M)?(?:\d+(?:\.\d+)?S)?$/).optional(),
    verified: z.boolean().default(false),
  }).optional(),
}).superRefine((data, ctx) => {
  if (!data.draft && !data.published) ctx.addIssue({ code: 'custom', path: ['published'], message: 'Published entries need a publication date.' });
  if (data.updated && (!data.published || data.updated < data.published)) ctx.addIssue({ code: 'custom', path: ['updated'], message: 'Update date must follow publication.' });
  if (data.video?.verified && !(data.video.poster && data.video.uploaded && data.video.duration)) ctx.addIssue({ code: 'custom', path: ['video'], message: 'Verified video needs a poster, upload date and duration.' });
});
const makeCollection = (base: string) => defineCollection({ loader: glob({ pattern: '**/*.md', base }), schema });
export const collections = {
  blog: makeCollection('./src/content/blog'),
  tutorials: makeCollection('./src/content/tutorials'),
};

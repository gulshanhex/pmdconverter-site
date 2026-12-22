import { canonicalPath } from '../seo/routes.mjs';
import { getCollection, type CollectionEntry } from 'astro:content';

export type Section = 'blog' | 'tutorials';
export type Entry = CollectionEntry<Section>;
export const sections = {
  blog: {
    title: 'Adobe PageMaker 7 & PMD Blog',
    label: 'Blog',
    description: 'Explore PageMaker online practice, PMD tools for Android, blank page sizes and margins, and what you can edit in an image-based PageMaker file.',
  },
  tutorials: {
    title: 'Adobe PageMaker 7 & PMD Tutorials',
    label: 'Tutorials',
    description: 'Learn how to install Adobe PageMaker 7 on Windows 7, 10 and 11, convert files to PMD and create new layouts in PMD Design Studio on a phone or desktop.',
  },
} as const;
export const pathFor = (entry: Entry) => canonicalPath(`/${entry.collection}/${entry.data.slug}/`);
export const dateLabel = (date: Date) => new Intl.DateTimeFormat('en', { timeZone: 'UTC', dateStyle: 'long' }).format(date);

export async function publishedEntries(section: Section) {
  const entries = await getCollection(section, entry => !entry.data.draft);
  const slugs = entries.map(entry => entry.data.slug);
  if (new Set(slugs).size !== slugs.length) throw new Error(`Duplicate published slug in ${section}.`);
  return entries.sort((a, b) => b.data.published!.getTime() - a.data.published!.getTime());
}

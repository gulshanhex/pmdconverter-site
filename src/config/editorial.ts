import { canonicalPath } from '../seo/routes.mjs';
import { isPublicationDue } from './publication.mjs';
import { getCollection, type CollectionEntry } from 'astro:content';

export type Section = 'blog' | 'tutorials';
export type Entry = CollectionEntry<Section>;
export const sections = {
  blog: {
    title: 'Adobe PageMaker 7 & PMD Blog',
    label: 'Blog',
    description: 'Explore PageMaker 7 creation, PMD/PM6/P65 recovery to PDF, Word and images, Android tools, blank templates and editable Studio projects.',
  },
  tutorials: {
    title: 'Adobe PageMaker 7 & PMD Tutorials',
    label: 'Tutorials',
    description: 'Learn how to install Adobe PageMaker 7 on Windows 7, 10 and 11, create PMD files, recover existing PMD, PM6 and P65 publications, and design new layouts in PMD Design Studio on a phone or desktop.',
  },
} as const;
export const pathFor = (entry: Entry) => canonicalPath(`/${entry.collection}/${entry.data.slug}/`);
export const dateLabel = (date: Date) => new Intl.DateTimeFormat('en', { timeZone: 'UTC', dateStyle: 'long' }).format(date);

// One cutoff per static build module; no production route is generated early.
const buildCutoff = Date.now();
export async function publishedEntries(section: Section) {
  const entries = await getCollection(section);
  const slugs = entries.map(entry => entry.data.slug);
  if (new Set(slugs).size !== slugs.length) throw new Error(`Duplicate article slug in ${section}.`);
  return entries.filter(entry => isPublicationDue(entry.data, buildCutoff))
    .sort((a, b) => b.data.published!.getTime() - a.data.published!.getTime() || a.data.slug.localeCompare(b.data.slug));
}

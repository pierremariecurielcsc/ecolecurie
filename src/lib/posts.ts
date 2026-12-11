import { getCollection, type CollectionEntry } from 'astro:content';
import { SHOW_DRAFTS, type Lang } from '../data/site';

export interface PostItem {
  entry: CollectionEntry<'actualites'>;
  lang: Lang;
  slug: string;
  isFallback: boolean;
}

export async function getPublishedPostsForLang(lang: Lang): Promise<PostItem[]> {
  const all = await getCollection('actualites', ({ data }) => SHOW_DRAFTS || !data.draft);

  const byLang = new Map<string, CollectionEntry<'actualites'>>();
  const frPosts = new Map<string, CollectionEntry<'actualites'>>();

  for (const entry of all) {
    const [entryLang, ...rest] = entry.id.split('/');
    const slug = rest.join('/');
    if (entryLang === lang) {
      byLang.set(slug, entry);
    }
    if (entryLang === 'fr') {
      frPosts.set(slug, entry);
    }
  }

  const results: PostItem[] = [];

  if (lang === 'fr') {
    for (const [slug, entry] of frPosts.entries()) {
      results.push({ entry, lang: 'fr', slug, isFallback: false });
    }
  } else {
    const slugs = new Set([...byLang.keys(), ...frPosts.keys()]);
    for (const slug of slugs) {
      if (byLang.has(slug)) {
        results.push({ entry: byLang.get(slug)!, lang, slug, isFallback: false });
      } else if (frPosts.has(slug)) {
        results.push({ entry: frPosts.get(slug)!, lang: 'fr', slug, isFallback: true });
      }
    }
  }

  return results.sort((a, b) => b.entry.data.date.getTime() - a.entry.data.date.getTime());
}

import { getCollection, type CollectionEntry } from 'astro:content';

export type Post = CollectionEntry<'blog'>;

/** Published posts, newest first. Drafts are visible in `npm run dev` only. */
export async function getPosts(): Promise<Post[]> {
  const posts = await getCollection('blog', ({ data }) => import.meta.env.DEV || !data.draft);
  return posts.sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}

export function readingTime(body = ''): string {
  const words = body.trim().split(/\s+/).filter(Boolean).length;
  return `${Math.max(1, Math.round(words / 220))} min read`;
}

export function formatDate(d: Date): string {
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
}

/** Line icon used for a post's tag on cards and article headers. */
export function tagIcon(tag?: string): 'drop' | 'dumbbell' | 'pulse' | 'moon' | 'people' | 'leaf' {
  const map = { 'Blood work': 'drop', Protein: 'dumbbell', Fitness: 'pulse', Sleep: 'moon', Connection: 'people' } as const;
  return map[tag as keyof typeof map] ?? 'leaf';
}

/** Where each topic's photo keeps its subject in frame when cropped. */
export function photoPos(tag?: string): string {
  const map: Record<string, string> = { Connection: '50% 40%', Sleep: '40% 50%', Fitness: '50% 45%', 'Blood work': '55% 55%', Protein: '50% 50%' };
  return map[tag ?? ''] ?? '50% 50%';
}

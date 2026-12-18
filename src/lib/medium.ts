import cachedPosts from '../data/medium-cache.json';

export interface BlogPost {
  id: string;
  title: string;
  url: string;
  pubDate: string; // ISO string
  displayDate: string; // e.g. "March 2025"
  dateAttr: string; // e.g. "2025-03"
}

const MEDIUM_FEED_URL = 'https://medium.com/feed/@jindalujjwal0720';

function decodeXmlEntities(input: string): string {
  return input
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCharCode(parseInt(dec, 10)));
}

function extractTag(block: string, tag: string): string {
  const match = block.match(new RegExp(`<${tag}(?:\\s[^>]*)?>(?:<!\\[CDATA\\[)?([\\s\\S]*?)(?:\\]\\]>)?<\\/${tag}>`));
  return match ? decodeXmlEntities(match[1].trim()) : '';
}

function formatMonthYear(date: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

function formatYearMonth(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

export function parseMediumFeed(xml: string): BlogPost[] {
  const items = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)];
  const posts: BlogPost[] = [];

  for (const match of items) {
    const block = match[1];
    const title = extractTag(block, 'title');
    const rawLink = extractTag(block, 'link');
    const guid = extractTag(block, 'guid');
    const rawDate = extractTag(block, 'pubDate');
    if (!title || !rawLink) continue;

    const cleanUrl = rawLink.split('?')[0];
    const id = (guid || cleanUrl).split('/').filter(Boolean).pop() || cleanUrl;
    const parsedDate = rawDate ? new Date(rawDate) : new Date();
    const validDate = Number.isNaN(parsedDate.getTime()) ? new Date() : parsedDate;

    posts.push({
      id,
      title,
      url: cleanUrl,
      pubDate: validDate.toISOString(),
      displayDate: formatMonthYear(validDate),
      dateAttr: formatYearMonth(validDate),
    });
  }

  return posts;
}

function mergePosts(primary: BlogPost[], fallback: BlogPost[]): BlogPost[] {
  const byId = new Map<string, BlogPost>();
  for (const post of fallback) byId.set(post.id, post);
  for (const post of primary) byId.set(post.id, post);
  return [...byId.values()].sort(
    (a, b) => new Date(b.pubDate).getTime() - new Date(a.pubDate).getTime()
  );
}

let memoized: BlogPost[] | null = null;

/**
 * Fetches latest posts from Medium RSS at build time and merges them with the
 * committed cache so older articles (beyond RSS's 10-item limit) stay listed
 * and builds still succeed offline.
 */
export async function getMediumBlogs(): Promise<BlogPost[]> {
  if (memoized) return memoized;
  const fallback = cachedPosts as BlogPost[];

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    const res = await fetch(MEDIUM_FEED_URL, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; ujindal-portfolio-build/1.0)',
        Accept: 'application/rss+xml, application/xml, text/xml',
      },
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (!res.ok) {
      throw new Error(`Medium RSS responded with ${res.status}`);
    }

    const xml = await res.text();
    const live = parseMediumFeed(xml);
    memoized = mergePosts(live, fallback);
    return memoized;
  } catch (err) {
    console.warn(`[medium] Using cached posts (${(err as Error).message})`);
    memoized = mergePosts([], fallback);
    return memoized;
  }
}

import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const FEED_URL = 'https://medium.com/feed/@jindalujjwal0720';
const CACHE_PATH = resolve('src/data/medium-cache.json');

function decodeXmlEntities(input) {
  return input
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCharCode(parseInt(dec, 10)));
}

function extractTag(block, tag) {
  const match = block.match(new RegExp(`<${tag}(?:\\s[^>]*)?>(?:<!\\[CDATA\\[)?([\\s\\S]*?)(?:\\]\\]>)?<\\/${tag}>`));
  return match ? decodeXmlEntities(match[1].trim()) : '';
}

function formatMonthYear(date) {
  return new Intl.DateTimeFormat('en-US', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

function formatYearMonth(date) {
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`;
}

async function main() {
  const existing = JSON.parse(await readFile(CACHE_PATH, 'utf8').catch(() => '[]'));
  const res = await fetch(FEED_URL, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (compatible; ujindal-portfolio-sync/1.0)',
      Accept: 'application/rss+xml, application/xml, text/xml',
    },
  });

  if (!res.ok) {
    throw new Error(`Medium RSS returned HTTP ${res.status}`);
  }

  const xml = await res.text();
  const items = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)];
  const byId = new Map(existing.map((p) => [p.id, p]));

  for (const match of items) {
    const block = match[1];
    const title = extractTag(block, 'title');
    const rawLink = extractTag(block, 'link');
    const guid = extractTag(block, 'guid');
    const rawDate = extractTag(block, 'pubDate');
    if (!title || !rawLink) continue;

    const url = rawLink.split('?')[0];
    const id = (guid || url).split('/').filter(Boolean).pop() || url;
    const d = rawDate ? new Date(rawDate) : new Date();
    const valid = Number.isNaN(d.getTime()) ? new Date() : d;

    byId.set(id, {
      id,
      title,
      url,
      pubDate: valid.toISOString(),
      displayDate: formatMonthYear(valid),
      dateAttr: formatYearMonth(valid),
    });
  }

  const merged = [...byId.values()].sort(
    (a, b) => new Date(b.pubDate).getTime() - new Date(a.pubDate).getTime()
  );

  await writeFile(CACHE_PATH, `${JSON.stringify(merged, null, 2)}\n`, 'utf8');
  console.log(`Synced ${merged.length} Medium posts to src/data/medium-cache.json`);
}

main().catch((err) => {
  console.error('Medium sync failed:', err.message);
  process.exit(1);
});

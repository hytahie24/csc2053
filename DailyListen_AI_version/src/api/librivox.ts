// AI-generated (Claude) - DailyListen AI-assisted version. Not hand-coded; see README.md.
// Talks to the free LibriVox API (https://librivox.org/api/info). No API key needed.

const BASE_URL = 'https://librivox.org/api/feed/audiobooks';

export type Chapter = {
  title: string;
  url: string; // MP3 file to stream
  seconds: number;
};

export type Book = {
  id: string;
  title: string;
  author: string;
  description: string;
  cover: string | null;
  totalTime: string; // e.g. "13:06:44"
  chapters: Chapter[];
};

// Remembers books we've already downloaded so switching tabs doesn't refetch.
const cache: Record<string, Book> = {};

// LibriVox descriptions contain HTML tags like <p>; this strips them for display.
function cleanText(html: string): string {
  return (html || '')
    .replace(/<[^>]*>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&rsquo;|&lsquo;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// Turns one raw LibriVox JSON book into the simpler Book shape the app uses.
function toBook(raw: any): Book {
  const firstAuthor = raw.authors && raw.authors[0];
  const author = firstAuthor
    ? `${firstAuthor.first_name ?? ''} ${firstAuthor.last_name ?? ''}`.trim()
    : 'Unknown author';

  const chapters: Chapter[] = (raw.sections || [])
    .filter((s: any) => s.listen_url)
    .sort((a: any, b: any) => Number(a.section_number) - Number(b.section_number))
    .map((s: any) => ({
      title: s.title || `Chapter ${s.section_number}`,
      url: s.listen_url,
      seconds: Number(s.playtime) || 0,
    }));

  return {
    id: String(raw.id),
    title: raw.title,
    author,
    description: cleanText(raw.description),
    cover: raw.coverart_jpg || raw.coverart_thumbnail || null,
    totalTime: raw.totaltime || '',
    chapters,
  };
}

// Gets one audiobook (with its chapter list and cover art) by its LibriVox id.
export async function getBookById(id: string): Promise<Book> {
  if (cache[id]) return cache[id];

  const url = `${BASE_URL}?format=json&extended=1&coverart=1&id=${encodeURIComponent(id)}`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`LibriVox returned status ${response.status} for book ${id}`);
  }
  const json = await response.json();
  if (!json.books || json.books.length === 0) {
    throw new Error(`Couldn't find book ${id} on LibriVox`);
  }

  const book = toBook(json.books[0]);
  cache[id] = book;
  return book;
}

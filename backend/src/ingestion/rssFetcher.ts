
import Parser from 'rss-parser';

const parser = new Parser();

export interface ParsedRssArticle {
  title: string;
  url: string;
  summary: string | null;
  content: string | null;
  imageUrl: string | null;
  author: string | null;
  publisherName: string | null;
  publishedAt: string | null;
}

export async function fetchRssFeed(
  feedUrl: string
): Promise<ParsedRssArticle[]> {
  const feed = await parser.parseURL(feedUrl);

  return feed.items
    .filter((item) => {
      return Boolean(item.title?.trim() && item.link?.trim());
    })
    .map((item) => {
      // Extract publisher name from Google News RSS content.
      const publisherMatch = item.content?.match(
        /<font[^>]*>(.*?)<\/font>/i
      );

      const publisherName = publisherMatch?.[1]?.trim() ?? null;

      return {
        title: item.title!.trim(),
        url: item.link!.trim(),
        summary: item.contentSnippet?.trim() || null,
        content: item.content?.trim() || null,
        imageUrl: item.enclosure?.url || null,
        author: item.creator?.trim() || null,
        publisherName,
        publishedAt: item.isoDate || item.pubDate || null,
      };
    });
}

import Parser from 'rss-parser';
import { db } from '../config/db';

const parser = new Parser();

async function testPublisherExtraction() {
  try {
    const result = await db.query(
      `SELECT feed_url FROM sources WHERE name = $1`,
      ['Google News Defence']
    );

    const feed = await parser.parseURL(result.rows[0].feed_url);

    for (const item of feed.items.slice(0, 10)) {
      const publisherMatch = item.content?.match(
        /<font[^>]*>(.*?)<\/font>/i
      );

      const publisher = publisherMatch?.[1]?.trim() ?? null;

      console.log({
        title: item.title,
        publisher,
        articleUrl: item.link,
        publishedAt: item.isoDate,
      });
    }
  } catch (error) {
    console.error('Publisher extraction failed:', error);
  } finally {
    await db.end();
  }
}

testPublisherExtraction();
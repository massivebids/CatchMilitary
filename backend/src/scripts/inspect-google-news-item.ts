import Parser from 'rss-parser';
import { db } from '../config/db';

const parser = new Parser();

async function inspectGoogleNewsItem() {
  try {
    const result = await db.query(
      `SELECT feed_url FROM sources WHERE name = $1`,
      ['Google News Defence']
    );

    const feedUrl = result.rows[0]?.feed_url;

    if (!feedUrl) {
      throw new Error('Google News feed URL not found');
    }

    const feed = await parser.parseURL(feedUrl);

    console.log('Total items:', feed.items.length);

    console.log('\n--- FIRST RSS ITEM: COMPLETE DATA ---');
    console.dir(feed.items[0], { depth: 5 });

    console.log('\n--- SECOND RSS ITEM: COMPLETE DATA ---');
    console.dir(feed.items[1], { depth: 5 });

  } catch (error) {
    console.error('Inspection failed:', error);
  } finally {
    await db.end();
  }
}

inspectGoogleNewsItem();
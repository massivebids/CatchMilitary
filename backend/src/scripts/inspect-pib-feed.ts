import { db } from '../config/db';

async function inspectPibFeed() {
  try {
    const result = await db.query(
      `SELECT feed_url FROM sources WHERE name = $1`,
      ['PIB Defence']
    );

    const feedUrl = result.rows[0]?.feed_url;

    if (!feedUrl) {
      throw new Error('PIB feed URL not found');
    }

    const response = await fetch(feedUrl);
    const xml = await response.text();

    console.log('HTTP status:', response.status);
    console.log('Content type:', response.headers.get('content-type'));
    console.log('Response length:', xml.length);

    console.log('\n--- COMPLETE PIB RESPONSE ---');
console.log(xml);

  } catch (error) {
    console.error('Inspection failed:', error);
  } finally {
    await db.end();
  }
}

inspectPibFeed();
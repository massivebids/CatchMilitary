import Parser from 'rss-parser';

const parser = new Parser();

const feedUrls = [
  {
    name: 'PIB Delhi - Feed Type 6',
    url: 'https://pib.gov.in/RssMain.aspx?ModId=6&Lang=1&Regid=3',
  },
  {
    name: 'PIB Delhi - Feed Type 8',
    url: 'https://pib.gov.in/RssMain.aspx?ModId=8&Lang=1&Regid=3',
  },
  {
    name: 'PIB Delhi - Feed Type 10',
    url: 'https://pib.gov.in/RssMain.aspx?ModId=10&Lang=1&Regid=3',
  },
];

async function main() {
  console.log('\n========== PIB FEED TYPE TEST ==========\n');

  for (const feed of feedUrls) {
    console.log(`\nTesting: ${feed.name}`);
    console.log('URL:', feed.url);

    try {
      const response = await fetch(feed.url);
      const xml = await response.text();

      console.log('HTTP Status:', response.status);
      console.log('Response length:', xml.length);

      const parsedFeed = await parser.parseString(xml);

      console.log('Feed title:', parsedFeed.title);
      console.log('Total articles:', parsedFeed.items.length);

      console.log('\nFirst 10 articles:');

      for (const item of parsedFeed.items.slice(0, 10)) {
        console.log({
          title: item.title,
          link: item.link,
          publishedAt: item.isoDate || item.pubDate,
        });
      }
    } catch (error) {
      console.error(
        'Feed test failed:',
        error instanceof Error ? error.message : error
      );
    }

    console.log('\n----------------------------------------');
  }

  console.log('\n========== TEST COMPLETED ==========\n');
}

main();
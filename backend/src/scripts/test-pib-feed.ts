
import Parser from 'rss-parser';

const parser = new Parser();

async function main() {
  const url =
    'https://pib.gov.in/RssMain.aspx?ModId=6&Lang=1&Regid=20';

  try {
    console.log('\n========== PIB RSS TEST ==========\n');

    const feed = await parser.parseURL(url);

    console.log('Feed title:', feed.title);
    console.log('Feed description:', feed.description);
    console.log('Total raw items:', feed.items.length);

    console.log('\nFirst 5 raw items:\n');

    for (const item of feed.items.slice(0, 5)) {
      console.log({
        title: item.title,
        link: item.link,
        pubDate: item.pubDate,
        content: item.contentSnippet,
      });
    }

    console.log('\n========== TEST COMPLETED ==========\n');
  } catch (error) {
    console.error('PIB RSS test failed:', error);
  }
}

main();
import Parser from 'rss-parser';

const parser = new Parser();

async function main() {
  const url =
    'https://pib.gov.in/RssMain.aspx?ModId=6&Lang=1&Regid=48';

  try {
    console.log('\n========== PIB NATIONAL FEED TEST ==========\n');
    console.log('URL:', url);

    const feed = await parser.parseURL(url);

    console.log('\nFeed title:', feed.title);
    console.log('Total articles:', feed.items.length);

    const defenceKeywords =
      /\b(defence|defense|army|navy|air force|iaf|indian coast guard|drdo|missile|fighter aircraft|warship|military)\b/i;

    let defenceCount = 0;

    console.log('\nAll articles:\n');

    feed.items.forEach((item, index) => {
      const title = item.title?.trim() || '(No title)';
      const isDefence = defenceKeywords.test(title);

      if (isDefence) {
        defenceCount++;
      }

      console.log({
        number: index + 1,
        title,
        link: item.link,
        defenceRelated: isDefence,
      });
    });

    console.log('\nDefence-related titles found:', defenceCount);

    console.log('\n========== TEST COMPLETED ==========\n');
  } catch (error) {
    console.error('National feed test failed:', error);
  }
}

main();
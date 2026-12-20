import Parser from 'rss-parser';

const parser = new Parser();

async function main() {
  const tests = [
    { region: 'Delhi', regid: 3, lang: 1 },
    { region: 'Delhi', regid: 3, lang: 2 },
    { region: 'National', regid: 48, lang: 1 },
    { region: 'National', regid: 48, lang: 2 },
  ];

  console.log('\n========== PIB LANGUAGE TEST ==========\n');

  for (const test of tests) {
    const url =
      `https://pib.gov.in/RssMain.aspx?ModId=6&Lang=${test.lang}&Regid=${test.regid}`;

    try {
      const feed = await parser.parseURL(url);

      console.log(`\n${test.region} | Lang=${test.lang}`);
      console.log('URL:', url);
      console.log('Articles:', feed.items.length);

      feed.items.slice(0, 5).forEach((item, index) => {
        console.log(`${index + 1}. ${item.title}`);
      });
    } catch (error) {
      console.log(`Error for ${url}:`, error);
    }
  }

  console.log('\n========== TEST COMPLETED ==========\n');
}

main();
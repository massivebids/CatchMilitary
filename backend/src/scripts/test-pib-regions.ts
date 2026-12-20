
import Parser from 'rss-parser';

const parser = new Parser();

const regions = [
  { name: 'Mumbai', id: 1 },
  { name: 'Hyderabad', id: 5 },
  { name: 'Chennai', id: 6 },
  { name: 'Bengaluru', id: 20 },
  { name: 'Bhubaneswar', id: 21 },
  { name: 'Chandigarh', id: 17 },
];

async function main() {
  console.log('\n========== PIB REGIONAL FEEDS ==========\n');

  for (const region of regions) {
    const url =
      `https://pib.gov.in/RssMain.aspx?ModId=6&Lang=1&Regid=${region.id}`;

    try {
      const feed = await parser.parseURL(url);

      console.log(`\n${region.name} (ID: ${region.id})`);
      console.log('Articles:', feed.items.length);

      feed.items.slice(0, 5).forEach((item, index) => {
        console.log(`${index + 1}. ${item.title}`);
      });
    } catch (error) {
      console.log(`Error for ${region.name}:`, error);
    }
  }

  console.log('\n========== TEST COMPLETED ==========\n');
}

main();

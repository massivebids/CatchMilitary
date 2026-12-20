export {};
async function main() {
  const url = 'https://pib.gov.in/';

  try {
    console.log('\n========== PIB FEED DISCOVERY ==========\n');

    const response = await fetch(url);
    console.log('HTTP Status:', response.status);

    const html = await response.text();

    console.log('\nSearching official PIB homepage for RSS links...\n');

    const matches = html.match(
      /<a\b[^>]*href=["'][^"']*(?:rss|feed)[^"']*["'][^>]*>/gi
    );

    if (!matches || matches.length === 0) {
      console.log('No RSS links found on homepage.');
    } else {
      for (const match of matches) {
        console.log(match);
      }
    }

    console.log('\nSearching for RSS references...\n');

    const references = html.match(/.{0,100}(?:rss|feed).{0,150}/gi);

    if (references) {
      for (const reference of references.slice(0, 15)) {
        console.log(reference);
      }
    }

    console.log('\n========== DISCOVERY COMPLETED ==========\n');
  } catch (error) {
    console.error('Discovery failed:', error);
  }
}

main();

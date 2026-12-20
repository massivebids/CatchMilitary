export {};
async function main() {
  const url = 'https://pib.gov.in/ViewRss.aspx';

  try {
    console.log('\n========== PIB RSS DIRECTORY ==========\n');

    const response = await fetch(url);

    console.log('HTTP Status:', response.status);

    const html = await response.text();

    console.log('\nRSS-related links:\n');

    const links = [
      ...html.matchAll(/<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi),
    ];

    for (const match of links) {
      const href = match[1];
      const label = match[2].replace(/<[^>]*>/g, '').trim();

      if (/rss|defence|defense|army|navy|air force/i.test(href + ' ' + label)) {
        console.log({
          label,
          href: new URL(href, url).toString(),
        });
      }
    }

    console.log('\nAvailable dropdown options:\n');

    const options = [
      ...html.matchAll(/<option\b[^>]*value=["']([^"']*)["'][^>]*>([\s\S]*?)<\/option>/gi),
    ];

    for (const match of options) {
      console.log({
        value: match[1],
        label: match[2].replace(/<[^>]*>/g, '').trim(),
      });
    }

    console.log('\nPage title and RSS references:\n');

    console.log(
      html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]?.trim()
    );

    console.log('\n========== TEST COMPLETED ==========\n');
  } catch (error) {
    console.error('PIB directory test failed:', error);
  }
}

main();

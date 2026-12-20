const articleUrl =
  'https://news.google.com/rss/articles/CBMivwFBVV95cUxNaEFtV29yazFTUXd3NWN5akNTTU8yNU5fdl9yREthM2dLM1BRRl9sU016OWxzLWZXcGVrdXZYMXdTNjZfYXBVeTJCbHc2Wl9RaGtHT2FaS3dTR0RfTmxIeTBwZFQ1NHhVNVp6dl9GMzgtVFpxTnVCN1lnRlVUZ0RDVklyVzFwRU1UdmFzM0hGcWFKbTA4UW9kWDA1Uklja0c4S01hRmxRa20tdDdOdENRVVZMMWJLbHMwTDhsWWc2Zw?oc=5';

async function inspectGoogleResponse() {
  try {
    const response = await fetch(articleUrl);
    const html = await response.text();

    console.log('HTTP status:', response.status);
    console.log('Response length:', html.length);

    console.log('\n--- Page title ---');
    console.log(html.match(/<title[^>]*>(.*?)<\/title>/i)?.[1] ?? 'Not found');

    console.log('\n--- Canonical URL ---');
    console.log(
      html.match(/<link[^>]+rel=["']canonical["'][^>]+>/i)?.[0] ??
      'Not found'
    );

    console.log('\n--- Publisher references ---');
    console.log(
      [...html.matchAll(/https?:\/\/[^"'\\\s<>]+/g)]
        .map(match => match[0])
        .filter(url => !url.includes('google.com'))
        .slice(0, 10)
    );
  } catch (error) {
    console.error('Inspection failed:', error);
  }
}

inspectGoogleResponse();
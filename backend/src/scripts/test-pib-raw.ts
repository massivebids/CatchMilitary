export {};
async function main() {
  const url =
    'https://pib.gov.in/RssMain.aspx?ModId=6&Lang=1&Regid=20';

  try {
    console.log('\n========== PIB RAW RESPONSE TEST ==========\n');

    const response = await fetch(url);

    console.log('HTTP Status:', response.status);
    console.log('HTTP OK:', response.ok);
    console.log(
      'Content-Type:',
      response.headers.get('content-type')
    );

    const body = await response.text();

    console.log('Response length:', body.length);

    console.log('\nFirst 3000 characters:\n');
    console.log(body.slice(0, 3000));

    console.log('\n========== TEST COMPLETED ==========\n');
  } catch (error) {
    console.error('Request failed:', error);
  }
}

main();

/**
 * Safe live smoke test for SciBee SePay VietQR Edge Function.
 * Usage:
 *   $env:VIETQR_WEBHOOK_SECRET="your_secret"; node scripts/test-webhook-live.mjs
 *   node scripts/test-webhook-live.mjs --order-code "SCIBEE 123456" --amount 249000
 */

const ENDPOINT =
  process.env.WEBHOOK_URL ||
  'https://gnknstycuylfxrxvuowj.supabase.co/functions/v1/vietqr-webhook';
const SECRET = process.env.VIETQR_WEBHOOK_SECRET || '';

const args = process.argv.slice(2);
const getArg = (flag) => {
  const i = args.indexOf(flag);
  return i >= 0 ? args[i + 1] : undefined;
};

async function run() {
  const health = await fetch(ENDPOINT);
  console.log('1) GET health:', health.status, await health.text());

  const badAuth = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Apikey invalid-test-key' },
    body: JSON.stringify({ content: 'SCIBEE 000000', transferAmount: 249000 }),
  });
  console.log('2) POST bad auth:', badAuth.status, await badAuth.text());

  if (!SECRET) {
    console.log('Skipped authenticated tests (set VIETQR_WEBHOOK_SECRET env var to run).');
    return;
  }

  const outgoing = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Apikey ${SECRET}` },
    body: JSON.stringify({
      id: `smoke-out-${Date.now()}`,
      transferType: 'out',
      accountNumber: '906288528',
      transferAmount: 249000,
      content: 'SCIBEE 000000 refund test',
    }),
  });
  console.log('3) POST outgoing ignored:', outgoing.status, await outgoing.text());

  const orderCode = getArg('--order-code');
  if (orderCode) {
    const amount = Number(getArg('--amount') || 249000);
    const live = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Apikey ${SECRET}` },
      body: JSON.stringify({
        id: `smoke-in-${Date.now()}`,
        transferType: 'in',
        accountNumber: '906288528',
        transferAmount: amount,
        content: orderCode,
      }),
    });
    console.log(`4) POST activate ${orderCode}:`, live.status, await live.text());
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});

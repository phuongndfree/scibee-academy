#!/usr/bin/env node
import { spawnSync } from 'node:child_process';

/**
 * Independent Continuous QA Runner for SciBee Academy.
 * Usage:
 *   node scripts/run-independent-qa.mjs --live-only
 *   node scripts/run-independent-qa.mjs
 */

const LIVE_URL = 'https://phuongndfree.github.io/scibee-academy/';
const WEBHOOK_HEALTH_URL = 'https://gnknstycuylfxrxvuowj.supabase.co/functions/v1/vietqr-webhook';

const FORBIDDEN_LIVE_LEAKS = [
  { label: 'dev jargon "Clean-room"', regex: /clean-room/i },
  { label: 'placeholder "Cập nhật hồ sơ"', regex: /cập nhật hồ sơ/i },
  { label: 'confusing phrase "phiếu bình chọn"', regex: /phiếu bình chọn/i },
  { label: 'Drive share link', regex: /drive\.google\.com/i },
  { label: 'source PDF path', regex: /\.pdf\b/i },
];

const results = [];

function record(name, ok, detail) {
  results.push({ name, ok, detail });
  const badge = ok ? '[PASS]' : '[FAIL]';
  console.log(`${badge} ${name}: ${detail}`);
}

function runNpm(args, label) {
  const npmCmd = process.platform === 'win32' ? 'npm.cmd' : 'npm';
  const res = spawnSync(npmCmd, args, { stdio: 'pipe', encoding: 'utf8', shell: process.platform === 'win32' });
  const ok = res.status === 0;
  const tail = (res.stdout + '\n' + res.stderr).trim().split('\n').slice(-4).join(' | ');
  record(label, ok, ok ? 'Completed cleanly' : tail || `Exit code ${res.status}`);
  return ok;
}

async function checkLiveSite() {
  try {
    const res = await fetch(LIVE_URL, { redirect: 'follow' });
    const html = await res.text();
    record('Live HTML HTTP 200', res.status === 200, `HTTP ${res.status} (${html.length} bytes)`);

    const scriptMatches = [...html.matchAll(/<script[^>]+src="([^"]+)"/gi)].map((m) => m[1]);
    let leakCount = 0;
    const leakDetails = [];

    for (const pattern of FORBIDDEN_LIVE_LEAKS) {
      if (pattern.regex.test(html)) {
        leakCount++;
        leakDetails.push(`index.html -> ${pattern.label}`);
      }
    }

    for (const src of scriptMatches) {
      const assetUrl = new URL(src, LIVE_URL).toString();
      const assetRes = await fetch(assetUrl);
      if (assetRes.status !== 200) {
        record(`Live bundle ${src}`, false, `HTTP ${assetRes.status}`);
        continue;
      }
      const js = await assetRes.text();
      for (const pattern of FORBIDDEN_LIVE_LEAKS) {
        if (pattern.regex.test(js)) {
          leakCount++;
          leakDetails.push(`${src} -> ${pattern.label}`);
        }
      }
      record(`Live main bundle`, true, `${src} HTTP 200 (${Math.round(js.length / 1024)} kB)`);
    }

    record(
      'Live Leak & Dev-Jargon Scan',
      leakCount === 0,
      leakCount === 0 ? '0 leaks detected in HTML/main bundle' : leakDetails.join('; '),
    );
  } catch (err) {
    record('Live HTML HTTP 200', false, err instanceof Error ? err.message : String(err));
  }

  try {
    const res = await fetch(WEBHOOK_HEALTH_URL, { method: 'GET' });
    const body = await res.text();
    record('VietQR Webhook Health (GET)', res.status === 200, `HTTP ${res.status} ${body.slice(0, 120)}`);
  } catch (err) {
    record('VietQR Webhook Health (GET)', false, err instanceof Error ? err.message : String(err));
  }
}

async function main() {
  const liveOnly = process.argv.includes('--live-only');
  console.log(`=== SciBee Independent QA Scorecard (${liveOnly ? 'live-only' : 'full'}) ===`);
  console.log(`Timestamp: ${new Date().toISOString()}`);

  if (!liveOnly) {
    runNpm(['run', 'verify'], 'Static & Unit Gate (npm run verify)');
    runNpm(['run', 'test:e2e'], 'Playwright E2E Gate (npm run test:e2e)');
  }

  await checkLiveSite();

  const passed = results.filter((r) => r.ok).length;
  const failed = results.length - passed;
  console.log(`\nSummary: ${passed}/${results.length} checks PASSED, ${failed} FAILED.`);
  process.exit(failed === 0 ? 0 : 1);
}

main();

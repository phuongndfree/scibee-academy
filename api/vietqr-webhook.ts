/**
 * SciBee Academy — VietQR Webhook Endpoint (Vercel Serverless Function)
 * Phase 1 ready for SePay / Casso automatic order activation (3 seconds).
 *
 * Required Vercel Environment Variables (server-side only):
 * - VIETQR_WEBHOOK_SECRET: shared bearer/apikey token configured in SePay/Casso
 * - SUPABASE_URL: project URL
 * - SUPABASE_SERVICE_ROLE_KEY: server-only secret key (NEVER expose to browser!)
 */

import {
  buildOrderActivationPatchUrl,
  parseVietQrWebhook,
  validateWebhookSecret,
} from '../src/domain/webhook';

interface WebhookRequest {
  method?: string;
  headers: Record<string, string | string[] | undefined>;
  body?: Record<string, unknown>;
}

interface WebhookResponse {
  status: (code: number) => WebhookResponse;
  json: (payload: unknown) => void;
}

export default async function handler(req: WebhookRequest, res: WebhookResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  const secret = process.env.VIETQR_WEBHOOK_SECRET;
  const authHeader = String(req.headers['authorization'] || req.headers['x-webhook-secret'] || '');
  if (!validateWebhookSecret(authHeader, secret)) {
    return res.status(401).json({ ok: false, error: 'Unauthorized webhook request' });
  }

  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceKey) {
    return res.status(503).json({ ok: false, error: 'Supabase server credentials not configured' });
  }

  const { orderCode, transferAmount, txId } = parseVietQrWebhook(req.body || {});
  if (!orderCode) {
    return res.status(200).json({ ok: true, ignored: true, reason: 'No SCIBEE order code in memo' });
  }

  const now = new Date();
  const expiresAt = new Date(now.getTime() + 365 * 86400000);
  const patchUrl = buildOrderActivationPatchUrl(supabaseUrl, orderCode, transferAmount);

  const patchResp = await fetch(patchUrl, {
    method: 'PATCH',
    headers: {
      apikey: serviceKey,
      Authorization: `Bearer ${serviceKey}`,
      'Content-Type': 'application/json',
      Prefer: 'return=representation',
    },
    body: JSON.stringify({
      status: 'activated',
      webhook_tx_id: txId || null,
      activated_at: now.toISOString(),
      expires_at: expiresAt.toISOString(),
    }),
  });

  if (!patchResp.ok) {
    const errText = await patchResp.text();
    return res.status(502).json({ ok: false, error: 'Database update failed', detail: errText });
  }

  const updated = await patchResp.json();
  return res.status(200).json({
    ok: true,
    orderCode,
    matched: Array.isArray(updated) ? updated.length : 0,
  });
}

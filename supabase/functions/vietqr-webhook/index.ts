import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const EXPECTED_BANK_ACCOUNT = "906288528";

function validateWebhookSecret(authHeader: string, expectedSecret?: string): boolean {
  const secret = (expectedSecret || "").trim();
  const header = (authHeader || "").trim();
  if (!secret || !header) return false;
  return header === secret || header === `Bearer ${secret}` || header === `Apikey ${secret}`;
}

function parseVietQrWebhook(payload: Record<string, unknown>) {
  const content = String(payload.content || payload.description || "");
  const transferAmount = Number(payload.transferAmount || payload.amount || 0);
  const txId = String(payload.id || payload.referenceCode || payload.tid || "").trim();
  const transferType = String(payload.transferType || "in").trim().toLowerCase();
  const accountNumber = String(payload.accountNumber || "").replace(/\D/g, "");
  const match = content.toUpperCase().match(/SCIBEE\s*(\d{4,10})/);
  return {
    orderCode: match ? `SCIBEE ${match[1]}` : null,
    transferAmount: Number.isFinite(transferAmount) ? transferAmount : 0,
    txId,
    isIncoming: transferType !== "out",
    accountNumber,
  };
}

function isMatchingAccount(accountNumber: string): boolean {
  if (!accountNumber) return true;
  return accountNumber === EXPECTED_BANK_ACCOUNT;
}

function json(status: number, body: Record<string, unknown>) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Connection": "keep-alive" },
  });
}

Deno.serve(async (req: Request) => {
  const webhookSecret = Deno.env.get("VIETQR_WEBHOOK_SECRET");
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

  if (req.method === "GET") {
    return json(200, {
      ok: true,
      service: "scibee-vietqr-webhook",
      runtime: "supabase-edge",
      secretConfigured: Boolean(webhookSecret),
      supabaseConfigured: Boolean(supabaseUrl && serviceKey),
    });
  }

  if (req.method !== "POST") {
    return json(405, { ok: false, error: "Method not allowed" });
  }

  if (!webhookSecret) {
    return json(503, { ok: false, error: "VIETQR_WEBHOOK_SECRET is not configured yet" });
  }

  const authHeader = req.headers.get("authorization") || req.headers.get("x-webhook-secret") || "";
  if (!validateWebhookSecret(authHeader, webhookSecret)) {
    return json(401, { ok: false, error: "Unauthorized webhook request" });
  }

  if (!supabaseUrl || !serviceKey) {
    return json(503, { ok: false, error: "Supabase service credentials unavailable" });
  }

  let body: Record<string, unknown> = {};
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return json(400, { ok: false, error: "Invalid JSON payload" });
  }

  const parsed = parseVietQrWebhook(body);
  if (!parsed.isIncoming) {
    return json(200, { success: true, ok: true, ignored: true, reason: "Outgoing transfer ignored" });
  }
  if (!isMatchingAccount(parsed.accountNumber)) {
    return json(200, { success: true, ok: true, ignored: true, reason: "Account number mismatch" });
  }
  if (!parsed.orderCode) {
    return json(200, { success: true, ok: true, ignored: true, reason: "No SCIBEE order code in memo" });
  }

  const now = new Date();
  const expiresAt = new Date(now.getTime() + 365 * 86400000);
  const base = supabaseUrl.replace(/\/+$/, "");
  const code = encodeURIComponent(parsed.orderCode);
  const amount = Math.max(0, Math.floor(parsed.transferAmount));
  const patchUrl =
    `${base}/rest/v1/orders?order_code=eq.${code}&amount=lte.${amount}&status=neq.activated&webhook_tx_id=is.null`;

  const patchResp = await fetch(patchUrl, {
    method: "PATCH",
    headers: {
      apikey: serviceKey,
      Authorization: `Bearer ${serviceKey}`,
      "Content-Type": "application/json",
      Prefer: "return=representation",
    },
    body: JSON.stringify({
      status: "activated",
      webhook_tx_id: parsed.txId || null,
      activated_at: now.toISOString(),
      expires_at: expiresAt.toISOString(),
    }),
  });

  if (!patchResp.ok) {
    const detail = await patchResp.text();
    return json(502, { ok: false, error: "Database update failed", detail });
  }

  const updated = await patchResp.json();
  return json(200, {
    success: true,
    ok: true,
    orderCode: parsed.orderCode,
    matched: Array.isArray(updated) ? updated.length : 0,
  });
});

export const EXPECTED_BANK_ACCOUNT = '906288528';

export interface ParsedVietQrWebhook {
  orderCode: string | null;
  transferAmount: number;
  txId: string;
  transferType: string;
  isIncoming: boolean;
  accountNumber: string;
}

/**
 * Validates SePay / Casso webhook authorization header against the expected shared secret.
 * Accepts exact `Bearer <secret>`, `Apikey <secret>`, or raw `<secret>`.
 */
export function validateWebhookSecret(authHeader: string, expectedSecret?: string): boolean {
  const secret = (expectedSecret || '').trim();
  const header = (authHeader || '').trim();
  if (!secret || !header) return false;
  if (header === secret) return true;
  if (header === `Bearer ${secret}`) return true;
  if (header === `Apikey ${secret}`) return true;
  return false;
}

/**
 * Parses incoming SePay / Casso transfer payload and extracts normalized `SCIBEE <digits>` order code.
 * Marks outgoing transfers (`transferType === 'out'`) as `isIncoming: false` so they never activate orders.
 */
export function parseVietQrWebhook(payload: Record<string, unknown>): ParsedVietQrWebhook {
  const content = String(payload.content || payload.description || '');
  const transferAmount = Number(payload.transferAmount || payload.amount || 0);
  const txId = String(payload.id || payload.referenceCode || payload.tid || '').trim();
  const transferType = String(payload.transferType || 'in').trim().toLowerCase();
  const accountNumber = String(payload.accountNumber || '').replace(/\D/g, '');

  const match = content.toUpperCase().match(/SCIBEE\s*(\d{4,10})/);
  return {
    orderCode: match ? `SCIBEE ${match[1]}` : null,
    transferAmount: Number.isFinite(transferAmount) ? transferAmount : 0,
    txId,
    transferType,
    isIncoming: transferType !== 'out',
    accountNumber,
  };
}

/**
 * Ensures incoming webhook matches the expected VPBank account number when provided.
 */
export function isMatchingAccount(accountNumber: string, expected = EXPECTED_BANK_ACCOUNT): boolean {
  const digits = (accountNumber || '').replace(/\D/g, '');
  if (!digits) return true;
  return digits === expected;
}

/**
 * Builds an idempotent PostgREST PATCH URL that only activates an order if:
 * 1) order_code matches exactly,
 * 2) transferred amount >= order.amount,
 * 3) status is NOT already 'activated', and
 * 4) webhook_tx_id is still NULL (prevents double-activation on retries).
 */
export function buildOrderActivationPatchUrl(
  supabaseUrl: string,
  orderCode: string,
  transferAmount: number
): string {
  const base = supabaseUrl.replace(/\/+$/, '');
  const code = encodeURIComponent(orderCode);
  const amount = Math.max(0, Math.floor(transferAmount));
  return `${base}/rest/v1/orders?order_code=eq.${code}&amount=lte.${amount}&status=neq.activated&webhook_tx_id=is.null`;
}

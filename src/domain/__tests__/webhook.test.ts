import { describe, expect, it } from 'vitest';
import {
  buildOrderActivationPatchUrl,
  parseVietQrWebhook,
  validateWebhookSecret,
} from '../webhook';

describe('validateWebhookSecret', () => {
  it('rejects missing or mismatched secrets', () => {
    expect(validateWebhookSecret('', 'sec-123')).toBe(false);
    expect(validateWebhookSecret('Bearer sec-123', '')).toBe(false);
    expect(validateWebhookSecret('Bearer wrong', 'sec-123')).toBe(false);
    expect(validateWebhookSecret('Bearer sec-123-extra', 'sec-123')).toBe(false);
  });

  it('accepts exact Bearer, Apikey, or raw secret header', () => {
    expect(validateWebhookSecret('Bearer sec-123', 'sec-123')).toBe(true);
    expect(validateWebhookSecret('Apikey sec-123', 'sec-123')).toBe(true);
    expect(validateWebhookSecret('sec-123', 'sec-123')).toBe(true);
  });
});

describe('parseVietQrWebhook', () => {
  it('returns null orderCode when memo has no SCIBEE tag', () => {
    const parsed = parseVietQrWebhook({ content: 'chuyen tien mua sach', transferAmount: 249000, id: 'tx-1' });
    expect(parsed.orderCode).toBeNull();
    expect(parsed.transferAmount).toBe(249000);
    expect(parsed.txId).toBe('tx-1');
  });

  it('extracts normalized orderCode case-insensitively', () => {
    const parsed = parseVietQrWebhook({
      description: 'CK scibee906288 hoc phi VANDA',
      amount: 249000,
      referenceCode: 'REF-88',
    });
    expect(parsed.orderCode).toBe('SCIBEE 906288');
    expect(parsed.txId).toBe('REF-88');
  });
});

describe('buildOrderActivationPatchUrl — idempotency & amount guard', () => {
  it('guards against duplicate activations and underpayment', () => {
    const url = buildOrderActivationPatchUrl('https://demo.supabase.co/', 'SCIBEE 906288', 249000);
    expect(url).toBe(
      'https://demo.supabase.co/rest/v1/orders?order_code=eq.SCIBEE%20906288&amount=lte.249000&status=neq.activated&webhook_tx_id=is.null'
    );
  });
});

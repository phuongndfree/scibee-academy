import { describe, expect, it } from 'vitest';
import {
  buildOrderActivationPatchUrl,
  generateOrderCode,
  isMatchingAccount,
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
    expect(parsed.isIncoming).toBe(true);
  });

  it('extracts normalized orderCode case-insensitively', () => {
    const parsed = parseVietQrWebhook({
      description: 'CK scibee906288 hoc phi VANDA',
      amount: 249000,
      referenceCode: 'REF-88',
      transferType: 'in',
      accountNumber: '906288528',
    });
    expect(parsed.orderCode).toBe('SCIBEE 906288');
    expect(parsed.txId).toBe('REF-88');
    expect(parsed.isIncoming).toBe(true);
    expect(parsed.accountNumber).toBe('906288528');
  });

  it('flags outgoing transfers so they never activate an order', () => {
    const parsed = parseVietQrWebhook({
      content: 'SCIBEE 906288 hoan tien',
      transferAmount: 249000,
      transferType: 'out',
    });
    expect(parsed.isIncoming).toBe(false);
  });
});

describe('isMatchingAccount', () => {
  it('accepts expected VPBank account or omitted account, rejects others', () => {
    expect(isMatchingAccount('906288528')).toBe(true);
    expect(isMatchingAccount('906 288 528')).toBe(true);
    expect(isMatchingAccount('')).toBe(true);
    expect(isMatchingAccount('111222333')).toBe(false);
  });
});

describe('generateOrderCode', () => {
  it('generates 8-digit SCIBEE codes that never depend on phone numbers and round-trip through webhook parser', () => {
    const fixedZero = generateOrderCode(() => 0);
    const fixedMax = generateOrderCode(() => 89_999_999);
    expect(fixedZero).toBe('SCIBEE 10000000');
    expect(fixedMax).toBe('SCIBEE 99999999');

    const generated = new Set<string>();
    for (let i = 0; i < 50; i++) {
      const code = generateOrderCode();
      expect(code).toMatch(/^SCIBEE \d{8}$/);
      generated.add(code);
      expect(parseVietQrWebhook({ content: `CK ${code} hoc phi`, transferAmount: 249000 }).orderCode).toBe(code);
      expect(parseVietQrWebhook({ content: `MBVCB.${code.replace(' ', '')}.CT`, transferAmount: 249000 }).orderCode).toBe(code);
    }
    expect(generated.size).toBeGreaterThanOrEqual(49);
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

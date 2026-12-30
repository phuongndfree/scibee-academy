import type { CircuitId } from './types';

// Mạch lý tưởng: pin 6V, mỗi đèn 10Ω, dây 0Ω. Mạch song song đặt công tắc ở nhánh chính.
const V = 6;
const R = 10;

export interface BulbInput {
  installed: boolean;
  bypassed: boolean;
}
export interface BulbState extends BulbInput {
  current: number;
  voltage: number;
  power: number;
}
export interface CircuitState {
  status: 'open' | 'short' | 'bypassed' | 'normal';
  /** null khi ngắn mạch: mô hình lý tưởng không tính được dòng điện. */
  current: number | null;
  bulbs: BulbState[];
}
const round = (n: number) => Math.round(n * 100) / 100;

export const bulbCount = (id: CircuitId) => (id === 'simple' ? 1 : 2);

export function simulate(id: CircuitId, closed: boolean, bulbs: BulbInput[]): CircuitState {
  const off = (status: 'open' | 'short'): CircuitState => ({
    status,
    current: status === 'short' ? null : 0,
    bulbs: bulbs.map((b) => ({ ...b, current: 0, voltage: 0, power: 0 })),
  });
  const parallel = id === 'parallel';
  if (!closed) return off('open');
  if (parallel ? bulbs.some((b) => b.bypassed) : bulbs.every((b) => b.bypassed)) return off('short');

  const working = bulbs.filter((b) => b.installed && !b.bypassed).length;
  if (parallel ? working === 0 : bulbs.some((b) => !b.bypassed && !b.installed)) return off('open');

  const each = parallel ? V / R : V / (working * R);
  return {
    status: bulbs.some((b) => b.bypassed) ? 'bypassed' : 'normal',
    current: round(parallel ? each * working : each),
    bulbs: bulbs.map((b) => {
      const i = b.installed && !b.bypassed ? each : 0;
      return { ...b, current: round(i), voltage: round(i * R), power: round(i * i * R) };
    }),
  };
}

export function describe(id: CircuitId, closed: boolean, s: CircuitState): string {
  if (s.status === 'short') return 'Ngắn mạch nguồn! Hai cực pin bị nối thẳng với nhau, không qua đèn nào. Đừng bao giờ thử với pin thật.';
  if (!closed) return 'Công tắc mở nên mạch hở, không có dòng điện, đèn tắt.';
  if (s.status === 'open') {
    if (id === 'parallel') return 'Cả hai đèn đã tháo nên không còn đường cho dòng điện chạy.';
    return id === 'series' ? 'Mạch nối tiếp chỉ có một đường đi. Tháo một đèn làm hở mạch nên đèn còn lại cũng tắt.' : 'Đèn đã tháo nên mạch bị hở.';
  }
  if (s.status === 'bypassed') return 'Một đèn bị nối tắt. Dòng điện vẫn qua đèn còn lại nên không ngắn mạch, và đèn đó sáng hơn trước.';
  if (id === 'simple') return 'Mạch kín: đèn nhận đủ 6V và sáng bình thường.';
  if (id === 'series') return 'Hai đèn chia nhau 6V, mỗi đèn 3V, nên mờ hơn mạch một đèn.';
  return s.bulbs.every((b) => b.installed) ? 'Mỗi nhánh nhận đủ 6V nên hai đèn sáng như mạch một đèn.' : 'Đã tháo một đèn, nhưng nhánh còn lại vẫn kín nên đèn kia vẫn sáng như cũ.';
}

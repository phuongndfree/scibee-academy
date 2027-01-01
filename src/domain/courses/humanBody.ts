export type ActivityLevel = 'rest' | 'walk' | 'run' | 'sprint';

export interface CardioRespResult {
  activity: ActivityLevel;
  labelVi: string;
  heartRateBpm: number;
  breathsPerMin: number;
  oxygenDemandPct: number;
  bloodFlowLpm: number;
  co2OutputPct: number;
  effectiveO2DeliveryPct: number;
  explanationVi: string;
}

const PRESETS: Record<
  ActivityLevel,
  { labelVi: string; hr: number; br: number; demand: number; flow: number; co2: number; exp: string }
> = {
  rest: {
    labelVi: 'Nghỉ ngơi',
    hr: 72,
    br: 14,
    demand: 25,
    flow: 5.0,
    co2: 22,
    exp: 'Khi ngồi nghỉ, tế bào cơ cần ít năng lượng nên tim đập chậm (~72 nhịp/phút) và phổi thở nhẹ (~14 lần/phút).',
  },
  walk: {
    labelVi: 'Đi bộ nhanh',
    hr: 96,
    br: 20,
    demand: 48,
    flow: 8.5,
    co2: 45,
    exp: 'Khi đi bộ, cơ chân hoạt động nhiều hơn nên nhịp tim và nhịp thở tăng nhẹ để cung cấp thêm O₂.',
  },
  run: {
    labelVi: 'Chạy bộ',
    hr: 142,
    br: 34,
    demand: 78,
    flow: 15.0,
    co2: 76,
    exp: 'Khi chạy bộ, hô hấp tế bào tăng mạnh: tim bơm 15 L máu/phút và phổi thở sâu hơn để nạp O₂, thải CO₂ kịp thời.',
  },
  sprint: {
    labelVi: 'Chạy nước rút',
    hr: 176,
    br: 46,
    demand: 98,
    flow: 21.0,
    co2: 96,
    exp: 'Khi chạy nước rút, nhu cầu năng lượng đạt đỉnh: tim đập ~176 nhịp/phút và thở ~46 lần/phút giúp giữ oxy cho cơ bắp.',
  },
};

export const ACTIVITY_OPTIONS: { id: ActivityLevel; labelVi: string; labelEn: string }[] = [
  { id: 'rest', labelVi: 'Nghỉ ngơi', labelEn: 'Rest' },
  { id: 'walk', labelVi: 'Đi bộ', labelEn: 'Brisk Walk' },
  { id: 'run', labelVi: 'Chạy bộ', labelEn: 'Jogging' },
  { id: 'sprint', labelVi: 'Chạy nước rút', labelEn: 'Sprinting' },
];

export function simulateCardioResp(
  activity: ActivityLevel,
  oxygenAirPct = 21
): CardioRespResult {
  const p = PRESETS[activity];
  const effectiveO2DeliveryPct = Math.round(Math.min(100, Math.max(0, (oxygenAirPct / 21) * 100)));
  return {
    activity,
    labelVi: p.labelVi,
    heartRateBpm: p.hr,
    breathsPerMin: p.br,
    oxygenDemandPct: p.demand,
    bloodFlowLpm: p.flow,
    co2OutputPct: p.co2,
    effectiveO2DeliveryPct,
    explanationVi: p.exp,
  };
}

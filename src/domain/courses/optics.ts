export type OpticsMode = 'reflection' | 'refraction' | 'shadow';
export type MediumId = 'air' | 'water' | 'glass';

export const REFRACTIVE_INDEX: Record<MediumId, number> = {
  air: 1.0,
  water: 1.33,
  glass: 1.5,
};

export const MEDIUM_LABELS: Record<MediumId, string> = {
  air: 'Không khí (n = 1,00)',
  water: 'Nước (n = 1,33)',
  glass: 'Thủy tinh (n = 1,50)',
};

export interface ReflectionResult {
  incidentDeg: number;
  reflectedDeg: number;
  totalAngleDeg: number;
  summaryVi: string;
}

export interface RefractionResult {
  incidentDeg: number;
  fromMedium: MediumId;
  toMedium: MediumId;
  n1: number;
  n2: number;
  refractedDeg: number | null;
  totalInternalReflection: boolean;
  bendsTowardNormal: boolean;
  explanationVi: string;
}

export interface ShadowResult {
  objectDistCm: number;
  screenDistCm: number;
  objectHeightCm: number;
  shadowHeightCm: number;
  magnification: number;
  explanationVi: string;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export function simulateReflection(incidentDeg: number): ReflectionResult {
  const i = clamp(Math.round(incidentDeg), 5, 80);
  return {
    incidentDeg: i,
    reflectedDeg: i,
    totalAngleDeg: i * 2,
    summaryVi: `Định luật phản xạ: Góc tới ${i}° luôn bằng góc phản xạ ${i}° (tổng góc giữa hai tia là ${i * 2}°).`,
  };
}

export function simulateRefraction(
  incidentDeg: number,
  fromMedium: MediumId,
  toMedium: MediumId
): RefractionResult {
  const i = clamp(Math.round(incidentDeg), 5, 80);
  const n1 = REFRACTIVE_INDEX[fromMedium];
  const n2 = REFRACTIVE_INDEX[toMedium];
  const sinI = Math.sin((i * Math.PI) / 180);
  const sinR = (n1 / n2) * sinI;

  if (sinR > 1) {
    return {
      incidentDeg: i,
      fromMedium,
      toMedium,
      n1,
      n2,
      refractedDeg: null,
      totalInternalReflection: true,
      bendsTowardNormal: false,
      explanationVi: `Phản xạ toàn phần! Ánh sáng đi từ ${MEDIUM_LABELS[fromMedium]} sang ${MEDIUM_LABELS[toMedium]} ở góc tới ${i}° vượt góc tới hạn nên bật ngược hoàn toàn.`,
    };
  }

  const refractedDeg = Math.round(((Math.asin(sinR) * 180) / Math.PI) * 10) / 10;
  const bendsTowardNormal = n2 > n1;
  const explanationVi =
    n1 === n2
      ? `Hai môi trường giống nhau nên tia sáng đi thẳng (${refractedDeg}°).`
      : bendsTowardNormal
        ? `Ánh sáng đi vào môi trường chiết suất lớn hơn (${n2} > ${n1}) nên bị gãy lệch LẠI GẦN pháp tuyến (${refractedDeg}° < ${i}°).`
        : `Ánh sáng đi vào môi trường chiết suất nhỏ hơn (${n2} < ${n1}) nên bị gãy lệch RA XA pháp tuyến (${refractedDeg}° > ${i}°).`;

  return {
    incidentDeg: i,
    fromMedium,
    toMedium,
    n1,
    n2,
    refractedDeg,
    totalInternalReflection: false,
    bendsTowardNormal,
    explanationVi,
  };
}

export function simulateShadow(
  objectDistCm: number,
  screenDistCm: number,
  objectHeightCm = 10
): ShadowResult {
  const dObj = Math.max(10, Math.round(objectDistCm));
  const dScreen = Math.max(dObj + 5, Math.round(screenDistCm));
  const magnification = Math.round((dScreen / dObj) * 100) / 100;
  const shadowHeightCm = Math.round(objectHeightCm * magnification * 10) / 10;

  return {
    objectDistCm: dObj,
    screenDistCm: dScreen,
    objectHeightCm,
    shadowHeightCm,
    magnification,
    explanationVi: `Theo tam giác đồng dạng, bóng cao ${shadowHeightCm} cm (gấp ${magnification.toFixed(2)}× vật thật). Đưa vật lại gần nguồn sáng thì bóng càng lớn!`,
  };
}

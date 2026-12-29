export const R_BULB = 6;

export interface MaterialSpec {
  label: string;
  short: string;
  r: number;
  conductor: boolean;
}

export const MATERIALS: Record<string, MaterialSpec> = {
  copper: { label: 'Dây đồng — Copper (0 Ω)', short: 'Đồng 0Ω', r: 0, conductor: true },
  graphite: { label: 'Than chì — Graphite (3 Ω)', short: 'Than 3Ω', r: 3, conductor: true },
  saltwater: { label: 'Nước muối — Salt water (6 Ω)', short: 'N.muối 6Ω', r: 6, conductor: true },
  plastic: { label: 'Nhựa — Plastic (Cách điện)', short: 'Nhựa (∞)', r: Infinity, conductor: false },
  wood: { label: 'Gỗ khô — Dry wood (Cách điện)', short: 'Gỗ (∞)', r: Infinity, conductor: false },
};

export interface CircuitInput {
  mode: 'series' | 'parallel';
  voltage: number;
  switchOn: boolean;
  b1Ok: boolean;
  b2Ok: boolean;
  matKey: string;
}

export interface CircuitResult {
  iTotal: number;
  i1: number;
  i2: number;
  p1: number;
  p2: number;
  vBranch: number;
  isConducting: boolean;
}

export function solveCircuit(input: CircuitInput): CircuitResult {
  const mat = MATERIALS[input.matKey] ?? MATERIALS.copper;
  let iTotal = 0;
  let i1 = 0;
  let i2 = 0;
  let p1 = 0;
  let p2 = 0;
  let vBranch = 0;

  if (input.switchOn && mat.conductor) {
    if (input.mode === 'series') {
      if (input.b1Ok && input.b2Ok) {
        const I = input.voltage / (mat.r + R_BULB * 2);
        iTotal = I;
        i1 = I;
        i2 = I;
        p1 = I * I * R_BULB;
        p2 = p1;
        vBranch = I * R_BULB;
      }
    } else {
      const intactCount = (input.b1Ok ? 1 : 0) + (input.b2Ok ? 1 : 0);
      if (intactCount > 0) {
        const rPar = intactCount === 2 ? R_BULB / 2 : R_BULB;
        iTotal = input.voltage / (mat.r + rPar);
        vBranch = iTotal * rPar;
        i1 = input.b1Ok ? vBranch / R_BULB : 0;
        i2 = input.b2Ok ? vBranch / R_BULB : 0;
        p1 = i1 * i1 * R_BULB;
        p2 = i2 * i2 * R_BULB;
      }
    }
  }

  return {
    iTotal,
    i1,
    i2,
    p1,
    p2,
    vBranch,
    isConducting: iTotal > 0,
  };
}

export interface LeverInput {
  m1: number;
  d1: number;
  m2: number;
  d2: number;
}

export interface LeverResult {
  torqueLeft: number;
  torqueRight: number;
  netTorque: number;
  balanced: boolean;
  tiltDeg: number;
}

export function solveLever({ m1, d1, m2, d2 }: LeverInput): LeverResult {
  const torqueLeft = m1 * 10 * d1;
  const torqueRight = m2 * 10 * d2;
  const netTorque = torqueRight - torqueLeft;
  const tiltDeg = Math.max(-16, Math.min(16, netTorque * 0.08));
  const balanced = Math.abs(netTorque) < 0.01;

  return {
    torqueLeft,
    torqueRight,
    netTorque,
    balanced,
    tiltDeg,
  };
}

export type EclipseType = 'solar' | 'lunar' | 'none';

export interface EclipseResult {
  normAngle: number;
  rad: number;
  illumination: number;
  eclipseType: EclipseType;
  phaseLabel: string;
}

export function solveEclipse(angleDeg: number): EclipseResult {
  const normAngle = ((angleDeg % 360) + 360) % 360;
  const rad = (normAngle * Math.PI) / 180;
  const illumination = (1 + Math.cos(rad)) / 2;

  let eclipseType: EclipseType = 'none';
  if (Math.abs(normAngle - 180) <= 12) {
    eclipseType = 'solar';
  } else if (normAngle <= 12 || normAngle >= 348) {
    eclipseType = 'lunar';
  }

  let phaseLabel: string;
  if (eclipseType === 'solar') phaseLabel = 'Nhật thực (Solar Eclipse · New Moon)';
  else if (eclipseType === 'lunar') phaseLabel = 'Nguyệt thực (Lunar Eclipse · Full Moon)';
  else if (Math.abs(normAngle - 90) <= 15) phaseLabel = 'Bán nguyệt đầu kỳ (First Quarter)';
  else if (Math.abs(normAngle - 270) <= 15) phaseLabel = 'Bán nguyệt cuối kỳ (Last Quarter)';
  else if (illumination > 0.5) phaseLabel = 'Trăng khuyết tròn (Gibbous)';
  else phaseLabel = 'Trăng lưỡi liềm (Crescent)';

  return {
    normAngle,
    rad,
    illumination,
    eclipseType,
    phaseLabel,
  };
}

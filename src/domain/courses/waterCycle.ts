export interface WaterCycleInput {
  solarHeatC: number;
  altitudeCoolPct: number;
  forestCoverPct: number;
}

export interface WaterCycleResult {
  evaporationRate: number;
  condensationRate: number;
  precipitationRate: number;
  groundwaterPct: number;
  runoffRiskPct: number;
  status: 'drought' | 'balanced' | 'flood_risk';
  labelVi: string;
  explanationVi: string;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export function simulateWaterCycle(input: WaterCycleInput): WaterCycleResult {
  const { solarHeatC, altitudeCoolPct, forestCoverPct } = input;

  const evaporationRate = clamp(Math.round(((solarHeatC - 5) / 40) * 100), 5, 100);
  const condensationRate = clamp(Math.round((evaporationRate * altitudeCoolPct) / 100), 5, 100);
  const precipitationRate = clamp(Math.round(condensationRate * 0.92), 0, 100);
  const groundwaterPct = clamp(
    Math.round(precipitationRate * (0.2 + 0.7 * (forestCoverPct / 100))),
    0,
    100
  );
  const runoffRiskPct = clamp(
    Math.round(precipitationRate * (1 - 0.72 * (forestCoverPct / 100))),
    0,
    100
  );

  if (precipitationRate < 22) {
    return {
      evaporationRate,
      condensationRate,
      precipitationRate,
      groundwaterPct,
      runoffRiskPct,
      status: 'drought',
      labelVi: 'Hạn hán — Ít mưa',
      explanationVi:
        'Nhiệt độ thấp hoặc tầng khí quyển trên cao chưa đủ lạnh khiến hơi nước ít ngưng tụ thành mây, lượng mưa giảm mạnh.',
    };
  }

  if (runoffRiskPct >= 55) {
    return {
      evaporationRate,
      condensationRate,
      precipitationRate,
      groundwaterPct,
      runoffRiskPct,
      status: 'flood_risk',
      labelVi: 'Nguy cơ lũ quét & xói mòn',
      explanationVi:
        'Mưa lớn kết hợp độ che phủ rừng thấp khiến nước không kịp thấm xuống đất tạo mạch ngầm mà chảy tràn dữ dội trên mặt.',
    };
  }

  return {
    evaporationRate,
    condensationRate,
    precipitationRate,
    groundwaterPct,
    runoffRiskPct,
    status: 'balanced',
    labelVi: 'Vòng tuần hoàn nước cân bằng',
    explanationVi:
      'Mặt Trời cung cấp đủ nhiệt để bay hơi, hơi nước ngưng tụ tạo mưa vừa phải và rễ cây rừng giữ nước ngấm đều xuống tầng ngầm.',
  };
}

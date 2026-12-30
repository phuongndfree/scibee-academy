export interface PhotosynthesisInput {
  sunlightPct: number;
  co2Pct: number;
  stomataOpen: boolean;
  watered: boolean;
}

export type PhotosynthesisStatus =
  | 'optimal'
  | 'dark'
  | 'stomata_closed'
  | 'wilted'
  | 'low_co2';

export interface PhotosynthesisState {
  o2Rate: number;
  glucoseRate: number;
  transpirationRate: number;
  status: PhotosynthesisStatus;
  labelVi: string;
  explanationVi: string;
}

const clamp = (v: number, min = 0, max = 100) => Math.max(min, Math.min(max, v));

/**
 * Pure simulation model for Grade 4-5 Photosynthesis & Transpiration lab.
 * Captures the limiting-factor principle (light, CO2, stomata aperture, water supply).
 */
export function simulatePhotosynthesis(input: PhotosynthesisInput): PhotosynthesisState {
  const light = clamp(input.sunlightPct);
  const co2 = clamp(input.co2Pct);

  if (light <= 5) {
    return {
      o2Rate: 0,
      glucoseRate: 0,
      transpirationRate: input.stomataOpen && input.watered ? 12 : 4,
      status: 'dark',
      labelVi: 'Trong tối — Ngừng quang hợp',
      explanationVi:
        'Không có ánh sáng thì diệp lục không thể thực hiện quang hợp nên O₂ và đường glucose đều bằng 0. Trong tối, cây vẫn hô hấp để duy trì sự sống.',
    };
  }

  if (!input.watered) {
    const o2 = Math.round(Math.min(15, light * 0.15));
    return {
      o2Rate: o2,
      glucoseRate: o2,
      transpirationRate: 8,
      status: 'wilted',
      labelVi: 'Đất khô hạn — Cây tự đóng khí khổng',
      explanationVi:
        'Khi rễ thiếu nước, tế bào bảo vệ làm khí khổng khép lại để chống mất nước. Nhờ đó tốc độ thoát hơi nước giảm mạnh nhưng CO₂ cũng khó đi vào lá nên quang hợp suy giảm.',
    };
  }

  if (!input.stomataOpen) {
    const o2 = Math.round(Math.min(10, light * 0.1));
    return {
      o2Rate: o2,
      glucoseRate: o2,
      transpirationRate: 5,
      status: 'stomata_closed',
      labelVi: 'Khí khổng đóng — Nghẽn trao đổi khí',
      explanationVi:
        'Khí khổng (stomata) đóng kín khiến CO₂ không thể đi vào lá và hơi nước không thể thoát ra ngoài. Dù trời nắng gắt, cây vẫn quang hợp rất yếu.',
    };
  }

  const limiting = Math.min(light, co2);
  const o2Rate = Math.round(limiting);
  const glucoseRate = Math.round(limiting * 0.95);
  const transpirationRate = Math.round(clamp(20 + light * 0.72, 15, 95));

  if (co2 < 20) {
    return {
      o2Rate,
      glucoseRate,
      transpirationRate,
      status: 'low_co2',
      labelVi: 'Thiếu CO₂ — Bị giới hạn bởi khí đầu vào',
      explanationVi:
        'Ánh sáng có thể mạnh và khí khổng đang mở, nhưng nồng độ CO₂ quá thấp nên tốc độ tạo O₂ và glucose vẫn bị kìm hãm.',
    };
  }

  return {
    o2Rate,
    glucoseRate,
    transpirationRate,
    status: 'optimal',
    labelVi: 'Quang hợp & thoát hơi nước ổn định',
    explanationVi:
      'Đủ ánh sáng, CO₂, nước và khí khổng mở giúp lá tạo mạnh O₂ & đường glucose; đồng thời hơi nước thoát qua khí khổng kéo nước và khoáng từ rễ lên.',
  };
}

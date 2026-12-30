export type MixtureId = 'sand_water' | 'salt_water' | 'iron_sand' | 'oil_water';
export type SeparationMethod = 'filtration' | 'evaporation' | 'magnet' | 'decanting';

export interface MixtureInfo {
  id: MixtureId;
  nameVi: string;
  nameEn: string;
  descriptionVi: string;
}

export interface SeparationMethodInfo {
  id: SeparationMethod;
  nameVi: string;
  nameEn: string;
  shortVi: string;
}

export interface SeparationResult {
  success: boolean;
  efficiencyPct: number;
  residueLabel: string;
  filtrateLabel: string;
  principleEn: string;
  explanationVi: string;
}

export const MIXTURES: MixtureInfo[] = [
  {
    id: 'sand_water',
    nameVi: 'Cát + Nước',
    nameEn: 'Sand & Water',
    descriptionVi: 'Hỗn hợp không tan: hạt cát rắn lơ lửng và lắng xuống đáy.',
  },
  {
    id: 'salt_water',
    nameVi: 'Muối ăn + Nước',
    nameEn: 'Salt & Water',
    descriptionVi: 'Dung dịch đồng nhất: muối hòa tan hoàn toàn trong nước.',
  },
  {
    id: 'iron_sand',
    nameVi: 'Mạt sắt + Cát',
    nameEn: 'Iron Filings & Sand',
    descriptionVi: 'Hỗn hợp hai chất rắn có từ tính khác nhau.',
  },
  {
    id: 'oil_water',
    nameVi: 'Dầu ăn + Nước',
    nameEn: 'Oil & Water',
    descriptionVi: 'Hai chất lỏng không tan vào nhau, dầu nhẹ nổi lên trên.',
  },
];

export const SEPARATION_METHODS: SeparationMethodInfo[] = [
  {
    id: 'filtration',
    nameVi: 'Lọc qua giấy lọc',
    nameEn: 'Filtration',
    shortVi: 'Giữ hạt rắn không tan',
  },
  {
    id: 'evaporation',
    nameVi: 'Cô cạn (Bay hơi)',
    nameEn: 'Evaporation',
    shortVi: 'Đun bay hơi nước',
  },
  {
    id: 'magnet',
    nameVi: 'Nam châm',
    nameEn: 'Magnetic Attraction',
    shortVi: 'Hút kim loại từ tính',
  },
  {
    id: 'decanting',
    nameVi: 'Chiết / Gạn tách lớp',
    nameEn: 'Decanting',
    shortVi: 'Tách 2 chất lỏng không tan',
  },
];

export function simulateSeparation(
  mixture: MixtureId,
  method: SeparationMethod
): SeparationResult {
  if (mixture === 'sand_water' && method === 'filtration') {
    return {
      success: true,
      efficiencyPct: 99,
      residueLabel: 'Cát giữ lại trên giấy lọc',
      filtrateLabel: 'Nước trong chảy xuống cốc',
      principleEn: 'Insoluble solids are trapped by tiny pores in filter paper.',
      explanationVi:
        'Thành công! Hạt cát không tan và lớn hơn lỗ giấy lọc nên bị giữ lại; nước trong đi qua dễ dàng.',
    };
  }
  if (mixture === 'salt_water' && method === 'evaporation') {
    return {
      success: true,
      efficiencyPct: 98,
      residueLabel: 'Tinh thể muối kết tinh lại ở đĩa',
      filtrateLabel: 'Hơi nước bay lên không khí',
      principleEn: 'Heating evaporates the liquid solvent, leaving dissolved solute behind.',
      explanationVi:
        'Thành công! Nước chuyển thành hơi bay lên, còn muối hòa tan không bay hơi nên kết tinh lại trên đĩa.',
    };
  }
  if (mixture === 'iron_sand' && method === 'magnet') {
    return {
      success: true,
      efficiencyPct: 100,
      residueLabel: 'Mạt sắt bị hút bám vào nam châm',
      filtrateLabel: 'Cát sạch còn lại trên khay',
      principleEn: 'Magnets attract magnetic metals (iron) while leaving non-magnetic sand.',
      explanationVi:
        'Thành công! Sắt có tính từ mạnh nên bị nam châm hút sạch lên trên, còn cát không bị hút nằm yên dưới khay.',
    };
  }
  if (mixture === 'oil_water' && method === 'decanting') {
    return {
      success: true,
      efficiencyPct: 97,
      residueLabel: 'Lớp dầu ăn nhẹ nằm trên',
      filtrateLabel: 'Lớp nước nặng chảy ra trước',
      principleEn: 'Immiscible liquids form separate layers according to density.',
      explanationVi:
        'Thành công! Dầu ăn nhẹ hơn và không tan trong nước nên nổi lên trên. Mở khóa phễu chiết cho nước chảy ra trước.',
    };
  }

  // Realistic scientific failure cases
  if (mixture === 'salt_water' && method === 'filtration') {
    return {
      success: false,
      efficiencyPct: 5,
      residueLabel: 'Không giữ được muối',
      filtrateLabel: 'Nước muối vẫn chảy qua giấy lọc',
      principleEn: 'Dissolved salt particles are too tiny to be stopped by filter paper.',
      explanationVi:
        'Chưa tách được! Muối đã hòa tan thành các hạt rất nhỏ đi xuyên qua lỗ giấy lọc cùng với nước.',
    };
  }
  if (mixture === 'sand_water' && method === 'magnet') {
    return {
      success: false,
      efficiencyPct: 5,
      residueLabel: 'Nam châm trống',
      filtrateLabel: 'Cả cát và nước vẫn trộn lẫn',
      principleEn: 'Neither sand nor water is magnetic.',
      explanationVi:
        'Chưa tách được! Cả cát lẫn nước đều không có từ tính nên nam châm không hút được thành phần nào.',
    };
  }
  if (mixture === 'iron_sand' && method === 'filtration') {
    return {
      success: false,
      efficiencyPct: 10,
      residueLabel: 'Cả mạt sắt và cát đều nằm trên giấy',
      filtrateLabel: 'Không có chất nào chảy qua',
      principleEn: 'Both solids are insoluble and too large to pass through filter paper.',
      explanationVi:
        'Chưa tách được! Cả mạt sắt và cát đều là chất rắn không tan nên bị giữ lại cùng nhau trên giấy lọc.',
    };
  }
  if (mixture === 'oil_water' && method === 'evaporation') {
    return {
      success: false,
      efficiencyPct: 20,
      residueLabel: 'Hỗn hợp dầu bị nóng sôi bắn nguy hiểm',
      filtrateLabel: 'Tốn năng lượng và khó thu nước sạch',
      principleEn: 'Decanting separates immiscible liquids far more safely and efficiently.',
      explanationVi:
        'Không nên dùng cách này! Dầu và nước đã tự phân lớp rõ rệt nên chỉ cần chiết/gạn là tách nhanh và an toàn nhất.',
    };
  }

  return {
    success: false,
    efficiencyPct: 15,
    residueLabel: 'Thành phần chưa tách hoàn toàn',
    filtrateLabel: 'Vẫn còn lẫn tạp chất',
    principleEn: 'Choose a method that matches the physical property difference of the mixture.',
    explanationVi:
      'Chưa hiệu quả! Hãy quan sát tính chất khác biệt chính của hỗn hợp (độ tan, từ tính, khối lượng riêng hoặc nhiệt độ sôi) để chọn đúng phương pháp.',
  };
}

import type { Question } from '../types';

export const EARTH_QUESTIONS: Question[] = [
  {
    id: 'ear-1',
    skillNode: 'EAR-WATER-01',
    strandKey: 'earth',
    strandLabel: 'Trái đất · Vòng tuần hoàn nước',
    level: 'L1',
    tags: ['VANDA', 'IKSC', 'PIMSO'],
    enHtml: 'On a warm afternoon, droplets of water form on the OUTSIDE of a cold glass of iced lemonade. Which process explains why these droplets appear?',
    viText: 'Buổi chiều ấm áp, giọt nước đọng ở MẶT NGOÀI ly nước chanh đá lạnh. Quá trình nào giải thích hiện tượng này?',
    options: [
      { key: 'A', en: 'Lemonade leaked through tiny holes in the glass.', vi: 'Nước chanh rỉ qua lỗ li ti của ly.' },
      { key: 'B', en: 'Evaporation of ice cubes.', vi: 'Đá viên trong ly bay hơi.' },
      { key: 'C', en: 'Condensation of water vapor from the surrounding air.', vi: 'Sự ngưng tụ của hơi nước trong không khí xung quanh.' },
      { key: 'D', en: 'Melting of the glass surface.', vi: 'Thủy tinh tan chảy.' },
    ],
    correct: 'C',
    distractors: {
      A: 'Sai — thủy tinh không thấm nước; giọt nước ngoài ly không có vị chua ngọt của chanh.',
      B: 'Sai — bay hơi chuyển từ lỏng sang khí, còn đây xuất hiện nước lỏng.',
      C: 'Đúng — hơi nước (water vapor) trong không khí chạm thành ly lạnh, mất nhiệt và ngưng tụ thành giọt nước.',
      D: 'Sai — thủy tinh chỉ chảy trên 1.000 °C.',
    },
    vocabKeys: ['condensation', 'water vapor'],
    socratic: [
      'Bước 1: Nếm nhẹ giọt nước ngoài ly nước ngọt lạnh — nó có vị ngọt không?',
      'Bước 2: Vậy nước đó đến từ không khí quanh ly! Hơi nước gặp lạnh thành giọt gọi là gì?',
    ],
    audit: 'Nguồn khung: Water Cycle (PIMSO / IKSC G4–5).',
    svg: `<svg viewBox="0 0 380 118" role="img" aria-label="Ly nước đá đọng giọt nước ngoài">
      <rect x="6" y="6" width="368" height="106" rx="10" fill="none" stroke="var(--border)" />
      <polygon points="150,24 230,24 218,98 162,98" fill="var(--cyan-soft)" stroke="var(--ink)" stroke-width="2" />
      <circle cx="151" cy="54" r="4" fill="var(--primary)" /><circle cx="156" cy="76" r="4.5" fill="var(--primary)" />
      <circle cx="229" cy="58" r="4" fill="var(--primary)" /><circle cx="224" cy="80" r="4.5" fill="var(--primary)" />
      <text x="24" y="62" fill="var(--ink)" font-size="12" font-weight="bold">Hơi nước (khí)</text>
      <text x="244" y="62" fill="var(--primary)" font-size="12" font-weight="bold">← Giọt nước đọng</text>
    </svg>`,
  },
  {
    id: 'ear-2',
    skillNode: 'EAR-WATER-02',
    strandKey: 'earth',
    strandLabel: 'Trái đất · Chu trình nước',
    level: 'L1',
    tags: ['IKSC', 'CAMBRIDGE_P4', 'PIMSO'],
    enHtml: 'In the water cycle, after water droplets in clouds grow heavy enough and fall to Earth as rain or snow, what is this step called?',
    viText: 'Trong vòng tuần hoàn nước, khi các giọt nước trong mây đủ nặng và rơi xuống mặt đất thành mưa hoặc tuyết, giai đoạn đó gọi là gì?',
    options: [
      { key: 'A', en: 'Evaporation.', vi: 'Sự bay hơi.' },
      { key: 'B', en: 'Condensation.', vi: 'Sự ngưng tụ.' },
      { key: 'C', en: 'Precipitation.', vi: 'Mưa / Giáng thủy.' },
      { key: 'D', en: 'Transpiration.', vi: 'Sự thoát hơi nước ở lá.' },
    ],
    correct: 'C',
    distractors: {
      A: 'Sai — bay hơi là nước mặt sông biển đi lên thành hơi.',
      B: 'Sai — ngưng tụ là hơi nước biến thành hạt nước tạo mây.',
      C: 'Đúng — mưa, tuyết và mưa đá rơi xuống đất gọi chung là precipitation.',
      D: 'Sai — thoát hơi nước là quá trình ở lá cây.',
    },
    vocabKeys: ['precipitation', 'evaporation', 'condensation'],
    socratic: [
      'Bước 1: Đọc đúng thứ tự: Nắng làm nước bốc lên (bay hơi) → gặp lạnh tạo mây (ngưng tụ) → rơi xuống gọi là gì?',
      'Bước 2: Ghi nhớ từ tiếng Anh precipitation = mưa/tuyết rơi xuống.',
    ],
    audit: 'Nguồn khung: Water Cycle Terminology (Cambridge / IKSC G4).',
    svg: `<svg viewBox="0 0 380 108" role="img" aria-label="Chu trình mưa rơi từ mây">
      <rect x="6" y="6" width="368" height="96" rx="10" fill="none" stroke="var(--border)" />
      <ellipse cx="190" cy="38" rx="58" ry="20" fill="var(--muted)" opacity="0.45" />
      <text x="190" y="42" text-anchor="middle" fill="var(--ink)" font-size="12" font-weight="bold">Mây (Ngưng tụ)</text>
      <line x1="164" y1="62" x2="156" y2="84" stroke="var(--primary)" stroke-width="2.6" />
      <line x1="190" y1="62" x2="182" y2="84" stroke="var(--primary)" stroke-width="2.6" />
      <line x1="216" y1="62" x2="208" y2="84" stroke="var(--primary)" stroke-width="2.6" />
      <text x="275" y="76" fill="var(--primary)" font-size="12" font-weight="bold">← Bước nào?</text>
    </svg>`,
  },
  {
    id: 'ear-3',
    skillNode: 'EAR-SOIL-02',
    strandKey: 'earth',
    strandLabel: 'Trái đất · Thử nghiệm đất (HOTS)',
    level: 'L2',
    tags: ['VANDA', 'PIMSO', 'CAMBRIDGE_P4'],
    enHtml: '100 ml of water is poured into three funnels with equal amounts of soil. Time taken for water to drain: Sandy soil = 12 s, Loam = 35 s, Clay = 95 s. Which soil has the HIGHEST [[permeability]]?',
    viText: 'Rót 100 ml nước vào 3 phễu đất bằng nhau. Thời gian nước chảy qua: Đất cát 12 giây, Đất thịt 35 giây, Đất sét 95 giây. Loại đất nào thấm nước NHANH NHẤT?',
    options: [
      { key: 'A', en: 'Sandy soil.', vi: 'Đất cát.' },
      { key: 'B', en: 'Loam soil.', vi: 'Đất thịt.' },
      { key: 'C', en: 'Clay soil.', vi: 'Đất sét.' },
      { key: 'D', en: 'All three soils have the same permeability.', vi: 'Cả ba thấm nhanh bằng nhau.' },
    ],
    correct: 'A',
    distractors: {
      A: 'Đúng — hạt cát to tạo nhiều khe hở lớn nên nước đi qua nhanh nhất (chỉ 12 giây).',
      B: 'Sai — đất thịt thấm trung bình (35 giây).',
      C: 'Sai — hạt sét siêu mịn xếp khít nên giữ nước lâu nhất (95 giây — độ thấm thấp nhất).',
      D: 'Sai — số giây chênh lệch rất lớn giữa 3 loại đất.',
    },
    vocabKeys: ['permeability', 'fair test'],
    socratic: [
      'Bước 1: Thời gian càng NGẮN (12 giây) nghĩa là nước chảy qua càng nhanh hay càng chậm?',
      'Bước 2: Loại đất nào để nước xuyên qua nhanh nhất thì độ thấm cao nhất?',
    ],
    audit: 'Nguồn khung: Soil Permeability Experiment (VANDA / PIMSO G4–5).',
    svg: `<svg viewBox="0 0 380 110" role="img" aria-label="So sánh thời gian thấm nước của 3 loại đất">
      <rect x="6" y="6" width="368" height="98" rx="10" fill="none" stroke="var(--border)" />
      <rect x="34" y="28" width="90" height="54" rx="8" fill="var(--amber-soft)" stroke="var(--amber)" stroke-width="2" />
      <text x="79" y="50" text-anchor="middle" fill="var(--ink)" font-size="12" font-weight="bold">Đất cát</text>
      <text x="79" y="69" text-anchor="middle" fill="var(--amber)" font-size="12" font-weight="bold">12 giây</text>
      <rect x="145" y="28" width="90" height="54" rx="8" fill="var(--ok-soft)" stroke="var(--ok)" stroke-width="2" />
      <text x="190" y="50" text-anchor="middle" fill="var(--ink)" font-size="12" font-weight="bold">Đất thịt</text>
      <text x="190" y="69" text-anchor="middle" fill="var(--ok)" font-size="12" font-weight="bold">35 giây</text>
      <rect x="256" y="28" width="90" height="54" rx="8" fill="var(--primary-soft)" stroke="var(--primary)" stroke-width="2" />
      <text x="301" y="50" text-anchor="middle" fill="var(--ink)" font-size="12" font-weight="bold">Đất sét</text>
      <text x="301" y="69" text-anchor="middle" fill="var(--primary)" font-size="12" font-weight="bold">95 giây</text>
    </svg>`,
  },
  {
    id: 'ear-4',
    skillNode: 'EAR-LAND-01',
    strandKey: 'earth',
    strandLabel: 'Trái đất · Địa chất',
    level: 'L2',
    tags: ['PIMSO', 'IKSC', 'VANDA'],
    enHtml: 'Rain and freezing ice break big rocks into smaller pebbles in place ([[weathering]]). When a fast river then carries those pebbles downstream, that movement is called:',
    viText: 'Mưa và băng giá làm đá nứt vỡ tại chỗ (phong hóa). Sau đó dòng sông xiết cuốn các mảnh đá trôi đi nơi khác — quá trình di chuyển đó gọi là gì?',
    options: [
      { key: 'A', en: 'Erosion.', vi: 'Sự xói mòn & cuốn trôi.' },
      { key: 'B', en: 'Condensation.', vi: 'Sự ngưng tụ.' },
      { key: 'C', en: 'Photosynthesis.', vi: 'Sự quang hợp.' },
      { key: 'D', en: 'Rotation.', vi: 'Sự tự quay.' },
    ],
    correct: 'A',
    distractors: {
      A: 'Đúng — phong hóa (weathering) là phá vỡ tại chỗ, còn xói mòn (erosion) là mang đi nơi khác nhờ gió, nước, băng.',
      B: 'Sai — ngưng tụ thuộc chu trình nước trong khí quyển.',
      C: 'Sai — quang hợp là quá trình của thực vật.',
      D: 'Sai — tự quay là chuyển động của hành tinh.',
    },
    vocabKeys: ['weathering', 'erosion'],
    socratic: [
      'Bước 1: Đập đá vỡ tại chỗ và quét đá đi nơi khác là 2 việc giống hay khác nhau?',
      'Bước 2: Từ tiếng Anh nào nghĩa là “cuốn trôi đi nơi khác”?',
    ],
    audit: 'Nguồn khung: Weathering vs Erosion (PIMSO G4–5).',
    svg: `<svg viewBox="0 0 380 104" role="img" aria-label="Phong hóa tại chỗ và xói mòn cuốn trôi">
      <rect x="6" y="6" width="368" height="92" rx="10" fill="none" stroke="var(--border)" />
      <polygon points="34,78 78,28 134,78" fill="var(--muted)" opacity="0.5" stroke="var(--ink)" stroke-width="2" />
      <text x="84" y="68" text-anchor="middle" fill="var(--ink)" font-size="11" font-weight="bold">Đá vỡ tại chỗ</text>
      <path d="M148 56 Q200 42 252 58 T344 54" fill="none" stroke="var(--cyan)" stroke-width="4" />
      <circle cx="206" cy="54" r="5" fill="var(--ink)" /><circle cx="268" cy="60" r="4" fill="var(--ink)" />
      <text x="250" y="38" text-anchor="middle" fill="var(--primary)" font-size="12" font-weight="bold">Dòng nước cuốn đi = ?</text>
    </svg>`,
  },
  {
    id: 'ear-5',
    skillNode: 'EAR-FOSSIL-01',
    strandKey: 'earth',
    strandLabel: 'Trái đất · Hóa thạch',
    level: 'L2',
    tags: ['CAMBRIDGE_P5', 'PIMSO', 'IKSC'],
    enHtml: 'Scientists discover undisturbed horizontal rock layers: Layer 1 (top) has bird bones, Layer 2 (middle) has seashell fossils, and Layer 3 (bottom) has trilobite [[fossil]]s. Which is OLDEST?',
    viText: 'Các nhà khoa học thấy 3 lớp đá trầm tích chưa bị xáo trộn: Lớp 1 (trên cùng) có xương chim, Lớp 2 (giữa) có vỏ sò, Lớp 3 (dưới cùng) có hóa thạch bọ ba thùy. Hóa thạch nào CỔ NHẤT?',
    options: [
      { key: 'A', en: 'Bird bones (Layer 1).', vi: 'Xương chim (Lớp 1).' },
      { key: 'B', en: 'Seashell fossils (Layer 2).', vi: 'Vỏ sò (Lớp 2).' },
      { key: 'C', en: 'Trilobite fossils (Layer 3).', vi: 'Bọ ba thùy (Lớp 3).' },
      { key: 'D', en: 'All three formed on the same day.', vi: 'Cả ba hình thành cùng một ngày.' },
    ],
    correct: 'C',
    distractors: {
      A: 'Sai — lớp trên cùng mới được bồi đắp gần đây nhất nên trẻ nhất.',
      B: 'Sai — lớp giữa cổ hơn lớp 1 nhưng trẻ hơn lớp 3.',
      C: 'Đúng — theo nguyên tắc xếp chồng địa tầng, lớp trầm tích nằm càng sâu bên dưới thì càng cổ.',
      D: 'Sai — các lớp đá tích tụ dần qua hàng triệu năm.',
    },
    vocabKeys: ['fossil'],
    socratic: [
      'Bước 1: Khi con xếp một chồng sách từ thứ Hai đến thứ Sáu, quyển sách nằm ở dưới đáy là mới nhất hay cũ nhất?',
      'Bước 2: Các lớp đất đá cũng xếp chồng như vậy — lớp nào cổ nhất?',
    ],
    audit: 'Nguồn khung: Sedimentary Layers & Fossils (Cambridge / PIMSO).',
    svg: `<svg viewBox="0 0 380 112" role="img" aria-label="Ba lớp đá trầm tích xếp chồng">
      <rect x="6" y="6" width="368" height="100" rx="10" fill="none" stroke="var(--border)" />
      <rect x="52" y="20" width="276" height="24" rx="4" fill="var(--ok-soft)" stroke="var(--ok)" stroke-width="1.5" />
      <text x="190" y="36" text-anchor="middle" fill="var(--ink)" font-size="11" font-weight="bold">Lớp 1 (Trên) · Xương chim</text>
      <rect x="52" y="46" width="276" height="24" rx="4" fill="var(--cyan-soft)" stroke="var(--cyan)" stroke-width="1.5" />
      <text x="190" y="62" text-anchor="middle" fill="var(--ink)" font-size="11" font-weight="bold">Lớp 2 (Giữa) · Vỏ sò</text>
      <rect x="52" y="72" width="276" height="24" rx="4" fill="var(--amber-soft)" stroke="var(--amber)" stroke-width="1.5" />
      <text x="190" y="88" text-anchor="middle" fill="var(--ink)" font-size="11" font-weight="bold">Lớp 3 (Dưới cùng) · Bọ ba thùy</text>
    </svg>`,
  },
  {
    id: 'ear-6',
    skillNode: 'EAR-ENRG-01',
    strandKey: 'earth',
    strandLabel: 'Trái đất · Năng lượng sạch',
    level: 'L1',
    tags: ['IKSC', 'VANDA', 'PIMSO'],
    enHtml: 'Which pair lists ONLY [[renewable]] energy sources that will NOT run out on human timescales?',
    viText: 'Cặp nào chỉ gồm các nguồn năng lượng TÁI TẠO (không bị cạn kiệt theo thời gian)?',
    options: [
      { key: 'A', en: 'Coal and natural gas.', vi: 'Than đá và khí thiên nhiên.' },
      { key: 'B', en: 'Solar power and wind power.', vi: 'Năng lượng mặt trời và năng lượng gió.' },
      { key: 'C', en: 'Crude oil and coal.', vi: 'Dầu mỏ và than đá.' },
      { key: 'D', en: 'Gasoline and wind power.', vi: 'Xăng dầu và năng lượng gió.' },
    ],
    correct: 'B',
    distractors: {
      A: 'Sai — cả than đá và khí thiên nhiên đều là nhiên liệu hóa thạch hữu hạn.',
      B: 'Đúng — ánh nắng và gió được tự nhiên cung cấp liên tục, không gây cạn kiệt.',
      C: 'Sai — dầu mỏ và than đá mất hàng triệu năm mới hình thành.',
      D: 'Sai — xăng dầu không phải năng lượng tái tạo.',
    },
    vocabKeys: ['renewable'],
    socratic: [
      'Bước 1: Than đá và dầu mỏ đốt hết rồi có tự mọc lại sau 1 đêm không?',
      'Bước 2: Còn ánh nắng Mặt Trời và gió thì sao?',
    ],
    audit: 'Nguồn khung: Renewable Energy (IKSC / MOE SG).',
    svg: `<svg viewBox="0 0 380 100" role="img" aria-label="Năng lượng mặt trời và gió">
      <rect x="6" y="6" width="368" height="88" rx="10" fill="none" stroke="var(--border)" />
      <circle cx="110" cy="48" r="22" fill="var(--amber)" opacity="0.9" />
      <text x="110" y="84" text-anchor="middle" fill="var(--ink)" font-size="12" font-weight="bold">Mặt Trời</text>
      <text x="190" y="54" text-anchor="middle" fill="var(--ok)" font-size="18" font-weight="bold">+</text>
      <line x1="270" y1="68" x2="270" y2="36" stroke="var(--ink)" stroke-width="3" />
      <line x1="270" y1="36" x2="294" y2="26" stroke="var(--cyan)" stroke-width="3.5" />
      <line x1="270" y1="36" x2="246" y2="28" stroke="var(--cyan)" stroke-width="3.5" />
      <line x1="270" y1="36" x2="274" y2="60" stroke="var(--cyan)" stroke-width="3.5" />
      <text x="270" y="84" text-anchor="middle" fill="var(--ink)" font-size="12" font-weight="bold">Gió</text>
    </svg>`,
  },
];

import type { Question } from '../types';

export const SPACE_QUESTIONS: Question[] = [
  {
    id: 'spa-1',
    skillNode: 'SPA-ECL-01',
    strandKey: 'space',
    strandLabel: 'Thiên văn · Nhật thực',
    level: 'L2',
    tags: ['PIMSO', 'VANDA', 'IKSC'],
    labTarget: 'eclipse',
    labBtnLabel: '🌑 Mở Lab Nhật thực',
    enHtml: 'During a [[solar eclipse]], an observer standing inside the Moon’s [[umbra]] sees the Sun covered. Which alignment and [[lunar phase]] produce a solar eclipse?',
    viText: 'Trong hiện tượng nhật thực, người đứng trong vùng bóng tối hoàn toàn (umbra) của Mặt Trăng thấy Mặt Trời bị che. Thứ tự thẳng hàng và pha Mặt Trăng nào gây ra nhật thực?',
    options: [
      { key: 'A', en: 'Sun — Earth — Moon (Full Moon).', vi: 'Mặt Trời — Trái Đất — Mặt Trăng (Trăng tròn).' },
      { key: 'B', en: 'Sun — Moon — Earth (New Moon).', vi: 'Mặt Trời — Mặt Trăng — Trái Đất (Trăng non).' },
      { key: 'C', en: 'Earth — Sun — Moon (Quarter Moon).', vi: 'Trái Đất — Mặt Trời — Mặt Trăng (Bán nguyệt).' },
      { key: 'D', en: 'Moon — Sun — Earth (Full Moon).', vi: 'Mặt Trăng — Mặt Trời — Trái Đất (Trăng tròn).' },
    ],
    correct: 'B',
    distractors: {
      A: 'Sai — Trái Đất ở giữa là Nguyệt thực (Lunar Eclipse) vào đêm Trăng tròn.',
      B: 'Đúng — Mặt Trăng nằm giữa Mặt Trời và Trái Đất, mặt hướng về ta tối hoàn toàn (Trăng non).',
      C: 'Sai — Mặt Trời không nằm giữa Trái Đất và Mặt Trăng.',
      D: 'Sai — tương tự C, khoảng cách Mặt Trời xa hơn rất nhiều.',
    },
    vocabKeys: ['solar eclipse', 'umbra', 'penumbra', 'lunar phase'],
    socratic: [
      'Bước 1: Dùng đèn pin (Mặt Trời), bóng bàn (Mặt Trăng), quả cam (Trái Đất) — vật nào ở giữa để bóng che quả cam?',
      'Bước 2: Nhìn từ quả cam về bóng bàn, mặt quay về ta đang sáng hay tối?',
    ],
    audit: 'Nguồn khung: Eclipses & Phases (PIMSO / VANDA G4–5).',
    svg: `<svg viewBox="0 0 380 112" role="img" aria-label="Sơ đồ Nhật thực">
      <rect x="6" y="6" width="368" height="100" rx="10" fill="none" stroke="var(--border)" />
      <circle cx="58" cy="54" r="24" fill="var(--amber)" opacity="0.9" />
      <text x="58" y="96" text-anchor="middle" fill="var(--ink)" font-size="11" font-weight="bold">Mặt Trời</text>
      <circle cx="192" cy="54" r="10" fill="var(--ink)" />
      <text x="192" y="96" text-anchor="middle" fill="var(--ink)" font-size="11" font-weight="bold">? (Giữa)</text>
      <polygon points="200,46 280,54 200,62" fill="var(--muted)" opacity="0.45" />
      <circle cx="302" cy="54" r="18" fill="var(--primary)" opacity="0.9" />
      <text x="302" y="96" text-anchor="middle" fill="var(--ink)" font-size="11" font-weight="bold">Trái Đất</text>
    </svg>`,
  },
  {
    id: 'spa-2',
    skillNode: 'SPA-ECL-02',
    strandKey: 'space',
    strandLabel: 'Thiên văn · Nguyệt thực',
    level: 'L2',
    tags: ['PIMSO', 'IKSC', 'CAMBRIDGE_P5'],
    labTarget: 'eclipse',
    labBtnLabel: '🌕 Kiểm chứng trên Lab (0°)',
    enHtml: 'A [[lunar eclipse]] happens when Earth passes directly between the Sun and the Moon, casting its shadow across the Moon. Which [[lunar phase]] is it?',
    viText: 'Nguyệt thực xảy ra khi Trái Đất đi vào giữa Mặt Trời và Mặt Trăng, đổ bóng lên Mặt Trăng. Khi đó Mặt Trăng đang ở pha nào?',
    options: [
      { key: 'A', en: 'New Moon.', vi: 'Trăng non.' },
      { key: 'B', en: 'First Quarter.', vi: 'Bán nguyệt đầu tháng.' },
      { key: 'C', en: 'Full Moon.', vi: 'Trăng tròn.' },
      { key: 'D', en: 'Crescent Moon.', vi: 'Trăng lưỡi liềm.' },
    ],
    correct: 'C',
    distractors: {
      A: 'Sai — Trăng non là khi Mặt Trăng ở giữa Mặt Trời và Trái Đất (có thể gây nhật thực).',
      B: 'Sai — Trăng bán nguyệt tạo góc 90°, không thẳng hàng để rơi vào bóng Trái Đất.',
      C: 'Đúng — khi Trái Đất ở giữa Mặt Trời và Mặt Trăng, cả mặt Mặt Trăng hướng về Trái Đất được chiếu sáng (Trăng tròn / Rằm).',
      D: 'Sai — góc không thẳng hàng.',
    },
    vocabKeys: ['lunar eclipse', 'lunar phase', 'umbra'],
    socratic: [
      'Bước 1: Nguyệt thực thường xảy ra vào đêm Rằm (Trăng tròn) hay ngày Mùng 1?',
      'Bước 2: Trên mô hình Lab, kéo góc về 0° xem vị trí 3 thiên thể có thẳng hàng không.',
    ],
    audit: 'Nguồn khung: Sun–Earth–Moon Eclipses (PIMSO G4–5).',
    svg: `<svg viewBox="0 0 380 108" role="img" aria-label="Sơ đồ Nguyệt thực">
      <rect x="6" y="6" width="368" height="96" rx="10" fill="none" stroke="var(--border)" />
      <circle cx="58" cy="52" r="22" fill="var(--amber)" opacity="0.9" />
      <circle cx="192" cy="52" r="18" fill="var(--primary)" />
      <polygon points="208,36 312,44 312,60 208,68" fill="var(--ink)" opacity="0.22" />
      <circle cx="304" cy="52" r="11" fill="#991b1b" />
      <text x="192" y="90" text-anchor="middle" fill="var(--ink)" font-size="11" font-weight="bold">Trái Đất đổ bóng lên Mặt Trăng</text>
    </svg>`,
  },
  {
    id: 'spa-3',
    skillNode: 'SPA-ROT-01',
    strandKey: 'space',
    strandLabel: 'Thiên văn · Ngày và Đêm',
    level: 'L1',
    tags: ['CAMBRIDGE_P4', 'IKSC', 'PIMSO'],
    enHtml: 'What causes the cycle of day and night on Earth every 24 hours?',
    viText: 'Điều gì tạo ra chu kỳ ngày và đêm lặp lại mỗi 24 giờ trên Trái Đất?',
    options: [
      { key: 'A', en: 'Earth’s rotation on its own axis.', vi: 'Trái Đất tự quay quanh trục của chính nó.' },
      { key: 'B', en: 'The Sun orbiting around the Earth.', vi: 'Mặt Trời quay quanh Trái Đất.' },
      { key: 'C', en: 'The Moon blocking the Sun every night.', vi: 'Mặt Trăng che Mặt Trời mỗi đêm.' },
      { key: 'D', en: 'Earth’s revolution around the Sun.', vi: 'Trái Đất quay quanh Mặt Trời.' },
    ],
    correct: 'A',
    distractors: {
      A: 'Đúng — Trái Đất tự quay 1 vòng quanh trục mất ~24 giờ; nửa hướng về Mặt Trời là ban ngày, nửa khuất là ban đêm.',
      B: 'Sai — Mặt Trời là trung tâm, Trái Đất quay quanh Mặt Trời.',
      C: 'Sai — Mặt Trăng không gây ra đêm hàng ngày.',
      D: 'Sai — chuyển động quanh Mặt Trời mất 1 năm (365,25 ngày), liên quan đến các mùa.',
    },
    vocabKeys: ['rotation', 'revolution'],
    socratic: [
      'Bước 1: Con tự xoay người 1 vòng cạnh đèn bàn — lúc nào mặt con sáng, lúc nào sau lưng tối?',
      'Bước 2: Tự quay quanh trục mất bao lâu? (24 giờ = 1 ngày đêm!)',
    ],
    audit: 'Nguồn khung: Earth Rotation (MOE SG / Cambridge P4).',
    svg: `<svg viewBox="0 0 380 108" role="img" aria-label="Trái Đất tự quay tạo ngày và đêm">
      <rect x="6" y="6" width="368" height="96" rx="10" fill="none" stroke="var(--border)" />
      <circle cx="72" cy="54" r="24" fill="var(--amber)" opacity="0.9" />
      <circle cx="240" cy="54" r="26" fill="var(--ink)" opacity="0.82" />
      <path d="M240 28 A26 26 0 0 0 240 80 Z" fill="var(--primary)" />
      <text x="196" y="58" fill="var(--amber)" font-size="11" font-weight="bold">Ngày</text>
      <text x="274" y="58" fill="var(--muted)" font-size="11" font-weight="bold">Đêm</text>
    </svg>`,
  },
  {
    id: 'spa-4',
    skillNode: 'SPA-SHAD-02',
    strandKey: 'space',
    strandLabel: 'Thiên văn · Bóng nắng',
    level: 'L2',
    tags: ['VANDA', 'IKSC', 'CAMBRIDGE_P5'],
    enHtml: 'Students measure the shadow length of a vertical stick on a sunny day: 8:00 AM = 180 cm, 12:00 PM = 20 cm, 4:00 PM = 175 cm. Why is the shadow SHORTEST at noon?',
    viText: 'Đo bóng một cái cọc thẳng đứng trong ngày nắng: 8h = 180 cm, 12h = 20 cm, 16h = 175 cm. Tại sao bóng ngắn nhất lúc giữa trưa?',
    options: [
      { key: 'A', en: 'The stick shrinks in hot weather.', vi: 'Cái cọc co ngắn lại khi trời nóng.' },
      { key: 'B', en: 'The Sun is highest in the sky at noon.', vi: 'Mặt Trời lên cao nhất trên bầu trời lúc trưa.' },
      { key: 'C', en: 'The stick absorbs sunlight at noon.', vi: 'Cái cọc hút hết nắng lúc trưa.' },
      { key: 'D', en: 'The Moon pulls the shadow shorter.', vi: 'Mặt Trăng kéo bóng ngắn lại.' },
    ],
    correct: 'B',
    distractors: {
      A: 'Sai — chiều dài gỗ không đổi đáng kể.',
      B: 'Đúng — khi nguồn sáng ở góc cao nhất (gần đỉnh đầu), tia sáng chiếu gần thẳng đứng nên bóng ngắn nhất.',
      C: 'Sai — bóng do vật chắn sáng tạo ra, không phải do hút sáng.',
      D: 'Sai — Mặt Trăng không ảnh hưởng độ dài bóng nắng.',
    },
    vocabKeys: ['rotation'],
    socratic: [
      'Bước 1: Con cầm đèn pin chiếu từ sát mặt bàn (thấp) và từ thẳng trên đỉnh đầu (cao) xuống cục tẩy — lúc nào bóng dài hơn?',
      'Bước 2: Lúc 12 giờ trưa Mặt Trời ở vị trí cao nhất hay thấp nhất?',
    ],
    audit: 'Nguồn khung: Shadows & Sun Position (VANDA / Cambridge P5).',
    svg: `<svg viewBox="0 0 380 108" role="img" aria-label="Bóng cọc ngắn lúc 12h trưa">
      <rect x="6" y="6" width="368" height="96" rx="10" fill="none" stroke="var(--border)" />
      <line x1="36" y1="82" x2="344" y2="82" stroke="var(--ink)" stroke-width="2" />
      <line x1="110" y1="42" x2="110" y2="82" stroke="var(--primary)" stroke-width="4" />
      <line x1="110" y1="82" x2="188" y2="82" stroke="var(--muted)" stroke-width="6" />
      <text x="148" y="96" text-anchor="middle" fill="var(--ink)" font-size="11">8h: 180cm</text>
      <line x1="270" y1="42" x2="270" y2="82" stroke="var(--primary)" stroke-width="4" />
      <line x1="270" y1="82" x2="282" y2="82" stroke="var(--muted)" stroke-width="6" />
      <text x="276" y="96" text-anchor="middle" fill="var(--ink)" font-size="11">12h: 20cm</text>
      <circle cx="270" cy="20" r="9" fill="var(--amber)" />
    </svg>`,
  },
  {
    id: 'spa-5',
    skillNode: 'SPA-SOL-01',
    strandKey: 'space',
    strandLabel: 'Thiên văn · Hệ Mặt Trời',
    level: 'L1',
    tags: ['PIMSO', 'IKSC'],
    enHtml: 'Which planet in our Solar System is known as a giant gas planet (NOT a rocky inner planet)?',
    viText: 'Hành tinh nào dưới đây trong Hệ Mặt Trời là hành tinh khí khổng lồ (KHÔNG phải hành tinh đá vòng trong)?',
    options: [
      { key: 'A', en: 'Mercury.', vi: 'Sao Thủy.' },
      { key: 'B', en: 'Venus.', vi: 'Sao Kim.' },
      { key: 'C', en: 'Mars.', vi: 'Sao Hỏa.' },
      { key: 'D', en: 'Jupiter.', vi: 'Sao Mộc.' },
    ],
    correct: 'D',
    distractors: {
      A: 'Sai — Sao Thủy là hành tinh đá nhỏ gần Mặt Trời nhất.',
      B: 'Sai — Sao Kim là hành tinh đá vòng trong.',
      C: 'Sai — Sao Hỏa là hành tinh đá màu đỏ.',
      D: 'Đúng — 4 hành tinh vòng ngoài là khí/băng khổng lồ: Sao Mộc (Jupiter), Sao Thổ, Thiên Vương, Hải Vương.',
    },
    vocabKeys: ['revolution'],
    socratic: [
      'Bước 1: Đọc thứ tự 4 hành tinh đá gần Mặt Trời: Thủy – Kim – Trái Đất – Hỏa.',
      'Bước 2: Hành tinh khổng lồ tiếp theo ngay sau Sao Hỏa là gì?',
    ],
    audit: 'Nguồn khung: Solar System Planets (PIMSO G4–5).',
    svg: `<svg viewBox="0 0 380 100" role="img" aria-label="Hành tinh đá vòng trong và hành tinh khí vòng ngoài">
      <rect x="6" y="6" width="368" height="88" rx="10" fill="none" stroke="var(--border)" />
      <circle cx="48" cy="48" r="18" fill="var(--amber)" />
      <circle cx="96" cy="48" r="6" fill="var(--muted)" />
      <circle cx="128" cy="48" r="9" fill="var(--amber)" opacity="0.7" />
      <circle cx="164" cy="48" r="10" fill="var(--primary)" />
      <circle cx="202" cy="48" r="8" fill="var(--bad)" />
      <line x1="230" y1="22" x2="230" y2="74" stroke="var(--border-strong)" stroke-dasharray="4 4" />
      <circle cx="292" cy="48" r="24" fill="#d97706" opacity="0.82" />
      <text x="148" y="84" text-anchor="middle" fill="var(--muted)" font-size="11">Hành tinh đá</text>
      <text x="292" y="84" text-anchor="middle" fill="var(--ink)" font-size="11" font-weight="bold">Khí khổng lồ (?)</text>
    </svg>`,
  },
  {
    id: 'spa-6',
    skillNode: 'SPA-SEAS-02',
    strandKey: 'space',
    strandLabel: 'Thiên văn · Các mùa trên Trái Đất',
    level: 'L3',
    tags: ['VANDA', 'PIMSO', 'CAMBRIDGE_P5'],
    enHtml: 'What is the MAIN reason Earth experiences four different seasons (spring, summer, autumn, winter)?',
    viText: 'Nguyên nhân CHÍNH khiến Trái Đất có 4 mùa khác nhau (xuân, hạ, thu, đông) là gì?',
    options: [
      { key: 'A', en: 'Earth’s axis tilt (23.5°) combined with its revolution around the Sun.', vi: 'Trục Trái Đất nghiêng 23,5° kết hợp với chuyển động quanh Mặt Trời.' },
      { key: 'B', en: 'The Moon moving closer and farther from Earth.', vi: 'Mặt Trăng lúc lại gần lúc ra xa Trái Đất.' },
      { key: 'C', en: 'The Sun turning brighter in summer and dimmer in winter.', vi: 'Mặt Trời sáng mạnh mùa hè và yếu mùa đông.' },
      { key: 'D', en: 'Earth spinning faster during July.', vi: 'Trái Đất tự quay nhanh hơn vào tháng 7.' },
    ],
    correct: 'A',
    distractors: {
      A: 'Đúng — nhờ độ nghiêng trục 23,5°, trong khi đi quanh Mặt Trời mỗi bán cầu lần lượt ngả về phía nắng (mùa hè) hoặc chếch xa nắng (mùa đông).',
      B: 'Sai — Mặt Trăng không điều khiển nhiệt độ các mùa.',
      C: 'Sai — năng lượng phát ra từ Mặt Trời gần như không đổi quanh năm.',
      D: 'Sai — tốc độ tự quay quanh trục ổn định ~24 giờ.',
    },
    vocabKeys: ['axis tilt', 'revolution'],
    socratic: [
      'Bước 1: Nếu Trái Đất đứng thẳng tắp không nghiêng trục thì quanh năm nắng chiếu vào mỗi nơi có đổi không?',
      'Bước 2: Nhờ trục nghiêng 23,5° khi đi quanh Mặt Trời, lúc bán cầu Bắc ngả về nắng thì đó là mùa gì?',
    ],
    audit: 'Nguồn khung: Axial Tilt & Seasons (VANDA / PIMSO G5).',
    svg: `<svg viewBox="0 0 380 104" role="img" aria-label="Trục Trái Đất nghiêng 23,5 độ">
      <rect x="6" y="6" width="368" height="92" rx="10" fill="none" stroke="var(--border)" />
      <circle cx="88" cy="52" r="22" fill="var(--amber)" opacity="0.9" />
      <line x1="250" y1="16" x2="250" y2="88" stroke="var(--muted)" stroke-dasharray="3 3" />
      <g transform="rotate(-23.5 250 52)">
        <circle cx="250" cy="52" r="22" fill="var(--primary)" opacity="0.9" />
        <line x1="250" y1="18" x2="250" y2="86" stroke="var(--bad)" stroke-width="2.6" />
      </g>
      <text x="310" y="42" fill="var(--bad)" font-size="11" font-weight="bold">Nghiêng 23,5°</text>
      <text x="310" y="60" fill="var(--ink)" font-size="11">Quay quanh Mặt Trời</text>
    </svg>`,
  },
];

import type { Question } from '../types';

export const BIOLOGY_QUESTIONS: Question[] = [
  {
    id: 'bio-1',
    skillNode: 'BIO-PLANT-01',
    strandKey: 'biology',
    strandLabel: 'Sinh học · Quang hợp',
    level: 'L1',
    tags: ['VANDA', 'IKSC', 'PIMSO', 'CAMBRIDGE_P4'],
    enHtml: 'A healthy green plant is sealed inside a transparent glass jar on a sunny windowsill. During [[photosynthesis]], [[chlorophyll]] absorbs sunlight. After 4 hours, how does oxygen (O₂) inside the jar change?',
    viText: 'Một chậu cây xanh đặt trong bình thủy tinh trong suốt đậy kín ngoài nắng. Khi quang hợp, diệp lục hấp thụ ánh sáng. Sau 4 giờ, lượng khí oxy (O₂) trong bình thay đổi thế nào?',
    options: [
      { key: 'A', en: 'Oxygen decreases because plants only absorb oxygen.', vi: 'Oxy giảm vì cây chỉ hút oxy.' },
      { key: 'B', en: 'Oxygen increases because photosynthesis releases oxygen.', vi: 'Oxy tăng vì quang hợp thải khí oxy.' },
      { key: 'C', en: 'Oxygen stays exactly the same.', vi: 'Oxy giữ nguyên không đổi.' },
      { key: 'D', en: 'Oxygen turns into liquid water.', vi: 'Oxy biến thành nước lỏng.' },
    ],
    correct: 'B',
    distractors: {
      A: 'Sai — dưới nắng mạnh, quang hợp diễn ra nhanh hơn hô hấp nên lượng O₂ tổng cộng tăng.',
      B: 'Đúng — cây hấp thụ CO₂ + nước dưới ánh sáng mặt trời và thải khí oxy (O₂).',
      C: 'Sai — bình kín không thoát khí nên nồng độ O₂ tăng rõ rệt.',
      D: 'Sai — khí oxy là đơn chất, không tự hóa thành nước (H₂O).',
    },
    vocabKeys: ['photosynthesis', 'chlorophyll'],
    socratic: [
      'Bước 1: Bình đặt ngoài nắng hay trong tủ tối? Vậy cây đang quang hợp hay chỉ hô hấp?',
      'Bước 2: Khi quang hợp, cây nhả ra khí gì giúp con người hít thở?',
    ],
    audit: 'Nguồn khung: Life Processes (MOE SG / PIMSO G4–5).',
    svg: `<svg viewBox="0 0 380 128" role="img" aria-label="Bình kính kín có cây xanh ngoài nắng">
      <rect x="6" y="6" width="368" height="116" rx="10" fill="none" stroke="var(--border)" />
      <circle cx="72" cy="40" r="18" fill="var(--amber)" opacity="0.9" />
      <line x1="98" y1="44" x2="152" y2="56" stroke="var(--amber)" stroke-width="2.4" stroke-dasharray="4 3" />
      <rect x="164" y="22" width="110" height="88" rx="12" fill="var(--card)" stroke="var(--ink)" stroke-width="2" />
      <rect x="180" y="14" width="78" height="10" rx="3" fill="var(--muted)" />
      <rect x="198" y="86" width="42" height="18" rx="3" fill="var(--amber)" opacity="0.65" />
      <line x1="219" y1="86" x2="219" y2="50" stroke="var(--ok)" stroke-width="3" />
      <ellipse cx="204" cy="64" rx="13" ry="6" fill="var(--ok)" transform="rotate(-24 204 64)" />
      <ellipse cx="234" cy="60" rx="13" ry="6" fill="var(--ok)" transform="rotate(24 234 60)" />
      <text x="292" y="54" fill="var(--ink)" font-size="12" font-weight="bold">CO₂ ↓</text>
      <text x="292" y="78" fill="var(--ok)" font-size="12" font-weight="bold">O₂ ↑ (?)</text>
    </svg>`,
  },
  {
    id: 'bio-2',
    skillNode: 'BIO-ECO-02',
    strandKey: 'biology',
    strandLabel: 'Sinh học · Hệ sinh thái',
    level: 'L2',
    tags: ['VANDA', 'IKSC', 'HKISO', 'PIMSO'],
    enHtml: 'In a grassland [[food web]]: Grass → Rabbits → Foxes. If a disease suddenly removes most of the foxes (the [[predator]]), what is the MOST likely short-term change?',
    viText: 'Trong lưới thức ăn đồng cỏ: Cỏ → Thỏ → Cáo. Nếu dịch bệnh làm số lượng cáo (loài săn mồi) giảm mạnh đột ngột, điều gì dễ xảy ra NHẤT trong ngắn hạn?',
    options: [
      { key: 'A', en: 'Rabbits increase, so grass decreases.', vi: 'Số thỏ tăng lên, nên cỏ giảm xuống.' },
      { key: 'B', en: 'Rabbits decrease, so grass increases.', vi: 'Số thỏ giảm xuống, nên cỏ tăng lên.' },
      { key: 'C', en: 'Both rabbits and grass immediately double.', vi: 'Cả thỏ và cỏ đều tăng gấp đôi.' },
      { key: 'D', en: 'Grass is completely unaffected.', vi: 'Cỏ hoàn toàn không bị ảnh hưởng.' },
    ],
    correct: 'A',
    distractors: {
      A: 'Đúng — mất kẻ săn mồi (cáo), thỏ tăng số lượng nhanh và ăn nhiều cỏ hơn làm lượng cỏ giảm.',
      B: 'Sai — không còn cáo bắt thỏ thì thỏ không giảm trong ngắn hạn.',
      C: 'Sai — thỏ tăng thì nguồn thức ăn (cỏ) phải bị ăn giảm đi chứ không tăng.',
      D: 'Sai — các mắt xích trong lưới thức ăn liên kết chặt chẽ với nhau.',
    },
    vocabKeys: ['food web', 'producer', 'predator'],
    socratic: [
      'Bước 1: Không còn cáo săn đuổi thì số lượng thỏ sẽ tăng hay giảm?',
      'Bước 2: Có quá nhiều thỏ đói trên đồng cỏ thì lượng cỏ sẽ nhiều lên hay ít đi?',
    ],
    audit: 'Nguồn khung: Food Chains & Webs (VANDA / Cambridge P4–5).',
    svg: `<svg viewBox="0 0 380 112" role="img" aria-label="Chuỗi thức ăn Cỏ Thỏ Cáo">
      <rect x="6" y="6" width="368" height="100" rx="10" fill="none" stroke="var(--border)" />
      <rect x="28" y="34" width="84" height="44" rx="10" fill="var(--ok-soft)" stroke="var(--ok)" stroke-width="2" />
      <text x="70" y="60" text-anchor="middle" fill="var(--ink)" font-size="12" font-weight="bold">Cỏ (?)</text>
      <text x="130" y="60" text-anchor="middle" fill="var(--primary)" font-size="18" font-weight="bold">→</text>
      <rect x="148" y="34" width="84" height="44" rx="10" fill="var(--primary-soft)" stroke="var(--primary)" stroke-width="2" />
      <text x="190" y="60" text-anchor="middle" fill="var(--ink)" font-size="12" font-weight="bold">Thỏ (?)</text>
      <text x="250" y="60" text-anchor="middle" fill="var(--primary)" font-size="18" font-weight="bold">→</text>
      <rect x="268" y="34" width="84" height="44" rx="10" fill="var(--bad-soft)" stroke="var(--bad)" stroke-width="2" />
      <text x="310" y="60" text-anchor="middle" fill="var(--bad)" font-size="12" font-weight="bold">Cáo ↓↓</text>
    </svg>`,
  },
  {
    id: 'bio-3',
    skillNode: 'BIO-ANIM-01',
    strandKey: 'biology',
    strandLabel: 'Sinh học · Động vật',
    level: 'L1',
    tags: ['PIMSO', 'IKSC', 'CAMBRIDGE_P4'],
    enHtml: 'A dolphin swims in the ocean and has fins, yet it breathes air with lungs and feeds milk to its babies. Which [[vertebrate]] group does it belong to, showing marine [[adaptation]]?',
    viText: 'Cá heo bơi dưới biển và có vây, nhưng lại thở bằng phổi và nuôi con bằng sữa. Nó thuộc nhóm động vật có xương sống nào?',
    options: [
      { key: 'A', en: 'Fish.', vi: 'Lớp Cá.' },
      { key: 'B', en: 'Amphibians.', vi: 'Lớp Lưỡng cư.' },
      { key: 'C', en: 'Mammals.', vi: 'Lớp Thú (Động vật có vú).' },
      { key: 'D', en: 'Reptiles.', vi: 'Lớp Bò sát.' },
    ],
    correct: 'C',
    distractors: {
      A: 'Sai — cá thở bằng mang và đa số đẻ trứng.',
      B: 'Sai — lưỡng cư sống cả cạn và nước, da trần ẩm ướt như ếch nhái.',
      C: 'Đúng — nuôi con bằng sữa mẹ, đẻ con và thở bằng phổi là dấu hiệu đặc trưng của lớp Thú (Mammals).',
      D: 'Sai — bò sát có vảy khô, đẻ trứng có vỏ dai.',
    },
    vocabKeys: ['vertebrate', 'adaptation'],
    socratic: [
      'Bước 1: Con cá bình thường thở bằng mang hay bằng phổi?',
      'Bước 2: Nhóm động vật nào duy nhất cho con bú sữa mẹ?',
    ],
    audit: 'Nguồn khung: Animal Classification (PIMSO G4–5).',
    svg: `<svg viewBox="0 0 380 108" role="img" aria-label="Đặc điểm cá heo">
      <rect x="6" y="6" width="368" height="96" rx="10" fill="none" stroke="var(--border)" />
      <rect x="24" y="28" width="102" height="52" rx="10" fill="var(--cyan-soft)" stroke="var(--cyan)" stroke-width="2" />
      <text x="75" y="58" text-anchor="middle" fill="var(--ink)" font-size="12" font-weight="bold">Thở bằng phổi</text>
      <rect x="139" y="28" width="102" height="52" rx="10" fill="var(--primary-soft)" stroke="var(--primary)" stroke-width="2" />
      <text x="190" y="58" text-anchor="middle" fill="var(--ink)" font-size="12" font-weight="bold">Đẻ con &amp; bú sữa</text>
      <rect x="254" y="28" width="102" height="52" rx="10" fill="var(--ok-soft)" stroke="var(--ok)" stroke-width="2" />
      <text x="305" y="58" text-anchor="middle" fill="var(--ink)" font-size="12" font-weight="bold">Hằng nhiệt</text>
    </svg>`,
  },
  {
    id: 'bio-4',
    skillNode: 'BIO-PLANT-03',
    strandKey: 'biology',
    strandLabel: 'Sinh học · Sinh sản thực vật',
    level: 'L2',
    tags: ['VANDA', 'CAMBRIDGE_P5', 'PIMSO'],
    enHtml: 'A newly discovered flower has brightly colored petals, a sweet scent, and sticky pollen grains. How does [[pollination]] MOST likely happen for this plant?',
    viText: 'Một loài hoa mới có cánh hoa sặc sỡ, mùi thơm ngọt và hạt phấn dính. Sự thụ phấn của loài hoa này nhiều khả năng nhờ vào yếu tố nào?',
    options: [
      { key: 'A', en: 'By insects such as bees and butterflies.', vi: 'Nhờ côn trùng như ong và bướm.' },
      { key: 'B', en: 'By strong dry wind only.', vi: 'Chỉ nhờ gió mạnh khô.' },
      { key: 'C', en: 'By ocean waves.', vi: 'Nhờ sóng biển.' },
      { key: 'D', en: 'By falling rocks.', vi: 'Nhờ đá lở.' },
    ],
    correct: 'A',
    distractors: {
      A: 'Đúng — màu sặc sỡ + hương thơm thu hút ong bướm, còn hạt phấn dính bám vào chân/lông côn trùng mang sang hoa khác.',
      B: 'Sai — hoa thụ phấn nhờ gió thường có cánh nhỏ xíu, không thơm và hạt phấn nhẹ, khô bay xa.',
      C: 'Sai — đây không phải đặc điểm thực vật thủy sinh thụ phấn nhờ nước.',
      D: 'Sai — đá không giúp vận chuyển hạt phấn có chọn lọc.',
    },
    vocabKeys: ['pollination', 'adaptation'],
    socratic: [
      'Bước 1: Con gió có ngửi thấy mùi thơm hay thích màu đẹp của hoa không?',
      'Bước 2: Vậy sinh vật nào bị thu hút bởi mùi mật ngọt và màu sặc sỡ?',
    ],
    audit: 'Nguồn khung: Pollination Adaptations (Cambridge P5 / VANDA).',
    svg: `<svg viewBox="0 0 380 112" role="img" aria-label="Cấu tạo hoa sặc sỡ thu hút côn trùng">
      <rect x="6" y="6" width="368" height="100" rx="10" fill="none" stroke="var(--border)" />
      <circle cx="130" cy="40" r="14" fill="var(--c-chemistry)" opacity="0.85" />
      <circle cx="152" cy="56" r="14" fill="var(--c-chemistry)" opacity="0.85" />
      <circle cx="130" cy="72" r="14" fill="var(--c-chemistry)" opacity="0.85" />
      <circle cx="108" cy="56" r="14" fill="var(--c-chemistry)" opacity="0.85" />
      <circle cx="130" cy="56" r="11" fill="var(--amber)" />
      <text x="255" y="42" text-anchor="middle" fill="var(--ink)" font-size="12" font-weight="bold">• Cánh hoa rực rỡ</text>
      <text x="255" y="62" text-anchor="middle" fill="var(--ink)" font-size="12" font-weight="bold">• Mùi thơm ngọt</text>
      <text x="255" y="82" text-anchor="middle" fill="var(--ink)" font-size="12" font-weight="bold">• Phấn dính</text>
    </svg>`,
  },
  {
    id: 'bio-5',
    skillNode: 'BIO-HUMAN-01',
    strandKey: 'biology',
    strandLabel: 'Sinh học · Cơ thể người',
    level: 'L2',
    tags: ['VANDA', 'HKISO', 'CAMBRIDGE_P5'],
    enHtml: 'Compared to the air you breathe IN, the air you breathe OUT after [[respiration]] contains:',
    viText: 'So với không khí hít VÀO, không khí thở RA sau quá trình hô hấp chứa lượng khí thế nào?',
    options: [
      { key: 'A', en: 'More carbon dioxide (CO₂) and less oxygen (O₂).', vi: 'Nhiều khí CO₂ hơn và ít khí O₂ hơn.' },
      { key: 'B', en: 'Less carbon dioxide (CO₂) and more oxygen (O₂).', vi: 'Ít CO₂ hơn và nhiều O₂ hơn.' },
      { key: 'C', en: 'Zero oxygen and 100% nitrogen.', vi: 'Không có oxy và 100% nitơ.' },
      { key: 'D', en: 'Exact same gases as inhaled air.', vi: 'Hoàn toàn giống không khí hít vào.' },
    ],
    correct: 'A',
    distractors: {
      A: 'Đúng — cơ thể sử dụng một phần O₂ để tạo năng lượng và thải ra CO₂ cùng hơi nước.',
      B: 'Sai — chiều ngược lại với quá trình trao đổi khí ở phổi.',
      C: 'Sai — hơi thở ra vẫn còn khoảng 16% oxy (nên mới hô hấp nhân tạo được!).',
      D: 'Sai — phổi đã thực hiện trao đổi khí với máu.',
    },
    vocabKeys: ['respiration'],
    socratic: [
      'Bước 1: Con thử hà hơi vào mặt kính lạnh — thấy gì đọng lại? Cơ thể đã thải ra thứ gì?',
      'Bước 2: Máu lấy khí O₂ vào dùng và trả lại khí CO₂ ra ngoài, vậy khí thở ra có nhiều CO₂ hơn không?',
    ],
    audit: 'Nguồn khung: Human Respiratory System (MOE SG / VANDA).',
    svg: `<svg viewBox="0 0 380 108" role="img" aria-label="Trao đổi khí ở phổi">
      <rect x="6" y="6" width="368" height="96" rx="10" fill="none" stroke="var(--border)" />
      <rect x="26" y="30" width="110" height="48" rx="10" fill="var(--ok-soft)" stroke="var(--ok)" stroke-width="2" />
      <text x="81" y="50" text-anchor="middle" fill="var(--ink)" font-size="12" font-weight="bold">Hít vào →</text>
      <text x="81" y="68" text-anchor="middle" fill="var(--ok)" font-size="11" font-weight="bold">O₂ ≈ 21%</text>
      <ellipse cx="190" cy="54" rx="34" ry="26" fill="var(--primary-soft)" stroke="var(--primary)" stroke-width="2" />
      <text x="190" y="58" text-anchor="middle" fill="var(--ink)" font-size="12" font-weight="bold">PHỔI</text>
      <rect x="244" y="30" width="110" height="48" rx="10" fill="var(--amber-soft)" stroke="var(--amber)" stroke-width="2" />
      <text x="299" y="50" text-anchor="middle" fill="var(--ink)" font-size="12" font-weight="bold">Thở ra →</text>
      <text x="299" y="68" text-anchor="middle" fill="var(--amber)" font-size="11" font-weight="bold">CO₂ ↑ · O₂ ↓</text>
    </svg>`,
  },
  {
    id: 'bio-6',
    skillNode: 'BIO-ECO-04',
    strandKey: 'biology',
    strandLabel: 'Sinh học · Vi sinh vật',
    level: 'L2',
    tags: ['VANDA', 'PIMSO', 'IKSC'],
    enHtml: 'Fallen leaves in a forest slowly disappear and enrich the soil thanks to fungi and bacteria acting as [[decomposer]]s. What happens if ALL decomposers vanished?',
    viText: 'Lá rụng trong rừng phân hủy thành đất màu mỡ nhờ nấm và vi khuẩn (sinh vật phân giải). Điều gì xảy ra nếu TẤT CẢ sinh vật phân giải biến mất?',
    options: [
      { key: 'A', en: 'Dead plants and animals would pile up and soil would lose nutrients.', vi: 'Xác sinh vật chất đống và đất dần cạn chất dinh dưỡng.' },
      { key: 'B', en: 'Trees would grow three times faster.', vi: 'Cây xanh lớn nhanh gấp ba lần.' },
      { key: 'C', en: 'Dead leaves would instantly turn into oxygen.', vi: 'Lá chết tự biến ngay thành khí oxy.' },
      { key: 'D', en: 'Nothing in the forest would change.', vi: 'Khu rừng không hề thay đổi.' },
    ],
    correct: 'A',
    distractors: {
      A: 'Đúng — không có sinh vật phân giải, chất thải hữu cơ tích tụ và chu trình dinh dưỡng cho đất bị đứt gãy.',
      B: 'Sai — thiếu chất khoáng trả lại đất khiến cây yếu đi chứ không lớn nhanh hơn.',
      C: 'Sai — lá rụng không thể tự biến thành oxy.',
      D: 'Sai — sinh vật phân giải là mắt xích tái chế thiết yếu của tự nhiên.',
    },
    vocabKeys: ['decomposer', 'producer'],
    socratic: [
      'Bước 1: Con tưởng tượng cả thành phố không còn cô chú lao công dọn rác 1 năm thì đường phố thế nào?',
      'Bước 2: Nấm và vi khuẩn chính là “đội dọn rác tái chế” biến lá mục thành phân bón cho cây.',
    ],
    audit: 'Nguồn khung: Decomposers & Nutrient Cycle (MOE SG / PIMSO).',
    svg: `<svg viewBox="0 0 380 108" role="img" aria-label="Chu trình tái chế của sinh vật phân giải">
      <rect x="6" y="6" width="368" height="96" rx="10" fill="none" stroke="var(--border)" />
      <text x="72" y="58" text-anchor="middle" fill="var(--ink)" font-size="12" font-weight="bold">Lá rụng</text>
      <text x="128" y="58" text-anchor="middle" fill="var(--primary)" font-size="16" font-weight="bold">→</text>
      <rect x="144" y="34" width="96" height="40" rx="8" fill="var(--c-biology)" opacity="0.2" stroke="var(--c-biology)" stroke-width="2" />
      <text x="192" y="58" text-anchor="middle" fill="var(--ink)" font-size="12" font-weight="bold">Nấm / Vi khuẩn</text>
      <text x="256" y="58" text-anchor="middle" fill="var(--primary)" font-size="16" font-weight="bold">→</text>
      <text x="312" y="58" text-anchor="middle" fill="var(--ok)" font-size="12" font-weight="bold">Đất màu mỡ</text>
    </svg>`,
  },
];

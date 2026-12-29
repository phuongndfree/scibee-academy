import type { Question } from '../types';

export const PHYSICS_QUESTIONS: Question[] = [
  {
    id: 'phy-1',
    skillNode: 'PHY-ELEC-04',
    strandKey: 'physics',
    strandLabel: 'Vật lý · Điện học',
    level: 'L2',
    tags: ['VANDA', 'IKSC', 'HKISO', 'PIMSO'],
    labTarget: 'circuit',
    labBtnLabel: '⚡ Mở Lab Mạch điện',
    enHtml: 'Two identical bulbs, B1 and B2, are connected in a [[parallel circuit]] to a 6 V battery. Suddenly, the [[filament]] of bulb B1 burns out. What happens to bulb B2?',
    viText: 'Hai bóng đèn giống hệt nhau B1 và B2 được mắc song song vào nguồn pin 6 V. Đột nhiên dây tóc bóng B1 bị đứt. Chuyện gì xảy ra với bóng B2?',
    options: [
      { key: 'A', en: 'B2 turns off immediately because the whole circuit is broken.', vi: 'B2 tắt ngay vì cả mạch bị hở.' },
      { key: 'B', en: 'B2 stays lit with the same brightness.', vi: 'B2 vẫn sáng với độ sáng như cũ.' },
      { key: 'C', en: 'B2 becomes twice as bright as before.', vi: 'B2 sáng gấp đôi trước đó.' },
      { key: 'D', en: 'B2 becomes half as bright as before.', vi: 'B2 mờ đi một nửa.' },
    ],
    correct: 'B',
    distractors: {
      A: 'Sai — đây là hiện tượng của mạch nối tiếp (series circuit), nơi cả hai đèn chung một đường dây.',
      B: 'Đúng — mạch song song lý tưởng nối pin 6 V cung cấp đúng 6 V độc lập cho mỗi nhánh. Đứt B1 không ảnh hưởng nhánh B2.',
      C: 'Sai — điện áp và điện trở trên B2 không đổi nên công suất không tăng gấp đôi.',
      D: 'Sai — cường độ dòng điện qua B2 là I₂ = U / R₂, không bị giảm một nửa.',
    },
    vocabKeys: ['parallel circuit', 'filament', 'conductor'],
    socratic: [
      'Bước 1: Con lấy ngón tay dò từ cực pin đi qua B2 về cực kia — có bị chặn bởi chỗ đứt B1 không?',
      'Bước 2: Nhánh B2 vẫn nhận nguyên nguồn pin 6 V thì độ sáng có đổi không?',
    ],
    audit: 'Nguồn khung: Primary Science Electricity (MOE SG / VANDA G4–5) · Đã kiểm chứng định luật Ohm.',
    svg: `<svg viewBox="0 0 380 140" role="img" aria-label="Mạch song song hai bóng đèn B1 và B2">
      <rect x="6" y="6" width="368" height="128" rx="10" fill="none" stroke="var(--border)" />
      <line x1="56" y1="34" x2="318" y2="34" stroke="var(--ink)" stroke-width="2.4" />
      <line x1="56" y1="112" x2="318" y2="112" stroke="var(--ink)" stroke-width="2.4" />
      <line x1="56" y1="34" x2="56" y2="60" stroke="var(--ink)" stroke-width="2.4" />
      <line x1="56" y1="86" x2="56" y2="112" stroke="var(--ink)" stroke-width="2.4" />
      <line x1="40" y1="60" x2="72" y2="60" stroke="var(--primary)" stroke-width="3.5" />
      <line x1="48" y1="70" x2="64" y2="70" stroke="var(--ink)" stroke-width="2.2" />
      <line x1="40" y1="78" x2="72" y2="78" stroke="var(--primary)" stroke-width="3.5" />
      <line x1="48" y1="86" x2="64" y2="86" stroke="var(--ink)" stroke-width="2.2" />
      <text x="14" y="77" fill="var(--ink)" font-size="12" font-weight="bold">6 V</text>
      <line x1="184" y1="34" x2="184" y2="112" stroke="var(--ink)" stroke-width="2.4" />
      <circle cx="184" cy="73" r="18" fill="var(--card)" stroke="var(--bad)" stroke-width="2.4" />
      <line x1="174" y1="63" x2="194" y2="83" stroke="var(--bad)" stroke-width="2.4" />
      <line x1="194" y1="63" x2="174" y2="83" stroke="var(--bad)" stroke-width="2.4" />
      <text x="208" y="77" fill="var(--bad)" font-size="12" font-weight="bold">B1 (đứt)</text>
      <line x1="318" y1="34" x2="318" y2="112" stroke="var(--ink)" stroke-width="2.4" />
      <circle cx="318" cy="73" r="18" fill="var(--card)" stroke="var(--amber)" stroke-width="2.4" />
      <text x="311" y="78" fill="var(--ink)" font-size="12" font-weight="bold">B2</text>
    </svg>`,
  },
  {
    id: 'phy-2',
    skillNode: 'PHY-MECH-02',
    strandKey: 'physics',
    strandLabel: 'Vật lý · Cơ học',
    level: 'L2',
    tags: ['IKSC', 'VANDA', 'PIMSO'],
    labTarget: 'lever',
    labBtnLabel: '⚖ Mở Lab Đòn bẩy',
    enHtml: 'On a balanced [[lever]] (seesaw), a 6 kg box sits 2 m to the left of the [[fulcrum]]. Where should a 3 kg box sit on the right so the [[torque]] balances?',
    viText: 'Trên một đòn bẩy cân bằng, hộp 6 kg đặt cách điểm tựa 2 m bên trái. Hộp 3 kg phải đặt cách điểm tựa bao nhiêu mét bên phải để cân bằng?',
    options: [
      { key: 'A', en: '1 m from the fulcrum.', vi: 'Cách điểm tựa 1 m.' },
      { key: 'B', en: '2 m from the fulcrum.', vi: 'Cách điểm tựa 2 m.' },
      { key: 'C', en: '4 m from the fulcrum.', vi: 'Cách điểm tựa 4 m.' },
      { key: 'D', en: '6 m from the fulcrum.', vi: 'Cách điểm tựa 6 m.' },
    ],
    correct: 'C',
    distractors: {
      A: 'Sai — mô-men phải = 3×1 = 3, quá nhỏ so với 6×2 = 12.',
      B: 'Sai — khối lượng khác nhau không thể cân bằng cùng khoảng cách.',
      C: 'Đúng — quy tắc đòn bẩy Archimedes: m₁ × d₁ = m₂ × d₂ ⇒ 6 × 2 = 3 × d₂ ⇒ d₂ = 4 m.',
      D: 'Sai — mô-men phải = 3×6 = 18 > 12, thanh sẽ nghiêng hẳn sang phải.',
    },
    vocabKeys: ['lever', 'fulcrum', 'torque'],
    socratic: [
      'Bước 1: Hộp 3 kg nhẹ hơn hộp 6 kg mấy lần? Nó cần ngồi gần hay xa điểm tựa hơn?',
      'Bước 2: Nhẹ hơn 2 lần thì khoảng cách phải gấp đôi 2 m → bằng mấy?',
    ],
    audit: 'Nguồn khung: Simple Machines (IKSC / VANDA G4–5) · Sinh tham số hóa.',
    svg: `<svg viewBox="0 0 380 124" role="img" aria-label="Đòn bẩy cân bằng">
      <rect x="6" y="6" width="368" height="112" rx="10" fill="none" stroke="var(--border)" />
      <line x1="36" y1="68" x2="344" y2="68" stroke="var(--ink)" stroke-width="4" stroke-linecap="round" />
      <polygon points="160,68 144,102 176,102" fill="var(--primary)" />
      <rect x="78" y="34" width="40" height="34" rx="4" fill="var(--c-physics)" />
      <text x="98" y="56" text-anchor="middle" fill="#fff" font-size="12" font-weight="bold">6 kg</text>
      <text x="128" y="88" text-anchor="middle" fill="var(--ink)" font-size="12" font-weight="bold">2 m</text>
      <rect x="278" y="42" width="34" height="26" rx="4" fill="var(--c-space)" />
      <text x="295" y="60" text-anchor="middle" fill="#fff" font-size="12" font-weight="bold">3 kg</text>
      <text x="236" y="88" text-anchor="middle" fill="var(--primary)" font-size="12" font-weight="bold">d₂ = ? m</text>
    </svg>`,
  },
  {
    id: 'phy-3',
    skillNode: 'PHY-FORCE-01',
    strandKey: 'physics',
    strandLabel: 'Vật lý · Lực & Ma sát',
    level: 'L1',
    tags: ['VANDA', 'IKSC', 'CAMBRIDGE_P4'],
    enHtml: 'A toy car is released from the top of the same [[inclined plane]] onto four different surfaces. On which surface will it travel the FARTHEST due to the lowest [[friction]]?',
    viText: 'Một xe đồ chơi thả xuống từ cùng một mặt phẳng nghiêng rồi lăn lên 4 bề mặt khác nhau. Xe đi được XA NHẤT trên bề mặt nào nhờ ma sát nhỏ nhất?',
    options: [
      { key: 'A', en: 'Rough sandpaper.', vi: 'Giấy nhám gồ ghề.' },
      { key: 'B', en: 'Thick woven carpet.', vi: 'Thảm len dày.' },
      { key: 'C', en: 'Smooth polished glass.', vi: 'Mặt kính nhẵn bóng.' },
      { key: 'D', en: 'Gravel path.', vi: 'Đường rải sỏi.' },
    ],
    correct: 'C',
    distractors: {
      A: 'Sai — giấy nhám rất ráp nên tạo ma sát lớn, làm xe dừng sớm.',
      B: 'Sai — sợi thảm len dày cản mạnh bánh xe.',
      C: 'Đúng — mặt kính phẳng nhẵn tạo lực ma sát nhỏ nhất nên xe giữ đà và đi xa nhất.',
      D: 'Sai — sỏi đá lồi lõm tạo lực cản và va chạm lớn.',
    },
    vocabKeys: ['inclined plane', 'friction', 'fair test'],
    socratic: [
      'Bước 1: Khi con trượt tất trên nền gạch bóng và trên thảm phòng khách, chỗ nào trượt xa hơn?',
      'Bước 2: Bề mặt càng trơn nhẵn thì lực cản (ma sát) lớn hay nhỏ?',
    ],
    audit: 'Nguồn khung: Forces & Friction (MOE SG / Cambridge P4).',
    svg: `<svg viewBox="0 0 380 116" role="img" aria-label="Xe đồ chơi lăn xuống dốc">
      <rect x="6" y="6" width="368" height="104" rx="10" fill="none" stroke="var(--border)" />
      <polygon points="34,32 34,92 162,92" fill="var(--primary-soft)" stroke="var(--ink)" stroke-width="2" />
      <line x1="162" y1="92" x2="348" y2="92" stroke="var(--primary)" stroke-width="4" />
      <rect x="64" y="34" width="26" height="14" rx="3" fill="var(--c-physics)" transform="rotate(25 64 34)" />
      <text x="255" y="80" text-anchor="middle" fill="var(--ink)" font-size="12" font-weight="bold">Bề mặt thử nghiệm (→ xa nhất?)</text>
    </svg>`,
  },
  {
    id: 'phy-4',
    skillNode: 'PHY-LIGHT-01',
    strandKey: 'physics',
    strandLabel: 'Vật lý · Quang học',
    level: 'L2',
    tags: ['VANDA', 'HKISO', 'PIMSO'],
    enHtml: 'A light ray strikes a flat mirror at an angle of 35° to the mirror surface. By the law of [[reflection]], what is the angle between the reflected ray and the normal line?',
    viText: 'Một tia sáng chiếu tới gương phẳng hợp với MẶT GƯƠNG góc 35°. Theo định luật phản xạ ánh sáng, góc giữa tia phản xạ và pháp tuyến bằng bao nhiêu?',
    options: [
      { key: 'A', en: '35°', vi: '35°' },
      { key: 'B', en: '55°', vi: '55°' },
      { key: 'C', en: '70°', vi: '70°' },
      { key: 'D', en: '90°', vi: '90°' },
    ],
    correct: 'B',
    distractors: {
      A: 'Sai — bẫy kinh điển! 35° là góc với MẶT GƯƠNG, không phải góc tới so với đường pháp tuyến (vuông góc mặt gương).',
      B: 'Đúng — góc tới i = 90° − 35° = 55°. Theo định luật phản xạ, góc phản xạ r = i = 55°.',
      C: 'Sai — 70° là gấp đôi 35°, không đúng quy tắc góc với pháp tuyến.',
      D: 'Sai — 90° là góc giữa mặt gương và pháp tuyến.',
    },
    vocabKeys: ['reflection'],
    socratic: [
      'Bước 1: Đường pháp tuyến vuông góc (90°) với mặt gương. Nếu tia sáng hợp với mặt gương 35° thì phần góc còn lại tới pháp tuyến là bao nhiêu?',
      'Bước 2: Góc tới bằng góc phản xạ — vậy tia dội ra cách pháp tuyến bao nhiêu độ?',
    ],
    audit: 'Nguồn khung: Light Reflection (HKISO / PIMSO G4–5) · Câu bẫy HOTS phổ biến.',
    svg: `<svg viewBox="0 0 380 130" role="img" aria-label="Phản xạ ánh sáng qua gương phẳng">
      <rect x="6" y="6" width="368" height="118" rx="10" fill="none" stroke="var(--border)" />
      <line x1="48" y1="102" x2="332" y2="102" stroke="var(--ink)" stroke-width="4" />
      <line x1="190" y1="22" x2="190" y2="102" stroke="var(--muted)" stroke-dasharray="4 4" stroke-width="1.8" />
      <line x1="88" y1="42" x2="190" y2="102" stroke="var(--amber)" stroke-width="2.6" />
      <line x1="190" y1="102" x2="292" y2="42" stroke="var(--primary)" stroke-width="2.6" />
      <text x="190" y="18" text-anchor="middle" fill="var(--muted)" font-size="11" font-weight="bold">Pháp tuyến (90°)</text>
      <text x="116" y="96" fill="var(--amber)" font-size="12" font-weight="bold">35°</text>
      <text x="228" y="66" fill="var(--primary)" font-size="12" font-weight="bold">r = ?</text>
    </svg>`,
  },
  {
    id: 'phy-5',
    skillNode: 'PHY-HEAT-02',
    strandKey: 'physics',
    strandLabel: 'Vật lý · Nhiệt học',
    level: 'L1',
    tags: ['VANDA', 'IKSC', 'CAMBRIDGE_P4'],
    enHtml: 'Four spoons made of different materials are placed in hot soup at 80 °C. Which spoon will feel the HOTTEST at the handle after 2 minutes because it is the best thermal [[conductor]]?',
    viText: 'Bốn chiếc thìa khác vật liệu được cắm vào tô súp nóng 80 °C. Sau 2 phút, cán thìa nào nóng NHẤT do dẫn nhiệt tốt nhất?',
    options: [
      { key: 'A', en: 'Wooden spoon.', vi: 'Thìa gỗ.' },
      { key: 'B', en: 'Plastic spoon.', vi: 'Thìa nhựa.' },
      { key: 'C', en: 'Metal (stainless steel) spoon.', vi: 'Thìa kim loại (inox).' },
      { key: 'D', en: 'Silicone spoon.', vi: 'Thìa silicon.' },
    ],
    correct: 'C',
    distractors: {
      A: 'Sai — gỗ là chất cách nhiệt (insulator), truyền nhiệt rất kém.',
      B: 'Sai — nhựa cách nhiệt tốt, thường dùng làm cán nồi.',
      C: 'Đúng — kim loại là chất dẫn nhiệt tốt nhất trong 4 vật liệu, nhanh chóng truyền nhiệt từ súp lên cán thìa.',
      D: 'Sai — silicon chịu nhiệt và cách nhiệt tốt (dùng làm găng tay lò nướng).',
    },
    vocabKeys: ['conductor', 'insulator'],
    socratic: [
      'Bước 1: Ở bếp nhà mình, nồi nấu làm bằng chất gì và tay cầm bọc bằng chất gì?',
      'Bước 2: Chất nào truyền nhiệt nhanh lên tay khiến ta dễ bị bỏng nhất?',
    ],
    audit: 'Nguồn khung: Heat & Thermal Conductors (MOE SG P4).',
    svg: `<svg viewBox="0 0 380 116" role="img" aria-label="Bốn thìa cắm trong tô súp nóng 80°C">
      <rect x="6" y="6" width="368" height="104" rx="10" fill="none" stroke="var(--border)" />
      <path d="M90 62 Q190 112 290 62 Z" fill="var(--amber-soft)" stroke="var(--amber)" stroke-width="2.4" />
      <line x1="125" y1="74" x2="105" y2="24" stroke="#92400e" stroke-width="6" stroke-linecap="round" />
      <line x1="168" y1="80" x2="158" y2="22" stroke="var(--cyan)" stroke-width="6" stroke-linecap="round" />
      <line x1="212" y1="80" x2="222" y2="22" stroke="var(--muted)" stroke-width="6" stroke-linecap="round" />
      <line x1="255" y1="74" x2="275" y2="24" stroke="var(--bad)" stroke-width="6" stroke-linecap="round" />
      <text x="190" y="96" text-anchor="middle" fill="var(--ink)" font-size="12" font-weight="bold">Súp nóng 80 °C</text>
    </svg>`,
  },
  {
    id: 'phy-6',
    skillNode: 'PHY-SOUND-01',
    strandKey: 'physics',
    strandLabel: 'Vật lý · Âm thanh',
    level: 'L2',
    tags: ['IKSC', 'CAMBRIDGE_P4', 'PIMSO'],
    enHtml: 'A student stretches four rubber bands of the SAME thickness across a box at different lengths. When plucked, which rubber band produces the HIGHEST [[pitch]] due to the fastest [[vibration]]?',
    viText: 'Một học sinh căng 4 sợi dây thun cùng độ dày trên hộp gỗ với độ dài khác nhau. Khi gảy, sợi dây nào phát ra âm CAO (bổng) nhất do rung nhanh nhất?',
    options: [
      { key: 'A', en: 'The shortest and tightest band.', vi: 'Sợi ngắn nhất và căng nhất.' },
      { key: 'B', en: 'The longest and loosest band.', vi: 'Sợi dài nhất và lỏng nhất.' },
      { key: 'C', en: 'The longest and tightest band.', vi: 'Sợi dài nhất và căng nhất.' },
      { key: 'D', en: 'All bands produce the exact same pitch.', vi: 'Tất cả phát ra âm cao bằng nhau.' },
    ],
    correct: 'A',
    distractors: {
      A: 'Đúng — dây càng ngắn và càng căng thì rung (dao động) càng nhanh, tạo ra âm có tần số và độ cao (pitch) cao nhất.',
      B: 'Sai — dây dài và chùng rung chậm nhất nên tạo âm trầm nhất.',
      C: 'Sai — tuy căng nhưng chiều dài lớn vẫn làm tốc độ rung chậm hơn dây ngắn.',
      D: 'Sai — độ dài và độ căng thay đổi trực tiếp tốc độ rung và độ cao của âm.',
    },
    vocabKeys: ['vibration', 'pitch'],
    socratic: [
      'Bước 1: Con nghĩ tới phím đàn nhỏ (ngắn) hay dây đàn trầm (dài) phát ra tiếng cao hơn?',
      'Bước 2: Dây ngắn, căng thì rung nhanh hơn hay chậm hơn dây dài, chùng?',
    ],
    audit: 'Nguồn khung: Sound Vibrations (Cambridge Primary / IKSC G4–5).',
    svg: `<svg viewBox="0 0 380 116" role="img" aria-label="Bốn dây thun có độ dài khác nhau trên hộp gỗ">
      <rect x="6" y="6" width="368" height="104" rx="10" fill="none" stroke="var(--border)" />
      <rect x="44" y="24" width="292" height="68" rx="8" fill="var(--bg-soft)" stroke="var(--ink)" stroke-width="2" />
      <line x1="62" y1="38" x2="170" y2="38" stroke="var(--primary)" stroke-width="3" />
      <line x1="62" y1="53" x2="215" y2="53" stroke="var(--c-chemistry)" stroke-width="3" />
      <line x1="62" y1="68" x2="265" y2="68" stroke="var(--c-earth)" stroke-width="3" />
      <line x1="62" y1="83" x2="318" y2="83" stroke="var(--c-space)" stroke-width="3" />
      <text x="180" y="42" fill="var(--primary)" font-size="11" font-weight="bold">Ngắn nhất</text>
      <text x="275" y="72" fill="var(--ink)" font-size="11">Dài hơn</text>
    </svg>`,
  },
];

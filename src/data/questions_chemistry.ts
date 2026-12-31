import type { Question } from '../types';

export const CHEMISTRY_QUESTIONS: Question[] = [
  {
    id: 'chem-1',
    skillNode: 'CHM-MAT-01',
    strandKey: 'chemistry',
    strandLabel: 'Hóa học · Biến đổi chất',
    level: 'L1',
    tags: ['VANDA', 'IKSC', 'PIMSO'],
    enHtml: 'Table salt is [[soluble]] in warm water. Mia dissolves salt completely, then heats the water until [[evaporation]] leaves white salt crystals behind. What change occurred?',
    viText: 'Muối ăn tan được trong nước ấm. Mia khuấy tan muối rồi đun bay hơi hết nước để thu lại tinh thể muối trắng. Đây là biến đổi nào?',
    options: [
      { key: 'A', en: 'Chemical change, because the salt disappeared.', vi: 'Biến đổi hóa học vì muối biến mất.' },
      { key: 'B', en: 'Physical change, because no new substance formed.', vi: 'Biến đổi vật lý vì không có chất mới tạo ra.' },
      { key: 'C', en: 'Chemical change, because heat was used.', vi: 'Biến đổi hóa học vì có đun nóng.' },
      { key: 'D', en: 'Irreversible change.', vi: 'Biến đổi không đảo ngược được.' },
    ],
    correct: 'B',
    distractors: {
      A: 'Sai — các hạt muối vẫn còn nguyên vẹn trong nước.',
      B: 'Đúng — không có chất mới sinh ra và ta lấy lại được đúng muối ăn ban đầu.',
      C: 'Sai — chuyển thể bằng nhiệt vẫn là biến đổi vật lý.',
      D: 'Sai — muối đã được thu hồi lại sau khi bay hơi.',
    },
    vocabKeys: ['soluble', 'evaporation', 'physical change'],
    socratic: [
      'Bước 1: Sau khi nước bay hơi hết, chất trắng còn lại là chất lạ hay vẫn là muối ăn?',
      'Bước 2: Không tạo chất mới thì gọi là biến đổi vật lý hay hóa học?',
    ],
    audit: 'Nguồn khung: Matter & Physical Changes (PIMSO / HKISO G4–5).',
    svg: `<svg viewBox="0 0 380 112" role="img" aria-label="Hòa tan muối và bay hơi">
      <rect x="6" y="6" width="368" height="100" rx="10" fill="none" stroke="var(--border)" />
      <rect x="28" y="28" width="76" height="56" rx="6" fill="var(--card)" stroke="var(--ink)" stroke-width="2" />
      <rect x="30" y="54" width="72" height="28" fill="var(--primary-soft)" />
      <text x="66" y="100" text-anchor="middle" fill="var(--ink)" font-size="11" font-weight="bold">1. Muối + nước</text>
      <text x="128" y="60" fill="var(--primary)" font-size="16" font-weight="bold">→</text>
      <rect x="150" y="28" width="76" height="56" rx="6" fill="var(--card)" stroke="var(--ink)" stroke-width="2" />
      <rect x="152" y="54" width="72" height="28" fill="var(--primary-soft)" />
      <text x="188" y="72" text-anchor="middle" fill="var(--ink)" font-size="11">Dung dịch</text>
      <text x="188" y="100" text-anchor="middle" fill="var(--ink)" font-size="11" font-weight="bold">2. Hòa tan</text>
      <text x="250" y="60" fill="var(--primary)" font-size="16" font-weight="bold">→</text>
      <rect x="272" y="28" width="76" height="56" rx="6" fill="var(--card)" stroke="var(--ink)" stroke-width="2" />
      <rect x="288" y="72" width="44" height="8" rx="2" fill="var(--ink)" opacity="0.7" />
      <text x="310" y="100" text-anchor="middle" fill="var(--ink)" font-size="11" font-weight="bold">3. Thu muối</text>
    </svg>`,
  },
  {
    id: 'chem-2',
    skillNode: 'CHM-STATE-03',
    strandKey: 'chemistry',
    strandLabel: 'Hóa học · Bảng nhiệt độ (HOTS)',
    level: 'L3',
    tags: ['VANDA', 'CAMBRIDGE_P5', 'HKISO'],
    enHtml: 'Look at the table: Substance X has a [[melting point]] of −10 °C and a [[boiling point]] of 65 °C. What state is Substance X in at room temperature (25 °C)?',
    viText: 'Quan sát bảng số liệu: Chất X có nhiệt độ nóng chảy là −10 °C và nhiệt độ sôi là 65 °C. Ở nhiệt độ phòng (25 °C), chất X tồn tại ở thể nào?',
    options: [
      { key: 'A', en: 'Solid.', vi: 'Thể rắn.' },
      { key: 'B', en: 'Liquid.', vi: 'Thể lỏng.' },
      { key: 'C', en: 'Gas.', vi: 'Thể khí.' },
      { key: 'D', en: 'Plasma.', vi: 'Thể plasma.' },
    ],
    correct: 'B',
    distractors: {
      A: 'Sai — chất X chỉ ở thể rắn dưới −10 °C.',
      B: 'Đúng — vì −10 °C < 25 °C < 65 °C, chất X đã nóng chảy nhưng chưa sôi nên ở thể lỏng.',
      C: 'Sai — chất X chỉ chuyển hoàn toàn thành khí khi trên 65 °C.',
      D: 'Sai — plasma chỉ xuất hiện ở nhiệt độ cực cao.',
    },
    vocabKeys: ['melting point', 'boiling point'],
    socratic: [
      'Bước 1: Trên trục số nhiệt độ, số 25 nằm giữa −10 và 65 hay nằm ngoài hai mốc đó?',
      'Bước 2: Giữa nhiệt độ nóng chảy và nhiệt độ sôi thì chất ở thể rắn, lỏng hay khí?',
    ],
    audit: 'Nguồn khung: Melting & Boiling Point Tables (VANDA / Cambridge P5 HOTS).',
    svg: `<svg viewBox="0 0 380 108" role="img" aria-label="Trục nhiệt độ nóng chảy và sôi của chất X">
      <rect x="6" y="6" width="368" height="96" rx="10" fill="none" stroke="var(--border)" />
      <line x1="34" y1="54" x2="346" y2="54" stroke="var(--border-strong)" stroke-width="6" stroke-linecap="round" />
      <line x1="34" y1="54" x2="122" y2="54" stroke="var(--c-earth)" stroke-width="6" />
      <line x1="122" y1="54" x2="262" y2="54" stroke="var(--primary)" stroke-width="6" />
      <line x1="262" y1="54" x2="346" y2="54" stroke="var(--bad)" stroke-width="6" />
      <circle cx="122" cy="54" r="7" fill="var(--ink)" />
      <circle cx="262" cy="54" r="7" fill="var(--ink)" />
      <circle cx="188" cy="54" r="8" fill="var(--amber)" stroke="#fff" stroke-width="2" />
      <text x="122" y="34" text-anchor="middle" fill="var(--ink)" font-size="11" font-weight="bold">−10 °C</text>
      <text x="188" y="32" text-anchor="middle" fill="var(--amber)" font-size="12" font-weight="bold">25 °C (?)</text>
      <text x="262" y="34" text-anchor="middle" fill="var(--ink)" font-size="11" font-weight="bold">65 °C</text>
      <text x="76" y="80" text-anchor="middle" fill="var(--c-earth)" font-size="11" font-weight="bold">&lt; −10 °C</text>
      <text x="192" y="80" text-anchor="middle" fill="var(--primary)" font-size="11" font-weight="bold">−10 … 65 °C</text>
      <text x="304" y="80" text-anchor="middle" fill="var(--bad)" font-size="11" font-weight="bold">&gt; 65 °C</text>
    </svg>`,
  },
  {
    id: 'chem-3',
    skillNode: 'CHM-MIX-02',
    strandKey: 'chemistry',
    strandLabel: 'Hóa học · Tách hỗn hợp',
    level: 'L2',
    tags: ['VANDA', 'IKSC', 'HKISO', 'CAMBRIDGE_P5'],
    enHtml: 'A jar contains iron filings, sand, and salt mixed together. Which sequence separates ALL THREE using [[magnetic]] attraction, [[filtration]], and [[evaporation]]?',
    viText: 'Một hũ chứa hỗn hợp mạt sắt, cát và muối ăn. Thứ tự nào tách riêng được cả 3 chất?',
    options: [
      { key: 'A', en: 'Add water → filter → magnet → evaporate.', vi: 'Đổ nước → lọc → nam châm → bay hơi.' },
      { key: 'B', en: 'Use a magnet → add water & stir → filter out sand → evaporate water for salt.', vi: 'Dùng nam châm → hòa nước → lọc tách cát → đun bay hơi thu muối.' },
      { key: 'C', en: 'Evaporate first → filter dry mixture → magnet.', vi: 'Đun bay hơi trước → lọc hỗn hợp khô → nam châm.' },
      { key: 'D', en: 'Filter dry mixture → add water → freeze.', vi: 'Lọc khô → đổ nước → làm đông đá.' },
    ],
    correct: 'B',
    distractors: {
      A: 'Sai — dùng nam châm khi còn khô dễ tách sạch mạt sắt hơn trước khi đổ nước ướt dính cát.',
      B: 'Đúng — (1) nam châm hút hết sắt khô, (2) đổ nước hòa tan muối, (3) lọc giữ lại cát không tan, (4) bay hơi nước thu lại muối.',
      C: 'Sai — hỗn hợp khô chưa có nước thì không thể bay hơi hay lọc muối được.',
      D: 'Sai — làm đông đá không tách được muối khỏi nước.',
    },
    vocabKeys: ['magnetic', 'filtration', 'evaporation'],
    socratic: [
      'Bước 1: Trong sắt, cát và muối, chất nào bị nam châm hút khi còn khô?',
      'Bước 2: Còn lại cát và muối: đổ nước vào thì chất nào tan, chất nào giữ lại trên giấy lọc?',
    ],
    audit: 'Nguồn khung: Separating Mixtures (VANDA / Cambridge P5).',
    svg: `<svg viewBox="0 0 380 104" role="img" aria-label="Quy trình tách sắt cát muối">
      <rect x="6" y="6" width="368" height="92" rx="10" fill="none" stroke="var(--border)" />
      <rect x="20" y="32" width="96" height="40" rx="8" fill="var(--bg-soft)" stroke="var(--c-chemistry)" stroke-width="2" />
      <text x="68" y="56" text-anchor="middle" fill="var(--ink)" font-size="11" font-weight="bold">1. Nam châm (Sắt)</text>
      <text x="128" y="56" fill="var(--primary)" font-size="15" font-weight="bold">→</text>
      <rect x="142" y="32" width="96" height="40" rx="8" fill="var(--bg-soft)" stroke="var(--c-earth)" stroke-width="2" />
      <text x="190" y="56" text-anchor="middle" fill="var(--ink)" font-size="11" font-weight="bold">2. Nước &amp; Lọc (Cát)</text>
      <text x="250" y="56" fill="var(--primary)" font-size="15" font-weight="bold">→</text>
      <rect x="264" y="32" width="96" height="40" rx="8" fill="var(--bg-soft)" stroke="var(--amber)" stroke-width="2" />
      <text x="312" y="56" text-anchor="middle" fill="var(--ink)" font-size="11" font-weight="bold">3. Bay hơi (Muối)</text>
    </svg>`,
  },
  {
    id: 'chem-4',
    skillNode: 'CHM-MAT-02',
    strandKey: 'chemistry',
    strandLabel: 'Hóa học · Phản ứng hóa học',
    level: 'L1',
    tags: ['IKSC', 'PIMSO', 'CAMBRIDGE_P5'],
    enHtml: 'Which of the following is an example of a [[chemical change]] (creating a brand-new substance)?',
    viText: 'Hiện tượng nào dưới đây là biến đổi hóa học (tạo ra chất mới hoàn toàn)?',
    options: [
      { key: 'A', en: 'Cutting a sheet of paper into tiny stars.', vi: 'Cắt tờ giấy thành các ngôi sao nhỏ.' },
      { key: 'B', en: 'Melting an ice cube in a cup.', vi: 'Làm tan chảy viên đá trong cốc.' },
      { key: 'C', en: 'An iron nail turning into brown rust outside in the rain.', vi: 'Chiếc đinh sắt bị gỉ sét màu nâu khi để ngoài mưa.' },
      { key: 'D', en: 'Freezing orange juice into a popsicle.', vi: 'Đông lạnh nước cam thành que kem.' },
    ],
    correct: 'C',
    distractors: {
      A: 'Sai — giấy cắt nhỏ vẫn là giấy (biến đổi vật lý).',
      B: 'Sai — đá tan vẫn là nước H₂O.',
      C: 'Đúng — sắt phản ứng với oxy và hơi ẩm tạo chất mới là gỉ sắt (oxit sắt) màu nâu giòn.',
      D: 'Sai — nước cam đông lạnh vẫn là nước cam.',
    },
    vocabKeys: ['chemical change', 'physical change'],
    socratic: [
      'Bước 1: Cắt giấy hay đóng băng nước cam có biến chúng thành chất khác hẳn không?',
      'Bước 2: Lớp gỉ nâu bám trên đinh sắt có còn là sắt sáng bóng ban đầu không?',
    ],
    audit: 'Nguồn khung: Physical vs Chemical Changes (PIMSO / IKSC G4–5).',
    svg: `<svg viewBox="0 0 380 100" role="img" aria-label="So sánh đinh sắt mới và gỉ sắt">
      <rect x="6" y="6" width="368" height="88" rx="10" fill="none" stroke="var(--border)" />
      <rect x="44" y="42" width="90" height="14" rx="4" fill="var(--muted)" />
      <text x="89" y="76" text-anchor="middle" fill="var(--ink)" font-size="12" font-weight="bold">Đinh sắt (Fe)</text>
      <text x="190" y="54" text-anchor="middle" fill="var(--primary)" font-size="12" font-weight="bold">+ O₂, H₂O →</text>
      <rect x="246" y="42" width="90" height="14" rx="4" fill="#9a3412" />
      <text x="291" y="76" text-anchor="middle" fill="#9a3412" font-size="12" font-weight="bold">Gỉ sắt (chất mới)</text>
    </svg>`,
  },
  {
    id: 'chem-5',
    skillNode: 'CHM-STATE-01',
    strandKey: 'chemistry',
    strandLabel: 'Hóa học · Ba thể vật chất',
    level: 'L1',
    tags: ['MOE_P4', 'VANDA', 'IKSC'],
    enHtml: 'A student seals the tip of a plastic syringe filled with air, then pushes the plunger inward. The plunger moves easily because air (a gas) is [[compressible]]. Why?',
    viText: 'Bịt kín đầu ống tiêm chứa không khí rồi ấn pit-tông xuống. Pit-tông đi vào dễ dàng vì chất khí có thể nén được. Tại sao?',
    options: [
      { key: 'A', en: 'Gas particles are far apart with lots of empty space between them.', vi: 'Các hạt khí ở rất xa nhau, có nhiều khoảng trống giữa chúng.' },
      { key: 'B', en: 'Gas particles are tightly locked in a fixed pattern.', vi: 'Các hạt khí xếp khít chặt cố định.' },
      { key: 'C', en: 'Gas has no mass at all.', vi: 'Chất khí hoàn toàn không có khối lượng.' },
      { key: 'D', en: 'Gas particles turn into plastic when pushed.', vi: 'Hạt khí biến thành nhựa khi bị ép.' },
    ],
    correct: 'A',
    distractors: {
      A: 'Đúng — khoảng cách giữa các hạt chất khí rất lớn nên khi nén chúng được ép lại gần nhau hơn.',
      B: 'Sai — đó là cấu trúc của chất rắn (không nén được).',
      C: 'Sai — chất khí vẫn có khối lượng (bình bóng bay bơm căng nặng hơn bình xẹp).',
      D: 'Sai — ép cơ học không biến khí thành nhựa.',
    },
    vocabKeys: ['compressible'],
    socratic: [
      'Bước 1: Thử tưởng tượng xếp 5 bạn đứng cách xa nhau trên sân trường — có ép lại gần hơn được không?',
      'Bước 2: Còn 5 bạn đứng sát vai nhau như chất rắn thì sao?',
    ],
    audit: 'Nguồn khung: Particle Model & Compressibility (MOE SG / Cambridge P4–5).',
    svg: `<svg viewBox="0 0 380 108" role="img" aria-label="Hạt chất khí ở xa nhau khi chưa nén">
      <rect x="6" y="6" width="368" height="96" rx="10" fill="none" stroke="var(--border)" />
      <rect x="34" y="28" width="136" height="52" rx="8" fill="var(--bg-soft)" stroke="var(--ink)" stroke-width="2" />
      <circle cx="58" cy="44" r="5" fill="var(--c-chemistry)" /><circle cx="102" cy="64" r="5" fill="var(--c-chemistry)" />
      <circle cx="144" cy="42" r="5" fill="var(--c-chemistry)" /><circle cx="78" cy="68" r="5" fill="var(--c-chemistry)" />
      <text x="190" y="58" text-anchor="middle" fill="var(--primary)" font-size="14" font-weight="bold">Nén →</text>
      <rect x="218" y="28" width="84" height="52" rx="8" fill="var(--bg-soft)" stroke="var(--primary)" stroke-width="2" />
      <circle cx="238" cy="44" r="5" fill="var(--c-chemistry)" /><circle cx="262" cy="62" r="5" fill="var(--c-chemistry)" />
      <circle cx="282" cy="44" r="5" fill="var(--c-chemistry)" /><circle cx="248" cy="64" r="5" fill="var(--c-chemistry)" />
    </svg>`,
  },
  {
    id: 'chem-6',
    skillNode: 'CHM-FAIR-02',
    strandKey: 'chemistry',
    strandLabel: 'Hóa học · Thí nghiệm công bằng',
    level: 'L3',
    tags: ['VANDA', 'CAMBRIDGE_P5', 'HKISO'],
    enHtml: 'Lan wants to run a [[fair test]] to find out whether hot water dissolves sugar faster than cold water. Which factor should she CHANGE between the two cups?',
    viText: 'Lan muốn làm thí nghiệm công bằng kiểm tra xem nước nóng có hòa tan đường nhanh hơn nước lạnh không. Yếu tố NÀO cô ấy phải THAY ĐỔI giữa hai cốc?',
    options: [
      { key: 'A', en: 'Amount of water and type of sugar.', vi: 'Lượng nước và loại đường.' },
      { key: 'B', en: 'Temperature of the water ONLY.', vi: 'CHỈ nhiệt độ của nước.' },
      { key: 'C', en: 'Speed of stirring and cup size.', vi: 'Tốc độ khuấy và kích thước cốc.' },
      { key: 'D', en: 'Both temperature and amount of sugar.', vi: 'Cả nhiệt độ lẫn lượng đường.' },
    ],
    correct: 'B',
    distractors: {
      A: 'Sai — lượng nước và loại đường phải giữ nguyên giống hệt nhau.',
      B: 'Đúng — trong thí nghiệm công bằng (fair test), ta chỉ thay đổi đúng 1 biến số cần thử nghiệm là nhiệt độ nước.',
      C: 'Sai — phải khuấy cùng tốc độ và dùng cùng loại cốc để đảm bảo công bằng.',
      D: 'Sai — thay đổi 2 yếu tố cùng lúc thì không biết yếu tố nào gây ra kết quả.',
    },
    vocabKeys: ['fair test', 'soluble'],
    socratic: [
      'Bước 1: Nếu cốc nước nóng chỉ bỏ 1 thìa đường mà cốc nước lạnh bỏ 3 thìa đường thì có công bằng không?',
      'Bước 2: Vậy ta chỉ được phép khác nhau đúng yếu tố nào?',
    ],
    audit: 'Nguồn khung: Scientific Enquiry / Fair Test (VANDA / Cambridge P5).',
    svg: `<svg viewBox="0 0 380 108" role="img" aria-label="Hai cốc thí nghiệm nước lạnh và nước nóng">
      <rect x="6" y="6" width="368" height="96" rx="10" fill="none" stroke="var(--border)" />
      <rect x="64" y="28" width="84" height="54" rx="6" fill="var(--cyan-soft)" stroke="var(--cyan)" stroke-width="2" />
      <text x="106" y="59" text-anchor="middle" fill="var(--ink)" font-size="12" font-weight="bold">20 °C · 100ml</text>
      <text x="190" y="58" text-anchor="middle" fill="var(--muted)" font-size="12" font-weight="bold">VS</text>
      <rect x="232" y="28" width="84" height="54" rx="6" fill="var(--bad-soft)" stroke="var(--bad)" stroke-width="2" />
      <text x="274" y="59" text-anchor="middle" fill="var(--ink)" font-size="12" font-weight="bold">60 °C · 100ml</text>
    </svg>`,
  },
];

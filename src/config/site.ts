import type { SiteConfig } from '../types';

export const DEFAULT_SITE_CONFIG: SiteConfig = {
  brandName: 'ANBEE Science',
  tagline: 'Khoa học Quốc tế Song ngữ Tương tác · Lớp 1–9',
  parentPin: '2027',
  bank: {
    name: 'VPBank',
    code: 'VPB',
    accountNumber: '906288528',
    accountNameAscii: 'HO KINH DOANH SACH APP ANBEE',
    accountNameDisplay: 'Hộ kinh doanh sách APP ANBEE',
  },
  pricing: {
    earlyBird: 249000,
    listPrice: 399000,
    bundleTwo: 699000,
    exam90: 149000,
    exam90List: 199000,
    pro365: 249000,
    earlyBirdDeadline: '08/01/2027',
  },
  contact: {
    zaloPhone: '',
    zaloGroupUrl: '',
    email: '',
  },
  expert: {
    name: 'Ban Cố vấn Học thuật SciBee',
    title: 'Chuyên gia AI & Mô phỏng Khoa học · Từng nghiên cứu tại Đức',
    institution: 'Giảng viên Đại học Văn Lang · Đồng sáng lập SciBee Academy',
    bio: 'Định hướng học thuật: giúp học sinh hiểu sâu bản chất hiện tượng khoa học qua mô phỏng tương tác và câu hỏi suy luận bậc cao (HOTS), không học vẹt.',
    highlights: [
      'Công bố khoa học quốc tế trong lĩnh vực AI & Simulation',
      'Từng nghiên cứu và làm việc học thuật tại Đức',
      'Thẩm định chuyên môn cuối cho ngân hàng câu hỏi SciBee',
    ],
  },
};

export const EXAM_DATES_VN = [
  {
    id: 'hkiso-qual',
    name: 'HKISO — Vòng loại Quốc gia',
    organizer: 'Fermat Education (VN)',
    grades: 'Lớp 2–12',
    dateLabel: 'Đăng ký dự kiến giữa tháng 1/2027',
    targetIso: '2027-01-18T17:00:00+07:00',
    format: '4 mảng: Vật lý, Sinh, Hóa, Khoa học tích hợp · Tiếng Anh',
    status: 'Sắp mở / Xác minh ngày 2027 tại olympic.fermat.edu.vn',
    isIncludedEarlyBird: false,
  },
  {
    id: 'iksc',
    name: 'IKSC — Kangaroo Science 2027',
    organizer: 'Viện RICE (VN)',
    grades: 'Lớp 1–10',
    dateLabel: 'Dự kiến tháng 3–4/2027',
    targetIso: '2027-03-21T09:00:00+07:00',
    format: 'Song ngữ Anh–Việt · 90 phút · Luật trừ điểm câu sai',
    status: 'Mở bán trong gói Early-bird 249.000đ (Khối 4–5)',
    isIncludedEarlyBird: true,
  },
  {
    id: 'vanda',
    name: 'VANDA — Vòng Quốc gia Việt Nam 2027',
    organizer: 'SIMCC Vietnam (USSH-VNUHCM)',
    grades: 'Lớp 3–10',
    dateLabel: '03/04/2027 lúc 18:00 (Hạn ĐK: 02/03/2027)',
    targetIso: '2027-04-03T18:00:00+07:00',
    format: 'Tiếng Anh học thuật · Tư duy bậc cao (HOTS)',
    status: 'Đã xác minh lịch VN · Mở bán trong gói Early-bird 249.000đ',
    isIncludedEarlyBird: true,
  },
  {
    id: 'hkiso-nat',
    name: 'HKISO — Vòng Quốc gia 2027',
    organizer: 'Fermat Education (VN)',
    grades: 'Lớp 2–12',
    dateLabel: 'Dự kiến tháng 4/2027 (tiền lệ 19/04)',
    targetIso: '2027-04-19T09:00:00+07:00',
    format: 'Online giám sát / Tập trung · Tiếng Anh',
    status: 'Đón sóng Phase 1 (dùng chung lõi 5 trụ cột)',
    isIncludedEarlyBird: false,
  },
  {
    id: 'pimso',
    name: 'PIMSO Science — Mùa giải 2027–2028',
    organizer: 'ICE / Fermat Education',
    grades: 'Lớp 1–12',
    dateLabel: 'Mùa VN vừa thi 15/11/2026 · Mùa mới ~Q3–Q4/2027',
    targetIso: '2027-11-14T09:00:00+07:00',
    format: '30 câu MCQ / 75 phút · 5 trụ cột · Tiếng Anh',
    status: 'Lộ trình mở gói Q3/2027',
    isIncludedEarlyBird: false,
  },
  {
    id: 'simso',
    name: 'SIMSO Science — Mùa giải 2027',
    organizer: 'Đơn vị điều phối tại VN (theo thông báo BTC)',
    grades: 'Lớp 1–12',
    dateLabel: 'Dự kiến Quý 3/2027',
    targetIso: '2027-08-22T09:00:00+07:00',
    format: '5 trụ cột Khoa học · Tiếng Anh học thuật',
    status: 'Lộ trình mở gói Q3/2027',
    isIncludedEarlyBird: false,
  },
];

export const DELIVERY_WAVES = [
  {
    wave: 'Đợt 1',
    date: '15/02/2027 (Mùng 10 Tết)',
    detail: '250 câu luyện sâu đã thẩm định chuyên môn + 6 Lab tương tác + Phiếu câu sai A4 không giới hạn',
  },
  {
    wave: 'Đợt 2',
    date: '01/03/2027',
    detail: '+150 câu nâng cao (nâng tổng 400 câu) + bộ đề bấm giờ đúng luật IKSC & VANDA',
  },
  {
    wave: 'Đợt 3',
    date: '15/03/2027',
    detail: 'Hoàn tất ~550 câu độc quyền đủ 5 trụ cột (kịp 4 tuần nước rút trước ngày thi VANDA 03/04)',
  },
];

const CONFIG_KEY = 'scibee_site_config_v1';

export function getSiteConfig(): SiteConfig {
  try {
    const raw = localStorage.getItem(CONFIG_KEY);
    if (!raw) return DEFAULT_SITE_CONFIG;
    const parsed = JSON.parse(raw) as Partial<SiteConfig>;
    return {
      ...DEFAULT_SITE_CONFIG,
      ...parsed,
      bank: { ...DEFAULT_SITE_CONFIG.bank, ...(parsed.bank || {}) },
      pricing: { ...DEFAULT_SITE_CONFIG.pricing, ...(parsed.pricing || {}) },
      contact: { ...DEFAULT_SITE_CONFIG.contact, ...(parsed.contact || {}) },
      expert: { ...DEFAULT_SITE_CONFIG.expert, ...(parsed.expert || {}) },
    };
  } catch {
    return DEFAULT_SITE_CONFIG;
  }
}

export function saveSiteConfig(cfg: SiteConfig): void {
  localStorage.setItem(CONFIG_KEY, JSON.stringify(cfg));
}

export function resetSiteConfig(): SiteConfig {
  localStorage.removeItem(CONFIG_KEY);
  return DEFAULT_SITE_CONFIG;
}

export function buildVietQrUrl(cfg: SiteConfig, amount: number, memo: string): string {
  const bank = encodeURIComponent(cfg.bank.code);
  const acc = encodeURIComponent(cfg.bank.accountNumber);
  const info = encodeURIComponent(memo);
  const name = encodeURIComponent(cfg.bank.accountNameAscii);
  return `https://img.vietqr.io/image/${bank}-${acc}-compact2.png?amount=${amount}&addInfo=${info}&accountName=${name}`;
}

export function formatVnd(amount: number): string {
  return `${amount.toLocaleString('vi-VN')}đ`;
}

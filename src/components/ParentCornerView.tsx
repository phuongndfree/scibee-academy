import { useState } from 'react';
import { Check, Lock, Printer, RotateCcw, Settings, Sparkles } from 'lucide-react';
import type { SiteConfig } from '../types';
import { ALL_QUESTIONS, GLOSSARY } from '../data';
import { formatVnd, resetSiteConfig, saveSiteConfig } from '../config/site';
import { getAttempts, getBugReports, getLeads, getOrders } from '../lib/storage';
import { isSupabaseEnabled } from '../lib/supabase';

interface ParentCornerViewProps {
  config: SiteConfig;
  refreshTick: number;
  onConfigChange: (cfg: SiteConfig) => void;
  onOpenGlossary: (term: string) => void;
}

export function ParentCornerView({ config, refreshTick, onConfigChange, onOpenGlossary }: ParentCornerViewProps) {
  const [unlocked, setUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [subTab, setSubTab] = useState<'print' | 'history' | 'settings'>('print');
  const [sampleMode, setSampleMode] = useState(false);
  const [draft, setDraft] = useState<SiteConfig>(config);
  const [savedNotice, setSavedNotice] = useState('');

  void refreshTick;
  const attempts = getAttempts();
  const bugs = getBugReports();
  const orders = getOrders();
  const leads = getLeads();

  const latest = attempts[0];
  const wrongItems = sampleMode
    ? [ALL_QUESTIONS[0], ALL_QUESTIONS[1], ALL_QUESTIONS[24]]
    : latest
      ? latest.questionIds
          .map((id) => ALL_QUESTIONS.find((q) => q.id === id))
          .filter((q): q is NonNullable<typeof q> => Boolean(q) && latest.answers[q!.id] !== q!.correct)
      : [];

  function handleUnlock(e: React.FormEvent) {
    e.preventDefault();
    if (pinInput.trim() === config.parentPin) {
      setUnlocked(true);
      setPinError('');
      setDraft(config);
    } else {
      setPinError('Mã PIN chưa đúng. Mặc định là 2027 (có thể đổi sau trong Cấu hình).');
    }
  }

  function handleSaveConfig(e: React.FormEvent) {
    e.preventDefault();
    saveSiteConfig(draft);
    onConfigChange(draft);
    setSavedNotice('✓ Đã lưu cấu hình trực tiếp trên trình duyệt này!');
    setTimeout(() => setSavedNotice(''), 3000);
  }

  function handleResetConfig() {
    const def = resetSiteConfig();
    setDraft(def);
    onConfigChange(def);
    setSavedNotice('Đã khôi phục cấu hình mặc định.');
  }

  if (!unlocked) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 sm:p-8 text-center space-y-4 shadow-sm animate-fade-in">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--primary-soft)] text-[var(--primary)]">
          <Lock size={22} />
        </div>
        <div>
          <h1 className="text-lg font-black text-[var(--ink)]">Góc Ba Mẹ (Khóa PIN 4 số)</h1>
          <p className="text-xs text-[var(--muted)] mt-1">
            Bảo vệ phiếu đáp án, lịch sử học, đơn hàng và thông tin chuyên gia trong 1 tài khoản gia đình duy nhất.
          </p>
        </div>
        <form onSubmit={handleUnlock} className="space-y-3">
          <input
            type="password"
            maxLength={6}
            inputMode="numeric"
            placeholder="Nhập PIN (mặc định: 2027)"
            value={pinInput}
            onChange={(e) => setPinInput(e.target.value)}
            className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-4 py-2.5 text-center font-mono text-base font-bold tracking-widest text-[var(--ink)] outline-none focus:border-[var(--primary)]"
          />
          {pinError && <div className="text-xs font-semibold text-[var(--bad)]">{pinError}</div>}
          <button
            type="submit"
            className="w-full rounded-xl bg-[var(--primary)] py-2.5 text-sm font-extrabold text-white cursor-pointer hover:opacity-95"
          >
            Mở khóa Góc Ba Mẹ
          </button>
          <button
            type="button"
            onClick={() => {
              setUnlocked(true);
              setDraft(config);
            }}
            className="text-xs font-bold text-[var(--muted)] underline cursor-pointer"
          >
            Mở nhanh bằng PIN mặc định 2027
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Sub-navigation */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4">
        <div className="flex flex-wrap gap-2">
          {(
            [
              ['print', `▤ Phiếu câu sai A4 (${wrongItems.length})`],
              ['history', `📊 Lịch sử & Báo lỗi (${attempts.length})`],
              ['settings', '⚙ Cấu hình, Hồ sơ & Đơn hàng'],
            ] as const
          ).map(([id, lbl]) => (
            <button
              key={id}
              type="button"
              onClick={() => setSubTab(id)}
              className={`rounded-lg px-3.5 py-2 text-xs font-bold cursor-pointer ${
                subTab === id
                  ? 'bg-[var(--primary)] text-white'
                  : 'border border-[var(--border)] bg-[var(--bg)] text-[var(--ink-soft)]'
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setUnlocked(false)}
          className="text-xs font-bold text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
        >
          🔒 Khóa lại
        </button>
      </div>

      {/* SUBTAB 1: PRINTABLE A4 REVIEW */}
      {subTab === 'print' && (
        <div className="space-y-4">
          <div className="print-only hidden border-b-2 border-black pb-3 mb-4">
            <div className="flex justify-between">
              <div>
                <h1 className="text-lg font-bold">{config.brandName} — Phiếu Ôn Tập Câu Làm Sai</h1>
                <p className="text-xs print-muted">Họ tên: _________________________ &nbsp; Lớp: ______ &nbsp; Ngày in: {new Date().toLocaleDateString('vi-VN')}</p>
              </div>
              <div className="text-right text-xs print-muted">Khối 4–5 · VANDA &amp; IKSC</div>
            </div>
          </div>

          <div className="no-print flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--card)] p-4">
            <div className="text-xs text-[var(--muted)]">
              {sampleMode
                ? 'Đang xem 3 câu sai mẫu để thử chức năng in A4.'
                : latest
                  ? `Tự động gom câu sai từ lần thi gần nhất (${latest.score}/${latest.maxScore} điểm).`
                  : 'Chưa có bài thi nào — bấm “Nạp 3 câu sai mẫu” để xem định dạng in PDF A4.'}
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSampleMode(true)}
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs font-bold cursor-pointer"
              >
                <Sparkles size={13} /> Nạp 3 câu sai mẫu
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--primary)] px-4 py-2 text-xs font-extrabold text-white cursor-pointer"
              >
                <Printer size={14} /> In Phiếu A4 / Lưu PDF
              </button>
            </div>
          </div>

          {wrongItems.length === 0 ? (
            <div className="no-print rounded-2xl border border-[var(--border)] bg-[var(--card)] p-8 text-center text-xs text-[var(--muted)]">
              Chưa có câu làm sai nào. Con làm đề ở tab <strong>Thi thử 30 câu</strong> hoặc bấm <strong>Nạp 3 câu sai mẫu</strong> nhé!
            </div>
          ) : (
            wrongItems.map((q, idx) => (
              <article key={q.id} className="print-card rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 space-y-3">
                <div className="flex flex-wrap justify-between gap-2 border-b border-[var(--border)] pb-2 text-xs">
                  <span className="font-extrabold text-[var(--primary)]">
                    Lỗi #{idx + 1} · {q.strandLabel} ({q.skillNode})
                  </span>
                  <span>
                    <strong className="text-[var(--ok)]">Đáp án đúng: {q.correct}</strong>
                  </span>
                </div>
                <div className="space-y-1 text-xs leading-relaxed">
                  <p className="font-semibold text-[var(--ink)]">{q.enHtml.replace(/\[\[([^\]]+)\]\]/g, '$1')}</p>
                  <p className="text-[var(--muted)] print-muted"><strong>Tiếng Việt:</strong> {q.viText}</p>
                </div>
                <div className="no-print flex flex-wrap gap-1.5">
                  {q.vocabKeys.map((k) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => onOpenGlossary(k)}
                      className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 text-xs cursor-pointer hover:border-[var(--primary)]"
                    >
                      🔊 <strong>{k}</strong> · {GLOSSARY[k]?.vi}
                    </button>
                  ))}
                </div>
                <div className="print-socratic rounded-xl border border-[var(--border)] bg-[var(--bg-soft)] p-3 text-xs space-y-1">
                  <strong className="text-[var(--primary)]">👨‍👩‍👧 Gợi mở Socratic cho Ba Mẹ:</strong>
                  {q.socratic.map((s) => (
                    <div key={s}>{s}</div>
                  ))}
                </div>
                <div className="text-xs text-[var(--ink-soft)]">
                  <strong>Giải thích gốc:</strong> {q.distractors[q.correct]}
                </div>
                <div className="print-only hidden text-xs">
                  <strong>Phần con tự viết lại bằng lời của mình:</strong>
                  <div className="print-write-line" />
                  <div className="print-write-line" />
                </div>
              </article>
            ))
          )}
        </div>
      )}

      {/* SUBTAB 2: HISTORY & BUG REPORTS */}
      {subTab === 'history' && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 space-y-3">
            <h2 className="text-sm font-extrabold text-[var(--ink)]">Lịch sử làm bài gần đây ({attempts.length})</h2>
            {attempts.length === 0 ? (
              <p className="text-xs text-[var(--muted)]">Chưa có bài làm nào được lưu.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs min-w-[520px]">
                  <thead className="border-b border-[var(--border)] text-[var(--muted)]">
                    <tr>
                      <th className="py-2 pr-3">Thời gian</th>
                      <th className="py-2 pr-3">Đề / Luật</th>
                      <th className="py-2 pr-3">Điểm</th>
                      <th className="py-2">Đúng / Sai / Trống</th>
                    </tr>
                  </thead>
                  <tbody>
                    {attempts.map((a) => (
                      <tr key={a.id} className="border-b border-[var(--border)]">
                        <td className="py-2 pr-3">{new Date(a.createdAt).toLocaleString('vi-VN')}</td>
                        <td className="py-2 pr-3 font-semibold">{a.examMode === 'quick10' ? '10 câu' : '30 câu'} · {a.scoringMode.toUpperCase()}</td>
                        <td className="py-2 pr-3 font-mono font-bold text-[var(--primary)]">{a.score}/{a.maxScore}</td>
                        <td className="py-2">{a.correctCount} / {a.wrongCount} / {a.blankCount}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 space-y-2">
            <h2 className="text-sm font-extrabold text-[var(--ink)]">🕵️ Báo cáo “Thám tử báo lỗi” ({bugs.length})</h2>
            {bugs.length === 0 ? (
              <p className="text-xs text-[var(--muted)]">Chưa có báo lỗi nào được gửi.</p>
            ) : (
              bugs.map((b) => (
                <div key={b.id} className="rounded-lg border border-[var(--border)] bg-[var(--bg)] p-3 text-xs flex justify-between gap-2">
                  <div>
                    <strong>{b.questionId.toUpperCase()}</strong> ({b.category}): {b.note}
                  </div>
                  <span className="font-bold text-[var(--amber)] shrink-0">+{b.starsEarned} ★</span>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* SUBTAB 3: ADMIN LITE CONFIG & ORDERS */}
      {subTab === 'settings' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--primary)]/40 bg-[var(--primary-soft)] p-4 text-xs">
            <div>
              <div className="font-extrabold text-[var(--primary)]">⚙ Cổng Quản trị Cloud thật (`#admin`)</div>
              <p className="text-[var(--ink-soft)] mt-0.5">
                Cấu hình dưới đây chỉ lưu cục bộ trên trình duyệt này. Để quản lý Đơn hàng/Lead thật, CMS 2 lớp QA, Báo lỗi và cập nhật Zalo/Chuyên gia cho <strong>mọi phụ huynh</strong>, hãy đăng nhập Cổng Quản trị Supabase.
              </p>
            </div>
            <a
              href="#admin"
              className="shrink-0 rounded-xl bg-[var(--primary)] px-4 py-2 font-extrabold text-white hover:opacity-95"
            >
              Mở Cổng Quản trị →
            </a>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <form onSubmit={handleSaveConfig} className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 space-y-3 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-extrabold text-sm text-[var(--ink)]">
                <Settings size={15} /> Chỉnh sửa Zalo &amp; Hồ sơ Chuyên gia
              </span>
              <div className="flex items-center gap-2">
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold border ${
                    isSupabaseEnabled
                      ? 'border-[var(--ok)] bg-[var(--ok-soft)] text-[var(--ok)]'
                      : 'border-[var(--border)] bg-[var(--bg)] text-[var(--muted)]'
                  }`}
                >
                  {isSupabaseEnabled ? '● Supabase Cloud đã kết nối' : '○ Chế độ cục bộ'}
                </span>
                <button type="button" onClick={handleResetConfig} className="inline-flex items-center gap-1 text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer">
                  <RotateCcw size={12} /> Mặc định
                </button>
              </div>
            </div>
            <label className="block font-bold">
              Tên thương hiệu
              <input value={draft.brandName} onChange={(e) => setDraft({ ...draft, brandName: e.target.value })} className="mt-1 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2 font-normal text-[var(--ink)]" />
            </label>
            <div className="grid grid-cols-2 gap-2">
              <label className="block font-bold">
                Số Zalo hỗ trợ
                <input placeholder="VD: 0912345678" value={draft.contact.zaloPhone} onChange={(e) => setDraft({ ...draft, contact: { ...draft.contact, zaloPhone: e.target.value } })} className="mt-1 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2 font-normal text-[var(--ink)]" />
              </label>
              <label className="block font-bold">
                PIN Góc Ba Mẹ
                <input value={draft.parentPin} onChange={(e) => setDraft({ ...draft, parentPin: e.target.value })} className="mt-1 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2 font-mono text-[var(--ink)]" />
              </label>
            </div>
            <label className="block font-bold">
              Link nhóm Zalo phụ huynh
              <input placeholder="https://zalo.me/g/..." value={draft.contact.zaloGroupUrl} onChange={(e) => setDraft({ ...draft, contact: { ...draft.contact, zaloGroupUrl: e.target.value } })} className="mt-1 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2 font-normal text-[var(--ink)]" />
            </label>
            <label className="block font-bold">
              Tên chuyên gia / Cố vấn đứng tên
              <input value={draft.expert.name} onChange={(e) => setDraft({ ...draft, expert: { ...draft.expert, name: e.target.value } })} className="mt-1 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2 font-normal text-[var(--ink)]" />
            </label>
            <label className="block font-bold">
              Đơn vị / Học thuật
              <input value={draft.expert.institution} onChange={(e) => setDraft({ ...draft, expert: { ...draft.expert, institution: e.target.value } })} className="mt-1 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2 font-normal text-[var(--ink)]" />
            </label>
            <label className="block font-bold">
              Giới thiệu ngắn
              <textarea rows={2} value={draft.expert.bio} onChange={(e) => setDraft({ ...draft, expert: { ...draft.expert, bio: e.target.value } })} className="mt-1 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2 font-normal text-[var(--ink)]" />
            </label>
            <div className="flex items-center justify-between gap-2 pt-1">
              <button type="submit" className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--primary)] px-4 py-2 font-extrabold text-white cursor-pointer">
                <Check size={14} /> Lưu thay đổi
              </button>
              {savedNotice && <span className="font-bold text-[var(--ok)]">{savedNotice}</span>}
            </div>
          </form>

          <div className="space-y-4">
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 space-y-2 text-xs">
              <h3 className="text-sm font-extrabold text-[var(--ink)]">Đơn Early-bird đã tạo trên máy ({orders.length})</h3>
              {orders.length === 0 ? (
                <p className="text-[var(--muted)]">Chưa có đơn pre-sale nào. Bấm “Giữ suất 249K” để kiểm thử VietQR VPBank.</p>
              ) : (
                orders.map((o) => (
                  <div key={o.orderCode} className="rounded-lg border border-[var(--border)] bg-[var(--bg)] p-2.5 flex justify-between gap-2">
                    <div>
                      <strong>{o.orderCode}</strong> · {o.parentName} ({o.zaloPhone}) · {o.childGrade}
                    </div>
                    <span className={`font-bold ${o.status === 'notified_paid' ? 'text-[var(--ok)]' : 'text-[var(--amber)]'}`}>
                      {formatVnd(o.amount)} · {o.status === 'notified_paid' ? 'Đã báo CK' : 'Chờ CK'}
                    </span>
                  </div>
                ))
              )}
            </div>

            <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 space-y-2 text-xs">
              <h3 className="text-sm font-extrabold text-[var(--ink)]">Danh sách Lead nhận tài liệu ({leads.length})</h3>
              {leads.length === 0 ? (
                <p className="text-[var(--muted)]">Chưa có lead mới từ form trang chủ.</p>
              ) : (
                leads.map((l) => (
                  <div key={l.id} className="rounded-lg border border-[var(--border)] bg-[var(--bg)] p-2.5">
                    <strong>{l.parentName}</strong> · {l.zaloPhone} · {l.childGrade}
                  </div>
                ))
              )}
            </div>
          </div>
          </div>
        </div>
      )}
    </div>
  );
}

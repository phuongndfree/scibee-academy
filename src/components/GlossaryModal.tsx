import { useEffect, useState } from 'react';
import { Volume2, X } from 'lucide-react';
import type { GlossaryEntry } from '../types';
import { GLOSSARY } from '../data';

interface GlossaryModalProps {
  termKey: string | null;
  glossary?: Record<string, GlossaryEntry>;
  onClose: () => void;
}

export function GlossaryModal({ termKey, glossary = GLOSSARY, onClose }: GlossaryModalProps) {
  const [speechMsg, setSpeechMsg] = useState('');
  const [showVi, setShowVi] = useState(() => {
    try {
      return localStorage.getItem('scibee_glossary_show_vi_v1') === 'true';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    setSpeechMsg('');
  }, [termKey]);

  if (!termKey) return null;
  const lower = termKey.toLowerCase();
  const matchedKey =
    glossary[termKey] ? termKey : Object.keys(glossary).find((k) => k.toLowerCase() === lower);
  const entry = matchedKey ? glossary[matchedKey] : undefined;
  if (!entry) return null;

  function speak(text = termKey) {
    if (!text) return;
    if ('speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined') {
      try {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text);
        u.lang = 'en-US';
        u.rate = 0.88;
        window.speechSynthesis.speak(u);
        setSpeechMsg('Đang phát âm tiếng Anh…');
        return;
      } catch {
        // fallback below
      }
    }
    setSpeechMsg('Trình duyệt không hỗ trợ đọc âm thanh tự động.');
  }

  function toggleVi() {
    const next = !showVi;
    setShowVi(next);
    try {
      localStorage.setItem('scibee_glossary_show_vi_v1', String(next));
    } catch {
      // Keep the in-memory preference when storage is unavailable.
    }
  }

  const hasEnglish = Boolean(entry.explainEn?.trim());
  const displayVi = showVi || !hasEnglish;

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={termKey}
        className="w-full max-w-md rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-2xl space-y-3.5 animate-fade-in"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--primary)]">
              {entry.strand}
            </span>
            <h3 className="text-lg font-black text-[var(--ink)]">{termKey}</h3>
            <p className="font-mono text-xs text-[var(--muted)]">{entry.ipa}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[var(--border)] bg-[var(--bg)] p-1.5 text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
            aria-label="Đóng"
          >
            <X size={16} />
          </button>
        </div>

        {hasEnglish && (
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5 space-y-2 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--primary)]">
                Plain English
              </span>
              <button
                type="button"
                onClick={() => speak(entry.explainEn)}
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] px-2 py-1 font-bold text-[var(--primary)] cursor-pointer"
              >
                <Volume2 size={13} /> Listen
              </button>
            </div>
            <p className="leading-relaxed text-[var(--ink)]">{entry.explainEn}</p>
            {entry.exampleEn && (
              <p className="border-t border-dashed border-[var(--border-strong)] pt-2 text-[var(--muted)]">
                <strong>Example:</strong> {entry.exampleEn}
              </p>
            )}
          </div>
        )}

        {hasEnglish && (
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] text-[var(--muted)]">Học bằng tiếng Anh trước</span>
            <button type="button" onClick={toggleVi} className="rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1.5 text-[11px] font-bold text-[var(--ink)] cursor-pointer">
              {displayVi ? 'Ẩn tiếng Việt' : 'Hỗ trợ tiếng Việt'}
            </button>
          </div>
        )}

        {displayVi && <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)]/60 p-3.5 space-y-2 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[var(--muted)]">Nghĩa tiếng Việt:</span>
            <strong className="text-sm text-[var(--ink)]">{entry.vi}</strong>
          </div>
          <p className="leading-relaxed text-[var(--ink-soft)]">{entry.explain}</p>
          <div className="border-t border-dashed border-[var(--border-strong)] pt-2 text-[var(--muted)]"><strong>Ví dụ:</strong> {entry.example}</div>
        </div>}

        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => speak()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--primary)] px-4 py-2 text-xs font-extrabold text-white hover:opacity-95 cursor-pointer"
          >
            <Volume2 size={15} /> Nghe phát âm
          </button>
          <span className="text-xs text-[var(--muted)]">{speechMsg}</span>
        </div>
      </div>
    </div>
  );
}

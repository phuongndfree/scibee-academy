import { useEffect, useMemo, useState } from 'react';
import { BookMarked, Layers, List, RotateCcw, Search, Shuffle, Star, Volume2 } from 'lucide-react';
import type { GlossaryEntry } from '../../types';
import { extractGlossaryStrands, filterGlossaryEntries } from '../../domain/glossaryFilter';

interface GlossaryNotebookViewProps {
  glossaryCatalog: Record<string, GlossaryEntry>;
}

const SAVED_KEY = 'scibee_saved_glossary_v1';
const SHOW_VI_KEY = 'scibee_glossary_show_vi_v1';

function loadShowVi(): boolean {
  try {
    return localStorage.getItem(SHOW_VI_KEY) === 'true';
  } catch {
    return false;
  }
}

function loadSavedKeys(): Set<string> {
  try {
    const raw = localStorage.getItem(SAVED_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? new Set(parsed.filter((x) => typeof x === 'string')) : new Set();
  } catch {
    return new Set();
  }
}

function persistSavedKeys(keys: Set<string>): void {
  try {
    localStorage.setItem(SAVED_KEY, JSON.stringify(Array.from(keys)));
  } catch {
    // ignore storage quota errors
  }
}

function speakTerm(term: string): boolean {
  if ('speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined') {
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(term);
      u.lang = 'en-US';
      u.rate = 0.88;
      window.speechSynthesis.speak(u);
      return true;
    } catch {
      return false;
    }
  }
  return false;
}

export function GlossaryNotebookView({ glossaryCatalog }: GlossaryNotebookViewProps) {
  const [query, setQuery] = useState('');
  const [strand, setStrand] = useState('all');
  const [savedOnly, setSavedOnly] = useState(false);
  const [savedKeys, setSavedKeys] = useState<Set<string>>(() => loadSavedKeys());
  const [viewMode, setViewMode] = useState<'list' | 'flashcard'>('list');
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [shuffleSeed, setShuffleSeed] = useState(0);
  const [speechNote, setSpeechNote] = useState('');
  const [showVi, setShowVi] = useState(loadShowVi);
  const [viOverrides, setViOverrides] = useState<Set<string>>(() => new Set());

  const totalCount = useMemo(() => Object.keys(glossaryCatalog).length, [glossaryCatalog]);
  const strands = useMemo(() => extractGlossaryStrands(glossaryCatalog), [glossaryCatalog]);

  const filtered = useMemo(
    () => filterGlossaryEntries(glossaryCatalog, { query, strand, savedOnly, savedKeys }),
    [glossaryCatalog, query, strand, savedOnly, savedKeys]
  );

  const deck = useMemo(() => {
    if (shuffleSeed === 0) return filtered;
    const copy = [...filtered];
    let s = shuffleSeed;
    for (let i = copy.length - 1; i > 0; i--) {
      s = (s * 1664525 + 1013904223) >>> 0;
      const j = s % (i + 1);
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }, [filtered, shuffleSeed]);

  useEffect(() => {
    setCardIndex(0);
    setFlipped(false);
  }, [query, strand, savedOnly, viewMode, shuffleSeed]);

  function toggleSave(key: string) {
    setSavedKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      persistSavedKeys(next);
      return next;
    });
  }

  function toggleShowVi() {
    const next = !showVi;
    setShowVi(next);
    try {
      localStorage.setItem(SHOW_VI_KEY, String(next));
    } catch {
      // Keep the in-memory preference when storage is unavailable.
    }
  }

  function toggleViFor(key: string) {
    setViOverrides((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  function handleSpeak(term: string) {
    const ok = speakTerm(term);
    setSpeechNote(ok ? `Đang đọc: "${term}"` : 'Trình duyệt chưa hỗ trợ đọc âm thanh tự động.');
    window.setTimeout(() => setSpeechNote(''), 2200);
  }

  const currentCard = deck[cardIndex];

  return (
    <div className="space-y-5 animate-fade-in">
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[var(--primary)]">
              <BookMarked size={14} /> Từ điển chuyên ngành Anh–Việt
            </span>
            <h1 className="text-xl sm:text-2xl font-black text-[var(--ink)]">
              Sổ từ vựng Khoa học ({totalCount} thuật ngữ)
            </h1>
            <p className="text-xs sm:text-sm text-[var(--muted)]">
              English-English first, with Vietnamese support when needed. Search terms, listen to pronunciation, and save words to review.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={toggleShowVi} className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs font-bold text-[var(--ink)] cursor-pointer">
              Hỗ trợ tiếng Việt: {showVi ? 'Bật' : 'Tắt'}
            </button>
            <div className="inline-flex rounded-xl border border-[var(--border)] bg-[var(--bg)] p-1 gap-1 shrink-0">
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold cursor-pointer ${
                viewMode === 'list' ? 'bg-[var(--primary)] text-white' : 'text-[var(--muted)] hover:text-[var(--ink)]'
              }`}
            >
              <List size={13} /> Danh sách
            </button>
            <button
              type="button"
              onClick={() => setViewMode('flashcard')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold cursor-pointer ${
                viewMode === 'flashcard' ? 'bg-[var(--primary)] text-white' : 'text-[var(--muted)] hover:text-[var(--ink)]'
              }`}
            >
              <Layers size={13} /> Thẻ Flashcard
            </button>
          </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 sm:items-center">
          <label className="relative flex-1 flex items-center">
            <Search size={14} className="pointer-events-none absolute left-3 text-[var(--muted)]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm từ tiếng Anh hoặc nghĩa tiếng Việt..."
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] py-2 pl-9 pr-3 text-xs text-[var(--ink)] placeholder:text-[var(--muted)] focus:border-[var(--primary)] focus:outline-none"
            />
          </label>

          <button
            type="button"
            onClick={() => setSavedOnly((v) => !v)}
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold cursor-pointer shrink-0 ${
              savedOnly
                ? 'border-[var(--amber)] bg-[var(--amber-soft)] text-[var(--amber)]'
                : 'border-[var(--border)] bg-[var(--bg)] text-[var(--ink-soft)] hover:border-[var(--amber)]'
            }`}
          >
            <Star size={13} className={savedOnly ? 'fill-current' : ''} /> Đã lưu ({savedKeys.size})
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setStrand('all')}
            className={`rounded-lg border px-3 py-1 text-xs font-bold cursor-pointer ${
              strand === 'all'
                ? 'border-[var(--primary)] bg-[var(--primary)] text-white'
                : 'border-[var(--border)] bg-[var(--bg)] text-[var(--ink-soft)] hover:border-[var(--primary)]'
            }`}
          >
            Tất cả ({totalCount})
          </button>
          {strands.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStrand(st)}
              className={`rounded-lg border px-3 py-1 text-xs font-bold cursor-pointer ${
                strand === st
                  ? 'border-[var(--primary)] bg-[var(--primary)] text-white'
                  : 'border-[var(--border)] bg-[var(--bg)] text-[var(--ink-soft)] hover:border-[var(--primary)]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--muted)]">
          <span>Hiển thị <strong>{filtered.length}</strong> thuật ngữ phù hợp</span>
          {speechNote && <span className="font-bold text-[var(--primary)]">{speechNote}</span>}
        </div>
      </section>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-10 text-center space-y-2">
          <div className="text-sm font-extrabold text-[var(--ink)]">Không tìm thấy thuật ngữ phù hợp</div>
          <p className="text-xs text-[var(--muted)]">
            {savedOnly ? 'Bạn chưa đánh dấu từ nào. Nhấn biểu tượng ★ trên thẻ từ để lưu lại.' : 'Thử bỏ bớt từ khóa hoặc chọn lại bộ lọc "Tất cả".'}
          </p>
        </div>
      ) : viewMode === 'list' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {filtered.map(({ key, entry, normalizedStrand }) => {
            const isSaved = savedKeys.has(key);
            return (
              <article
                key={key}
                className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 flex flex-col justify-between gap-3 shadow-2xs"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="inline-block rounded-full bg-[var(--primary-soft)] px-2 py-0.5 text-[10px] font-bold text-[var(--primary)]">
                        {normalizedStrand}
                      </span>
                      <h2 className="mt-1 text-base font-black text-[var(--ink)] break-words">{key}</h2>
                      <div className="font-mono text-[11px] text-[var(--muted)]">{entry.ipa}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleSave(key)}
                      aria-label={isSaved ? `Bỏ lưu ${key}` : `Lưu ${key}`}
                      className={`rounded-lg border p-1.5 cursor-pointer shrink-0 ${
                        isSaved
                          ? 'border-[var(--amber)] bg-[var(--amber-soft)] text-[var(--amber)]'
                          : 'border-[var(--border)] bg-[var(--bg)] text-[var(--muted)] hover:text-[var(--amber)]'
                      }`}
                    >
                      <Star size={14} className={isSaved ? 'fill-current' : ''} />
                    </button>
                  </div>

                  <div className="space-y-1">
                    {entry.explainEn ? <p className="text-sm leading-relaxed text-[var(--ink-soft)]">{entry.explainEn}</p> : null}
                    {entry.exampleEn ? <p className="text-[11px] italic text-[var(--muted)]">Example: {entry.exampleEn}</p> : null}
                  </div>
                  {(showVi || viOverrides.has(key) || !entry.explainEn) && <div className="rounded-lg border border-[var(--border)] bg-[var(--bg)] p-2 space-y-1">
                    <div className="text-sm font-extrabold text-[var(--primary)]">{entry.vi}</div>
                    <p className="text-xs leading-relaxed text-[var(--ink-soft)]">{entry.explain}</p>
                    <p className="text-[11px] italic text-[var(--muted)]">Ví dụ: {entry.example}</p>
                  </div>}
                  {entry.explainEn && <button type="button" onClick={() => toggleViFor(key)} className="self-start rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2 py-1 text-[10px] font-bold text-[var(--muted)] cursor-pointer">
                    {showVi || viOverrides.has(key) ? 'Ẩn tiếng Việt' : 'Xem tiếng Việt'}
                  </button>}
                </div>

                <div className="space-y-2 border-t border-dashed border-[var(--border)] pt-2.5">
                  <button
                    type="button"
                    onClick={() => handleSpeak(key)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 text-[11px] font-bold text-[var(--ink)] hover:border-[var(--primary)] cursor-pointer"
                  >
                    <Volume2 size={13} className="text-[var(--primary)]" /> Nghe
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        currentCard && (
          <div className="mx-auto max-w-xl space-y-4">
            <div className="flex items-center justify-between text-xs font-bold text-[var(--muted)]">
              <span>Thẻ {cardIndex + 1} / {deck.length}</span>
              <button
                type="button"
                onClick={() => setShuffleSeed((s) => s + Date.now())}
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--card)] px-2.5 py-1 text-[11px] font-bold text-[var(--ink)] hover:border-[var(--primary)] cursor-pointer"
              >
                <Shuffle size={12} /> Trộn thẻ
              </button>
            </div>

            <div className="rounded-3xl border-2 border-[var(--primary)]/40 bg-[var(--card)] p-7 sm:p-9 text-center space-y-4 shadow-sm">
              <span className="inline-block rounded-full bg-[var(--primary-soft)] px-3 py-1 text-[11px] font-extrabold text-[var(--primary)]">
                {currentCard.normalizedStrand}
              </span>
              <h2 className="text-3xl font-black text-[var(--ink)]">{currentCard.key}</h2>
              <p className="font-mono text-xs text-[var(--muted)]">{currentCard.entry.ipa}</p>

              <div className="flex justify-center gap-2">
                <button
                  type="button"
                  onClick={() => handleSpeak(currentCard.key)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2 text-xs font-bold text-[var(--ink)] hover:border-[var(--primary)] cursor-pointer"
                >
                  <Volume2 size={14} className="text-[var(--primary)]" /> Nghe phát âm
                </button>
                <button
                  type="button"
                  onClick={() => toggleSave(currentCard.key)}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold cursor-pointer ${
                    savedKeys.has(currentCard.key)
                      ? 'border-[var(--amber)] bg-[var(--amber-soft)] text-[var(--amber)]'
                      : 'border-[var(--border)] bg-[var(--bg)] text-[var(--ink)]'
                  }`}
                >
                  <Star size={14} className={savedKeys.has(currentCard.key) ? 'fill-current' : ''} />
                  {savedKeys.has(currentCard.key) ? 'Đã lưu' : 'Lưu để ôn'}
                </button>
              </div>

              {flipped ? (
                <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-4 text-left space-y-2 animate-fade-in">
                  {currentCard.entry.explainEn && <p className="text-sm leading-relaxed text-[var(--ink-soft)]">{currentCard.entry.explainEn}</p>}
                  {currentCard.entry.exampleEn && <p className="text-xs italic text-[var(--muted)]"><strong>Example:</strong> {currentCard.entry.exampleEn}</p>}
                  {(showVi || viOverrides.has(currentCard.key) || !currentCard.entry.explainEn) && <div className="border-t border-dashed border-[var(--border)] pt-2 space-y-1">
                    <div className="text-base font-black text-[var(--primary)]">{currentCard.entry.vi}</div>
                    <p className="text-xs leading-relaxed text-[var(--ink-soft)]">{currentCard.entry.explain}</p>
                    <p className="text-xs italic text-[var(--muted)]"><strong>Ví dụ:</strong> {currentCard.entry.example}</p>
                  </div>}
                  {currentCard.entry.explainEn && <button type="button" onClick={() => toggleViFor(currentCard.key)} className="rounded-lg border border-[var(--border)] px-2 py-1 text-[10px] font-bold text-[var(--muted)] cursor-pointer">
                    {showVi || viOverrides.has(currentCard.key) ? 'Ẩn tiếng Việt' : 'Xem tiếng Việt'}
                  </button>}
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setFlipped(true)}
                  className="w-full rounded-xl bg-[var(--primary)] py-3 text-xs font-extrabold text-white hover:opacity-95 cursor-pointer"
                >
                  Lật thẻ xem nghĩa
                </button>
              )}
            </div>

            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                disabled={cardIndex === 0}
                onClick={() => {
                  setCardIndex((i) => Math.max(0, i - 1));
                  setFlipped(false);
                }}
                className="rounded-xl border border-[var(--border)] bg-[var(--card)] px-4 py-2 text-xs font-bold text-[var(--ink)] disabled:opacity-40 cursor-pointer"
              >
                ← Thẻ trước
              </button>
              <button
                type="button"
                onClick={() => setFlipped((v) => !v)}
                className="inline-flex items-center gap-1 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs font-bold text-[var(--muted)] cursor-pointer"
              >
                <RotateCcw size={13} /> {flipped ? 'Ẩn nghĩa' : 'Hiện nghĩa'}
              </button>
              <button
                type="button"
                disabled={cardIndex >= deck.length - 1}
                onClick={() => {
                  setCardIndex((i) => Math.min(deck.length - 1, i + 1));
                  setFlipped(false);
                }}
                className="rounded-xl border border-[var(--border)] bg-[var(--card)] px-4 py-2 text-xs font-bold text-[var(--ink)] disabled:opacity-40 cursor-pointer"
              >
                Thẻ tiếp →
              </button>
            </div>
          </div>
        )
      )}
    </div>
  );
}

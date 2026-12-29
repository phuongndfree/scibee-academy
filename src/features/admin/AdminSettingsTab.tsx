import { useState } from 'react';
import { Save } from 'lucide-react';
import type { SiteConfig } from '../../types';
import { saveGlobalSiteSettings } from '../../lib/adminService';

interface AdminSettingsTabProps {
  config: SiteConfig;
  isAdmin: boolean;
  userId?: string;
  onSaved: (cfg: SiteConfig) => void;
  onToast: (msg: string) => void;
}

export function AdminSettingsTab({ config, isAdmin, userId, onSaved, onToast }: AdminSettingsTabProps) {
  const [draft, setDraft] = useState<SiteConfig>(config);
  const [saving, setSaving] = useState(false);

  if (!isAdmin) {
    return (
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 text-center text-xs text-[var(--muted)]">
        Chỉ tài khoản <strong>Admin</strong> mới được thay đổi cấu hình toàn cục (`site_settings`).
      </div>
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const res = await saveGlobalSiteSettings(draft, userId);
    setSaving(false);
    if (res.error) {
      onToast(`Lỗi lưu Supabase: ${res.error}`);
      return;
    }
    onSaved(draft);
    onToast('✓ Đã cập nhật site_settings toàn cục trên Supabase Cloud!');
  }

  const inputCls = 'w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2 text-xs text-[var(--ink)] outline-none focus:border-[var(--primary)]';

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 text-xs">
      <div>
        <h3 className="text-sm font-black text-[var(--ink)]">Cấu hình Site Toàn Cục (`public.site_settings`)</h3>
        <p className="text-[var(--muted)] mt-0.5">Mọi thay đổi ở đây áp dụng tức thì cho TOÀN BỘ phụ huynh đang truy cập web trên mọi thiết bị.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <label className="space-y-1 font-bold">
          Tên thương hiệu
          <input className={inputCls} value={draft.brandName} onChange={(e) => setDraft({ ...draft, brandName: e.target.value })} />
        </label>
        <label className="space-y-1 font-bold">
          Tagline
          <input className={inputCls} value={draft.tagline} onChange={(e) => setDraft({ ...draft, tagline: e.target.value })} />
        </label>
        <label className="space-y-1 font-bold">
          Số Zalo hỗ trợ
          <input className={inputCls} placeholder="09xx xxx xxx" value={draft.contact.zaloPhone} onChange={(e) => setDraft({ ...draft, contact: { ...draft.contact, zaloPhone: e.target.value } })} />
        </label>
        <label className="space-y-1 font-bold">
          Link nhóm Zalo
          <input className={inputCls} placeholder="https://zalo.me/g/..." value={draft.contact.zaloGroupUrl} onChange={(e) => setDraft({ ...draft, contact: { ...draft.contact, zaloGroupUrl: e.target.value } })} />
        </label>
        <label className="space-y-1 font-bold">
          Email liên hệ
          <input className={inputCls} value={draft.contact.email} onChange={(e) => setDraft({ ...draft, contact: { ...draft.contact, email: e.target.value } })} />
        </label>
        <label className="space-y-1 font-bold">
          Hạn Early-Bird
          <input className={inputCls} value={draft.pricing.earlyBirdDeadline} onChange={(e) => setDraft({ ...draft, pricing: { ...draft.pricing, earlyBirdDeadline: e.target.value } })} />
        </label>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 border-t border-[var(--border)] pt-3">
        <label className="space-y-1 font-bold">
          Giá Early-Bird (VNĐ)
          <input type="number" className={inputCls} value={draft.pricing.earlyBird} onChange={(e) => setDraft({ ...draft, pricing: { ...draft.pricing, earlyBird: Number(e.target.value) || 0 } })} />
        </label>
        <label className="space-y-1 font-bold">
          Giá niêm yết (VNĐ)
          <input type="number" className={inputCls} value={draft.pricing.listPrice} onChange={(e) => setDraft({ ...draft, pricing: { ...draft.pricing, listPrice: Number(e.target.value) || 0 } })} />
        </label>
        <label className="space-y-1 font-bold">
          Bundle 2 gói (VNĐ)
          <input type="number" className={inputCls} value={draft.pricing.bundleTwo} onChange={(e) => setDraft({ ...draft, pricing: { ...draft.pricing, bundleTwo: Number(e.target.value) || 0 } })} />
        </label>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 border-t border-[var(--border)] pt-3">
        <label className="space-y-1 font-bold">
          Tên Chuyên gia
          <input className={inputCls} value={draft.expert.name} onChange={(e) => setDraft({ ...draft, expert: { ...draft.expert, name: e.target.value } })} />
        </label>
        <label className="space-y-1 font-bold">
          Đơn vị / Trường
          <input className={inputCls} value={draft.expert.institution} onChange={(e) => setDraft({ ...draft, expert: { ...draft.expert, institution: e.target.value } })} />
        </label>
        <label className="space-y-1 font-bold md:col-span-2">
          Chức danh chuyên môn
          <input className={inputCls} value={draft.expert.title} onChange={(e) => setDraft({ ...draft, expert: { ...draft.expert, title: e.target.value } })} />
        </label>
        <label className="space-y-1 font-bold md:col-span-2">
          Giới thiệu ngắn
          <textarea rows={2} className={inputCls} value={draft.expert.bio} onChange={(e) => setDraft({ ...draft, expert: { ...draft.expert, bio: e.target.value } })} />
        </label>
      </div>

      <button type="submit" disabled={saving} className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--primary)] px-4 py-2.5 text-xs font-extrabold text-white cursor-pointer disabled:opacity-60">
        <Save size={14} /> {saving ? 'Đang lưu lên Supabase...' : 'Lưu cấu hình toàn cục'}
      </button>
    </form>
  );
}

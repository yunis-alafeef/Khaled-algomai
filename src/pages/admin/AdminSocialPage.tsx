import React, { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Eye, EyeOff, Plus, QrCode, Save, Trash2, X } from 'lucide-react';
import { useAdminDraft } from '../../hooks/useAdminDraft';
import type { SocialAccount, SocialPlatformKey } from '../../types/site';
import { SocialIcon } from '../../components/common/SocialIcon';
import { QrCodeDisplay } from '../../components/common/QrCodeDisplay';

const PLATFORM_OPTIONS: { key: SocialPlatformKey; label: string }[] = [
  { key: 'instagram', label: 'Instagram' },
  { key: 'snapchat', label: 'Snapchat' },
  { key: 'facebook', label: 'Facebook' },
  { key: 'tiktok', label: 'TikTok' },
  { key: 'youtube', label: 'YouTube' },
  { key: 'x', label: 'X (Twitter)' },
  { key: 'telegram', label: 'Telegram' },
  { key: 'whatsapp', label: 'WhatsApp' },
  { key: 'linkedin', label: 'LinkedIn' },
  { key: 'custom', label: 'منصة مخصصة (Custom)' },
];

export const AdminSocialPage: React.FC = () => {
  const { draft, saving, saveDraftSection } = useAdminDraft();
  const [accounts, setAccounts] = useState<SocialAccount[]>([]);
  const [editing, setEditing] = useState<SocialAccount | null>(null);
  const [qrPreview, setQrPreview] = useState<SocialAccount | null>(null);

  useEffect(() => {
    if (!draft) return;
    setAccounts([...draft.socialAccounts].sort((a, b) => a.order - b.order));
  }, [draft]);

  const persist = async (nextList: SocialAccount[], msg = 'تم تحديث الحسابات الاجتماعية في المسودة.') => {
    const reordered = nextList.map((a, idx) => ({ ...a, order: idx + 1 }));
    setAccounts(reordered);
    await saveDraftSection({ socialAccounts: reordered }, msg);
  };

  const moveItem = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= accounts.length) return;
    const next = [...accounts];
    const [item] = next.splice(idx, 1);
    next.splice(target, 0, item);
    void persist(next, 'تم إعادة ترتيب الحسابات.');
  };

  const handleSaveForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const exists = accounts.some((a) => a.id === editing.id);
    const next = exists
      ? accounts.map((a) => (a.id === editing.id ? editing : a))
      : [...accounts, { ...editing, order: accounts.length + 1 }];
    setEditing(null);
    await persist(next, exists ? 'تم تعديل الحساب بنجاح.' : 'تمت إضافة المنصة الجديدة.');
  };

  const createNewAccount = () => {
    setEditing({
      id: `soc-${Date.now()}`,
      platform: 'custom',
      platformName: '',
      username: '',
      url: 'https://',
      description: '',
      accentColor: '#B8860B',
      order: accounts.length + 1,
      visible: true,
      clicks: 0,
      featuredOnHome: false,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">إدارة الحسابات الاجتماعية (Social Manager)</h1>
          <p className="text-xs text-[#78716C] dark:text-[#A8A29E] mt-1">
            أضف، عدّل، أخفِ، أو أعد ترتيب المنصات مع دعم كامل لإضافة منصات مخصصة ورموز QR.
          </p>
        </div>

        <button
          type="button"
          onClick={createNewAccount}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#141414] dark:bg-[#D4AF37] px-4 py-2.5 text-sm font-semibold text-white dark:text-[#141414] min-h-[44px]"
        >
          <Plus className="w-4 h-4" />
          <span>إضافة حساب / منصة مخصصة</span>
        </button>
      </div>

      {/* Accounts List */}
      <div className="space-y-3">
        {accounts.map((acc, idx) => (
          <div
            key={acc.id}
            className="rounded-xl border border-[#E2DFD7] dark:border-[#242320] bg-white dark:bg-[#141416] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#E5DEC9] dark:border-[#2E2A22] bg-[#FAF8F4] dark:bg-[#1C1B18] shrink-0"
                style={{ color: acc.accentColor }}
              >
                <SocialIcon platform={acc.platform} className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h2 className="text-sm font-bold truncate">{acc.platformName}</h2>
                  {acc.featuredOnHome && (
                    <span className="text-[11px] text-[#8B6508] dark:text-[#D4AF37]">· مثبت في الرئيسية</span>
                  )}
                </div>
                <p className="text-xs text-[#78716C] font-mono-num truncate" dir="ltr">
                  {acc.username} — {acc.url}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => moveItem(idx, -1)}
                disabled={idx === 0 || saving}
                className="p-2 rounded-lg border border-[#E2DFD7] dark:border-[#2E2A22] disabled:opacity-30"
                aria-label="أعلى"
              >
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => moveItem(idx, 1)}
                disabled={idx === accounts.length - 1 || saving}
                className="p-2 rounded-lg border border-[#E2DFD7] dark:border-[#2E2A22] disabled:opacity-30"
                aria-label="أسفل"
              >
                <ArrowDown className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setQrPreview(acc)}
                className="p-2 rounded-lg border border-[#E2DFD7] dark:border-[#2E2A22] hover:border-[#B8860B]"
                aria-label="QR"
              >
                <QrCode className="w-3.5 h-3.5 text-[#8B6508] dark:text-[#D4AF37]" />
              </button>
              <button
                type="button"
                onClick={() =>
                  void persist(accounts.map((a) => (a.id === acc.id ? { ...a, visible: !a.visible } : a)))
                }
                className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium border ${
                  acc.visible
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/40 dark:bg-emerald-950/30 dark:text-emerald-300'
                    : 'border-[#E2DFD7] text-[#78716C]'
                }`}
              >
                {acc.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                <span>{acc.visible ? 'ظاهر' : 'مخفي'}</span>
              </button>
              <button
                type="button"
                onClick={() => setEditing(acc)}
                className="rounded-lg border border-[#E2DFD7] dark:border-[#2E2A22] px-3 py-1.5 text-xs font-medium hover:border-[#B8860B]"
              >
                تعديل
              </button>
              <button
                type="button"
                onClick={() => void persist(accounts.filter((a) => a.id !== acc.id), 'تم حذف الحساب.')}
                className="p-2 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                aria-label="حذف"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add / Edit Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-sm p-4">
          <form
            onSubmit={(e) => void handleSaveForm(e)}
            className="w-full max-w-lg rounded-2xl border border-[#E2DFD7] dark:border-[#2E2A22] bg-white dark:bg-[#141416] p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">بيانات المنصة الاجتماعية</h2>
              <button type="button" onClick={() => setEditing(null)} className="p-2">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-medium">نوع الأيقونة / المنصة</label>
                <select
                  value={editing.platform}
                  onChange={(e) =>
                    setEditing({ ...editing, platform: e.target.value as SocialPlatformKey })
                  }
                  className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#2E2A22] bg-[#FAF8F4] dark:bg-[#1A1916] px-3 py-2 text-sm"
                >
                  {PLATFORM_OPTIONS.map((p) => (
                    <option key={p.key} value={p.key}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium">اسم المنصة الظاهر *</label>
                <input
                  type="text"
                  required
                  value={editing.platformName}
                  onChange={(e) => setEditing({ ...editing, platformName: e.target.value })}
                  placeholder="مثال: إنستغرام أو Threads"
                  className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#2E2A22] bg-[#FAF8F4] dark:bg-[#1A1916] px-3 py-2 text-sm"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium">اسم المستخدم *</label>
                <input
                  type="text"
                  required
                  value={editing.username}
                  onChange={(e) => setEditing({ ...editing, username: e.target.value })}
                  placeholder="@khaledaljumai"
                  className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#2E2A22] bg-[#FAF8F4] dark:bg-[#1A1916] px-3 py-2 text-sm"
                  dir="ltr"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium">اللون المميز</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={editing.accentColor}
                    onChange={(e) => setEditing({ ...editing, accentColor: e.target.value })}
                    className="h-9 w-12 rounded border"
                  />
                  <input
                    type="text"
                    value={editing.accentColor}
                    onChange={(e) => setEditing({ ...editing, accentColor: e.target.value })}
                    className="flex-1 rounded-xl border border-[#E2DFD7] dark:border-[#2E2A22] bg-[#FAF8F4] dark:bg-[#1A1916] px-3 py-2 text-xs font-mono-num"
                    dir="ltr"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium">الرابط الكامل *</label>
              <input
                type="url"
                required
                value={editing.url}
                onChange={(e) => setEditing({ ...editing, url: e.target.value })}
                placeholder="https://..."
                className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#2E2A22] bg-[#FAF8F4] dark:bg-[#1A1916] px-3 py-2 text-sm"
                dir="ltr"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium">صورة الحساب (اختياري)</label>
              <input
                type="text"
                value={editing.avatarUrl || ''}
                onChange={(e) => setEditing({ ...editing, avatarUrl: e.target.value })}
                placeholder="/uploads/... أو رابط صورة"
                className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#2E2A22] bg-[#FAF8F4] dark:bg-[#1A1916] px-3 py-2 text-xs"
                dir="ltr"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium">وصف مختصر</label>
              <textarea
                rows={2}
                value={editing.description}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#2E2A22] bg-[#FAF8F4] dark:bg-[#1A1916] px-3 py-2 text-sm"
              />
            </div>

            <div className="flex flex-wrap gap-4 pt-1">
              <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={editing.visible}
                  onChange={(e) => setEditing({ ...editing, visible: e.target.checked })}
                />
                <span>إظهار في الموقع العام</span>
              </label>
              <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={editing.featuredOnHome}
                  onChange={(e) => setEditing({ ...editing, featuredOnHome: e.target.checked })}
                />
                <span>تثبيت في القسم الرئيسي</span>
              </label>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#EFE9DA] dark:border-[#25221B]">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-xl border border-[#E2DFD7] px-4 py-2 text-xs font-medium"
              >
                إلغاء
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#141414] dark:bg-[#D4AF37] px-5 py-2 text-xs font-semibold text-white dark:text-[#141414]"
              >
                <Save className="w-3.5 h-3.5" />
                <span>حفظ المنصة</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* QR Preview Modal */}
      {qrPreview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
          onClick={() => setQrPreview(null)}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-white dark:bg-[#141416] p-6 text-center space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm">{qrPreview.platformName}</h3>
              <button type="button" onClick={() => setQrPreview(null)}>
                <X className="w-4 h-4" />
              </button>
            </div>
            <QrCodeDisplay value={qrPreview.url} size={200} label={qrPreview.platformName} showDownload />
          </div>
        </div>
      )}
    </div>
  );
};

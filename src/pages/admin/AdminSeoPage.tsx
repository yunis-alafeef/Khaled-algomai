import React, { useEffect, useState } from 'react';
import { Globe, Save } from 'lucide-react';
import { useAdminDraft } from '../../hooks/useAdminDraft';
import type { SeoConfig } from '../../types/site';
import { SafeImage } from '../../components/common/SafeImage';

export const AdminSeoPage: React.FC = () => {
  const { draft, saving, saveDraftSection } = useAdminDraft();
  const [form, setForm] = useState<SeoConfig | null>(null);

  useEffect(() => {
    if (draft) setForm(draft.seo);
  }, [draft]);

  if (!form) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveDraftSection({ seo: form }, 'تم حفظ إعدادات محركات البحث (SEO).');
  };

  return (
    <form onSubmit={(e) => void handleSave(e)} className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">إعدادات محركات البحث والمشاركة (SEO)</h1>
          <p className="text-xs text-[#78716C] dark:text-[#A8A29E] mt-1">
            تحكم في عنوان الموقع، الوصف التعريفي، والصورة التي تظهر عند مشاركة الرابط على الشبكات.
          </p>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-[#141414] dark:bg-[#D4AF37] px-5 py-2.5 text-sm font-semibold text-white dark:text-[#141414] min-h-[44px]"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'جاري الحفظ...' : 'حفظ إعدادات SEO'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 rounded-xl border border-[#E2DFD7] dark:border-[#242320] bg-white dark:bg-[#141416] p-6 space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium">عنوان الموقع (Title Tag)</label>
            <input
              type="text"
              required
              value={form.siteTitle}
              onChange={(e) => setForm({ ...form, siteTitle: e.target.value })}
              className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#2E2A22] bg-[#FAF8F4] dark:bg-[#1A1916] px-3.5 py-2.5 text-sm"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium">الوصف التعريفي (Meta Description)</label>
            <textarea
              rows={3}
              value={form.metaDescription}
              onChange={(e) => setForm({ ...form, metaDescription: e.target.value })}
              className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#2E2A22] bg-[#FAF8F4] dark:bg-[#1A1916] px-3.5 py-2.5 text-sm"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium">الكلمات المفتاحية (Keywords)</label>
            <input
              type="text"
              value={form.keywords}
              onChange={(e) => setForm({ ...form, keywords: e.target.value })}
              className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#2E2A22] bg-[#FAF8F4] dark:bg-[#1A1916] px-3.5 py-2.5 text-sm"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium">صورة المشاركة الاجتماعية (OG Image URL)</label>
            <input
              type="text"
              value={form.ogImageUrl}
              onChange={(e) => setForm({ ...form, ogImageUrl: e.target.value })}
              className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#2E2A22] bg-[#FAF8F4] dark:bg-[#1A1916] px-3.5 py-2.5 text-xs font-mono-num"
              dir="ltr"
            />
          </div>

          <label className="inline-flex items-center gap-2 text-sm cursor-pointer pt-2">
            <input
              type="checkbox"
              checked={form.robotsIndex}
              onChange={(e) => setForm({ ...form, robotsIndex: e.target.checked })}
            />
            <span>السماح لمحركات البحث بأرشفة الموقع (Index)</span>
          </label>
        </div>

        {/* Share Card Preview */}
        <div className="lg:col-span-5 rounded-xl border border-[#E2DFD7] dark:border-[#242320] bg-white dark:bg-[#141416] p-5 space-y-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#8B6508] dark:text-[#D4AF37]">
            <Globe className="w-4 h-4" />
            <span>معاينة بطاقة المشاركة الاجتماعية</span>
          </div>

          <div className="overflow-hidden rounded-xl border border-[#E5DEC9] dark:border-[#2E2A22]">
            <SafeImage src={form.ogImageUrl} alt="OG Preview" className="aspect-[16/9] w-full object-cover" />
            <div className="p-4 space-y-1 bg-[#FAF8F4] dark:bg-[#1A1916]">
              <p className="text-[11px] text-[#78716C] font-mono-num" dir="ltr">
                khaledaljumai.com
              </p>
              <h3 className="font-bold text-sm line-clamp-1">{form.siteTitle}</h3>
              <p className="text-xs text-[#57534E] dark:text-[#A8A29E] line-clamp-2">{form.metaDescription}</p>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
};

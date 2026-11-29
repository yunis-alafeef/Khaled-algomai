import React, { useEffect, useState } from 'react';
import { Paintbrush, Save } from 'lucide-react';
import { useAdminDraft } from '../../hooks/useAdminDraft';
import type { AppearanceConfig, CardRadiusStyle, FontFamilyChoice, HeroLayoutStyle, ThemeMode } from '../../types/site';

export const AdminAppearancePage: React.FC = () => {
  const { draft, saving, saveDraftSection } = useAdminDraft();
  const [form, setForm] = useState<AppearanceConfig | null>(null);

  useEffect(() => {
    if (draft) setForm(draft.appearance);
  }, [draft]);

  if (!form) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveDraftSection({ appearance: form }, 'تم حفظ إعدادات المظهر في المسودة.');
  };

  return (
    <form onSubmit={(e) => void handleSave(e)} className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">استوديو المظهر والتصميم (Appearance Studio)</h1>
          <p className="text-xs text-[#78716C] dark:text-[#A8A29E] mt-1">
            تحكم كامل في الألوان، الخطوط العربية، الثيم الافتراضي، حواف البطاقات، والحركات.
          </p>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-[#141414] dark:bg-[#D4AF37] px-5 py-2.5 text-sm font-semibold text-white dark:text-[#141414] min-h-[44px]"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'جاري الحفظ...' : 'حفظ المظهر'}</span>
        </button>
      </div>

      <div className="rounded-xl border border-[#E2DFD7] dark:border-[#242320] bg-white dark:bg-[#141416] p-6 space-y-6">
        <div className="flex items-center gap-2">
          <Paintbrush className="w-4 h-4 text-[#B8860B]" />
          <h2 className="text-base font-bold">الهوية البصرية والنصوص</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="space-y-1.5">
            <label className="text-xs font-medium">نص الشعار في الشريط العلوي</label>
            <input
              type="text"
              value={form.logoText}
              onChange={(e) => setForm({ ...form, logoText: e.target.value })}
              className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#2E2A22] bg-[#FAF8F4] dark:bg-[#1A1916] px-3.5 py-2.5 text-sm"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium">الخط العربي الرئيسي</label>
            <select
              value={form.fontFamily}
              onChange={(e) => setForm({ ...form, fontFamily: e.target.value as FontFamilyChoice })}
              className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#2E2A22] bg-[#FAF8F4] dark:bg-[#1A1916] px-3.5 py-2.5 text-sm"
            >
              <option value="IBM Plex Sans Arabic">IBM Plex Sans Arabic (افتراضي احترافي)</option>
              <option value="Tajawal">Tajawal</option>
              <option value="Cairo">Cairo</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium">اللون الذهبي الرئيسي</label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={form.goldAccent}
                onChange={(e) => setForm({ ...form, goldAccent: e.target.value })}
                className="h-10 w-14 rounded-lg border border-[#E2DFD7]"
              />
              <input
                type="text"
                value={form.goldAccent}
                onChange={(e) => setForm({ ...form, goldAccent: e.target.value })}
                className="flex-1 rounded-xl border border-[#E2DFD7] dark:border-[#2E2A22] bg-[#FAF8F4] dark:bg-[#1A1916] px-3 py-2 text-xs font-mono-num"
                dir="ltr"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium">الثيم الافتراضي للزوار</label>
            <select
              value={form.defaultTheme}
              onChange={(e) => setForm({ ...form, defaultTheme: e.target.value as ThemeMode })}
              className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#2E2A22] bg-[#FAF8F4] dark:bg-[#1A1916] px-3.5 py-2.5 text-sm"
            >
              <option value="light">الوضع النهاري الفاخر (أبيض وعاجي وذهبي)</option>
              <option value="dark">الوضع الليلي الفاخر (داكن وذهبي)</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium">تصميم الواجهة الرئيسية (Hero)</label>
            <select
              value={form.heroStyle}
              onChange={(e) => setForm({ ...form, heroStyle: e.target.value as HeroLayoutStyle })}
              className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#2E2A22] bg-[#FAF8F4] dark:bg-[#1A1916] px-3.5 py-2.5 text-sm"
            >
              <option value="split">Portrait Layout · صورة ونص متوازنان</option>
              <option value="cinematic">Cinematic Layout · غلاف سينمائي</option>
              <option value="editorial">Editorial Layout · صورة تحريرية</option>
              <option value="minimal">Minimal Luxury · فخامة بسيطة</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium">شكل حواف البطاقات</label>
            <select
              value={form.cardRadius}
              onChange={(e) => setForm({ ...form, cardRadius: e.target.value as CardRadiusStyle })}
              className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#2E2A22] bg-[#FAF8F4] dark:bg-[#1A1916] px-3.5 py-2.5 text-sm"
            >
              <option value="sharp">حواف هندسية دقيقة (4px)</option>
              <option value="refined">حواف متوازنة (14px)</option>
              <option value="soft">حواف ناعمة دائرية (24px)</option>
            </select>
          </div>
        </div>

        <label className="inline-flex items-center gap-2.5 text-sm cursor-pointer pt-2">
          <input
            type="checkbox"
            checked={form.motionEnabled}
            onChange={(e) => setForm({ ...form, motionEnabled: e.target.checked })}
          />
          <span>تفعيل تأثيرات الظهور والحركة الناعمة أثناء التمرير</span>
        </label>
      </div>
    </form>
  );
};

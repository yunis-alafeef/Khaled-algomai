import React, { useEffect, useState } from 'react';
import { Download, KeyRound, Save, Upload } from 'lucide-react';
import { useAdminDraft } from '../../hooks/useAdminDraft';
import { useSite } from '../../context/SiteContext';
import { api } from '../../services/api';
import type { FullSiteDatabase, GeneralSettings } from '../../types/site';

export const AdminSettingsPage: React.FC = () => {
  const { db, draft, saving, saveDraftSection, adminToken, setAdminDb } = useAdminDraft();
  const { notify } = useSite();
  const [form, setForm] = useState<GeneralSettings | null>(null);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [changingPass, setChangingPass] = useState(false);

  useEffect(() => {
    if (draft) setForm(draft.settings);
  }, [draft]);

  if (!form || !db) return null;

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveDraftSection({ settings: form }, 'تم حفظ الإعدادات العامة في المسودة.');
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    setChangingPass(true);
    try {
      await api.changeAdminPassword(adminToken, currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      notify('تم تحديث كلمة مرور الإدارة بنجاح.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'تعذر تغيير كلمة المرور.', 'error');
    } finally {
      setChangingPass(false);
    }
  };

  const handleExportBackup = () => {
    const blob = new Blob([JSON.stringify(db, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `khaled-aljumai-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify('تم تصدير النسخة الاحتياطية الكاملة.');
  };

  const handleImportBackup = async (file: File | undefined) => {
    if (!file || !adminToken) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as FullSiteDatabase;
      const updated = await api.importFullDatabase(adminToken, parsed);
      setAdminDb(updated);
      notify('تم استيراد النسخة الاحتياطية بنجاح.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'ملف النسخة الاحتياطية غير صالح.', 'error');
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">الإعدادات العامة والأمان (General Settings)</h1>
        <p className="text-xs text-[#78716C] dark:text-[#A8A29E] mt-1">
          إدارة الخصوصية، وضع الصيانة، النسخ الاحتياطي، وتغيير كلمة مرور الإدارة.
        </p>
      </div>

      {/* General & Privacy Switches */}
      <form
        onSubmit={(e) => void handleSaveSettings(e)}
        className="rounded-xl border border-[#E2DFD7] dark:border-[#242320] bg-white dark:bg-[#141416] p-6 space-y-5"
      >
        <h2 className="text-base font-bold">خصائص المنصة والخصوصية</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium">اسم التطبيق عند التثبيت (PWA Name)</label>
            <input
              type="text"
              value={form.pwaAppName}
              onChange={(e) => setForm({ ...form, pwaAppName: e.target.value })}
              className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#2E2A22] bg-[#FAF8F4] dark:bg-[#1A1916] px-3.5 py-2 text-sm"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium">الاسم المختصر (PWA Short Name)</label>
            <input
              type="text"
              value={form.pwaShortName}
              onChange={(e) => setForm({ ...form, pwaShortName: e.target.value })}
              className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#2E2A22] bg-[#FAF8F4] dark:bg-[#1A1916] px-3.5 py-2 text-sm"
            />
          </div>
        </div>

        <div className="space-y-3 pt-2">
          <label className="flex items-center gap-2.5 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={form.showVisitCounter}
              onChange={(e) => setForm({ ...form, showVisitCounter: e.target.checked })}
            />
            <span>إظهار عداد زيارات الموقع في التذييل</span>
          </label>
          <label className="flex items-center gap-2.5 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={form.enableGuestbook}
              onChange={(e) => setForm({ ...form, enableGuestbook: e.target.checked })}
            />
            <span>السماح باستقبال رسائل جديدة في سجل الزوار</span>
          </label>
          <label className="flex items-center gap-2.5 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={form.enableDarkModeToggle}
              onChange={(e) => setForm({ ...form, enableDarkModeToggle: e.target.checked })}
            />
            <span>إتاحة زر التبديل بين الوضع النهاري والليلي للزوار</span>
          </label>
          <label className="flex items-center gap-2.5 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={form.commentsRequireApproval !== false}
              onChange={(e) => setForm({ ...form, commentsRequireApproval: e.target.checked })}
            />
            <span>مراجعة التعليقات قبل نشرها للزوار</span>
          </label>
          <label className="flex items-center gap-2.5 text-sm cursor-pointer text-amber-700 dark:text-amber-400">
            <input
              type="checkbox"
              checked={form.maintenanceMode}
              onChange={(e) => setForm({ ...form, maintenanceMode: e.target.checked })}
            />
            <span>تفعيل وضع الصيانة / التحديث المؤقت للموقع العام</span>
          </label>
        </div>

        {form.maintenanceMode && (
          <div className="space-y-1.5">
            <label className="text-xs font-medium">رسالة وضع الصيانة</label>
            <input
              type="text"
              value={form.maintenanceMessage}
              onChange={(e) => setForm({ ...form, maintenanceMessage: e.target.value })}
              className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#2E2A22] bg-[#FAF8F4] dark:bg-[#1A1916] px-3.5 py-2 text-sm"
            />
          </div>
        )}

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-[#141414] dark:bg-[#D4AF37] px-5 py-2.5 text-sm font-semibold text-white dark:text-[#141414] min-h-[44px]"
        >
          <Save className="w-4 h-4" />
          <span>حفظ الإعدادات العامة</span>
        </button>
      </form>

      {/* Password & Backup */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form
          onSubmit={(e) => void handleChangePassword(e)}
          className="rounded-xl border border-[#E2DFD7] dark:border-[#242320] bg-white dark:bg-[#141416] p-6 space-y-4"
        >
          <div className="flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-[#B8860B]" />
            <h2 className="text-base font-bold">تغيير كلمة مرور لوحة التحكم</h2>
          </div>

          <input
            type="password"
            required
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            placeholder="كلمة المرور الحالية"
            className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#2E2A22] bg-[#FAF8F4] dark:bg-[#1A1916] px-3.5 py-2.5 text-sm"
          />
          <input
            type="password"
            required
            minLength={6}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="كلمة المرور الجديدة (6 أحرف على الأقل)"
            className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#2E2A22] bg-[#FAF8F4] dark:bg-[#1A1916] px-3.5 py-2.5 text-sm"
          />
          <button
            type="submit"
            disabled={changingPass}
            className="rounded-xl border border-[#B8860B] px-4 py-2 text-xs font-semibold text-[#8B6508] dark:text-[#D4AF37] min-h-[40px]"
          >
            {changingPass ? 'جاري التحديث...' : 'تحديث كلمة المرور'}
          </button>
        </form>

        <div className="rounded-xl border border-[#E2DFD7] dark:border-[#242320] bg-white dark:bg-[#141416] p-6 space-y-4">
          <h2 className="text-base font-bold">النسخ الاحتياطي ونقل البيانات</h2>
          <p className="text-xs leading-relaxed text-[#57534E] dark:text-[#A8A29E]">
            يمكنك تنزيل نسخة احتياطية كاملة (JSON) لجميع صفحات الموقع، المقالات، الإعدادات، والوسائط أو استعادتها لاحقاً.
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleExportBackup}
              className="inline-flex items-center gap-2 rounded-xl bg-[#141414] dark:bg-[#D4AF37] px-4 py-2.5 text-xs font-semibold text-white dark:text-[#141414] min-h-[42px]"
            >
              <Download className="w-4 h-4" />
              <span>تصدير نسخة كاملة</span>
            </button>

            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#E2DFD7] dark:border-[#2E2A22] px-4 py-2.5 text-xs font-medium min-h-[42px]">
              <Upload className="w-4 h-4 text-[#B8860B]" />
              <span>استيراد نسخة JSON</span>
              <input
                type="file"
                accept="application/json"
                className="hidden"
                onChange={(e) => void handleImportBackup(e.target.files?.[0])}
              />
            </label>
          </div>
        </div>
      </div>
    </div>
  );
};

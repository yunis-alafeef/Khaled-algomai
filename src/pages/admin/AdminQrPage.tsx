import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useAdminDraft } from '../../hooks/useAdminDraft';
import { useSite } from '../../context/SiteContext';
import { api } from '../../services/api';
import { QrCodeDisplay } from '../../components/common/QrCodeDisplay';

export const AdminQrPage: React.FC = () => {
  const { db, draft, adminToken, setAdminDb } = useAdminDraft();
  const { notify } = useSite();
  const [label, setLabel] = useState('');
  const [targetUrl, setTargetUrl] = useState('https://');
  const [fgColor, setFgColor] = useState('#141414');
  const [bgColor, setBgColor] = useState('#FAF8F4');
  const [creating, setCreating] = useState(false);

  if (!db || !draft) return null;

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken || !label.trim() || !targetUrl.trim()) return;
    setCreating(true);
    try {
      const updated = await api.createCustomQr(adminToken, {
        label,
        targetUrl,
        foregroundColor: fgColor,
        backgroundColor: bgColor,
      });
      setAdminDb(updated);
      setLabel('');
      setTargetUrl('https://');
      notify('تم حفظ رمز QR الجديد.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'تعذر إنشاء الرمز.', 'error');
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!adminToken) return;
    try {
      const updated = await api.deleteCustomQr(adminToken, id);
      setAdminDb(updated);
      notify('تم حذف رمز QR.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'تعذر الحذف.', 'error');
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">استوديو رموز QR (QR Studio)</h1>
        <p className="text-xs text-[#78716C] dark:text-[#A8A29E] mt-1">
          أنشئ وخصّص وحمّل رموز QR لجميع روابط خالد الجماعي وحساباته بصيغتي PNG و SVG.
        </p>
      </div>

      {/* Custom QR Creator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={(e) => void handleCreate(e)}
          className="lg:col-span-7 rounded-xl border border-[#E2DFD7] dark:border-[#242320] bg-white dark:bg-[#141416] p-5 space-y-4"
        >
          <h2 className="text-base font-bold">إنشاء رمز QR مخصص</h2>
          <div className="space-y-1.5">
            <label className="text-xs font-medium">عنوان الرمز</label>
            <input
              type="text"
              required
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="مثال: رابط الواتساب المباشر"
              className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#2E2A22] bg-[#FAF8F4] dark:bg-[#1A1916] px-3.5 py-2 text-sm"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium">الرابط المستهدف</label>
            <input
              type="text"
              required
              value={targetUrl}
              onChange={(e) => setTargetUrl(e.target.value)}
              placeholder="https://... أو /card"
              className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#2E2A22] bg-[#FAF8F4] dark:bg-[#1A1916] px-3.5 py-2 text-sm"
              dir="ltr"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium">لون الرمز</label>
              <input
                type="color"
                value={fgColor}
                onChange={(e) => setFgColor(e.target.value)}
                className="h-10 w-full rounded-lg border border-[#E2DFD7]"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium">لون الخلفية</label>
              <input
                type="color"
                value={bgColor}
                onChange={(e) => setBgColor(e.target.value)}
                className="h-10 w-full rounded-lg border border-[#E2DFD7]"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={creating}
            className="inline-flex items-center gap-2 rounded-xl bg-[#141414] dark:bg-[#D4AF37] px-5 py-2.5 text-sm font-semibold text-white dark:text-[#141414]"
          >
            <Plus className="w-4 h-4" />
            <span>{creating ? 'جاري الإنشاء...' : 'حفظ الرمز في الاستوديو'}</span>
          </button>
        </form>

        <div className="lg:col-span-5 rounded-xl border border-[#E2DFD7] dark:border-[#242320] bg-white dark:bg-[#141416] p-6 flex flex-col items-center justify-center text-center space-y-3">
          <p className="text-xs font-semibold text-[#8B6508] dark:text-[#D4AF37]">معاينة فورية</p>
          <QrCodeDisplay
            value={targetUrl}
            fgColor={fgColor}
            bgColor={bgColor}
            size={180}
            label={label || 'custom-qr'}
            showDownload
          />
        </div>
      </div>

      {/* Saved Custom QRs */}
      <div className="space-y-4">
        <h2 className="text-base font-bold">الرموز المحفوظة</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {db.customQrs.map((qr) => (
            <div
              key={qr.id}
              className="rounded-xl border border-[#E2DFD7] dark:border-[#242320] bg-white dark:bg-[#141416] p-5 text-center space-y-3"
            >
              <div className="flex items-center justify-between">
                <strong className="text-sm truncate">{qr.label}</strong>
                <button
                  type="button"
                  onClick={() => void handleDelete(qr.id)}
                  className="p-1.5 text-rose-600"
                  aria-label="حذف"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <QrCodeDisplay
                value={qr.targetUrl}
                fgColor={qr.foregroundColor}
                bgColor={qr.backgroundColor}
                size={150}
                label={qr.label}
                showDownload
              />
            </div>
          ))}
        </div>
      </div>

      {/* Social Account QRs */}
      <div className="space-y-4">
        <h2 className="text-base font-bold">رموز QR التلقائية للحسابات الاجتماعية</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {draft.socialAccounts.map((acc) => (
            <div
              key={acc.id}
              className="rounded-xl border border-[#E2DFD7] dark:border-[#242320] bg-white dark:bg-[#141416] p-4 text-center space-y-3"
            >
              <p className="text-xs font-bold truncate">{acc.platformName}</p>
              <QrCodeDisplay value={acc.url} size={135} label={acc.platformName} showDownload />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

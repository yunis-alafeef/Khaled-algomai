import React from 'react';
import { Download, RotateCcw } from 'lucide-react';
import { useAdminDraft } from '../../hooks/useAdminDraft';
import { useSite } from '../../context/SiteContext';
import { api } from '../../services/api';

export const AdminAnalyticsPage: React.FC = () => {
  const { db, adminToken, setAdminDb } = useAdminDraft();
  const { notify } = useSite();

  if (!db) return null;

  const { analytics, published } = db;
  const maxVal = Math.max(1, ...analytics.dailyStats.map((d) => Math.max(d.visits, d.clicks)));

  const handleReset = async () => {
    if (!adminToken) return;
    try {
      const updated = await api.resetAnalytics(adminToken);
      setAdminDb(updated);
      notify('تم تصفير عدادات الإحصائيات.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'تعذر التصفير.', 'error');
    }
  };

  const handleExportReport = () => {
    const blob = new Blob([JSON.stringify(analytics, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `khaled-analytics-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">الإحصائيات والتفاعل (Analytics)</h1>
          <p className="text-xs text-[#78716C] dark:text-[#A8A29E] mt-1">
            متابعة حقيقية لزيارات الموقع، نقرات الروابط الاجتماعية، ومشاهدات الفيديو.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExportReport}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2DFD7] dark:border-[#2A2823] bg-white dark:bg-[#141416] px-3.5 py-2 text-xs font-medium min-h-[40px]"
          >
            <Download className="w-3.5 h-3.5 text-[#B8860B]" />
            <span>تصدير التقرير</span>
          </button>
          <button
            type="button"
            onClick={() => void handleReset()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 px-3.5 py-2 text-xs font-medium text-rose-700 dark:text-rose-400 min-h-[40px]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>تصفير العدادات</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl border border-[#E2DFD7] dark:border-[#242320] bg-white dark:bg-[#141416] p-5">
          <p className="text-xs text-[#78716C]">إجمالي الزيارات</p>
          <p className="text-3xl font-bold font-mono-num mt-2">{analytics.totalVisits.toLocaleString('en-US')}</p>
        </div>
        <div className="rounded-xl border border-[#E2DFD7] dark:border-[#242320] bg-white dark:bg-[#141416] p-5">
          <p className="text-xs text-[#78716C]">إجمالي نقرات الحسابات</p>
          <p className="text-3xl font-bold font-mono-num mt-2">
            {analytics.totalSocialClicks.toLocaleString('en-US')}
          </p>
        </div>
        <div className="rounded-xl border border-[#E2DFD7] dark:border-[#242320] bg-white dark:bg-[#141416] p-5">
          <p className="text-xs text-[#78716C]">مشاهدات الفيديوهات</p>
          <p className="text-3xl font-bold font-mono-num mt-2">
            {analytics.totalVideoViews.toLocaleString('en-US')}
          </p>
        </div>
      </div>

      {/* Daily Trend Table */}
      <div className="rounded-xl border border-[#E2DFD7] dark:border-[#242320] bg-white dark:bg-[#141416] p-5 space-y-4">
        <h2 className="text-base font-bold">سجل التفاعل اليومي</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#EFE9DA] dark:border-[#25221B] text-xs text-[#78716C]">
                <th className="py-2.5 text-right font-medium">التاريخ</th>
                <th className="py-2.5 text-right font-medium">الزيارات</th>
                <th className="py-2.5 text-right font-medium">النقرات</th>
                <th className="py-2.5 text-right font-medium w-1/2">النسبة البصرية</th>
              </tr>
            </thead>
            <tbody>
              {analytics.dailyStats.map((row) => (
                <tr key={row.date} className="border-b border-[#F5F1E8] dark:border-[#1E1C18] last:border-b-0">
                  <td className="py-3 font-mono-num text-xs">{row.date}</td>
                  <td className="py-3 font-mono-num font-semibold">{row.visits}</td>
                  <td className="py-3 font-mono-num text-[#8B6508] dark:text-[#D4AF37]">{row.clicks}</td>
                  <td className="py-3">
                    <div className="h-2 w-full rounded-full bg-[#F3EFE6] dark:bg-[#22201C] overflow-hidden">
                      <div
                        className="h-full bg-[#C59B27]"
                        style={{ width: `${Math.round((row.clicks / maxVal) * 100)}%` }}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Social Breakdown */}
      <div className="rounded-xl border border-[#E2DFD7] dark:border-[#242320] bg-white dark:bg-[#141416] p-5 space-y-4">
        <h2 className="text-base font-bold">توزيع النقرات حسب المنصة</h2>
        <div className="space-y-3">
          {[...published.socialAccounts]
            .sort((a, b) => b.clicks - a.clicks)
            .map((acc) => {
              const pct = analytics.totalSocialClicks
                ? Math.round((acc.clicks / analytics.totalSocialClicks) * 100)
                : 0;
              return (
                <div key={acc.id} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium">{acc.platformName}</span>
                    <span className="font-mono-num">
                      {acc.clicks.toLocaleString('en-US')} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-[#F3EFE6] dark:bg-[#22201C] overflow-hidden">
                    <div className="h-full bg-[#141414] dark:bg-[#D4AF37]" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
};

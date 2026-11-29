import React from 'react';
import { Link } from 'react-router-dom';
import { BarChart3, BookOpen, Eye, Film, MessageSquare, MousePointerClick, Share2, Upload } from 'lucide-react';
import { useSite } from '../../context/SiteContext';

export const AdminDashboardPage: React.FC = () => {
  const { adminDb } = useSite();

  if (!adminDb) return null;

  const { analytics, draft, guestbook } = adminDb;
  const topSocials = [...draft.socialAccounts].sort((a, b) => b.clicks - a.clicks).slice(0, 5);
  const topVideos = [...draft.videos].sort((a, b) => b.views - a.views).slice(0, 4);
  const pendingMessages = guestbook.filter((g) => g.status === 'pending').length;
  const maxDailyVisits = Math.max(1, ...analytics.dailyStats.map((d) => d.visits));

  const kpis = [
    { label: 'إجمالي الزيارات', value: analytics.totalVisits.toLocaleString('en-US'), icon: Eye },
    { label: 'نقرات الحسابات', value: analytics.totalSocialClicks.toLocaleString('en-US'), icon: MousePointerClick },
    { label: 'المقالات المنشورة', value: draft.blogPosts.filter((p) => p.published).length.toString(), icon: BookOpen },
    { label: 'رسائل بانتظار الموافقة', value: pendingMessages.toString(), icon: MessageSquare },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">مرحباً خالد، نظرة عامة على المنصة</h1>
          <p className="text-xs text-[#78716C] dark:text-[#A8A29E] mt-1">
            ملخص الزيارات، التفاعل مع الحسابات والفيديوهات، وأحدث التنبيهات.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/admin/profile"
            className="inline-flex items-center gap-2 rounded-xl border border-[#E2DFD7] dark:border-[#2A2823] bg-white dark:bg-[#141416] px-4 py-2 text-xs font-medium hover:border-[#B8860B] min-h-[40px]"
          >
            <Upload className="w-3.5 h-3.5 text-[#B8860B]" />
            <span>رفع / تحديث صورتك الشخصية</span>
          </Link>
          <Link
            to="/admin/builder"
            className="inline-flex items-center gap-2 rounded-xl bg-[#141414] dark:bg-[#D4AF37] px-4 py-2 text-xs font-semibold text-white dark:text-[#141414] min-h-[40px]"
          >
            <span>محرر الموقع المرئي</span>
          </Link>
        </div>
      </div>

      {/* Portrait Notice if not uploaded yet */}
      {!draft.profile.portraitUrl && (
        <div className="rounded-xl border border-[#C59B27]/50 bg-[#FAF6EA] dark:bg-[#1E1A11] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <p className="text-sm font-semibold text-[#8B6508] dark:text-[#E5C158]">
              لم يتم رفع صورتك الشخصية بعد
            </p>
            <p className="text-xs text-[#57534E] dark:text-[#D6D3CD]">
              يظهر حالياً إطار المونوغرام المخصص في الواجهة الرئيسية حتى تقوم برفع صورتك الحقيقية.
            </p>
          </div>
          <Link
            to="/admin/profile"
            className="inline-flex items-center justify-center rounded-lg bg-[#B8860B] px-4 py-2 text-xs font-semibold text-white whitespace-nowrap min-h-[38px]"
          >
            رفع الصورة الآن
          </Link>
        </div>
      )}

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="rounded-xl border border-[#E2DFD7] dark:border-[#242320] bg-white dark:bg-[#141416] p-5 space-y-2"
            >
              <div className="flex items-center justify-between text-xs text-[#78716C] dark:text-[#A8A29E]">
                <span>{kpi.label}</span>
                <Icon className="w-4 h-4 text-[#B8860B] dark:text-[#D4AF37]" />
              </div>
              <p className="text-2xl font-bold font-mono-num tabular-nums">{kpi.value}</p>
            </div>
          );
        })}
      </div>

      {/* Charts + Top Accounts & Videos */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Daily Visits Bar Chart */}
        <div className="lg:col-span-7 rounded-xl border border-[#E2DFD7] dark:border-[#242320] bg-white dark:bg-[#141416] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-[#B8860B] dark:text-[#D4AF37]" />
              <h2 className="text-base font-bold">حركة الزيارات والنقرات اليومية</h2>
            </div>
            <Link to="/admin/analytics" className="text-xs text-[#8B6508] dark:text-[#D4AF37] hover:underline">
              التفاصيل
            </Link>
          </div>

          <div className="flex items-end justify-between gap-2 h-48 pt-4">
            {analytics.dailyStats.map((day) => {
              const heightPct = Math.max(8, Math.round((day.visits / maxDailyVisits) * 100));
              return (
                <div key={day.date} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                  <span className="text-[11px] font-mono-num text-[#78716C] dark:text-[#A8A29E]">{day.visits}</span>
                  <div
                    className="w-full max-w-[34px] rounded-t-md bg-[#C59B27] dark:bg-[#D4AF37] transition-all"
                    style={{ height: `${heightPct}%` }}
                    title={`${day.date}: ${day.visits} زيارة / ${day.clicks} نقرة`}
                  />
                  <span className="text-[10px] font-mono-num text-[#78716C] dark:text-[#A8A29E]">
                    {day.date.slice(5)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Top Social Accounts */}
        <div className="lg:col-span-5 rounded-xl border border-[#E2DFD7] dark:border-[#242320] bg-white dark:bg-[#141416] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Share2 className="w-4 h-4 text-[#B8860B] dark:text-[#D4AF37]" />
              <h2 className="text-base font-bold">أكثر الحسابات زيارة</h2>
            </div>
            <Link to="/admin/social" className="text-xs text-[#8B6508] dark:text-[#D4AF37] hover:underline">
              إدارة
            </Link>
          </div>

          <div className="space-y-3">
            {topSocials.map((acc) => (
              <div
                key={acc.id}
                className="flex items-center justify-between gap-3 py-2 border-b border-[#F3EFE6] dark:border-[#22201C] last:border-b-0"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium truncate">{acc.platformName}</p>
                  <p className="text-xs text-[#78716C] font-mono-num" dir="ltr">
                    {acc.username}
                  </p>
                </div>
                <span className="text-sm font-bold font-mono-num text-[#8B6508] dark:text-[#D4AF37]">
                  {acc.clicks.toLocaleString('en-US')}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Top Videos */}
      <div className="rounded-xl border border-[#E2DFD7] dark:border-[#242320] bg-white dark:bg-[#141416] p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Film className="w-4 h-4 text-[#B8860B] dark:text-[#D4AF37]" />
            <h2 className="text-base font-bold">أكثر الفيديوهات مشاهدة</h2>
          </div>
          <Link to="/admin/content" className="text-xs text-[#8B6508] dark:text-[#D4AF37] hover:underline">
            إدارة الفيديوهات
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {topVideos.map((vid) => (
            <div
              key={vid.id}
              className="flex items-center justify-between gap-4 rounded-xl border border-[#EFE9DA] dark:border-[#25221B] p-3.5"
            >
              <div className="min-w-0">
                <p className="text-sm font-semibold truncate">{vid.title}</p>
                <p className="text-xs text-[#78716C]">
                  {vid.category} · {vid.duration}
                </p>
              </div>
              <span className="text-sm font-bold font-mono-num shrink-0">{vid.views.toLocaleString('en-US')}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

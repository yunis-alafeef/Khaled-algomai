import React, { useEffect, useState } from 'react';
import useSWR from 'swr';
import { Link, NavLink, Navigate, Outlet, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  ExternalLink,
  FolderOpen,
  Globe,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Paintbrush,
  QrCode,
  Rocket,
  Settings,
  Share2,
  Sliders,
  UserCog,
  X,
} from 'lucide-react';
import { useSite } from '../../context/SiteContext';
import { api } from '../../services/api';

const adminNav = [
  { to: '/admin', label: 'لوحة البيانات', icon: LayoutDashboard, end: true },
  { to: '/admin/builder', label: 'محرر الموقع المرئي', icon: Layers },
  { to: '/admin/profile', label: 'الملف الشخصي', icon: UserCog },
  { to: '/admin/social', label: 'إدارة الحسابات', icon: Share2 },
  { to: '/admin/content', label: 'استوديو المحتوى', icon: Sliders },
  { to: '/admin/media', label: 'مكتبة الوسائط', icon: FolderOpen },
  { to: '/admin/qr', label: 'استوديو QR', icon: QrCode },
  { to: '/admin/appearance', label: 'استوديو المظهر', icon: Paintbrush },
  { to: '/admin/messages', label: 'إدارة الرسائل', icon: MessageSquare },
  { to: '/admin/community', label: 'إدارة المجتمع', icon: MessageSquare },
  { to: '/admin/analytics', label: 'الإحصائيات', icon: BarChart3 },
  { to: '/admin/seo', label: 'إعدادات SEO', icon: Globe },
  { to: '/admin/settings', label: 'الإعدادات العامة', icon: Settings },
];

export const AdminLayout: React.FC = () => {
  const { adminToken, setAdminToken, adminDb, setAdminDb, refreshAdminDb, refreshPublicSite, notify } = useSite();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const navigate = useNavigate();
  const { data: communityNotifications } = useSWR(
    adminToken ? 'admin-community-notifications' : null,
    () => (adminToken ? api.fetchCommunityNotifications(adminToken) : Promise.resolve(null)),
    { refreshInterval: 30_000, revalidateOnFocus: true },
  );

  useEffect(() => {
    if (adminToken && !adminDb) {
      void refreshAdminDb().catch(() => {
        setAdminToken(null);
      });
    }
  }, [adminToken, adminDb, refreshAdminDb, setAdminToken]);

  if (!adminToken) {
    return <Navigate to="/admin/login" replace />;
  }

  const handleLogout = () => {
    setAdminToken(null);
    setAdminDb(null);
    notify('تم تسجيل الخروج من لوحة التحكم.', 'info');
    navigate('/admin/login', { replace: true });
  };

  const handlePublish = async () => {
    setPublishing(true);
    try {
      const updated = await api.publishDraft(adminToken);
      setAdminDb(updated);
      await refreshPublicSite(false);
      notify('تم نشر النسخة المحدثة إلى الموقع العام بنجاح.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'تعذر النشر.', 'error');
    } finally {
      setPublishing(false);
    }
  };

  const hasDraftChanges = adminDb?.hasUnpublishedDraft ?? false;

  const SidebarContent = (
    <div className="flex h-full flex-col justify-between p-4">
      <div className="space-y-6">
        <div className="px-2 pt-1 pb-3 border-b border-[#E5E3DD] dark:border-[#242320]">
          <p className="text-sm font-bold text-[#141414] dark:text-[#F5F2EB]">لوحة تحكم خالد الجماعي</p>
          <p className="text-[11px] text-[#78716C] dark:text-[#A8A29E] mt-0.5">إدارة الهوية والمحتوى</p>
        </div>

        <nav className="space-y-1">
          {adminNav.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors min-h-[42px] ${
                    isActive
                      ? 'bg-[#141414] dark:bg-[#D4AF37] text-white dark:text-[#141414]'
                      : 'text-[#57534E] dark:text-[#A8A29E] hover:bg-[#ECEAE4] dark:hover:bg-[#1E1D1A] hover:text-[#141414] dark:hover:text-white'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
                {item.to === '/admin/community' && communityNotifications?.total ? (
                  <span
                    aria-label={`${communityNotifications.total} إشعار جديد`}
                    className="admin-notification-badge ms-auto inline-flex min-w-5 h-5 items-center justify-center rounded-full px-1 text-[10px] font-bold"
                  >
                    {communityNotifications.total > 99 ? '99+' : communityNotifications.total}
                  </span>
                ) : null}
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="space-y-2 pt-4 border-t border-[#E5E3DD] dark:border-[#242320]">
        <Link
          to="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between rounded-xl border border-[#E2DFD7] dark:border-[#2A2823] bg-white dark:bg-[#191815] px-3 py-2.5 text-xs font-medium text-[#141414] dark:text-[#F5F2EB] hover:border-[#B8860B]"
        >
          <span>فتح الموقع العام</span>
          <ExternalLink className="w-3.5 h-3.5 text-[#8B6508] dark:text-[#D4AF37]" />
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-medium text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors min-h-[40px]"
        >
          <LogOut className="w-4 h-4" />
          <span>تسجيل الخروج</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="admin-shell min-h-screen flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 border-l border-[#E2DFD7] dark:border-[#242320] bg-[#FAF9F6] dark:bg-[#121214] sticky top-0 h-screen overflow-y-auto">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-72 max-w-[82vw] h-full bg-[#FAF9F6] dark:bg-[#121214] border-l border-[#E2DFD7] dark:border-[#242320] overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-end p-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="إغلاق القائمة"
                className="p-2 rounded-lg border border-[#E2DFD7] dark:border-[#2A2823]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {SidebarContent}
          </div>
          <div className="flex-1 bg-black/45" onClick={() => setMobileMenuOpen(false)} />
        </div>
      )}

      {/* Main Admin Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 border-b border-[#E2DFD7] dark:border-[#242320] bg-white/95 dark:bg-[#141416]/95 backdrop-blur-md px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="قائمة الإدارة"
              className="lg:hidden flex h-10 w-10 items-center justify-center rounded-xl border border-[#E2DFD7] dark:border-[#2A2823]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <p className="text-sm font-bold truncate">إدارة المنصة</p>
              <p className="text-[11px] text-[#78716C] dark:text-[#A8A29E] truncate">
                {hasDraftChanges ? 'توجد تعديلات محفوظة كمسودة لم تُنشر بعد' : 'النسخة المنشورة متطابقة مع المسودة'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              disabled={publishing}
              onClick={() => void handlePublish()}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-colors min-h-[40px] whitespace-nowrap ${
                hasDraftChanges
                  ? 'bg-[#B8860B] text-white hover:bg-[#9C7008]'
                  : 'bg-[#141414] dark:bg-[#D4AF37] text-white dark:text-[#141414]'
              }`}
            >
              <Rocket className="w-3.5 h-3.5" />
              <span>{publishing ? 'جاري النشر...' : 'نشر التغييرات'}</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
          {!adminDb ? (
            <div className="py-20 text-center text-sm text-[#78716C]">جاري تحميل بيانات الإدارة...</div>
          ) : (
            <Outlet />
          )}
        </main>
      </div>
    </div>
  );
};

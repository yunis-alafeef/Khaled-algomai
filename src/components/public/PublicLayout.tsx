import React, { useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import {
  BookOpen,
  Compass,
  CreditCard,
  Film,
  Home,
  Image as ImageIcon,
  Menu,
  MessageSquare,
  Moon,
  Share2,
  Shield,
  Sparkles,
  Sun,
  User,
  Users,
  X,
} from 'lucide-react';
import { useSite } from '../../context/SiteContext';
import { PWAInstallButton } from '../pwa/PWAInstallButton';

export const PublicLayout: React.FC = () => {
  const { content, theme, toggleTheme, totalVisits, notify } = useSite();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const location = useLocation();
  const prefersReducedMotion = useReducedMotion();
  const motionEnabled = content?.appearance.motionEnabled !== false && !prefersReducedMotion;

  const brandName = content?.appearance.logoText || content?.profile.nameAr || 'خالد الجماعي';
  const showDarkMode = content?.settings.enableDarkModeToggle !== false;
  const showVisits = content?.settings.showVisitCounter !== false;

  const handleShareSite = async () => {
    const shareUrl = window.location.origin;
    const shareTitle = content?.seo.siteTitle || 'خالد الجماعي | Khaled Al-Jumai';
    if (navigator.share) {
      try {
        await navigator.share({ title: shareTitle, url: shareUrl });
        return;
      } catch {
        // Fallback to copy
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      notify('تم نسخ رابط المنصة للمشاركة.');
    } catch {
      notify('تعذر نسخ الرابط تلقائياً.', 'error');
    }
  };

  if (content?.settings.maintenanceMode) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#FAF8F4] dark:bg-[#0B0B0C] px-6 text-center">
        <div className="max-w-md space-y-5 rounded-2xl border border-[#E5DEC9] dark:border-[#2E2A22] bg-white dark:bg-[#141416] p-8 shadow-sm">
          <p className="text-sm font-medium text-[#8B6508] dark:text-[#D4AF37]">
            {brandName} · Khaled Al-Jumai
          </p>
          <h1 className="text-2xl font-bold text-[#141414] dark:text-[#F5F2EB]">الموقع قيد التحديث</h1>
          <p className="text-sm leading-relaxed text-[#57534E] dark:text-[#A8A29E]">
            {content.settings.maintenanceMessage}
          </p>
          <Link
            to="/admin/login"
            className="inline-flex items-center justify-center rounded-lg border border-[#E5DEC9] dark:border-[#2E2A22] px-4 py-2 text-xs font-medium text-[#57534E] dark:text-[#A8A29E] hover:border-[#C59B27]"
          >
            دخول الإدارة
          </Link>
        </div>
      </div>
    );
  }

  const desktopNav = [
    { to: '/', label: 'الرئيسية' },
    { to: '/about', label: 'من أنا' },
    { to: '/social', label: 'حساباتي' },
    { to: '/videos', label: 'المرئيات' },
    { to: '/blog', label: 'المدونة' },
  ];

  const allMobilePages = [
    { to: '/', label: 'الصفحة الرئيسية', icon: Home },
    { to: '/about', label: 'من أنا', icon: User },
    { to: '/social', label: 'حساباتي الرسمية', icon: Users },
    { to: '/videos', label: 'الفيديوهات', icon: Film },
    { to: '/gallery', label: 'معرض الصور', icon: ImageIcon },
    { to: '/blog', label: 'المدونة الشخصية', icon: BookOpen },
    { to: '/journey', label: 'رحلتي وإنجازاتي', icon: Compass },
    { to: '/world', label: 'عالمي واهتماماتي', icon: Sparkles },
    { to: '/guestbook', label: 'سجل الزوار', icon: MessageSquare },
    { to: '/card', label: 'البطاقة الرقمية', icon: CreditCard },
  ];

  return (
    <div className="site-page min-h-screen flex flex-col transition-colors duration-200">
      {/* Desktop Top Navigation — Strict 3-zone contract */}
      <header className="site-header hidden lg:block sticky top-0 z-40 border-b no-print">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-6">
          {/* Zone 1: Single text element wordmark */}
          <Link
            to="/"
            className="text-lg font-bold tracking-tight text-[#141414] dark:text-[#F5F2EB] whitespace-nowrap shrink-0"
          >
            {brandName}
          </Link>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav className="flex items-center gap-7 text-sm font-medium text-[#57534E] dark:text-[#A8A29E]">
            {desktopNav.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `relative py-1 whitespace-nowrap shrink-0 transition-colors hover:text-[#141414] dark:hover:text-white ${
                    isActive
                      ? 'text-[#141414] dark:text-white font-semibold after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:bg-[#B8860B] dark:after:bg-[#D4AF37]'
                      : ''
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Zone 3: 1 primary action CTA */}
          <div className="flex shrink-0 items-center gap-2">
            <Link to="/card" className="site-primary-button min-h-10 px-4 text-xs whitespace-nowrap">
              البطاقة الرقمية
            </Link>
            {showDarkMode && (
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={theme === 'dark' ? 'التبديل إلى الوضع الفاتح' : 'التبديل إلى الوضع الداكن'}
                title={theme === 'dark' ? 'الوضع الفاتح' : 'الوضع الداكن'}
                className="theme-toggle"
              >
                {theme === 'dark' ? <Sun className="h-4 w-4 text-[var(--gold-ink)]" /> : <Moon className="h-4 w-4 text-[var(--gold-ink)]" />}
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Compact Sticky Top Bar (52px height) */}
      <header className="site-mobile-header lg:hidden sticky top-0 z-40 h-[58px] border-b px-3 flex items-center justify-between gap-1 no-print pt-safe">
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          aria-label="فتح القائمة"
          className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[#141414] dark:text-[#F5F2EB] active:bg-[#EFE9DA] dark:active:bg-[#1E1C18]"
        >
          <Menu className="w-5 h-5" />
        </button>

        <Link to="/" className="site-wordmark max-w-[42%] truncate text-base font-bold">
          {brandName}
        </Link>

        <div className="flex items-center gap-0.5">
          {showDarkMode && (
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'التبديل إلى الوضع الفاتح' : 'التبديل إلى الوضع الداكن'}
              className="theme-toggle"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4 text-[var(--gold-ink)]" /> : <Moon className="h-4 w-4 text-[var(--gold-ink)]" />}
            </button>
          )}
          <button
            type="button"
            onClick={() => void handleShareSite()}
            aria-label="مشاركة الموقع"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[var(--gold-ink)]"
          >
            <Share2 className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Main Content Viewport */}
      <main className="flex-1 pb-20 lg:pb-0">
        <motion.div
          key={location.pathname}
          initial={motionEnabled ? { opacity: 0, y: 8 } : false}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, ease: [0.2, 0.8, 0.2, 1] }}
        >
          <Outlet />
        </motion.div>
      </main>

      {/* Clean Editorial Footer */}
      <footer className="border-t border-[#E5DEC9] dark:border-[#25221B] bg-white dark:bg-[#111113] pb-24 lg:pb-10 pt-12 no-print">
        <div className="mx-auto max-w-6xl px-5 sm:px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-10 border-b border-[#EFE9DA] dark:border-[#22201B]">
            <div className="space-y-3">
              <div className="space-y-1">
                <p className="text-xl font-bold text-[#141414] dark:text-[#F5F2EB]">
                  {content?.profile.nameAr || 'خالد الجماعي'}
                </p>
                <p className="font-serif-en text-base tracking-wide text-[#8B6508] dark:text-[#D4AF37]">
                  {content?.profile.nameEn || 'Khaled Al-Jumai'}
                </p>
              </div>
              <p className="text-sm leading-relaxed text-[#57534E] dark:text-[#A8A29E] max-w-xs">
                {content?.profile.tagline}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="space-y-2.5 flex flex-col">
                <span className="text-xs font-semibold text-[#8B6508] dark:text-[#D4AF37]">الصفحات</span>
                <Link to="/about" className="text-[#57534E] dark:text-[#A8A29E] hover:text-[#141414] dark:hover:text-white">
                  من أنا
                </Link>
                <Link to="/social" className="text-[#57534E] dark:text-[#A8A29E] hover:text-[#141414] dark:hover:text-white">
                  حساباتي
                </Link>
                <Link to="/videos" className="text-[#57534E] dark:text-[#A8A29E] hover:text-[#141414] dark:hover:text-white">
                  الفيديوهات
                </Link>
                <Link to="/gallery" className="text-[#57534E] dark:text-[#A8A29E] hover:text-[#141414] dark:hover:text-white">
                  معرض الصور
                </Link>
              </div>
              <div className="space-y-2.5 flex flex-col">
                <span className="text-xs font-semibold text-[#8B6508] dark:text-[#D4AF37]">استكشف</span>
                <Link to="/blog" className="text-[#57534E] dark:text-[#A8A29E] hover:text-[#141414] dark:hover:text-white">
                  المدونة
                </Link>
                <Link to="/journey" className="text-[#57534E] dark:text-[#A8A29E] hover:text-[#141414] dark:hover:text-white">
                  رحلتي
                </Link>
                <Link to="/world" className="text-[#57534E] dark:text-[#A8A29E] hover:text-[#141414] dark:hover:text-white">
                  عالمي
                </Link>
                <Link to="/guestbook" className="text-[#57534E] dark:text-[#A8A29E] hover:text-[#141414] dark:hover:text-white">
                  سجل الزوار
                </Link>
              </div>
            </div>

            <div className="flex flex-col items-start md:items-end justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2.5">
                {showDarkMode && (
                  <button
                    type="button"
                    onClick={toggleTheme}
                    className="inline-flex items-center gap-2 rounded-lg border border-[#E5DEC9] dark:border-[#2E2A22] px-3.5 py-2 text-xs font-medium text-[#141414] dark:text-[#F5F2EB] hover:border-[#C59B27] transition-colors min-h-[40px]"
                  >
                    {theme === 'dark' ? (
                      <>
                        <Sun className="w-4 h-4 text-[#D4AF37]" />
                        <span>الوضع النهاري</span>
                      </>
                    ) : (
                      <>
                        <Moon className="w-4 h-4 text-[#8B6508]" />
                        <span>الوضع الليلي</span>
                      </>
                    )}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => void handleShareSite()}
                  className="inline-flex items-center gap-2 rounded-lg border border-[#E5DEC9] dark:border-[#2E2A22] px-3.5 py-2 text-xs font-medium text-[#141414] dark:text-[#F5F2EB] hover:border-[#C59B27] transition-colors min-h-[40px]"
                >
                  <Share2 className="w-4 h-4 text-[#B8860B] dark:text-[#D4AF37]" />
                  <span>مشاركة</span>
                </button>

                <Link
                  to="/admin/login"
                  className="inline-flex items-center gap-2 rounded-lg border border-[#C59B27]/50 bg-[#C59B27]/10 px-3.5 py-2 text-xs font-semibold text-[#8B6508] dark:text-[#E5C158] hover:bg-[#C59B27]/20 transition-colors min-h-[40px]"
                >
                  <Shield className="w-4 h-4" />
                  <span>دخول لوحة التحكم</span>
                </Link>
              </div>

              <PWAInstallButton compact />
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#78716C] dark:text-[#A8A29E]">
            <p>
              © {new Date().getFullYear()} {content?.profile.nameAr || 'خالد الجماعي'} · جميع الحقوق محفوظة
            </p>
            <div className="flex items-center gap-4">
              {showVisits && (
                <span className="tabular-nums">
                  الزيارات: <strong className="font-mono-num text-[#141414] dark:text-[#F5F2EB]">{totalVisits.toLocaleString('en-US')}</strong>
                </span>
              )}
              <span aria-hidden="true">·</span>
              <Link to="/card" className="hover:text-[#B8860B] dark:hover:text-[#D4AF37]">
                البطاقة الرقمية
              </Link>
              <span aria-hidden="true">·</span>
              <Link to="/admin/login" className="hover:text-[#B8860B] dark:hover:text-[#D4AF37]">
                إدارة الموقع
              </Link>
            </div>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Thumb Navigation Bar (56px height) */}
      <nav
        aria-label="التنقل السريع للجوال"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 border-t border-[#E5DEC9] dark:border-[#25221B] bg-[#FAF8F4]/95 dark:bg-[#0B0B0C]/95 backdrop-blur-md pb-safe no-print"
      >
        <div className="grid grid-cols-5 h-14 items-center">
          <Link
            to="/"
            className={`flex flex-col items-center justify-center gap-0.5 min-h-[44px] text-[11px] ${
              location.pathname === '/'
                ? 'text-[#B8860B] dark:text-[#D4AF37] font-semibold'
                : 'text-[#57534E] dark:text-[#A8A29E]'
            }`}
          >
            <Home className="w-5 h-5" strokeWidth={location.pathname === '/' ? 2.2 : 1.7} />
            <span>الرئيسية</span>
          </Link>

          <Link
            to="/social"
            className={`flex flex-col items-center justify-center gap-0.5 min-h-[44px] text-[11px] ${
              location.pathname === '/social'
                ? 'text-[#B8860B] dark:text-[#D4AF37] font-semibold'
                : 'text-[#57534E] dark:text-[#A8A29E]'
            }`}
          >
            <Users className="w-5 h-5" strokeWidth={location.pathname === '/social' ? 2.2 : 1.7} />
            <span>حساباتي</span>
          </Link>

          <Link
            to="/videos"
            className={`flex flex-col items-center justify-center gap-0.5 min-h-[44px] text-[11px] ${
              location.pathname === '/videos'
                ? 'text-[#B8860B] dark:text-[#D4AF37] font-semibold'
                : 'text-[#57534E] dark:text-[#A8A29E]'
            }`}
          >
            <Film className="w-5 h-5" strokeWidth={location.pathname === '/videos' ? 2.2 : 1.7} />
            <span>المرئيات</span>
          </Link>

          <Link
            to="/gallery"
            className={`flex flex-col items-center justify-center gap-0.5 min-h-[44px] text-[11px] ${
              location.pathname === '/gallery'
                ? 'text-[#B8860B] dark:text-[#D4AF37] font-semibold'
                : 'text-[#57534E] dark:text-[#A8A29E]'
            }`}
          >
            <ImageIcon className="w-5 h-5" strokeWidth={location.pathname === '/gallery' ? 2.2 : 1.7} />
            <span>الصور</span>
          </Link>

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="flex flex-col items-center justify-center gap-0.5 min-h-[44px] text-[11px] text-[#57534E] dark:text-[#A8A29E]"
          >
            <Menu className="w-5 h-5" strokeWidth={1.7} />
            <span>المزيد</span>
          </button>
        </div>
      </nav>

      {/* Mobile Slide-Up Sheet / Full Navigation Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex flex-col justify-end bg-black/50 backdrop-blur-sm">
          <div
            className="w-full max-h-[86vh] overflow-y-auto rounded-t-3xl border-t border-[#E5DEC9] dark:border-[#2E2A22] bg-[#FAF8F4] dark:bg-[#141416] p-5 pb-8 shadow-2xl"
          >
            <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-[#D6CEB8] dark:bg-[#3A352A]" />

            <div className="flex items-center justify-between pb-4 border-b border-[#EFE9DA] dark:border-[#25221B]">
              <div>
                <p className="text-base font-bold text-[#141414] dark:text-[#F5F2EB]">{brandName}</p>
                <p className="font-serif-en text-xs text-[#8B6508] dark:text-[#D4AF37]">
                  {content?.profile.nameEn || 'Khaled Al-Jumai'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="إغلاق القائمة"
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl bg-white dark:bg-[#1E1C18] border border-[#E5DEC9] dark:border-[#2E2A22]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5 py-4">
              {allMobilePages.map((item) => {
                const Icon = item.icon;
                const active = location.pathname === item.to;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setDrawerOpen(false)}
                    className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-3 text-sm font-medium min-h-[48px] transition-colors ${
                      active
                        ? 'border-[#C59B27] bg-[#C59B27]/10 text-[#8B6508] dark:text-[#E5C158]'
                        : 'border-[#E5DEC9] dark:border-[#25221B] bg-white dark:bg-[#1A1916] text-[#141414] dark:text-[#F5F2EB]'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0 text-[#B8860B] dark:text-[#D4AF37]" />
                    <span className="truncate">{item.label}</span>
                  </Link>
                );
              })}
            </div>

            <div className="space-y-3 pt-3 border-t border-[#EFE9DA] dark:border-[#25221B]">
              <div className="flex flex-wrap items-center gap-2.5">
                {showDarkMode && (
                  <button
                    type="button"
                    onClick={toggleTheme}
                    className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl border border-[#E5DEC9] dark:border-[#2E2A22] bg-white dark:bg-[#1A1916] px-4 text-sm font-medium"
                  >
                    {theme === 'dark' ? <Sun className="w-4 h-4 text-[#D4AF37]" /> : <Moon className="w-4 h-4 text-[#8B6508]" />}
                    <span>{theme === 'dark' ? 'الوضع النهاري' : 'الوضع الليلي'}</span>
                  </button>
                )}

                <Link
                  to="/admin/login"
                  onClick={() => setDrawerOpen(false)}
                  className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl border border-[#E5DEC9] dark:border-[#2E2A22] bg-white dark:bg-[#1A1916] px-4 text-sm font-medium"
                >
                  <Shield className="w-4 h-4 text-[#B8860B] dark:text-[#D4AF37]" />
                  <span>لوحة التحكم</span>
                </Link>
              </div>

              <PWAInstallButton className="w-full" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

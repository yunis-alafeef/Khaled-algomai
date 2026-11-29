import React, { Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { SiteProvider } from './context/SiteContext';
import { PublicLayout } from './components/public/PublicLayout';
import { AdminLayout } from './components/admin/AdminLayout';
import { ToastContainer } from './components/common/Toast';
import { OfflineIndicator } from './components/pwa/OfflineIndicator';

// Public pages load on demand so the initial visit stays lean.
const HomePage = React.lazy(() => import('./pages/public/HomePage').then((page) => ({ default: page.HomePage })));
const AboutPage = React.lazy(() => import('./pages/public/AboutPage').then((page) => ({ default: page.AboutPage })));
const SocialPage = React.lazy(() => import('./pages/public/SocialPage').then((page) => ({ default: page.SocialPage })));
const VideosPage = React.lazy(() => import('./pages/public/VideosPage').then((page) => ({ default: page.VideosPage })));
const GalleryPage = React.lazy(() => import('./pages/public/GalleryPage').then((page) => ({ default: page.GalleryPage })));
const BlogPage = React.lazy(() => import('./pages/public/BlogPage').then((page) => ({ default: page.BlogPage })));
const BlogPostPage = React.lazy(() => import('./pages/public/BlogPostPage').then((page) => ({ default: page.BlogPostPage })));
const JourneyPage = React.lazy(() => import('./pages/public/JourneyPage').then((page) => ({ default: page.JourneyPage })));
const WorldPage = React.lazy(() => import('./pages/public/WorldPage').then((page) => ({ default: page.WorldPage })));
const GuestbookPage = React.lazy(() => import('./pages/public/GuestbookPage').then((page) => ({ default: page.GuestbookPage })));
const DigitalCardPage = React.lazy(() => import('./pages/public/DigitalCardPage').then((page) => ({ default: page.DigitalCardPage })));

// Admin tools are only downloaded after an authenticated admin opens that route.
const AdminLoginPage = React.lazy(() => import('./pages/admin/AdminLoginPage').then((page) => ({ default: page.AdminLoginPage })));
const AdminDashboardPage = React.lazy(() => import('./pages/admin/AdminDashboardPage').then((page) => ({ default: page.AdminDashboardPage })));
const AdminBuilderPage = React.lazy(() => import('./pages/admin/AdminBuilderPage').then((page) => ({ default: page.AdminBuilderPage })));
const AdminProfilePage = React.lazy(() => import('./pages/admin/AdminProfilePage').then((page) => ({ default: page.AdminProfilePage })));
const AdminSocialPage = React.lazy(() => import('./pages/admin/AdminSocialPage').then((page) => ({ default: page.AdminSocialPage })));
const AdminContentPage = React.lazy(() => import('./pages/admin/AdminContentPage').then((page) => ({ default: page.AdminContentPage })));
const AdminMediaPage = React.lazy(() => import('./pages/admin/AdminMediaPage').then((page) => ({ default: page.AdminMediaPage })));
const AdminQrPage = React.lazy(() => import('./pages/admin/AdminQrPage').then((page) => ({ default: page.AdminQrPage })));
const AdminAppearancePage = React.lazy(() => import('./pages/admin/AdminAppearancePage').then((page) => ({ default: page.AdminAppearancePage })));
const AdminMessagesPage = React.lazy(() => import('./pages/admin/AdminMessagesPage').then((page) => ({ default: page.AdminMessagesPage })));
const AdminAnalyticsPage = React.lazy(() => import('./pages/admin/AdminAnalyticsPage').then((page) => ({ default: page.AdminAnalyticsPage })));
const AdminSeoPage = React.lazy(() => import('./pages/admin/AdminSeoPage').then((page) => ({ default: page.AdminSeoPage })));
const AdminSettingsPage = React.lazy(() => import('./pages/admin/AdminSettingsPage').then((page) => ({ default: page.AdminSettingsPage })));
const AdminCommunityPage = React.lazy(() => import('./pages/admin/AdminCommunityPage').then((page) => ({ default: page.AdminCommunityPage })));

function RouteLoadingFallback() {
  return (
    <div className="page-frame py-16" aria-busy="true" aria-label="جارٍ تحميل الصفحة">
      <div className="community-skeleton" />
    </div>
  );
}

export default function App() {
  return (
    <SiteProvider>
      <BrowserRouter>
        <Suspense fallback={<RouteLoadingFallback />}>
          <Routes>
          {/* Public Website Routes */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/social" element={<SocialPage />} />
            <Route path="/videos" element={<VideosPage />} />
            <Route path="/gallery" element={<GalleryPage />} />
            <Route path="/blog" element={<BlogPage />} />
            <Route path="/blog/:slug" element={<BlogPostPage />} />
            <Route path="/journey" element={<JourneyPage />} />
            <Route path="/world" element={<WorldPage />} />
            <Route path="/guestbook" element={<GuestbookPage />} />
            <Route path="/card" element={<DigitalCardPage />} />
          </Route>

          {/* Independent Admin Routes */}
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboardPage />} />
            <Route path="builder" element={<AdminBuilderPage />} />
            <Route path="profile" element={<AdminProfilePage />} />
            <Route path="social" element={<AdminSocialPage />} />
            <Route path="content" element={<AdminContentPage />} />
            <Route path="media" element={<AdminMediaPage />} />
            <Route path="qr" element={<AdminQrPage />} />
            <Route path="appearance" element={<AdminAppearancePage />} />
            <Route path="messages" element={<AdminMessagesPage />} />
            <Route path="community" element={<AdminCommunityPage />} />
            <Route path="analytics" element={<AdminAnalyticsPage />} />
            <Route path="seo" element={<AdminSeoPage />} />
            <Route path="settings" element={<AdminSettingsPage />} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
        <ToastContainer />
        <OfflineIndicator />
      </BrowserRouter>
    </SiteProvider>
  );
}

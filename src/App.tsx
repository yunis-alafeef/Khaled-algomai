import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { SiteProvider } from './context/SiteContext';
import { PublicLayout } from './components/public/PublicLayout';
import { AdminLayout } from './components/admin/AdminLayout';
import { ToastContainer } from './components/common/Toast';
import { OfflineIndicator } from './components/pwa/OfflineIndicator';

// Public Pages
import { HomePage } from './pages/public/HomePage';
import { AboutPage } from './pages/public/AboutPage';
import { SocialPage } from './pages/public/SocialPage';
import { VideosPage } from './pages/public/VideosPage';
import { GalleryPage } from './pages/public/GalleryPage';
import { BlogPage } from './pages/public/BlogPage';
import { BlogPostPage } from './pages/public/BlogPostPage';
import { JourneyPage } from './pages/public/JourneyPage';
import { WorldPage } from './pages/public/WorldPage';
import { GuestbookPage } from './pages/public/GuestbookPage';
import { DigitalCardPage } from './pages/public/DigitalCardPage';

// Admin Pages
import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminBuilderPage } from './pages/admin/AdminBuilderPage';
import { AdminProfilePage } from './pages/admin/AdminProfilePage';
import { AdminSocialPage } from './pages/admin/AdminSocialPage';
import { AdminContentPage } from './pages/admin/AdminContentPage';
import { AdminMediaPage } from './pages/admin/AdminMediaPage';
import { AdminQrPage } from './pages/admin/AdminQrPage';
import { AdminAppearancePage } from './pages/admin/AdminAppearancePage';
import { AdminMessagesPage } from './pages/admin/AdminMessagesPage';
import { AdminAnalyticsPage } from './pages/admin/AdminAnalyticsPage';
import { AdminSeoPage } from './pages/admin/AdminSeoPage';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage';

export default function App() {
  return (
    <SiteProvider>
      <BrowserRouter>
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
            <Route path="analytics" element={<AdminAnalyticsPage />} />
            <Route path="seo" element={<AdminSeoPage />} />
            <Route path="settings" element={<AdminSettingsPage />} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <ToastContainer />
        <OfflineIndicator />
      </BrowserRouter>
    </SiteProvider>
  );
}

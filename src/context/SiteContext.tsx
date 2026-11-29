import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { FullSiteDatabase, GuestbookMessage, SiteContentBundle, ThemeMode } from '../types/site';
import { api } from '../services/api';

interface ToastItem {
  id: string;
  type: 'success' | 'error' | 'info';
  text: string;
}

interface SiteContextValue {
  content: SiteContentBundle | null;
  guestbook: GuestbookMessage[];
  totalVisits: number;
  loading: boolean;
  error: string | null;
  theme: ThemeMode;
  toggleTheme: () => void;
  setTheme: (theme: ThemeMode) => void;
  refreshPublicSite: (previewDraft?: boolean) => Promise<void>;
  adminToken: string | null;
  setAdminToken: (token: string | null) => void;
  adminDb: FullSiteDatabase | null;
  setAdminDb: React.Dispatch<React.SetStateAction<FullSiteDatabase | null>>;
  refreshAdminDb: () => Promise<void>;
  toasts: ToastItem[];
  notify: (text: string, type?: 'success' | 'error' | 'info') => void;
  dismissToast: (id: string) => void;
}

const SiteContext = createContext<SiteContextValue | undefined>(undefined);

export const SiteProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [content, setContent] = useState<SiteContentBundle | null>(null);
  const [guestbook, setGuestbook] = useState<GuestbookMessage[]>([]);
  const [totalVisits, setTotalVisits] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Admin auth token strictly held in React state (memory only, never localStorage)
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [adminDb, setAdminDb] = useState<FullSiteDatabase | null>(null);

  const [theme, setThemeState] = useState<ThemeMode>(() => {
    if (typeof window !== 'undefined') {
      const saved = window.localStorage.getItem('khaled_theme_mode');
      if (saved === 'dark' || saved === 'light') return saved;
    }
    return 'light';
  });

  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback(
    (text: string, type: 'success' | 'error' | 'info' = 'success') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { id, type, text }]);
      setTimeout(() => {
        dismissToast(id);
      }, 4200);
    },
    [dismissToast],
  );

  const applyThemeAndAppearance = useCallback((mode: ThemeMode, siteContent: SiteContentBundle | null) => {
    const root = document.documentElement;
    if (mode === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', mode === 'dark' ? '#090909' : '#F4F1E9');

    if (siteContent) {
      const configuredGold = siteContent.appearance.goldAccent || '#D4AF37';
      const gold = configuredGold.toLowerCase() === '#b8860b' ? '#D4AF37' : configuredGold;
      root.style.setProperty('--gold-accent', gold);
      root.style.setProperty('--gold-primary', gold);
      const fontMap: Record<string, string> = {
        'IBM Plex Sans Arabic': "'IBM Plex Sans Arabic', sans-serif",
        Tajawal: "'Tajawal', sans-serif",
        Cairo: "'Cairo', sans-serif",
      };
      root.style.setProperty(
        '--font-arabic',
        fontMap[siteContent.appearance.fontFamily] || "'IBM Plex Sans Arabic', sans-serif",
      );
      const radiusMap: Record<string, string> = {
        sharp: '4px',
        refined: '14px',
        soft: '24px',
      };
      root.style.setProperty('--card-radius', radiusMap[siteContent.appearance.cardRadius] || '14px');

      // Sync dynamic SEO tags
      document.title = siteContent.seo.siteTitle || 'خالد الجماعي | Khaled Al-Jumai';
      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc) metaDesc.setAttribute('content', siteContent.seo.metaDescription);
    }
  }, []);

  const setTheme = useCallback(
    (nextTheme: ThemeMode) => {
      setThemeState(nextTheme);
      if (typeof window !== 'undefined') {
        window.localStorage.setItem('khaled_theme_mode', nextTheme);
      }
      applyThemeAndAppearance(nextTheme, content);
    },
    [applyThemeAndAppearance, content],
  );

  const toggleTheme = useCallback(() => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  }, [theme, setTheme]);

  const refreshPublicSite = useCallback(
    async (previewDraft = false) => {
      try {
        setError(null);
        const data = await api.fetchPublicSite(previewDraft, adminToken);
        setContent(data.content);
        setGuestbook(data.guestbook);
        setTotalVisits(data.analyticsSummary.totalVisits);

        const savedTheme = typeof window !== 'undefined' ? window.localStorage.getItem('khaled_theme_mode') : null;
        const resolvedTheme =
          savedTheme === 'dark' || savedTheme === 'light'
            ? savedTheme
            : data.content.appearance.defaultTheme || 'light';
        setThemeState(resolvedTheme);
        applyThemeAndAppearance(resolvedTheme, data.content);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'تعذر تحميل بيانات الموقع.');
      } finally {
        setLoading(false);
      }
    },
    [adminToken, applyThemeAndAppearance],
  );

  const refreshAdminDb = useCallback(async () => {
    if (!adminToken) return;
    const db = await api.fetchAdminDb(adminToken);
    setAdminDb(db);
  }, [adminToken]);

  useEffect(() => {
    void refreshPublicSite(false);
    // Record visit once per session
    if (typeof window !== 'undefined' && !window.sessionStorage.getItem('khaled_visit_counted')) {
      window.sessionStorage.setItem('khaled_visit_counted', '1');
      void api.recordVisit();
    }
  }, [refreshPublicSite]);

  useEffect(() => {
    applyThemeAndAppearance(theme, content);
  }, [theme, content, applyThemeAndAppearance]);

  return (
    <SiteContext.Provider
      value={{
        content,
        guestbook,
        totalVisits,
        loading,
        error,
        theme,
        toggleTheme,
        setTheme,
        refreshPublicSite,
        adminToken,
        setAdminToken,
        adminDb,
        setAdminDb,
        refreshAdminDb,
        toasts,
        notify,
        dismissToast,
      }}
    >
      {children}
    </SiteContext.Provider>
  );
};

export function useSite(): SiteContextValue {
  const ctx = useContext(SiteContext);
  if (!ctx) {
    throw new Error('useSite must be used inside SiteProvider');
  }
  return ctx;
}

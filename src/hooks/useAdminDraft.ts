import { useCallback, useState } from 'react';
import { useSite } from '../context/SiteContext';
import { api } from '../services/api';
import type { SiteContentBundle } from '../types/site';

export function useAdminDraft() {
  const { adminToken, adminDb, setAdminDb, refreshPublicSite, notify } = useSite();
  const [saving, setSaving] = useState(false);

  const saveDraftSection = useCallback(
    async (partial: Partial<SiteContentBundle>, successMessage = 'تم حفظ التغييرات في المسودة.') => {
      if (!adminToken) return false;
      setSaving(true);
      try {
        const updated = await api.updateDraft(adminToken, partial);
        setAdminDb(updated);
        notify(successMessage);
        return true;
      } catch (err) {
        notify(err instanceof Error ? err.message : 'تعذر حفظ التغييرات.', 'error');
        return false;
      } finally {
        setSaving(false);
      }
    },
    [adminToken, setAdminDb, notify],
  );

  const publishNow = useCallback(async () => {
    if (!adminToken) return false;
    setSaving(true);
    try {
      const updated = await api.publishDraft(adminToken);
      setAdminDb(updated);
      await refreshPublicSite(false);
      notify('تم نشر جميع التغييرات على الموقع العام بنجاح.');
      return true;
    } catch (err) {
      notify(err instanceof Error ? err.message : 'تعذر نشر التغييرات.', 'error');
      return false;
    } finally {
      setSaving(false);
    }
  }, [adminToken, setAdminDb, refreshPublicSite, notify]);

  const discardDraft = useCallback(async () => {
    if (!adminToken) return false;
    setSaving(true);
    try {
      const updated = await api.discardDraft(adminToken);
      setAdminDb(updated);
      notify('تم التراجع عن المسودة واستعادة النسخة المنشورة.');
      return true;
    } catch (err) {
      notify(err instanceof Error ? err.message : 'تعذر التراجع عن المسودة.', 'error');
      return false;
    } finally {
      setSaving(false);
    }
  }, [adminToken, setAdminDb, notify]);

  return {
    draft: adminDb?.draft ?? null,
    db: adminDb,
    setAdminDb,
    saving,
    saveDraftSection,
    publishNow,
    discardDraft,
    adminToken,
  };
}

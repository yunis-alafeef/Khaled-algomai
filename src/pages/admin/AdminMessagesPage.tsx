import React, { useState } from 'react';
import { Archive, Check, Trash2 } from 'lucide-react';
import { useAdminDraft } from '../../hooks/useAdminDraft';
import { useSite } from '../../context/SiteContext';
import { api } from '../../services/api';
import type { GuestbookStatus } from '../../types/site';

export const AdminMessagesPage: React.FC = () => {
  const { db, adminToken, setAdminDb } = useAdminDraft();
  const { notify, refreshPublicSite } = useSite();
  const [filter, setFilter] = useState<'all' | GuestbookStatus>('all');

  if (!db) return null;

  const filtered = db.guestbook.filter((g) => (filter === 'all' ? true : g.status === filter));

  const updateStatus = async (id: string, status: GuestbookStatus) => {
    if (!adminToken) return;
    try {
      const updated = await api.updateGuestbookStatus(adminToken, id, status);
      setAdminDb(updated);
      await refreshPublicSite(false);
      notify(status === 'approved' ? 'تمت الموافقة ونشر الرسالة.' : 'تم تحديث حالة الرسالة.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'تعذر تحديث الحالة.', 'error');
    }
  };

  const removeMessage = async (id: string) => {
    if (!adminToken) return;
    try {
      const updated = await api.deleteGuestbookMessage(adminToken, id);
      setAdminDb(updated);
      await refreshPublicSite(false);
      notify('تم حذف الرسالة.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'تعذر الحذف.', 'error');
    }
  };

  const statusLabel: Record<GuestbookStatus, string> = {
    pending: 'بانتظار الموافقة',
    approved: 'منشورة للعامة',
    archived: 'مؤرشفة',
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">إدارة رسائل الزوار وسجل الزوار</h1>
        <p className="text-xs text-[#78716C] dark:text-[#A8A29E] mt-1">
          لا تظهر رسائل الزوار على الموقع العام إلا بعد موافقتك المباشرة عليها من هنا.
        </p>
      </div>

      <div className="flex flex-wrap gap-1.5 rounded-xl bg-[#ECEAE4] dark:bg-[#171614] p-1 w-fit">
        {[
          { id: 'all', label: `الكل (${db.guestbook.length})` },
          { id: 'pending', label: `بانتظار الموافقة (${db.guestbook.filter((g) => g.status === 'pending').length})` },
          { id: 'approved', label: `المعتمدة (${db.guestbook.filter((g) => g.status === 'approved').length})` },
          { id: 'archived', label: 'المؤرشفة' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setFilter(t.id as typeof filter)}
            className={`px-3.5 py-2 text-xs font-medium rounded-lg ${
              filter === t.id ? 'bg-white dark:bg-[#26241F] shadow-xs' : 'text-[#57534E]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-[#E2DFD7] dark:border-[#242320] bg-white dark:bg-[#141416] p-12 text-center text-sm text-[#78716C]">
          لا توجد رسائل في هذا التصنيف.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((msg) => (
            <div
              key={msg.id}
              className="rounded-xl border border-[#E2DFD7] dark:border-[#242320] bg-white dark:bg-[#141416] p-5 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm">
                  <strong>{msg.authorName}</strong>
                  {msg.authorLocation && <span className="text-xs text-[#8B6508]">· {msg.authorLocation}</span>}
                  <span className="text-xs text-[#78716C]">· {statusLabel[msg.status]}</span>
                </div>
                <span className="text-xs font-mono-num text-[#78716C]">{msg.createdAt.slice(0, 10)}</span>
              </div>

              <p className="text-sm leading-relaxed text-[#44403C] dark:text-[#D6D3CD]">{msg.message}</p>

              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#F3EFE6] dark:border-[#22201C]">
                {msg.status !== 'approved' && (
                  <button
                    type="button"
                    onClick={() => void updateStatus(msg.id, 'approved')}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-700"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>موافقة ونشر</span>
                  </button>
                )}
                {msg.status !== 'archived' && (
                  <button
                    type="button"
                    onClick={() => void updateStatus(msg.id, 'archived')}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2DFD7] px-3 py-1.5 text-xs font-medium"
                  >
                    <Archive className="w-3.5 h-3.5" />
                    <span>إخفاء / أرشفة</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => void removeMessage(msg.id)}
                  className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>حذف</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

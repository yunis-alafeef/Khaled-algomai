import React, { useMemo, useState } from 'react';
import { Ban, Check, Flag, MessageCircle, Pin, Search, ShieldCheck, Trash2 } from 'lucide-react';
import useSWR from 'swr';
import { useSite } from '../../context/SiteContext';
import { api } from '../../services/api';
import type { CommunityCommentStatus } from '../../types/site';

const filters: { id: 'all' | CommunityCommentStatus; label: string }[] = [
  { id: 'all', label: 'الكل' },
  { id: 'pending', label: 'قيد المراجعة' },
  { id: 'reported', label: 'البلاغات' },
  { id: 'approved', label: 'المنشورة' },
  { id: 'hidden', label: 'المخفية' },
];

export const AdminCommunityPage: React.FC = () => {
  const { adminToken, notify } = useSite();
  const [filter, setFilter] = useState<'all' | CommunityCommentStatus>('all');
  const [search, setSearch] = useState('');
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [reply, setReply] = useState('');
  const [banningId, setBanningId] = useState<string | null>(null);
  const [banReason, setBanReason] = useState('تعليقات متكررة أو مسيئة');
  const [busyId, setBusyId] = useState<string | null>(null);
  const { data, error, isLoading, mutate } = useSWR(
    adminToken ? 'admin-community-comments' : null,
    () => (adminToken ? api.fetchAdminCommunity(adminToken) : Promise.resolve(null)),
    { refreshInterval: 30_000, revalidateOnFocus: true },
  );

  const visibleComments = useMemo(() => {
    const comments = data?.comments || [];
    const query = search.trim().toLocaleLowerCase();
    return comments.filter((comment) => {
      const matchesFilter = filter === 'all'
        || (filter === 'reported' ? comment.reportCount > 0 : comment.status === filter);
      const matchesSearch = !query || `${comment.authorName} ${comment.body} ${comment.contentId}`.toLocaleLowerCase().includes(query);
      return matchesFilter && matchesSearch;
    });
  }, [data?.comments, filter, search]);

  const updateComment = async (id: string, patch: { status?: CommunityCommentStatus; isPinned?: boolean }) => {
    if (!adminToken) return;
    setBusyId(id);
    try {
      await api.moderateCommunityComment(adminToken, id, patch);
      await mutate();
      notify('تم تحديث التعليق.');
    } catch (actionError) {
      notify(actionError instanceof Error ? actionError.message : 'تعذر تحديث التعليق.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const sendReply = async (event: React.FormEvent<HTMLFormElement>, id: string) => {
    event.preventDefault();
    if (!adminToken || reply.trim().length < 3) return;
    setBusyId(id);
    try {
      await api.replyToCommunityComment(adminToken, id, reply);
      setReply('');
      setReplyingTo(null);
      await mutate();
      notify('تم نشر رد خالد على التعليق.');
    } catch (actionError) {
      notify(actionError instanceof Error ? actionError.message : 'تعذر إرسال الرد.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const deleteComment = async (id: string) => {
    if (!adminToken || !window.confirm('سيُحذف التعليق والردود التابعة له. هل تريد المتابعة؟')) return;
    setBusyId(id);
    try {
      await api.deleteCommunityComment(adminToken, id);
      await mutate();
      notify('تم حذف التعليق والردود المرتبطة به.');
    } catch (actionError) {
      notify(actionError instanceof Error ? actionError.message : 'تعذر حذف التعليق.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const banCommentAuthor = async (event: React.FormEvent<HTMLFormElement>, id: string) => {
    event.preventDefault();
    if (!adminToken || banReason.trim().length < 3) return;
    setBusyId(id);
    try {
      await api.banCommunityCommentAuthor(adminToken, id, banReason.trim());
      setBanningId(null);
      setBanReason('تعليقات متكررة أو مسيئة');
      await mutate();
      notify('تم حظر صاحب التعليق من إرسال تعليقات جديدة.');
    } catch (actionError) {
      notify(actionError instanceof Error ? actionError.message : 'تعذر حظر صاحب التعليق.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const removeBan = async (banId: string) => {
    if (!adminToken || !window.confirm('هل تريد إلغاء هذا الحظر؟')) return;
    setBusyId(banId);
    try {
      await api.removeCommunityBan(adminToken, banId);
      await mutate();
      notify('تم إلغاء الحظر.');
    } catch (actionError) {
      notify(actionError instanceof Error ? actionError.message : 'تعذر إلغاء الحظر.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const counts = data?.counts || { pending: 0, reported: 0, approved: 0, hidden: 0 };

  return (
    <section className="space-y-6" aria-labelledby="community-admin-title">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="site-kicker">Community Management</p>
          <h1 id="community-admin-title" className="mt-1 text-2xl font-semibold tracking-tight">إدارة المجتمع</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--muted)]">
            راجع التعليقات والبلاغات، أجب باسم خالد، وثبّت النقاشات التي تستحق الظهور.
          </p>
        </div>
        <label className="relative w-full sm:max-w-xs">
          <span className="sr-only">ابحث في التعليقات</span>
          <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="بحث بالاسم أو النص" className="admin-input pr-10" />
        </label>
      </header>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: 'بانتظار المراجعة', value: counts.pending },
          { label: 'تعليقات مبلّغ عنها', value: counts.reported },
          { label: 'منشورة', value: counts.approved },
          { label: 'مخفية', value: counts.hidden },
        ].map((item) => (
          <div key={item.label} className="admin-stat-card">
            <p className="text-xs text-[var(--muted)]">{item.label}</p>
            <p className="mt-2 font-serif-en text-3xl text-[var(--gold-ink)]">{item.value.toLocaleString('en-US')}</p>
          </div>
        ))}
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1" role="group" aria-label="تصفية التعليقات">
        {filters.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={filter === item.id}
            onClick={() => setFilter(item.id)}
            className={`admin-filter ${filter === item.id ? 'admin-filter--active' : ''}`}
          >
            {item.label}
            {item.id !== 'all' && <span>{counts[item.id]}</span>}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="grid gap-3" aria-busy="true"><div className="community-skeleton" /><div className="community-skeleton" /></div>
      ) : error ? (
        <p role="alert" className="admin-empty">تعذر تحميل التعليقات. تحقق من اتصال الخادم ثم أعد المحاولة.</p>
      ) : visibleComments.length === 0 ? (
        <p className="admin-empty">لا توجد تعليقات مطابقة لهذا التصنيف.</p>
      ) : (
        <div className="grid gap-3">
          {visibleComments.map((comment) => (
            <article key={comment.id} className="admin-community-card">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-semibold">{comment.authorName}</h2>
                    <span className="admin-status-pill">{comment.status === 'pending' ? 'بانتظار المراجعة' : comment.status === 'approved' ? 'منشور' : comment.status === 'hidden' ? 'مخفي' : 'مبلّغ عنه'}</span>
                    {comment.isPinned && <span className="admin-status-pill admin-status-pill--gold">مثبّت</span>}
                    {comment.reportCount > 0 && <span className="admin-status-pill admin-status-pill--warning"><Flag className="h-3 w-3" /> {comment.reportCount} بلاغ</span>}
                  </div>
                  <p className="mt-1 text-xs text-[var(--muted)]">
                    {comment.contentType === 'video' ? 'فيديو' : 'مقال'} · {comment.contentId} · {new Intl.DateTimeFormat('ar-SA', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(comment.createdAt))}
                  </p>
                </div>
                <button type="button" disabled={busyId === comment.id} onClick={() => void deleteComment(comment.id)} aria-label="حذف التعليق والردود" className="admin-icon-button admin-icon-button--danger">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>

              <p className="mt-4 whitespace-pre-wrap break-words text-sm leading-7 text-[var(--ink-soft)]">{comment.body}</p>

              <div className="mt-4 flex flex-wrap gap-2 border-t border-[var(--line)] pt-3">
                {comment.status !== 'approved' && (
                  <button type="button" disabled={busyId === comment.id} onClick={() => void updateComment(comment.id, { status: 'approved' })} className="admin-action-button admin-action-button--primary">
                    <Check className="h-3.5 w-3.5" /> موافقة ونشر
                  </button>
                )}
                {comment.status !== 'hidden' && (
                  <button type="button" disabled={busyId === comment.id} onClick={() => void updateComment(comment.id, { status: 'hidden' })} className="admin-action-button">
                    إخفاء
                  </button>
                )}
                <button type="button" disabled={busyId === comment.id} onClick={() => void updateComment(comment.id, { isPinned: !comment.isPinned })} className="admin-action-button">
                  <Pin className="h-3.5 w-3.5" /> {comment.isPinned ? 'إلغاء التثبيت' : 'تثبيت'}
                </button>
                {comment.isBanned ? (
                  <span className="admin-status-pill admin-status-pill--warning"><ShieldCheck className="h-3 w-3" /> صاحب الحساب محظور</span>
                ) : (
                  <button type="button" disabled={busyId === comment.id} onClick={() => { setBanningId(banningId === comment.id ? null : comment.id); setBanReason('تعليقات متكررة أو مسيئة'); }} className="admin-action-button admin-action-button--danger">
                    <Ban className="h-3.5 w-3.5" /> حظر صاحب التعليق
                  </button>
                )}
                <button type="button" onClick={() => { setReplyingTo(replyingTo === comment.id ? null : comment.id); setReply(''); }} className="admin-action-button">
                  <MessageCircle className="h-3.5 w-3.5" /> رد باسم خالد
                </button>
              </div>

              {banningId === comment.id && (
                <form onSubmit={(event) => void banCommentAuthor(event, comment.id)} className="mt-4 grid gap-3 rounded-xl border border-[var(--line)] bg-[var(--surface-muted)] p-3 sm:grid-cols-[1fr_auto] sm:items-end">
                  <label className="grid gap-1.5 text-xs font-medium">
                    سبب الحظر
                    <input value={banReason} onChange={(event) => setBanReason(event.target.value)} maxLength={200} minLength={3} required placeholder="مثال: تعليقات مسيئة أو متكررة" className="admin-input" />
                  </label>
                  <button type="submit" disabled={busyId === comment.id} className="admin-action-button admin-action-button--danger min-h-11 justify-center px-4">
                    {busyId === comment.id ? 'جارٍ الحظر...' : 'تأكيد الحظر'}
                  </button>
                </form>
              )}

              {replyingTo === comment.id && (
                <form onSubmit={(event) => void sendReply(event, comment.id)} className="mt-4 grid gap-3 rounded-xl bg-[var(--surface-muted)] p-3 sm:grid-cols-[1fr_auto] sm:items-end">
                  <label className="grid gap-1.5 text-xs font-medium">
                    رد خالد
                    <textarea value={reply} onChange={(event) => setReply(event.target.value)} rows={3} maxLength={1000} minLength={3} required placeholder="اكتب رداً محترماً وواضحاً..." className="admin-input min-h-20 resize-y" />
                  </label>
                  <button type="submit" disabled={busyId === comment.id} className="site-primary-button min-h-11 px-4 text-sm">
                    {busyId === comment.id ? 'جارٍ النشر...' : 'نشر الرد'}
                  </button>
                </form>
              )}
            </article>
          ))}
        </div>
      )}

      <section className="grid gap-4" aria-labelledby="community-bans-title">
        <header>
          <p className="site-kicker">Safety controls</p>
          <h2 id="community-bans-title" className="mt-1 text-xl font-semibold tracking-tight">قائمة الحظر</h2>
          <p className="mt-1 text-sm leading-6 text-[var(--muted)]">الحظر يمنع بصمة الزائر من إرسال تعليقات جديدة، ويمكن إلغاؤه في أي وقت.</p>
        </header>
        {(data?.bans || []).length === 0 ? (
          <p className="admin-empty">لا يوجد زوار محظورون حالياً.</p>
        ) : (
          <div className="grid gap-3">
            {(data?.bans || []).map((ban) => (
              <article key={ban.banId} className="admin-community-card flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-[var(--gold-ink)]" />
                    <h3 className="font-semibold">حساب محظور</h3>
                  </div>
                  <p className="mt-1 break-words text-sm text-[var(--ink-soft)]">{ban.reason}</p>
                  <p className="mt-1 text-xs text-[var(--muted)]">{new Intl.DateTimeFormat('ar-SA', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(ban.createdAt))}</p>
                </div>
                <button type="button" disabled={busyId === ban.banId} onClick={() => void removeBan(ban.banId)} className="admin-action-button min-h-10 justify-center">
                  {busyId === ban.banId ? 'جارٍ الإلغاء...' : 'إلغاء الحظر'}
                </button>
              </article>
            ))}
          </div>
        )}
      </section>
    </section>
  );
};

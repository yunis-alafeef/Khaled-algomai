import React, { useMemo, useState } from 'react';
import { Flag, Heart, MessageCircle, Pin, Send, UserRound, X } from 'lucide-react';
import useSWR from 'swr';
import { useSite } from '../../context/SiteContext';
import { api } from '../../services/api';
import type { CommunityComment, CommunityContentType } from '../../types/site';
import { SafeImage } from './SafeImage';

interface CommunityCommentsProps {
  contentType: CommunityContentType;
  contentId: string;
  heading?: string;
}

function formatCommentDate(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? ''
    : new Intl.DateTimeFormat('ar-SA', { dateStyle: 'medium' }).format(date);
}

export const CommunityComments: React.FC<CommunityCommentsProps> = ({ contentType, contentId, heading = 'الحوار' }) => {
  const { notify } = useSite();
  const { data, error, isLoading, mutate } = useSWR(
    `community:${contentType}:${contentId}`,
    () => api.fetchCommunity(contentType, contentId),
    { revalidateOnFocus: false },
  );
  const [authorName, setAuthorName] = useState('');
  const [body, setBody] = useState('');
  const [website, setWebsite] = useState('');
  const [replyTo, setReplyTo] = useState<CommunityComment | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [liking, setLiking] = useState(false);
  const [notice, setNotice] = useState('');
  const [reportingId, setReportingId] = useState<string | null>(null);

  const repliesByParent = useMemo(() => {
    const map = new Map<string, CommunityComment[]>();
    for (const comment of data?.comments || []) {
      if (!comment.parentId) continue;
      const replies = map.get(comment.parentId) || [];
      replies.push(comment);
      map.set(comment.parentId, replies);
    }
    return map;
  }, [data?.comments]);

  const roots = useMemo(() => {
    const ids = new Set((data?.comments || []).map((comment) => comment.id));
    return (data?.comments || []).filter((comment) => !comment.parentId || !ids.has(comment.parentId));
  }, [data?.comments]);

  const submitComment = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setNotice('');
    try {
      const result = await api.submitCommunityComment(contentType, contentId, {
        authorName,
        body,
        parentId: replyTo?.id,
        website,
      });
      setNotice(result.notice);
      setAuthorName('');
      setBody('');
      setWebsite('');
      setReplyTo(null);
      if (result.status === 'approved') await mutate();
    } catch (submitError) {
      notify(submitError instanceof Error ? submitError.message : 'تعذر إرسال التعليق.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const toggleLike = async () => {
    if (liking) return;
    setLiking(true);
    try {
      const result = await api.toggleCommunityLike(contentType, contentId);
      await mutate((current) => current ? { ...current, ...result } : current, false);
    } catch (likeError) {
      notify(likeError instanceof Error ? likeError.message : 'تعذر تسجيل الإعجاب.', 'error');
    } finally {
      setLiking(false);
    }
  };

  const reportComment = async (id: string) => {
    setReportingId(id);
    try {
      await api.reportCommunityComment(id);
      notify('وصل البلاغ إلى إدارة المجتمع.', 'success');
    } catch (reportError) {
      notify(reportError instanceof Error ? reportError.message : 'تعذر إرسال البلاغ.', 'error');
    } finally {
      setReportingId(null);
    }
  };

  const renderComment = (comment: CommunityComment, depth = 0): React.ReactNode => {
    const replies = repliesByParent.get(comment.id) || [];
    const initials = [...comment.authorName.trim()][0] || 'ز';
    return (
      <article key={comment.id} className={`community-comment ${comment.isPinned ? 'community-comment--pinned' : ''}`}>
        <div className="flex items-start gap-3">
          <div className="community-avatar" aria-hidden="true">
            {comment.avatarUrl ? (
              <SafeImage src={comment.avatarUrl} alt="" className="h-full w-full object-cover" />
            ) : (
              <span>{initials}</span>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <strong className="text-sm text-[var(--ink)]">{comment.authorName}</strong>
              {comment.isPinned && (
                <span className="inline-flex items-center gap-1 text-[10px] text-[var(--gold-ink)]">
                  <Pin className="h-3 w-3" /> تعليق مميز
                </span>
              )}
              <time className="text-[11px] text-[var(--muted)]" dateTime={comment.createdAt}>
                {formatCommentDate(comment.createdAt)}
              </time>
            </div>
            <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-7 text-[var(--ink-soft)]">{comment.body}</p>
            <div className="mt-2 flex flex-wrap items-center gap-3">
              {depth < 3 && (
                <button
                  type="button"
                  onClick={() => {
                    setReplyTo(comment);
                    setNotice('');
                  }}
                  className="community-text-button"
                >
                  <MessageCircle className="h-3.5 w-3.5" /> رد
                </button>
              )}
              <button
                type="button"
                disabled={reportingId === comment.id}
                onClick={() => void reportComment(comment.id)}
                className="community-text-button community-text-button--muted"
              >
                <Flag className="h-3.5 w-3.5" /> {reportingId === comment.id ? 'جارٍ الإرسال' : 'إبلاغ'}
              </button>
            </div>
          </div>
        </div>
        {replies.length > 0 && (
          <div className="community-replies" aria-label={`الردود على ${comment.authorName}`}>
            {replies.map((reply) => renderComment(reply, depth + 1))}
          </div>
        )}
      </article>
    );
  };

  return (
    <section className="community-panel" aria-labelledby={`community-heading-${contentType}-${contentId}`}>
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--line)] pb-4">
        <div>
          <p className="site-kicker">مساحة للحوار</p>
          <h2 id={`community-heading-${contentType}-${contentId}`} className="mt-1 text-xl font-semibold tracking-tight text-[var(--ink)]">
            {heading}
          </h2>
          <p className="mt-1 text-xs text-[var(--muted)]">نقاش هادئ، محترم، ومرتبط بالمحتوى.</p>
        </div>
        <button
          type="button"
          onClick={() => void toggleLike()}
          disabled={liking}
          aria-pressed={Boolean(data?.liked)}
          className={`community-like ${data?.liked ? 'community-like--active' : ''}`}
        >
          <Heart className={`h-4 w-4 ${data?.liked ? 'fill-current' : ''}`} />
          <span>{data?.likeCount ?? 0}</span>
          <span className="sr-only">إعجاب بالمحتوى</span>
        </button>
      </div>

      <form onSubmit={(event) => void submitComment(event)} className="community-composer">
        {replyTo && (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-[var(--line)] bg-[var(--surface-muted)] px-3 py-2 text-xs">
            <span>الرد على <strong>{replyTo.authorName}</strong></span>
            <button type="button" onClick={() => setReplyTo(null)} aria-label="إلغاء الرد" className="rounded p-1 hover:bg-black/5 dark:hover:bg-white/10">
              <X className="h-4 w-4" />
            </button>
          </div>
        )}
        <div className="grid gap-3 sm:grid-cols-[minmax(140px,0.35fr)_1fr]">
          <label className="grid gap-1.5 text-xs font-medium text-[var(--ink-soft)]">
            الاسم
            <input
              value={authorName}
              onChange={(event) => setAuthorName(event.target.value)}
              required
              minLength={2}
              maxLength={80}
              autoComplete="name"
              placeholder="اسمك الكريم"
              className="community-input"
            />
          </label>
          <label className="grid gap-1.5 text-xs font-medium text-[var(--ink-soft)]">
            تعليقك
            <textarea
              value={body}
              onChange={(event) => setBody(event.target.value)}
              required
              minLength={3}
              maxLength={1000}
              rows={3}
              placeholder="أضف رأيك أو اطرح سؤالاً..."
              className="community-input min-h-24 resize-y"
            />
          </label>
        </div>
        <label className="community-honeypot" aria-hidden="true">
          Website
          <input tabIndex={-1} autoComplete="off" value={website} onChange={(event) => setWebsite(event.target.value)} />
        </label>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p role="status" aria-live="polite" className="text-xs leading-5 text-[var(--muted)]">
            {notice || 'شارك باحترام؛ تخضع المشاركة لقواعد إدارة المجتمع.'}
          </p>
          <button type="submit" disabled={submitting} className="site-primary-button min-h-11 px-4 text-sm">
            <Send className="h-4 w-4" />
            {submitting ? 'جارٍ الإرسال...' : replyTo ? 'إرسال الرد' : 'إرسال التعليق'}
          </button>
        </div>
      </form>

      <div className="mt-5">
        {isLoading ? (
          <div className="grid gap-4" aria-label="جارٍ تحميل التعليقات" aria-busy="true">
            <div className="community-skeleton" />
            <div className="community-skeleton community-skeleton--short" />
          </div>
        ) : error ? (
          <p role="status" className="rounded-xl border border-[var(--line)] bg-[var(--surface-muted)] p-4 text-sm text-[var(--muted)]">
            تعذر تحميل النقاش حالياً. يمكنك المحاولة مجدداً بعد قليل.
          </p>
        ) : roots.length === 0 ? (
          <div className="community-empty">
            <UserRound className="h-5 w-5 text-[var(--gold-ink)]" />
            <p className="text-sm font-medium text-[var(--ink)]">ابدأ الحوار</p>
            <p className="text-xs text-[var(--muted)]">لا توجد تعليقات منشورة حتى الآن.</p>
          </div>
        ) : (
          <div className="grid gap-4">{roots.map((comment) => renderComment(comment))}</div>
        )}
      </div>
    </section>
  );
};

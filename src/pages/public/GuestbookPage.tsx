import React, { useState } from 'react';
import { MessageSquare, Send } from 'lucide-react';
import { useSite } from '../../context/SiteContext';
import { api } from '../../services/api';
import { Reveal } from '../../components/common/Reveal';

export const GuestbookPage: React.FC = () => {
  const { content, guestbook, loading, notify } = useSite();
  const [authorName, setAuthorName] = useState('');
  const [authorLocation, setAuthorLocation] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedNotice, setSubmittedNotice] = useState<string | null>(null);

  if (loading || !content) {
    return <div className="mx-auto max-w-4xl px-5 py-16 text-center text-sm text-[#78716C]">جاري التحميل...</div>;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authorName.trim() || !message.trim()) {
      notify('يرجى إدخال الاسم والرسالة.', 'error');
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.submitGuestbook({
        authorName,
        authorLocation,
        message,
      });
      setSubmittedNotice(res.notice);
      setAuthorName('');
      setAuthorLocation('');
      setMessage('');
      notify('تم إرسال رسالتك للمراجعة.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'تعذر إرسال الرسالة.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="py-10 sm:py-14">
      <div className="mx-auto max-w-5xl px-5 sm:px-6 space-y-12">
        <Reveal>
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-semibold text-[#8B6508] dark:text-[#D4AF37]">سجل الزوار · Guestbook</p>
            <h1 className="text-3xl sm:text-4xl font-bold">اترك أثراً أو رسالة لخالد</h1>
            <p className="text-sm sm:text-base text-[#57534E] dark:text-[#A8A29E]">
              مساحة دافئة لكلمات الزوار والأصدقاء. تُنشر الرسائل هنا بعد مراجعتها والموافقة عليها من لوحة التحكم.
            </p>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Submission Form */}
          <div className="lg:col-span-5">
            <div
              className="border border-[#E5DEC9] dark:border-[#2A261E] bg-white dark:bg-[#141416] p-6 space-y-5"
              style={{ borderRadius: 'var(--card-radius, 16px)' }}
            >
              <div className="flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-[#B8860B] dark:text-[#D4AF37]" />
                <h2 className="text-lg font-bold">إضافة رسالة جديدة</h2>
              </div>

              {!content.settings.enableGuestbook ? (
                <p className="text-sm text-[#78716C]">تم إيقاف استقبال الرسائل الجديدة مؤقتاً.</p>
              ) : (
                <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
                  <div className="space-y-1.5">
                    <label htmlFor="gb-name" className="block text-xs font-medium text-[#57534E] dark:text-[#D6D3CD]">
                      الاسم الكريم *
                    </label>
                    <input
                      id="gb-name"
                      type="text"
                      required
                      maxLength={80}
                      value={authorName}
                      onChange={(e) => setAuthorName(e.target.value)}
                      placeholder="مثال: محمد العبدالله"
                      className="w-full rounded-xl border border-[#E5DEC9] dark:border-[#2E2A22] bg-[#FAF8F4] dark:bg-[#1A1916] px-4 py-2.5 text-sm outline-none focus:border-[#B8860B] min-h-[44px]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="gb-city" className="block text-xs font-medium text-[#57534E] dark:text-[#D6D3CD]">
                      المدينة / البلد (اختياري)
                    </label>
                    <input
                      id="gb-city"
                      type="text"
                      maxLength={60}
                      value={authorLocation}
                      onChange={(e) => setAuthorLocation(e.target.value)}
                      placeholder="مثال: الرياض"
                      className="w-full rounded-xl border border-[#E5DEC9] dark:border-[#2E2A22] bg-[#FAF8F4] dark:bg-[#1A1916] px-4 py-2.5 text-sm outline-none focus:border-[#B8860B] min-h-[44px]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="gb-msg" className="block text-xs font-medium text-[#57534E] dark:text-[#D6D3CD]">
                      رسالتك *
                    </label>
                    <textarea
                      id="gb-msg"
                      required
                      rows={4}
                      maxLength={800}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="اكتب كلمتك هنا..."
                      className="w-full rounded-xl border border-[#E5DEC9] dark:border-[#2E2A22] bg-[#FAF8F4] dark:bg-[#1A1916] px-4 py-3 text-sm outline-none focus:border-[#B8860B]"
                    />
                  </div>

                  {submittedNotice && (
                    <div className="rounded-xl border border-emerald-200 dark:border-emerald-900/50 bg-emerald-50 dark:bg-emerald-950/40 p-3 text-xs text-emerald-800 dark:text-emerald-300">
                      {submittedNotice}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#141414] dark:bg-[#D4AF37] px-5 py-3 text-sm font-semibold text-white dark:text-[#141414] disabled:opacity-60 min-h-[46px]"
                  >
                    <Send className="w-4 h-4" />
                    <span>{submitting ? 'جاري الإرسال...' : 'إرسال الرسالة'}</span>
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* Approved Messages */}
          <div className="lg:col-span-7 space-y-4">
            <h2 className="text-lg font-bold">رسائل الزوار المعتمدة ({guestbook.length})</h2>
            {guestbook.length === 0 ? (
              <div className="rounded-2xl border border-[#E5DEC9] dark:border-[#2E2A22] bg-white dark:bg-[#141416] p-10 text-center text-sm text-[#78716C]">
                لا توجد رسائل منشورة بعد. كن أول من يترك رسالة جميلة!
              </div>
            ) : (
              <div className="space-y-4">
                {guestbook.map((item) => (
                  <div
                    key={item.id}
                    className="border border-[#E5DEC9] dark:border-[#2A261E] bg-white dark:bg-[#141416] p-5 space-y-2.5"
                    style={{ borderRadius: 'var(--card-radius, 14px)' }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-sm">
                        <strong className="text-[#141414] dark:text-[#F5F2EB]">{item.authorName}</strong>
                        {item.authorLocation && (
                          <>
                            <span aria-hidden="true" className="text-[#78716C]">·</span>
                            <span className="text-xs text-[#8B6508] dark:text-[#D4AF37]">{item.authorLocation}</span>
                          </>
                        )}
                      </div>
                      <span className="text-xs font-mono-num text-[#78716C] dark:text-[#A8A29E]">
                        {item.createdAt.slice(0, 10)}
                      </span>
                    </div>
                    <p className="text-sm leading-relaxed text-[#44403C] dark:text-[#D6D3CD]">{item.message}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

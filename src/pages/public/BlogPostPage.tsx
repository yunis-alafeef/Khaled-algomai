import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, Copy, Share2 } from 'lucide-react';
import { useSite } from '../../context/SiteContext';
import { SafeImage } from '../../components/common/SafeImage';
import { Reveal } from '../../components/common/Reveal';
import { CommunityComments } from '../../components/common/CommunityComments';

export const BlogPostPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { content, loading, notify } = useSite();

  if (loading || !content) {
    return <div className="mx-auto max-w-3xl px-5 py-16 text-center text-sm text-[#78716C]">جاري التحميل...</div>;
  }

  const post = content.blogPosts.find((p) => p.slug === slug && p.published);

  if (!post) {
    return (
      <div className="mx-auto max-w-xl px-5 py-24 text-center space-y-4">
        <h1 className="text-2xl font-bold">المقال غير موجود</h1>
        <p className="text-sm text-[#57534E] dark:text-[#A8A29E]">قد يكون المقال تم نقله أو حذفه.</p>
        <Link
          to="/blog"
          className="inline-flex items-center gap-2 rounded-xl bg-[#141414] dark:bg-[#D4AF37] px-5 py-2.5 text-sm font-medium text-white dark:text-[#141414]"
        >
          <ArrowRight className="w-4 h-4" />
          <span>العودة إلى المدونة</span>
        </Link>
      </div>
    );
  }

  const related = content.blogPosts
    .filter((p) => p.published && p.id !== post.id)
    .slice(0, 2);

  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';

  const copyArticleLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      notify('تم نسخ رابط المقال للمشاركة.');
    } catch {
      notify('تعذر نسخ الرابط.', 'error');
    }
  };

  const shareWhatsApp = () => {
    window.open(
      `https://wa.me/?text=${encodeURIComponent(`${post.title}\n${shareUrl}`)}`,
      '_blank',
      'noopener,noreferrer',
    );
  };

  return (
    <article className="py-10 sm:py-14">
      <div className="mx-auto max-w-3xl px-5 sm:px-6 space-y-8">
        <Reveal>
          <div className="space-y-4">
            <Link
              to="/blog"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8B6508] dark:text-[#D4AF37] hover:underline"
            >
              <ArrowRight className="w-3.5 h-3.5" />
              <span>العودة إلى المدونة</span>
            </Link>

            <div className="flex flex-wrap items-center gap-2 text-xs text-[#78716C] dark:text-[#A8A29E]">
              <span className="font-semibold text-[#8B6508] dark:text-[#D4AF37]">{post.category}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-num">{post.publishedAt}</span>
              <span aria-hidden="true">·</span>
              <span>{post.readTimeMinutes} دقائق قراءة</span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-bold leading-snug text-balance">{post.title}</h1>
            <p className="text-base sm:text-lg leading-relaxed text-[#57534E] dark:text-[#D6D3CD]">{post.excerpt}</p>
          </div>
        </Reveal>

        <div
          className="overflow-hidden border border-[#E5DEC9] dark:border-[#2E2A22] aspect-[16/10]"
          style={{ borderRadius: 'var(--card-radius, 16px)' }}
        >
          <SafeImage src={post.coverUrl} alt={post.title} className="h-full w-full object-cover" />
        </div>

        <div className="space-y-5 text-base sm:text-[17px] leading-[1.9] text-[#292524] dark:text-[#E7E5E4]">
          {post.content.split(/\n\s*\n/).map((para, i) => (
            <p key={i}>{para}</p>
          ))}
        </div>

        {/* Share Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-y border-[#E5DEC9] dark:border-[#25221B] py-5">
          <div>
            <p className="text-sm font-bold">{content.profile.nameAr}</p>
            <p className="text-xs text-[#78716C] dark:text-[#A8A29E]">شارك المقال مع من يهمه الأمر</p>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={shareWhatsApp}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5DEC9] dark:border-[#2E2A22] bg-white dark:bg-[#171614] px-4 py-2 text-xs font-medium hover:border-[#C59B27] min-h-[40px]"
            >
              <Share2 className="w-3.5 h-3.5 text-[#8B6508] dark:text-[#D4AF37]" />
              <span>واتساب</span>
            </button>
            <button
              type="button"
              onClick={() => void copyArticleLink()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5DEC9] dark:border-[#2E2A22] bg-white dark:bg-[#171614] px-4 py-2 text-xs font-medium hover:border-[#C59B27] min-h-[40px]"
            >
              <Copy className="w-3.5 h-3.5 text-[#8B6508] dark:text-[#D4AF37]" />
              <span>نسخ الرابط</span>
            </button>
          </div>
        </div>

        <CommunityComments contentType="article" contentId={post.id} heading="التعليقات حول المقال" />

        {/* Related Articles */}
        {related.length > 0 && (
          <div className="space-y-4 pt-4">
            <h2 className="text-xl font-bold">مقالات ذات صلة</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {related.map((item) => (
                <Link
                  key={item.id}
                  to={`/blog/${item.slug}`}
                  className="group border border-[#E5DEC9] dark:border-[#2A261E] bg-white dark:bg-[#141416] p-4 hover:border-[#B8860B] transition-colors space-y-2"
                  style={{ borderRadius: 'var(--card-radius, 14px)' }}
                >
                  <p className="text-xs text-[#8B6508] dark:text-[#D4AF37]">
                    {item.category} · {item.publishedAt}
                  </p>
                  <h3 className="font-bold text-base group-hover:text-[#8B6508] dark:group-hover:text-[#D4AF37] line-clamp-2">
                    {item.title}
                  </h3>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </article>
  );
};

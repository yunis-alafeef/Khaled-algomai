import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Search } from 'lucide-react';
import { useSite } from '../../context/SiteContext';
import { SafeImage } from '../../components/common/SafeImage';
import { Reveal } from '../../components/common/Reveal';

export const BlogPage: React.FC = () => {
  const { content, loading } = useSite();
  const [selectedCategory, setSelectedCategory] = useState('الكل');
  const [query, setQuery] = useState('');

  const posts = useMemo(() => {
    if (!content) return [];
    return content.blogPosts.filter((p) => p.published);
  }, [content]);

  const categories = useMemo(() => {
    return ['الكل', ...Array.from(new Set(posts.map((p) => p.category)))];
  }, [posts]);

  const filtered = useMemo(() => {
    return posts.filter((p) => {
      const catMatch = selectedCategory === 'الكل' || p.category === selectedCategory;
      const q = query.trim().toLowerCase();
      const textMatch =
        !q || p.title.toLowerCase().includes(q) || p.excerpt.toLowerCase().includes(q) || p.category.toLowerCase().includes(q);
      return catMatch && textMatch;
    });
  }, [posts, selectedCategory, query]);

  if (loading || !content) {
    return <div className="mx-auto max-w-6xl px-5 py-16 text-center text-sm text-[#78716C]">جاري التحميل...</div>;
  }

  return (
    <div className="py-10 sm:py-14">
      <div className="mx-auto max-w-6xl px-5 sm:px-6 space-y-10">
        <Reveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-semibold text-[#8B6508] dark:text-[#D4AF37]">المدونة · My Blog</p>
              <h1 className="text-3xl sm:text-4xl font-bold">مقالات وتأملات شخصية</h1>
              <p className="text-sm sm:text-base text-[#57534E] dark:text-[#A8A29E]">
                تدوينات حول الهوية الرقمية، الإبداع البصري، وتجارب الحياة اليومية.
              </p>
            </div>

            <div className="relative w-full md:w-72">
              <Search className="w-4 h-4 text-[#78716C] absolute right-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="ابحث في المقالات..."
                className="w-full rounded-xl border border-[#E5DEC9] dark:border-[#2E2A22] bg-white dark:bg-[#141416] pr-10 pl-4 py-2.5 text-sm outline-none focus:border-[#B8860B] min-h-[44px]"
              />
            </div>
          </div>
        </Reveal>

        <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-[#EFE9DA]/70 dark:bg-[#191815] p-1 w-fit max-w-full overflow-x-auto">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap min-h-[38px] ${
                selectedCategory === cat
                  ? 'bg-white dark:bg-[#26241F] text-[#141414] dark:text-white shadow-xs'
                  : 'text-[#57534E] dark:text-[#A8A29E]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-[#E5DEC9] dark:border-[#2E2A22] bg-white dark:bg-[#141416] p-12 text-center text-sm text-[#78716C]">
            لم يتم العثور على مقالات مطابقة لبحثك.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((post, idx) => (
              <Reveal key={post.id} delay={idx * 0.04}>
                <Link
                  to={`/blog/${post.slug}`}
                  className="group flex flex-col border border-[#E5DEC9] dark:border-[#2A261E] bg-white dark:bg-[#141416] overflow-hidden hover:border-[#B8860B] transition-colors h-full"
                  style={{ borderRadius: 'var(--card-radius, 14px)' }}
                >
                  <div className="aspect-[4/3] overflow-hidden bg-[#F3EFE6] dark:bg-[#1E1C18]">
                    <SafeImage
                      src={post.coverUrl}
                      alt={post.title}
                      loading="lazy"
                      className="h-full w-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    />
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-xs text-[#78716C] dark:text-[#A8A29E]">
                        <span className="text-[#8B6508] dark:text-[#D4AF37] font-medium">{post.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-num">{post.publishedAt}</span>
                        <span aria-hidden="true">·</span>
                        <span>{post.readTimeMinutes} دقائق</span>
                      </div>
                      <h2 className="text-lg font-bold leading-snug group-hover:text-[#8B6508] dark:group-hover:text-[#D4AF37] transition-colors">
                        {post.title}
                      </h2>
                      <p className="text-sm leading-relaxed text-[#57534E] dark:text-[#A8A29E] line-clamp-3">
                        {post.excerpt}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8B6508] dark:text-[#D4AF37]">
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>قراءة المقال</span>
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Play, Share2, X } from 'lucide-react';
import { useSite } from '../../context/SiteContext';
import { api } from '../../services/api';
import type { VideoItem } from '../../types/site';
import { SafeImage } from '../../components/common/SafeImage';
import { VideoEmbed } from '../../components/common/VideoEmbed';
import { Reveal } from '../../components/common/Reveal';

export const VideosPage: React.FC = () => {
  const { content, loading, notify } = useSite();
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedCategory, setSelectedCategory] = useState<string>('الكل');
  const [activeVideo, setActiveVideo] = useState<VideoItem | null>(null);

  const videos = useMemo(() => {
    if (!content) return [];
    return [...content.videos].sort((a, b) => Number(b.featured) - Number(a.featured) || a.order - b.order);
  }, [content]);

  const categories = useMemo(() => {
    const cats = Array.from(new Set(videos.map((v) => v.category)));
    return ['الكل', ...cats];
  }, [videos]);

  const filteredVideos = useMemo(() => {
    if (selectedCategory === 'الكل') return videos;
    return videos.filter((v) => v.category === selectedCategory);
  }, [videos, selectedCategory]);

  // Support direct independent video URL: /videos?v=vid-1
  useEffect(() => {
    const vParam = searchParams.get('v');
    if (vParam && videos.length > 0) {
      const found = videos.find((v) => v.id === vParam);
      if (found) {
        setActiveVideo(found);
      }
    }
  }, [searchParams, videos]);

  const handleOpenVideo = (vid: VideoItem) => {
    setActiveVideo(vid);
    setSearchParams({ v: vid.id });
    void api.recordVideoView(vid.id);
  };

  const handleCloseVideo = () => {
    setActiveVideo(null);
    setSearchParams({});
  };

  const handleShareVideo = async (vid: VideoItem) => {
    const shareUrl = `${window.location.origin}/videos?v=${encodeURIComponent(vid.id)}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      notify('تم نسخ رابط الفيديو المستقل للمشاركة.');
    } catch {
      notify('تعذر نسخ الرابط.', 'error');
    }
  };

  if (loading || !content) {
    return <div className="mx-auto max-w-6xl px-5 py-16 text-center text-sm text-[#78716C]">جاري التحميل...</div>;
  }

  return (
    <div className="py-10 sm:py-14">
      <div className="mx-auto max-w-6xl px-5 sm:px-6 space-y-10">
        <Reveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-semibold text-[#8B6508] dark:text-[#D4AF37]">المرئيات · Featured Videos</p>
              <h1 className="text-3xl sm:text-4xl font-bold">مكتبة الفيديوهات المختارة</h1>
              <p className="text-sm sm:text-base text-[#57534E] dark:text-[#A8A29E]">
                أعمال مرئية، أفلام قصيرة، ومقاطع من الكواليس والرحلات قابلة للمشاهدة والمشاركة المباشرة.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-[#EFE9DA]/70 dark:bg-[#191815] p-1">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap min-h-[38px] ${
                    selectedCategory === cat
                      ? 'bg-white dark:bg-[#26241F] text-[#141414] dark:text-white shadow-xs'
                      : 'text-[#57534E] dark:text-[#A8A29E] hover:text-[#141414] dark:hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </Reveal>

        {filteredVideos.length === 0 ? (
          <div className="rounded-2xl border border-[#E5DEC9] dark:border-[#2E2A22] bg-white dark:bg-[#141416] p-12 text-center text-sm text-[#78716C]">
            لا توجد فيديوهات في هذا التصنيف حالياً.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredVideos.map((vid, idx) => (
              <Reveal key={vid.id} delay={idx * 0.04}>
                <article
                  className="flex flex-col border border-[#E5DEC9] dark:border-[#2A261E] bg-white dark:bg-[#141416] overflow-hidden h-full"
                  style={{ borderRadius: 'var(--card-radius, 14px)' }}
                >
                  <button
                    type="button"
                    onClick={() => handleOpenVideo(vid)}
                    className="group relative aspect-video w-full overflow-hidden bg-[#141414] text-right"
                  >
                    <SafeImage
                      src={vid.coverUrl}
                      alt={vid.title}
                      className="h-full w-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
                    <div className="absolute bottom-3 right-3 flex h-11 w-11 items-center justify-center rounded-full bg-[#C59B27] text-white shadow-md">
                      <Play className="w-4 h-4 fill-current" />
                    </div>
                    <span className="absolute bottom-3 left-3 font-mono-num text-xs text-white/90 bg-black/55 px-2 py-0.5 rounded">
                      {vid.duration}
                    </span>
                  </button>

                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-xs text-[#78716C] dark:text-[#A8A29E]">
                        <span className="text-[#8B6508] dark:text-[#D4AF37] font-medium">{vid.category}</span>
                        {vid.featured && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-[#B8860B] dark:text-[#D4AF37]">مميز</span>
                          </>
                        )}
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-num">{vid.publishedAt}</span>
                      </div>

                      <h2 className="text-lg font-bold leading-snug">{vid.title}</h2>
                      <p className="text-sm leading-relaxed text-[#57534E] dark:text-[#A8A29E] line-clamp-3">
                        {vid.description}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#F3EFE6] dark:border-[#22201C]">
                      <button
                        type="button"
                        onClick={() => handleOpenVideo(vid)}
                        className="inline-flex items-center gap-2 rounded-xl bg-[#141414] dark:bg-[#D4AF37] px-4 py-2 text-xs font-semibold text-white dark:text-[#141414] min-h-[40px]"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>مشاهدة</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => void handleShareVideo(vid)}
                        aria-label="مشاركة رابط الفيديو"
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5DEC9] dark:border-[#2E2A22] px-3 py-2 text-xs font-medium hover:border-[#C59B27] min-h-[40px]"
                      >
                        <Share2 className="w-3.5 h-3.5 text-[#8B6508] dark:text-[#D4AF37]" />
                        <span>مشاركة</span>
                      </button>
                    </div>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        )}
      </div>

      {activeVideo && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          onClick={handleCloseVideo}
        >
          <div
            className="w-full max-w-3xl rounded-2xl border border-[#E5DEC9] dark:border-[#2E2A22] bg-white dark:bg-[#141416] p-4 sm:p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs text-[#8B6508] dark:text-[#D4AF37]">
                  {activeVideo.category} · {activeVideo.publishedAt}
                </p>
                <h3 className="text-lg font-bold mt-1">{activeVideo.title}</h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void handleShareVideo(activeVideo)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5DEC9] dark:border-[#2E2A22] px-3 py-2 text-xs font-medium min-h-[40px]"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>نسخ الرابط</span>
                </button>
                <button
                  type="button"
                  onClick={handleCloseVideo}
                  aria-label="إغلاق"
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E5DEC9] dark:border-[#2E2A22]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <VideoEmbed
              url={activeVideo.url}
              title={activeVideo.title}
              coverUrl={activeVideo.coverUrl}
              embeddable={activeVideo.embeddable}
            />

            <p className="text-sm leading-relaxed text-[#57534E] dark:text-[#A8A29E]">{activeVideo.description}</p>
          </div>
        </div>
      )}
    </div>
  );
};

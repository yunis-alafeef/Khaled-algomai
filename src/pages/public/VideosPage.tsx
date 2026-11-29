import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowLeft, Film, Play, Share2, X } from 'lucide-react';
import { useSite } from '../../context/SiteContext';
import { api } from '../../services/api';
import type { VideoItem } from '../../types/site';
import { SafeImage } from '../../components/common/SafeImage';
import { VideoEmbed } from '../../components/common/VideoEmbed';
import { Reveal } from '../../components/common/Reveal';
import { CommunityComments } from '../../components/common/CommunityComments';

function getPlatformLabel(video: VideoItem): string {
  if (video.platform?.trim()) return video.platform.trim();
  try {
    const hostname = new URL(video.url).hostname.replace(/^www\./, '');
    if (hostname.includes('youtube')) return 'YouTube';
    if (hostname.includes('vimeo')) return 'Vimeo';
    if (hostname.includes('tiktok')) return 'TikTok';
    if (hostname.includes('instagram')) return 'Instagram';
    return hostname;
  } catch {
    return 'Khaled Studio';
  }
}

export const VideosPage: React.FC = () => {
  const { content, loading, notify } = useSite();
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedCategory, setSelectedCategory] = useState('الكل');
  const [activeVideo, setActiveVideo] = useState<VideoItem | null>(null);

  const videos = useMemo(() => {
    if (!content) return [];
    return [...content.videos].sort((a, b) => Number(b.featured) - Number(a.featured) || a.order - b.order);
  }, [content]);

  const categories = useMemo(() => ['الكل', ...Array.from(new Set(videos.map((video) => video.category)))], [videos]);

  const filteredVideos = useMemo(() => {
    if (selectedCategory === 'الكل') return videos;
    return videos.filter((video) => video.category === selectedCategory);
  }, [videos, selectedCategory]);

  useEffect(() => {
    const videoId = searchParams.get('v');
    if (!videoId || videos.length === 0) return;
    setActiveVideo(videos.find((video) => video.id === videoId) || null);
  }, [searchParams, videos]);

  useEffect(() => {
    if (!activeVideo) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeVideo();
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => {
      window.removeEventListener('keydown', closeOnEscape);
      document.body.style.overflow = previousOverflow;
    };
  }, [activeVideo]);

  const openVideo = (video: VideoItem) => {
    setActiveVideo(video);
    setSearchParams({ v: video.id });
    void api.recordVideoView(video.id);
  };

  const closeVideo = () => {
    setActiveVideo(null);
    setSearchParams({});
  };

  const shareVideo = async (video: VideoItem) => {
    const shareUrl = `${window.location.origin}/videos?v=${encodeURIComponent(video.id)}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      notify('تم نسخ رابط الفيديو للمشاركة.');
    } catch {
      notify('تعذر نسخ الرابط.', 'error');
    }
  };

  if (loading || !content) {
    return <div className="page-frame py-16 text-center text-sm text-[var(--muted)]">جارٍ تجهيز المكتبة المرئية...</div>;
  }

  const reels = filteredVideos.filter((video) => video.format === 'reel');
  const standardVideos = filteredVideos.filter((video) => video.format !== 'reel');

  return (
    <div className="py-10 sm:py-14">
      <div className="page-frame">
        <Reveal>
          <header className="videos-hero">
            <div>
              <p className="site-kicker">Moving image · Reels & Films</p>
              <h1 className="mt-3 max-w-3xl text-balance text-3xl font-semibold tracking-tight sm:text-5xl">مكتبة المرئيات</h1>
              <p className="mt-3 max-w-2xl text-sm leading-7 text-[var(--muted)] sm:text-base">
                مقاطع عمودية وأفلام قصيرة من الرحلات، خلف العدسة، وتفاصيل الضوء والعمارة.
              </p>
            </div>
            <span className="videos-hero__index font-serif-en">01 / {String(videos.length).padStart(2, '0')}</span>
          </header>
        </Reveal>

        <div className="mt-8 flex gap-2 overflow-x-auto pb-2" role="group" aria-label="تصنيفات الفيديوهات">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              aria-pressed={selectedCategory === category}
              onClick={() => setSelectedCategory(category)}
              className={`video-filter ${selectedCategory === category ? 'video-filter--active' : ''}`}
            >
              {category}
            </button>
          ))}
        </div>

        {filteredVideos.length === 0 ? (
          <div className="admin-empty mt-8">
            <Film className="h-6 w-6 text-[var(--gold-ink)]" />
            <p className="text-sm font-medium">لا توجد أعمال مرئية في هذا التصنيف حالياً.</p>
          </div>
        ) : (
          <div className="mt-8 grid gap-10">
            {reels.length > 0 && (
              <section aria-labelledby="reels-title">
                <div className="mb-4 flex items-end justify-between gap-4">
                  <div>
                    <p className="site-kicker">Short form · 9:16</p>
                    <h2 id="reels-title" className="mt-1 text-xl font-semibold">Reels ومقاطع عمودية</h2>
                  </div>
                  <span className="text-xs text-[var(--muted)]">{reels.length} مقاطع</span>
                </div>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
                  {reels.map((video, index) => (
                    <Reveal key={video.id} delay={index * 0.035}>
                      <article className="reel-library-card">
                        <button type="button" onClick={() => openVideo(video)} className="reel-library-card__poster">
                          <SafeImage src={video.coverUrl} alt={video.title} className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 hover:scale-105" />
                          <span className="reel-card__shade" />
                          <span className="reel-card__play"><Play className="h-4 w-4 fill-current" /></span>
                          <span className="reel-card__content">
                            <span className="flex items-center justify-between gap-2 text-[10px] text-white/80">
                              <span>{getPlatformLabel(video)}</span><span>{video.duration}</span>
                            </span>
                            <span className="line-clamp-2 text-sm font-semibold leading-5">{video.title}</span>
                            <span className="text-[10px] text-white/70">{video.views.toLocaleString('en-US')} مشاهدة</span>
                          </span>
                        </button>
                        <button type="button" onClick={() => void shareVideo(video)} className="reel-library-card__share" aria-label={`مشاركة ${video.title}`}>
                          <Share2 className="h-3.5 w-3.5" /> مشاركة
                        </button>
                      </article>
                    </Reveal>
                  ))}
                </div>
              </section>
            )}

            {standardVideos.length > 0 && (
              <section aria-labelledby="films-title">
                <div className="mb-4 flex items-end justify-between gap-4">
                  <div>
                    <p className="site-kicker">Films · Selected work</p>
                    <h2 id="films-title" className="mt-1 text-xl font-semibold">أفلام ومشاريع مرئية</h2>
                  </div>
                  <span className="text-xs text-[var(--muted)]">{standardVideos.length} أعمال</span>
                </div>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {standardVideos.map((video, index) => (
                    <Reveal key={video.id} delay={index * 0.04}>
                      <article className="video-editorial-card site-card">
                        <button type="button" onClick={() => openVideo(video)} className="video-editorial-card__media text-right">
                          <SafeImage src={video.coverUrl} alt={video.title} className="h-full w-full object-cover transition-transform duration-500 hover:scale-[1.04]" />
                          <span className="video-editorial-card__play"><Play className="h-4 w-4 fill-current" /></span>
                          <span className="video-editorial-card__duration">{video.duration}</span>
                        </button>
                        <div className="grid gap-2 p-4">
                          <div className="flex items-center gap-2 text-[11px] text-[var(--muted)]">
                            <span className="text-[var(--gold-ink)]">{video.category}</span><span aria-hidden="true">·</span><span>{getPlatformLabel(video)}</span>
                          </div>
                          <h2 className="line-clamp-2 text-base font-semibold leading-6">{video.title}</h2>
                          <p className="line-clamp-3 text-xs leading-5 text-[var(--muted)]">{video.description}</p>
                          <div className="mt-1 flex items-center justify-between border-t border-[var(--line)] pt-3">
                            <span className="text-[11px] text-[var(--muted)]">{video.views.toLocaleString('en-US')} مشاهدة</span>
                            <button type="button" onClick={() => void shareVideo(video)} className="community-text-button"><Share2 className="h-3.5 w-3.5" /> مشاركة</button>
                          </div>
                        </div>
                      </article>
                    </Reveal>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </div>

      {activeVideo && (
        <div className="video-overlay" onClick={closeVideo}>
          <div
            className={`video-dialog ${activeVideo.format === 'reel' ? 'video-dialog--reel' : ''}`}
            role="dialog"
            aria-modal="true"
            aria-labelledby="video-dialog-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="video-dialog__player">
              <div className="video-dialog__head">
                <div className="min-w-0 flex-1">
                  <p className="site-kicker">{getPlatformLabel(activeVideo)} · {activeVideo.publishedAt}</p>
                  <h2 id="video-dialog-title" className="mt-1 truncate text-base font-semibold">{activeVideo.title}</h2>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <button type="button" onClick={() => void shareVideo(activeVideo)} aria-label="مشاركة رابط الفيديو" className="video-dialog__share-button site-secondary-button min-h-10 px-3 text-xs">
                    <Share2 className="h-3.5 w-3.5" /> <span>مشاركة</span>
                  </button>
                  <button type="button" onClick={closeVideo} aria-label="إغلاق مشغل الفيديو" className="theme-toggle">
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <VideoEmbed
                url={activeVideo.url}
                title={activeVideo.title}
                coverUrl={activeVideo.coverUrl}
                embeddable={activeVideo.embeddable}
                isVertical={activeVideo.format === 'reel'}
              />
              <p className="text-sm leading-6 text-[var(--muted)]">{activeVideo.description}</p>
              <a href={activeVideo.url} target="_blank" rel="noopener noreferrer" className="section-link text-xs">
                فتح في {getPlatformLabel(activeVideo)} <ArrowLeft className="h-3.5 w-3.5" />
              </a>
            </div>
            <div className="video-dialog__community">
              <CommunityComments contentType="video" contentId={activeVideo.id} heading="التعليقات والإعجابات" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

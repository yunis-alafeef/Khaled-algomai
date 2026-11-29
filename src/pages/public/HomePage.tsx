import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowUpLeft,
  BookOpen,
  CreditCard,
  Disc3,
  Film,
  Play,
  Share2,
  X,
} from 'lucide-react';
import { useSite } from '../../context/SiteContext';
import { api } from '../../services/api';
import type { GalleryPhoto, HomeSectionConfig, VideoItem } from '../../types/site';
import { PortraitFrame } from '../../components/common/PortraitFrame';
import { SocialIcon } from '../../components/common/SocialIcon';
import { SafeImage } from '../../components/common/SafeImage';
import { VideoEmbed, isSafeExternalUrl } from '../../components/common/VideoEmbed';
import { Reveal } from '../../components/common/Reveal';
import { CommunityComments } from '../../components/common/CommunityComments';

interface SectionHeadingProps {
  title: string;
  subtitle: string;
  href: string;
  linkLabel: string;
}

const SectionHeading: React.FC<SectionHeadingProps> = ({ title, subtitle, href, linkLabel }) => (
  <div className="section-heading">
    <div>
      <p className="site-kicker">Khaled Al-Jumai · Journal</p>
      <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h2>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--muted)]">{subtitle}</p>
    </div>
    <Link to={href} className="section-link">
      {linkLabel}
      <ArrowLeft className="h-4 w-4" />
    </Link>
  </div>
);

function getPlatformLabel(video: VideoItem): string {
  if (video.platform?.trim()) return video.platform.trim();
  try {
    const host = new URL(video.url).hostname.replace(/^www\./, '');
    if (host.includes('youtube')) return 'YouTube';
    if (host.includes('vimeo')) return 'Vimeo';
    if (host.includes('tiktok')) return 'TikTok';
    if (host.includes('instagram')) return 'Instagram';
    return host;
  } catch {
    return 'Khaled Studio';
  }
}

export const HomePage: React.FC = () => {
  const { content, loading, error, notify } = useSite();
  const [activeVideo, setActiveVideo] = useState<VideoItem | null>(null);
  const [lightboxPhoto, setLightboxPhoto] = useState<GalleryPhoto | null>(null);

  const orderedSections = useMemo(() => {
    if (!content) return [];
    return [...content.builder.sections].filter((section) => section.visible).sort((a, b) => a.order - b.order);
  }, [content]);

  useEffect(() => {
    if (!activeVideo && !lightboxPhoto) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setActiveVideo(null);
        setLightboxPhoto(null);
      }
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => {
      window.removeEventListener('keydown', closeOnEscape);
      document.body.style.overflow = previousOverflow;
    };
  }, [activeVideo, lightboxPhoto]);

  if (loading) {
    return (
      <div className="page-frame py-10 sm:py-16" aria-busy="true" aria-label="جارٍ تحميل الصفحة الرئيسية">
        <div className="hero-skeleton" />
        <div className="mt-12 grid gap-4 sm:grid-cols-3">
          <div className="community-skeleton" />
          <div className="community-skeleton" />
          <div className="community-skeleton" />
        </div>
      </div>
    );
  }

  if (error || !content) {
    return (
      <div className="page-frame py-24 text-center">
        <p className="site-kicker">Khaled Al-Jumai</p>
        <h1 className="mt-3 text-2xl font-semibold">تعذر تحميل الصفحة الرئيسية</h1>
        <p className="mt-2 text-sm text-[var(--muted)]">{error || 'حدث خطأ غير متوقع.'}</p>
      </div>
    );
  }

  const { profile, socialAccounts, videos, photos, blogPosts, journey, builder, appearance } = content;
  const visibleSocials = [...socialAccounts].filter((item) => item.visible).sort((a, b) => a.order - b.order);
  const homeSocials = visibleSocials.filter((item) => item.featuredOnHome).slice(0, 6);
  const featuredReels = [...videos]
    .filter((video) => video.format === 'reel' && video.featured)
    .sort((a, b) => a.order - b.order)
    .slice(0, 4);
  const featuredVideos = [...videos]
    .filter((video) => video.format !== 'reel')
    .sort((a, b) => Number(b.featured) - Number(a.featured) || a.order - b.order)
    .slice(0, 3);
  const latestPhotos = [...photos].sort((a, b) => Number(b.featured) - Number(a.featured) || a.order - b.order).slice(0, 4);
  const featuredPosts = [...blogPosts].filter((post) => post.published).sort((a, b) => Number(b.featured) - Number(a.featured)).slice(0, 3);
  const topMilestones = [...journey].sort((a, b) => a.order - b.order).slice(0, 3);

  const openVideo = (video: VideoItem) => {
    setActiveVideo(video);
    void api.recordVideoView(video.id);
  };

  const handleSocialClick = (id: string) => {
    void api.recordSocialClick(id);
  };

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.origin);
      notify('تم نسخ رابط الموقع بنجاح.');
    } catch {
      notify('تعذر نسخ الرابط.', 'error');
    }
  };

  const handleShareWhatsApp = () => {
    const url = encodeURIComponent(window.location.origin);
    const text = encodeURIComponent(`${profile.nameAr} | ${profile.nameEn} — ${profile.tagline}`);
    window.open(`https://wa.me/?text=${text}%20${url}`, '_blank', 'noopener,noreferrer');
  };

  const sectionTone = (tone: HomeSectionConfig['backgroundTone']) => {
    if (tone === 'dark') return 'site-section--dark';
    if (tone === 'gold-tint') return 'site-section--soft';
    return tone === 'ivory' ? 'home-section--ivory' : '';
  };

  const renderHero = (section: HomeSectionConfig) => {
    const variant = appearance.heroStyle || 'split';
    return (
      <section key={section.id} className={`hero-panel hero-panel--${variant}`}>
        {variant === 'cinematic' && (
          <>
            <SafeImage src={profile.coverUrl} alt="" aria-hidden="true" loading="eager" className="hero-backdrop" />
            <div className="hero-backdrop-shade" />
          </>
        )}
        <div className="page-frame hero-grid">
          <div className={`hero-copy ${variant === 'editorial' ? 'hero-copy--center' : ''}`}>
            <div className="hero-overline">
              <span className="hero-overline__mark" />
              <span>{profile.welcomePhrase}</span>
            </div>
            <div className="space-y-2">
              <h1 className="hero-name text-balance">{profile.nameAr}</h1>
              <p className="hero-name-en font-serif-en">{profile.nameEn.toUpperCase()}</p>
            </div>
            <p className="hero-bio">{profile.shortBio}</p>

            <div className={`flex flex-wrap gap-3 ${variant === 'editorial' ? 'justify-center' : ''}`}>
              <Link to="/world" className="site-primary-button min-h-12 px-6 text-sm">
                {builder.heroPrimaryCtaLabel}
                <ArrowLeft className="h-4 w-4" />
              </Link>
              <Link to="/social" className="site-secondary-button min-h-12 px-5 text-sm">
                {builder.heroSecondaryCtaLabel}
              </Link>
            </div>

            {homeSocials.length > 0 && (
              <div className={`hero-socials ${variant === 'editorial' ? 'justify-center' : ''}`} aria-label="الحسابات الاجتماعية المميزة">
                {homeSocials.map((account) => (
                  <a
                    key={account.id}
                    href={isSafeExternalUrl(account.url) ? account.url : undefined}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => handleSocialClick(account.id)}
                    aria-label={account.platformName}
                    className="hero-social-link"
                  >
                    <SocialIcon platform={account.platform} className="h-4 w-4" />
                  </a>
                ))}
                <Link to="/social" className="hero-social-all">كل الحسابات <ArrowUpLeft className="h-3.5 w-3.5" /></Link>
              </div>
            )}

            {profile.nowPlaying.enabled && (
              <Link to={profile.nowPlaying.link || '/world'} className="hero-current">
                <Disc3 className="h-5 w-5 shrink-0 text-[var(--gold-ink)]" />
                <span className="min-w-0">
                  <span className="block text-[11px] text-[var(--gold-ink)]">{profile.nowPlaying.label} · {profile.nowPlaying.subtitle}</span>
                  <span className="mt-0.5 block truncate text-sm font-medium">{profile.nowPlaying.title}</span>
                </span>
                <ArrowUpLeft className="ms-auto h-4 w-4 shrink-0 text-[var(--muted)]" />
              </Link>
            )}
          </div>

          <div className={`hero-portrait ${variant === 'editorial' ? 'hero-portrait--editorial' : ''}`}>
            <div className="hero-portrait-frame">
              <PortraitFrame
                src={profile.portraitUrl}
                nameAr={profile.nameAr}
                nameEn={profile.nameEn}
                className="h-full w-full"
                aspectClass="aspect-[4/5]"
                loading="eager"
                fetchPriority="high"
                sizes="(max-width: 768px) 88vw, 42vw"
              />
            </div>
            <div className="hero-portrait-caption">
              <span>{profile.location}</span>
              <span aria-hidden="true">·</span>
              <span>K.A. / 01</span>
            </div>
          </div>
          <div className="hero-footnote" aria-hidden="true">A PERSONAL DIGITAL JOURNAL</div>
        </div>
      </section>
    );
  };

  const renderSection = (section: HomeSectionConfig) => {
    if (section.id === 'hero') return renderHero(section);

    if (section.id === 'social') {
      return (
        <section key={section.id} className={`home-section ${sectionTone(section.backgroundTone)}`}>
          <div className="page-frame">
            <Reveal>
              <SectionHeading title={section.title} subtitle={section.subtitle} href="/social" linkLabel="استكشف القنوات" />
            </Reveal>
            <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {visibleSocials.slice(0, 4).map((account, index) => (
                <Reveal key={account.id} delay={index * 0.05}>
                  <a
                    href={isSafeExternalUrl(account.url) ? account.url : undefined}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => handleSocialClick(account.id)}
                    className="social-editorial-card site-card"
                  >
                    <span className="social-editorial-card__icon"><SocialIcon platform={account.platform} className="h-5 w-5" /></span>
                    <span className="min-w-0">
                      <span className="block truncate font-semibold">{account.platformName}</span>
                      <span className="mt-1 block truncate font-mono-num text-xs text-[var(--gold-ink)]" dir="ltr">{account.username}</span>
                    </span>
                    <ArrowUpLeft className="ms-auto h-4 w-4 shrink-0 text-[var(--muted)]" />
                  </a>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      );
    }

    if (section.id === 'videos') {
      return (
        <section key={section.id} className={`home-section ${sectionTone(section.backgroundTone)}`}>
          <div className="page-frame">
            <Reveal>
              <SectionHeading title={section.title} subtitle={section.subtitle} href="/videos" linkLabel="كل الأعمال المرئية" />
            </Reveal>

            {featuredReels.length > 0 && (
              <div className="mt-8">
                <div className="mb-4 flex items-center gap-2">
                  <Film className="h-4 w-4 text-[var(--gold-ink)]" />
                  <h3 className="text-sm font-semibold">Reels · مقاطع عمودية</h3>
                </div>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
                  {featuredReels.map((video, index) => (
                    <Reveal key={video.id} delay={index * 0.04}>
                      <button type="button" onClick={() => openVideo(video)} className="reel-card group">
                        <SafeImage src={video.coverUrl} alt={video.title} className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                        <span className="reel-card__shade" />
                        <span className="reel-card__play"><Play className="h-4 w-4 fill-current" /></span>
                        <span className="reel-card__content">
                          <span className="text-[10px] text-white/75">{getPlatformLabel(video)} · {video.views.toLocaleString('en-US')} مشاهدة</span>
                          <span className="line-clamp-2 text-sm font-semibold leading-5">{video.title}</span>
                        </span>
                      </button>
                    </Reveal>
                  ))}
                </div>
              </div>
            )}

            {featuredVideos.length > 0 && (
              <div className="mt-8">
                {featuredReels.length > 0 && <h3 className="mb-4 text-sm font-semibold">أفلام ومشاريع مرئية</h3>}
                <div className="grid gap-4 md:grid-cols-3">
                  {featuredVideos.map((video, index) => (
                    <Reveal key={video.id} delay={index * 0.05}>
                      <button type="button" onClick={() => openVideo(video)} className="video-editorial-card site-card group">
                        <span className="video-editorial-card__media">
                          <SafeImage src={video.coverUrl} alt={video.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
                          <span className="video-editorial-card__play"><Play className="h-4 w-4 fill-current" /></span>
                          <span className="video-editorial-card__duration">{video.duration}</span>
                        </span>
                        <span className="grid gap-2 p-4 text-right">
                          <span className="flex items-center gap-2 text-[11px] text-[var(--muted)]">
                            <span className="text-[var(--gold-ink)]">{video.category}</span>
                            <span aria-hidden="true">·</span>
                            <span>{getPlatformLabel(video)}</span>
                          </span>
                          <span className="line-clamp-2 text-base font-semibold leading-6">{video.title}</span>
                          <span className="line-clamp-2 text-xs leading-5 text-[var(--muted)]">{video.description}</span>
                          <span className="text-[11px] text-[var(--muted)]">{video.views.toLocaleString('en-US')} مشاهدة</span>
                        </span>
                      </button>
                    </Reveal>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      );
    }

    if (section.id === 'about') {
      return (
        <section key={section.id} className={`home-section ${sectionTone(section.backgroundTone)}`}>
          <div className="page-frame">
            <Reveal>
              <div className="about-editorial site-card">
                <div className="about-editorial__image">
                  <SafeImage src={profile.coverUrl} alt="تفاصيل بصرية من عالم خالد الجماعي" className="h-full w-full object-cover" />
                  <span className="about-editorial__image-caption">Light / Form / Story</span>
                </div>
                <div className="about-editorial__copy">
                  <p className="site-kicker">{section.subtitle}</p>
                  <h2 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">{section.title}</h2>
                  <p className="mt-4 text-sm leading-7 text-[var(--ink-soft)]">{profile.fullBio}</p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    {profile.interests.slice(0, 4).map((interest) => <span key={interest} className="interest-chip">{interest}</span>)}
                  </div>
                  <Link to="/about" className="section-link mt-6">اقرأ القصة كاملة <ArrowLeft className="h-4 w-4" /></Link>
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      );
    }

    if (section.id === 'gallery') {
      return (
        <section key={section.id} className={`home-section ${sectionTone(section.backgroundTone)}`}>
          <div className="page-frame">
            <Reveal>
              <SectionHeading title={section.title} subtitle={section.subtitle} href="/gallery" linkLabel="تصفّح الأرشيف" />
            </Reveal>
            <div className="mt-7 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
              {latestPhotos.map((photo, index) => (
                <Reveal key={photo.id} delay={index * 0.045}>
                  <button type="button" onClick={() => setLightboxPhoto(photo)} className={`gallery-editorial-card group ${index === 0 ? 'gallery-editorial-card--featured' : ''}`}>
                      <SafeImage src={photo.url} alt={photo.title} className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                    <span className="gallery-editorial-card__shade" />
                    <span className="gallery-editorial-card__caption">
                      <span className="text-[10px] text-white/70">{photo.takenAt}</span>
                      <span className="mt-1 line-clamp-1 text-sm font-semibold">{photo.title}</span>
                    </span>
                  </button>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      );
    }

    if (section.id === 'blog') {
      return (
        <section key={section.id} className={`home-section ${sectionTone(section.backgroundTone)}`}>
          <div className="page-frame">
            <Reveal>
              <SectionHeading title={section.title} subtitle={section.subtitle} href="/blog" linkLabel="كل المقالات" />
            </Reveal>
            <div className="mt-7 grid gap-4 md:grid-cols-3">
              {featuredPosts.map((post, index) => (
                <Reveal key={post.id} delay={index * 0.05}>
                  <Link to={`/blog/${post.slug}`} className="story-card site-card group">
                    <span className="story-card__image">
                      <SafeImage src={post.coverUrl} alt={post.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                    </span>
                    <span className="grid gap-2 p-4">
                      <span className="text-xs text-[var(--gold-ink)]">{post.category} · {post.readTimeMinutes} دقائق</span>
                      <span className="line-clamp-2 text-base font-semibold leading-6">{post.title}</span>
                      <span className="line-clamp-2 text-xs leading-5 text-[var(--muted)]">{post.excerpt}</span>
                      <span className="mt-1 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--gold-ink)]"><BookOpen className="h-3.5 w-3.5" /> اقرأ المقال</span>
                    </span>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      );
    }

    if (section.id === 'journey') {
      return (
        <section key={section.id} className={`home-section ${sectionTone(section.backgroundTone)}`}>
          <div className="page-frame">
            <Reveal>
              <SectionHeading title={section.title} subtitle={section.subtitle} href="/journey" linkLabel="الرحلة كاملة" />
            </Reveal>
            <div className="mt-7 grid gap-3 md:grid-cols-3">
              {topMilestones.map((milestone, index) => (
                <Reveal key={milestone.id} delay={index * 0.05}>
                  <article className="milestone-card site-card">
                    <span className="milestone-card__year">{milestone.year}</span>
                    <h3 className="mt-5 text-lg font-semibold leading-6">{milestone.title}</h3>
                    <p className="mt-2 text-xs font-medium text-[var(--gold-ink)]">{milestone.subtitle}</p>
                    <p className="mt-3 text-sm leading-6 text-[var(--muted)]">{milestone.description}</p>
                    {milestone.highlightMetric && <span className="mt-5 block border-t border-[var(--line)] pt-3 text-xs text-[var(--muted)]">{milestone.highlightMetric}</span>}
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      );
    }

    if (section.id === 'cta') {
      return (
        <section key={section.id} className={`home-section ${sectionTone(section.backgroundTone)}`}>
          <div className="page-frame">
            <Reveal>
              <div className="follow-panel">
                <div className="follow-panel__ornament" aria-hidden="true">K · A</div>
                <p className="site-kicker">ابقَ على تواصل</p>
                <h2 className="mt-3 text-balance text-2xl font-semibold sm:text-3xl">{builder.followCtaTitle}</h2>
                <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-[var(--muted)]">{builder.followCtaDescription}</p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <Link to="/card" className="site-primary-button min-h-12 px-5 text-sm"><CreditCard className="h-4 w-4" /> البطاقة الرقمية</Link>
                  <button type="button" onClick={handleShareWhatsApp} className="site-secondary-button min-h-12 px-5 text-sm"><Share2 className="h-4 w-4 text-[var(--gold-ink)]" /> مشاركة الموقع</button>
                  <button type="button" onClick={() => void handleCopyUrl()} className="site-secondary-button min-h-12 px-5 text-sm">نسخ الرابط</button>
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      );
    }

    return null;
  };

  return (
    <div className="home-experience">
      {orderedSections.map(renderSection)}

      {activeVideo && (
        <div className="video-overlay" onClick={() => setActiveVideo(null)}>
          <div
            className={`video-dialog ${activeVideo.format === 'reel' ? 'video-dialog--reel' : ''}`}
            role="dialog"
            aria-modal="true"
            aria-labelledby="home-video-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="video-dialog__player">
              <div className="video-dialog__head">
                <div className="min-w-0">
                  <p className="site-kicker">{getPlatformLabel(activeVideo)} · {activeVideo.publishedAt}</p>
                  <h2 id="home-video-title" className="mt-1 truncate text-base font-semibold">{activeVideo.title}</h2>
                </div>
                <button type="button" onClick={() => setActiveVideo(null)} aria-label="إغلاق مشغل الفيديو" className="theme-toggle">
                  <X className="h-4 w-4" />
                </button>
              </div>
              <VideoEmbed url={activeVideo.url} title={activeVideo.title} coverUrl={activeVideo.coverUrl} embeddable={activeVideo.embeddable} isVertical={activeVideo.format === 'reel'} />
              <p className="text-sm leading-6 text-[var(--muted)]">{activeVideo.description}</p>
              {!isSafeExternalUrl(activeVideo.url) && <p className="text-xs text-[var(--muted)]">المصدر الخارجي غير متاح للتضمين.</p>}
            </div>
            <div className="video-dialog__community">
              <CommunityComments contentType="video" contentId={activeVideo.id} heading="التعليقات والإعجابات" />
            </div>
          </div>
        </div>
      )}

      {lightboxPhoto && (
        <div className="photo-overlay" role="dialog" aria-modal="true" aria-label={`عرض ${lightboxPhoto.title}`} onClick={() => setLightboxPhoto(null)}>
          <div className="photo-dialog" onClick={(event) => event.stopPropagation()}>
            <div className="flex items-center justify-between gap-4 text-white">
              <div>
                <h2 className="font-semibold">{lightboxPhoto.title}</h2>
                {lightboxPhoto.cameraNote && <p className="mt-1 text-xs text-white/70">{lightboxPhoto.cameraNote}</p>}
              </div>
              <button type="button" onClick={() => setLightboxPhoto(null)} aria-label="إغلاق المعرض" className="theme-toggle border-white/20 bg-white/10 text-white">
                <X className="h-4 w-4" />
              </button>
            </div>
            <img src={lightboxPhoto.url} alt={lightboxPhoto.title} decoding="async" className="max-h-[72vh] w-full rounded-xl bg-black object-contain" />
            <p className="text-center text-sm leading-6 text-white/80">{lightboxPhoto.caption}</p>
          </div>
        </div>
      )}
    </div>
  );
};

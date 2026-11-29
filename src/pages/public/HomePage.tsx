import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowUpLeft,
  BookOpen,
  CreditCard,
  Disc3,
  Film,
  Image as ImageIcon,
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

export const HomePage: React.FC = () => {
  const { content, loading, error, notify } = useSite();
  const [activeVideo, setActiveVideo] = useState<VideoItem | null>(null);
  const [lightboxPhoto, setLightboxPhoto] = useState<GalleryPhoto | null>(null);

  const orderedSections = useMemo(() => {
    if (!content) return [];
    return [...content.builder.sections]
      .filter((s) => s.visible)
      .sort((a, b) => a.order - b.order);
  }, [content]);

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-5 py-16 space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="h-4 w-36 rounded bg-[#EAE3D2] dark:bg-[#22201C] animate-pulse" />
            <div className="h-12 w-3/4 rounded bg-[#EAE3D2] dark:bg-[#22201C] animate-pulse" />
            <div className="h-20 w-full rounded bg-[#EAE3D2] dark:bg-[#22201C] animate-pulse" />
          </div>
          <div className="lg:col-span-5 aspect-[3/4] rounded-2xl bg-[#EAE3D2] dark:bg-[#22201C] animate-pulse" />
        </div>
      </div>
    );
  }

  if (error || !content) {
    return (
      <div className="mx-auto max-w-xl px-5 py-24 text-center space-y-4">
        <h1 className="text-xl font-bold">تعذر تحميل الصفحة الرئيسية</h1>
        <p className="text-sm text-[#57534E] dark:text-[#A8A29E]">{error || 'حدث خطأ غير متوقع.'}</p>
      </div>
    );
  }

  const { profile, socialAccounts, videos, photos, blogPosts, journey, builder, appearance } = content;
  const visibleSocials = [...socialAccounts]
    .filter((s) => s.visible)
    .sort((a, b) => a.order - b.order);
  const homeSocials = visibleSocials.filter((s) => s.featuredOnHome).slice(0, 6);
  const featuredVideos = [...videos].sort((a, b) => Number(b.featured) - Number(a.featured) || a.order - b.order).slice(0, 3);
  const latestPhotos = [...photos].sort((a, b) => Number(b.featured) - Number(a.featured) || a.order - b.order).slice(0, 4);
  const featuredPosts = [...blogPosts]
    .filter((p) => p.published)
    .sort((a, b) => Number(b.featured) - Number(a.featured))
    .slice(0, 3);
  const topMilestones = [...journey].sort((a, b) => a.order - b.order).slice(0, 3);

  const openVideo = (video: VideoItem) => {
    setActiveVideo(video);
    void api.recordVideoView(video.id);
  };

  const handleSocialClick = (id: string) => {
    void api.recordSocialClick(id);
  };

  const sectionBgClass = (tone: HomeSectionConfig['backgroundTone']) => {
    switch (tone) {
      case 'ivory':
        return 'bg-white dark:bg-[#111113] border-y border-[#EFE9DA] dark:border-[#201E19]';
      case 'dark':
        return 'bg-[#141414] text-[#FAF8F4]';
      case 'gold-tint':
        return 'bg-gradient-to-b from-[#FAF8F4] to-[#F3ECDC] dark:from-[#12110E] dark:to-[#191610] border-t border-[#E5DEC9] dark:border-[#2E2A22]';
      default:
        return '';
    }
  };

  const handleShareWhatsApp = () => {
    const url = encodeURIComponent(window.location.origin);
    const text = encodeURIComponent(`${profile.nameAr} | ${profile.nameEn} — ${profile.tagline}`);
    window.open(`https://wa.me/?text=${text}%20${url}`, '_blank', 'noopener,noreferrer');
  };

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.origin);
      notify('تم نسخ رابط الموقع بنجاح.');
    } catch {
      notify('تعذر نسخ الرابط.', 'error');
    }
  };

  const renderHero = (sec: HomeSectionConfig) => {
    const heroStyle = appearance.heroStyle || 'split';

    if (heroStyle === 'cinematic') {
      return (
        <section key={sec.id} className="relative overflow-hidden border-b border-[#E5DEC9] dark:border-[#25221B]">
          <div className="relative min-h-[540px] lg:min-h-[620px] flex items-center">
            <SafeImage
              src={profile.coverUrl}
              alt={profile.nameAr}
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#111111]/90 via-[#111111]/65 to-[#111111]/45" />

            <div className="relative z-10 mx-auto max-w-6xl w-full px-5 sm:px-6 py-14 lg:py-20">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-7 space-y-5 text-white">
                  <p className="text-xs sm:text-sm font-medium text-[#E5C158]">{profile.welcomePhrase}</p>
                  <div className="space-y-2">
                    <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-balance">
                      {profile.nameAr}
                    </h1>
                    <p className="font-serif-en text-xl sm:text-2xl tracking-wider text-[#E5C158]">
                      {profile.nameEn}
                    </p>
                  </div>
                  <p className="max-w-xl text-base leading-relaxed text-white/85">{profile.shortBio}</p>

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <Link
                      to="/world"
                      className="inline-flex items-center gap-2 rounded-xl bg-[#C59B27] px-6 py-3 text-sm font-semibold text-white hover:bg-[#B0881E] transition-colors min-h-[46px]"
                    >
                      <span>{builder.heroPrimaryCtaLabel}</span>
                      <ArrowLeft className="w-4 h-4" />
                    </Link>
                    <Link
                      to="/social"
                      className="inline-flex items-center gap-2 rounded-xl border border-white/35 bg-white/10 backdrop-blur-sm px-6 py-3 text-sm font-semibold text-white hover:bg-white/20 transition-colors min-h-[46px]"
                    >
                      <span>{builder.heroSecondaryCtaLabel}</span>
                    </Link>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 pt-3">
                    {homeSocials.map((acc) => (
                      <a
                        key={acc.id}
                        href={isSafeExternalUrl(acc.url) ? acc.url : '#'}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => handleSocialClick(acc.id)}
                        aria-label={acc.platformName}
                        className="flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white hover:border-[#E5C158] hover:text-[#E5C158] transition-colors"
                      >
                        <SocialIcon platform={acc.platform} className="w-4 h-4" />
                      </a>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-5 flex justify-center lg:justify-end">
                  <PortraitFrame
                    src={profile.portraitUrl}
                    nameAr={profile.nameAr}
                    nameEn={profile.nameEn}
                    className="w-full max-w-[340px] shadow-2xl"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>
      );
    }

    if (heroStyle === 'editorial') {
      return (
        <section key={sec.id} className="py-12 sm:py-16 lg:py-20 border-b border-[#E5DEC9] dark:border-[#25221B]">
          <div className="mx-auto max-w-4xl px-5 sm:px-6 text-center space-y-8">
            <div className="space-y-3">
              <p className="text-xs sm:text-sm font-medium text-[#8B6508] dark:text-[#D4AF37]">
                {profile.welcomePhrase}
              </p>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-balance">
                {profile.nameAr}
              </h1>
              <p className="font-serif-en text-xl sm:text-2xl tracking-wider text-[#8B6508] dark:text-[#D4AF37]">
                {profile.nameEn}
              </p>
            </div>

            <div className="mx-auto max-w-[300px] sm:max-w-[330px]">
              <PortraitFrame src={profile.portraitUrl} nameAr={profile.nameAr} nameEn={profile.nameEn} />
            </div>

            <p className="mx-auto max-w-2xl text-base sm:text-lg leading-relaxed text-[#57534E] dark:text-[#D6D3CD]">
              {profile.shortBio}
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/world"
                className="inline-flex items-center gap-2 rounded-xl bg-[#141414] dark:bg-[#D4AF37] px-6 py-3 text-sm font-semibold text-white dark:text-[#141414] min-h-[46px]"
              >
                <span>{builder.heroPrimaryCtaLabel}</span>
                <ArrowLeft className="w-4 h-4" />
              </Link>
              <Link
                to="/social"
                className="inline-flex items-center gap-2 rounded-xl border border-[#D8CEB8] dark:border-[#332E24] bg-white dark:bg-[#171614] px-6 py-3 text-sm font-semibold min-h-[46px]"
              >
                <span>{builder.heroSecondaryCtaLabel}</span>
              </Link>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              {homeSocials.map((acc) => (
                <a
                  key={acc.id}
                  href={isSafeExternalUrl(acc.url) ? acc.url : '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => handleSocialClick(acc.id)}
                  aria-label={acc.platformName}
                  className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#E5DEC9] dark:border-[#2E2A22] bg-white dark:bg-[#171614] text-[#57534E] dark:text-[#D6D3CD] hover:border-[#C59B27] hover:text-[#8B6508] dark:hover:text-[#D4AF37] transition-colors"
                >
                  <SocialIcon platform={acc.platform} className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>
        </section>
      );
    }

    // Default: Luxury Split Editorial Hero
    return (
      <section key={sec.id} className="relative overflow-hidden py-10 sm:py-14 lg:py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-center space-y-6 order-2 lg:order-1">
              <div className="space-y-3">
                <p className="text-xs sm:text-sm font-medium text-[#8B6508] dark:text-[#D4AF37]">
                  {profile.welcomePhrase}
                </p>
                <h1 className="text-4xl sm:text-5xl lg:text-[3.5rem] font-bold leading-[1.15] tracking-tight text-balance text-[#141414] dark:text-[#F5F2EB]">
                  {profile.nameAr}
                </h1>
                <p className="font-serif-en text-xl sm:text-2xl tracking-wider text-[#8B6508] dark:text-[#D4AF37]">
                  {profile.nameEn}
                </p>
              </div>

              <p className="text-base sm:text-lg leading-relaxed text-[#44403C] dark:text-[#D6D3CD] max-w-xl">
                {profile.shortBio}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to="/world"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#141414] dark:bg-[#D4AF37] px-6 py-3 text-sm font-semibold text-white dark:text-[#141414] hover:bg-[#292524] dark:hover:bg-[#E5C158] transition-colors min-h-[46px]"
                >
                  <span>{builder.heroPrimaryCtaLabel}</span>
                  <ArrowLeft className="w-4 h-4" />
                </Link>
                <Link
                  to="/social"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#D8CEB8] dark:border-[#332E24] bg-white dark:bg-[#171614] px-6 py-3 text-sm font-semibold text-[#141414] dark:text-[#F5F2EB] hover:border-[#B8860B] transition-colors min-h-[46px]"
                >
                  <span>{builder.heroSecondaryCtaLabel}</span>
                </Link>
              </div>

              <div className="pt-2 space-y-3">
                <div className="flex flex-wrap items-center gap-2.5">
                  {homeSocials.map((acc) => (
                    <a
                      key={acc.id}
                      href={isSafeExternalUrl(acc.url) ? acc.url : '#'}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => handleSocialClick(acc.id)}
                      title={acc.platformName}
                      aria-label={acc.platformName}
                      className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#E5DEC9] dark:border-[#2E2A22] bg-white dark:bg-[#171614] text-[#44403C] dark:text-[#D6D3CD] hover:border-[#B8860B] hover:text-[#B8860B] dark:hover:text-[#D4AF37] transition-colors"
                    >
                      <SocialIcon platform={acc.platform} className="w-4 h-4" />
                    </a>
                  ))}
                  <Link
                    to="/social"
                    className="inline-flex items-center gap-1 px-3 min-h-[44px] text-xs font-medium text-[#8B6508] dark:text-[#D4AF37] hover:underline"
                  >
                    <span>كل الحسابات</span>
                    <ArrowUpLeft className="w-3.5 h-3.5" />
                  </Link>
                </div>

                {profile.nowPlaying.enabled && (
                  <Link
                    to={profile.nowPlaying.link || '/world'}
                    className="flex items-center gap-3 rounded-xl border border-[#E5DEC9] dark:border-[#2E2A22] bg-white/80 dark:bg-[#171614]/80 px-4 py-3 hover:border-[#C59B27] transition-colors max-w-xl"
                  >
                    <Disc3 className="w-5 h-5 text-[#B8860B] dark:text-[#D4AF37] shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-[#8B6508] dark:text-[#D4AF37] font-medium">
                        {profile.nowPlaying.label} · {profile.nowPlaying.subtitle}
                      </p>
                      <p className="text-sm font-medium text-[#141414] dark:text-[#F5F2EB] truncate">
                        {profile.nowPlaying.title}
                      </p>
                    </div>
                    <ArrowUpLeft className="w-4 h-4 text-[#78716C] shrink-0" />
                  </Link>
                )}
              </div>
            </div>

            <div className="lg:col-span-5 order-1 lg:order-2 flex items-center justify-center">
              <div className="w-full max-w-[360px] lg:max-w-none lg:h-full flex items-center justify-center">
                <PortraitFrame
                  src={profile.portraitUrl}
                  nameAr={profile.nameAr}
                  nameEn={profile.nameEn}
                  className="w-full max-w-[380px] shadow-sm"
                  aspectClass="aspect-[4/5]"
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  };

  const renderSection = (sec: HomeSectionConfig) => {
    if (sec.id === 'hero') return renderHero(sec);

    if (sec.id === 'social') {
      return (
        <section key={sec.id} className={`py-14 sm:py-16 ${sectionBgClass(sec.backgroundTone)}`}>
          <div className="mx-auto max-w-6xl px-5 sm:px-6 space-y-8">
            <Reveal>
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div className="space-y-1.5">
                  <h2 className="text-2xl sm:text-3xl font-bold">{sec.title}</h2>
                  <p className="text-sm text-[#57534E] dark:text-[#A8A29E]">{sec.subtitle}</p>
                </div>
                <Link
                  to="/social"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[#8B6508] dark:text-[#D4AF37] hover:underline whitespace-nowrap"
                >
                  <span>عرض كل المنصات</span>
                  <ArrowLeft className="w-4 h-4" />
                </Link>
              </div>
            </Reveal>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {visibleSocials.slice(0, 4).map((acc, idx) => (
                <Reveal key={acc.id} delay={idx * 0.05}>
                  <a
                    href={isSafeExternalUrl(acc.url) ? acc.url : '#'}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => handleSocialClick(acc.id)}
                    className="group flex flex-col justify-between gap-4 border border-[#E5DEC9] dark:border-[#2A261E] bg-[#FAF8F4] dark:bg-[#171614] p-5 hover:border-[#B8860B] dark:hover:border-[#D4AF37] transition-colors h-full"
                    style={{ borderRadius: 'var(--card-radius, 14px)' }}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#E5DEC9] dark:border-[#2E2A22] bg-white dark:bg-[#1F1E1A] text-[#141414] dark:text-[#F5F2EB] group-hover:text-[#B8860B] dark:group-hover:text-[#D4AF37]">
                        <SocialIcon platform={acc.platform} className="w-5 h-5" />
                      </div>
                      <ArrowUpLeft className="w-4 h-4 text-[#78716C] group-hover:text-[#B8860B] transition-colors" />
                    </div>
                    <div className="space-y-1">
                      <h3 className="font-semibold text-base text-[#141414] dark:text-[#F5F2EB]">
                        {acc.platformName}
                      </h3>
                      <p className="text-xs font-mono-num text-[#8B6508] dark:text-[#D4AF37]" dir="ltr">
                        {acc.username}
                      </p>
                      <p className="text-xs leading-relaxed text-[#57534E] dark:text-[#A8A29E] line-clamp-2 pt-1">
                        {acc.description}
                      </p>
                    </div>
                  </a>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      );
    }

    if (sec.id === 'videos') {
      return (
        <section key={sec.id} className={`py-14 sm:py-16 ${sectionBgClass(sec.backgroundTone)}`}>
          <div className="mx-auto max-w-6xl px-5 sm:px-6 space-y-8">
            <Reveal>
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div className="space-y-1.5">
                  <h2 className="text-2xl sm:text-3xl font-bold">{sec.title}</h2>
                  <p className="text-sm text-[#57534E] dark:text-[#A8A29E]">{sec.subtitle}</p>
                </div>
                <Link
                  to="/videos"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[#8B6508] dark:text-[#D4AF37] hover:underline whitespace-nowrap"
                >
                  <span>مكتبة الفيديو الكاملة</span>
                  <ArrowLeft className="w-4 h-4" />
                </Link>
              </div>
            </Reveal>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {featuredVideos.map((vid, idx) => (
                <Reveal key={vid.id} delay={idx * 0.06}>
                  <button
                    type="button"
                    onClick={() => openVideo(vid)}
                    className="group w-full text-right border border-[#E5DEC9] dark:border-[#2A261E] bg-white dark:bg-[#171614] overflow-hidden hover:border-[#B8860B] transition-colors flex flex-col h-full"
                    style={{ borderRadius: 'var(--card-radius, 14px)' }}
                  >
                    <div className="relative aspect-video w-full overflow-hidden bg-[#141414]">
                      <SafeImage
                        src={vid.coverUrl}
                        alt={vid.title}
                        className="h-full w-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
                      <div className="absolute bottom-3 right-3 flex h-10 w-10 items-center justify-center rounded-full bg-[#C59B27] text-white shadow-md">
                        <Play className="w-4 h-4 fill-current" />
                      </div>
                      <span className="absolute bottom-3 left-3 font-mono-num text-xs text-white/90 bg-black/55 px-2 py-0.5 rounded">
                        {vid.duration}
                      </span>
                    </div>
                    <div className="p-5 space-y-2 flex-1 flex flex-col justify-between">
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2 text-xs text-[#8B6508] dark:text-[#D4AF37]">
                          <span>{vid.category}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono-num">{vid.publishedAt}</span>
                        </div>
                        <h3 className="font-bold text-base leading-snug text-[#141414] dark:text-[#F5F2EB] line-clamp-2">
                          {vid.title}
                        </h3>
                      </div>
                      <p className="text-xs leading-relaxed text-[#57534E] dark:text-[#A8A29E] line-clamp-2">
                        {vid.description}
                      </p>
                    </div>
                  </button>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      );
    }

    if (sec.id === 'gallery') {
      return (
        <section key={sec.id} className={`py-14 sm:py-16 ${sectionBgClass(sec.backgroundTone)}`}>
          <div className="mx-auto max-w-6xl px-5 sm:px-6 space-y-8">
            <Reveal>
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div className="space-y-1.5">
                  <h2 className="text-2xl sm:text-3xl font-bold">{sec.title}</h2>
                  <p className="text-sm text-[#57534E] dark:text-[#A8A29E]">{sec.subtitle}</p>
                </div>
                <Link
                  to="/gallery"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[#8B6508] dark:text-[#D4AF37] hover:underline whitespace-nowrap"
                >
                  <span>تصفح المعرض الكامل</span>
                  <ArrowLeft className="w-4 h-4" />
                </Link>
              </div>
            </Reveal>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {latestPhotos.map((photo, idx) => (
                <Reveal key={photo.id} delay={idx * 0.05}>
                  <button
                    type="button"
                    onClick={() => setLightboxPhoto(photo)}
                    className="group relative aspect-[4/5] w-full overflow-hidden border border-[#E5DEC9] dark:border-[#2A261E] bg-[#FAF8F4] dark:bg-[#171614] text-right"
                    style={{ borderRadius: 'var(--card-radius, 14px)' }}
                  >
                    <SafeImage
                      src={photo.url}
                      alt={photo.title}
                      loading="lazy"
                      className="h-full w-full object-cover group-hover:scale-[1.04] transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent opacity-85 group-hover:opacity-100 transition-opacity" />
                    <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                      <p className="text-sm font-semibold line-clamp-1">{photo.title}</p>
                      {photo.cameraNote && (
                        <p className="text-[11px] font-mono-num text-white/75 mt-0.5">{photo.cameraNote}</p>
                      )}
                    </div>
                  </button>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      );
    }

    if (sec.id === 'blog') {
      return (
        <section key={sec.id} className={`py-14 sm:py-16 ${sectionBgClass(sec.backgroundTone)}`}>
          <div className="mx-auto max-w-6xl px-5 sm:px-6 space-y-8">
            <Reveal>
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div className="space-y-1.5">
                  <h2 className="text-2xl sm:text-3xl font-bold">{sec.title}</h2>
                  <p className="text-sm text-[#57534E] dark:text-[#A8A29E]">{sec.subtitle}</p>
                </div>
                <Link
                  to="/blog"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[#8B6508] dark:text-[#D4AF37] hover:underline whitespace-nowrap"
                >
                  <span>جميع المقالات</span>
                  <ArrowLeft className="w-4 h-4" />
                </Link>
              </div>
            </Reveal>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {featuredPosts.map((post, idx) => (
                <Reveal key={post.id} delay={idx * 0.05}>
                  <Link
                    to={`/blog/${post.slug}`}
                    className="group flex flex-col border border-[#E5DEC9] dark:border-[#2A261E] bg-white dark:bg-[#171614] overflow-hidden hover:border-[#B8860B] transition-colors h-full"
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
                    <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-xs text-[#78716C] dark:text-[#A8A29E]">
                          <span className="text-[#8B6508] dark:text-[#D4AF37] font-medium">{post.category}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono-num">{post.publishedAt}</span>
                          <span aria-hidden="true">·</span>
                          <span>{post.readTimeMinutes} دقائق قراءة</span>
                        </div>
                        <h3 className="text-lg font-bold leading-snug text-[#141414] dark:text-[#F5F2EB] group-hover:text-[#8B6508] dark:group-hover:text-[#D4AF37] transition-colors">
                          {post.title}
                        </h3>
                        <p className="text-sm leading-relaxed text-[#57534E] dark:text-[#A8A29E] line-clamp-2">
                          {post.excerpt}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#8B6508] dark:text-[#D4AF37]">
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>اقرأ المقال</span>
                      </span>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      );
    }

    if (sec.id === 'about') {
      return (
        <section key={sec.id} className={`py-14 sm:py-16 ${sectionBgClass(sec.backgroundTone)}`}>
          <div className="mx-auto max-w-6xl px-5 sm:px-6">
            <Reveal>
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-5">
                  <div
                    className="overflow-hidden border border-[#E5DEC9] dark:border-[#2A261E] aspect-[4/3]"
                    style={{ borderRadius: 'var(--card-radius, 16px)' }}
                  >
                    <SafeImage
                      src={profile.coverUrl}
                      alt="عن خالد الجماعي"
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>

                <div className="lg:col-span-7 space-y-5">
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-[#8B6508] dark:text-[#D4AF37]">{sec.subtitle}</p>
                    <h2 className="text-2xl sm:text-3xl font-bold">{sec.title}</h2>
                  </div>
                  <p className="text-base leading-relaxed text-[#44403C] dark:text-[#D6D3CD]">{profile.fullBio}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#EFE9DA] dark:border-[#25221B]">
                    <div>
                      <p className="text-xs font-semibold text-[#8B6508] dark:text-[#D4AF37] mb-1.5">أبرز الاهتمامات</p>
                      <p className="text-sm text-[#57534E] dark:text-[#A8A29E]">
                        {profile.interests.slice(0, 3).join(' · ')}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-[#8B6508] dark:text-[#D4AF37] mb-1.5">المقر والتواصل</p>
                      <p className="text-sm text-[#57534E] dark:text-[#A8A29E]">{profile.location}</p>
                    </div>
                  </div>
                  <div className="pt-2">
                    <Link
                      to="/about"
                      className="inline-flex items-center gap-2 rounded-xl border border-[#D8CEB8] dark:border-[#332E24] px-5 py-2.5 text-sm font-medium hover:border-[#B8860B] transition-colors min-h-[44px]"
                    >
                      <span>اقرأ السيرة الكاملة</span>
                      <ArrowLeft className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      );
    }

    if (sec.id === 'journey') {
      return (
        <section key={sec.id} className={`py-14 sm:py-16 ${sectionBgClass(sec.backgroundTone)}`}>
          <div className="mx-auto max-w-6xl px-5 sm:px-6 space-y-8">
            <Reveal>
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div className="space-y-1.5">
                  <h2 className="text-2xl sm:text-3xl font-bold">{sec.title}</h2>
                  <p className="text-sm text-[#57534E] dark:text-[#A8A29E]">{sec.subtitle}</p>
                </div>
                <Link
                  to="/journey"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[#8B6508] dark:text-[#D4AF37] hover:underline whitespace-nowrap"
                >
                  <span>الخط الزمني الكامل</span>
                  <ArrowLeft className="w-4 h-4" />
                </Link>
              </div>
            </Reveal>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {topMilestones.map((item, idx) => (
                <Reveal key={item.id} delay={idx * 0.05}>
                  <div
                    className="border border-[#E5DEC9] dark:border-[#2A261E] bg-white dark:bg-[#171614] p-6 space-y-3 h-full"
                    style={{ borderRadius: 'var(--card-radius, 14px)' }}
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono-num font-semibold text-[#8B6508] dark:text-[#D4AF37]">
                        {item.year}
                      </span>
                      {item.highlightMetric && (
                        <span className="text-[#78716C] dark:text-[#A8A29E]">{item.highlightMetric}</span>
                      )}
                    </div>
                    <h3 className="text-lg font-bold text-[#141414] dark:text-[#F5F2EB]">{item.title}</h3>
                    <p className="text-xs font-medium text-[#8B6508] dark:text-[#D4AF37]">{item.subtitle}</p>
                    <p className="text-sm leading-relaxed text-[#57534E] dark:text-[#A8A29E]">{item.description}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      );
    }

    if (sec.id === 'cta') {
      return (
        <section key={sec.id} className={`py-14 sm:py-16 ${sectionBgClass(sec.backgroundTone)}`}>
          <div className="mx-auto max-w-4xl px-5 sm:px-6 text-center space-y-6">
            <Reveal>
              <div className="space-y-3">
                <h2 className="text-2xl sm:text-3xl font-bold text-balance">{builder.followCtaTitle}</h2>
                <p className="text-sm sm:text-base leading-relaxed text-[#57534E] dark:text-[#D6D3CD] max-w-2xl mx-auto">
                  {builder.followCtaDescription}
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-4">
                <Link
                  to="/card"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#141414] dark:bg-[#D4AF37] px-6 py-3 text-sm font-semibold text-white dark:text-[#141414] min-h-[46px]"
                >
                  <CreditCard className="w-4 h-4" />
                  <span>البطاقة الرقمية و QR</span>
                </Link>
                <button
                  type="button"
                  onClick={handleShareWhatsApp}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#C59B27]/50 bg-white dark:bg-[#171614] px-5 py-3 text-sm font-semibold text-[#141414] dark:text-[#F5F2EB] min-h-[46px]"
                >
                  <Share2 className="w-4 h-4 text-[#B8860B] dark:text-[#D4AF37]" />
                  <span>مشاركة عبر واتساب</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleCopyUrl()}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#D8CEB8] dark:border-[#332E24] bg-white dark:bg-[#171614] px-5 py-3 text-sm font-medium min-h-[46px]"
                >
                  <span>نسخ الرابط</span>
                </button>
              </div>
            </Reveal>
          </div>
        </section>
      );
    }

    return null;
  };

  return (
    <div>
      {orderedSections.map(renderSection)}

      {/* Video Inline Modal */}
      {activeVideo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="w-full max-w-3xl rounded-2xl border border-[#E5DEC9] dark:border-[#2E2A22] bg-white dark:bg-[#141416] p-4 sm:p-6 space-y-4 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs text-[#8B6508] dark:text-[#D4AF37]">
                  {activeVideo.category} · {activeVideo.publishedAt}
                </p>
                <h3 className="text-lg font-bold mt-1">{activeVideo.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveVideo(null)}
                aria-label="إغلاق الفيديو"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E5DEC9] dark:border-[#2E2A22] hover:bg-[#FAF8F4] dark:hover:bg-[#1E1C18]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <VideoEmbed
              url={activeVideo.url}
              title={activeVideo.title}
              coverUrl={activeVideo.coverUrl}
              embeddable={activeVideo.embeddable}
            />

            <p className="text-sm leading-relaxed text-[#57534E] dark:text-[#A8A29E]">
              {activeVideo.description}
            </p>
          </div>
        </div>
      )}

      {/* Photo Lightbox */}
      {lightboxPhoto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
          onClick={() => setLightboxPhoto(null)}
        >
          <div
            className="relative max-w-4xl w-full space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between text-white">
              <div>
                <h3 className="text-base font-bold">{lightboxPhoto.title}</h3>
                {lightboxPhoto.cameraNote && (
                  <p className="text-xs font-mono-num text-white/70">{lightboxPhoto.cameraNote}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setLightboxPhoto(null)}
                aria-label="إغلاق"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <img
              src={lightboxPhoto.url}
              alt={lightboxPhoto.title}
              referrerPolicy="no-referrer"
              className="max-h-[75vh] w-full rounded-xl object-contain bg-black"
            />
            <p className="text-sm text-white/85 text-center">{lightboxPhoto.caption}</p>
          </div>
        </div>
      )}
    </div>
  );
};

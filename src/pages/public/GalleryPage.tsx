import React, { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react';
import { useSite } from '../../context/SiteContext';
import type { GalleryPhoto } from '../../types/site';
import { SafeImage } from '../../components/common/SafeImage';
import { Reveal } from '../../components/common/Reveal';

export const GalleryPage: React.FC = () => {
  const { content, loading } = useSite();
  const [selectedAlbumId, setSelectedAlbumId] = useState<string>('all');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const albums = useMemo(() => {
    if (!content) return [];
    return [...content.albums].sort((a, b) => a.order - b.order);
  }, [content]);

  const photos = useMemo(() => {
    if (!content) return [];
    const sorted = [...content.photos].sort((a, b) => a.order - b.order);
    if (selectedAlbumId === 'all') return sorted;
    return sorted.filter((p) => p.albumId === selectedAlbumId);
  }, [content, selectedAlbumId]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (lightboxIndex === null) return;
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowLeft') setLightboxIndex((i) => (i === null ? null : (i + 1) % photos.length));
      if (e.key === 'ArrowRight') setLightboxIndex((i) => (i === null ? null : (i - 1 + photos.length) % photos.length));
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIndex, photos.length]);

  if (loading || !content) {
    return <div className="mx-auto max-w-6xl px-5 py-16 text-center text-sm text-[#78716C]">جاري التحميل...</div>;
  }

  const activePhoto: GalleryPhoto | null = lightboxIndex !== null ? photos[lightboxIndex] ?? null : null;

  return (
    <div className="py-10 sm:py-14">
      <div className="mx-auto max-w-6xl px-5 sm:px-6 space-y-10">
        <Reveal>
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-semibold text-[#8B6508] dark:text-[#D4AF37]">المعرض · My Gallery</p>
            <h1 className="text-3xl sm:text-4xl font-bold">معرض الصور والألبومات</h1>
            <p className="text-sm sm:text-base text-[#57534E] dark:text-[#A8A29E]">
              مجموعة مختارة من اللقطات الفوتوغرافية الموزعة على ألبومات متخصصة مع عرض ملء الشاشة.
            </p>
          </div>
        </Reveal>

        {/* Albums Selector Cards */}
        <Reveal>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <button
              type="button"
              onClick={() => setSelectedAlbumId('all')}
              className={`text-right border p-4 transition-colors flex flex-col justify-between min-h-[112px] ${
                selectedAlbumId === 'all'
                  ? 'border-[#B8860B] bg-[#C59B27]/10 dark:bg-[#D4AF37]/10'
                  : 'border-[#E5DEC9] dark:border-[#2A261E] bg-white dark:bg-[#141416] hover:border-[#C59B27]'
              }`}
              style={{ borderRadius: 'var(--card-radius, 14px)' }}
            >
              <span className="text-xs font-mono-num text-[#8B6508] dark:text-[#D4AF37]">
                {content.photos.length} صورة
              </span>
              <div>
                <h2 className="font-bold text-base">جميع الصور</h2>
                <p className="text-xs text-[#78716C] dark:text-[#A8A29E] mt-0.5">الأرشيف الكامل</p>
              </div>
            </button>

            {albums.map((alb) => {
              const count = content.photos.filter((p) => p.albumId === alb.id).length;
              const isSelected = selectedAlbumId === alb.id;
              return (
                <button
                  key={alb.id}
                  type="button"
                  onClick={() => setSelectedAlbumId(alb.id)}
                  className={`group relative overflow-hidden text-right border transition-colors min-h-[112px] ${
                    isSelected
                      ? 'border-[#B8860B] ring-1 ring-[#B8860B]'
                      : 'border-[#E5DEC9] dark:border-[#2A261E] hover:border-[#C59B27]'
                  }`}
                  style={{ borderRadius: 'var(--card-radius, 14px)' }}
                >
                  <SafeImage
                    src={alb.coverUrl}
                    alt={alb.title}
                    className="absolute inset-0 h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/25" />
                  <div className="relative z-10 flex h-full flex-col justify-between p-4 text-white">
                    <span className="text-xs font-mono-num text-[#E5C158]">{count} صور</span>
                    <div>
                      <h2 className="font-bold text-sm sm:text-base">{alb.title}</h2>
                      <p className="text-[11px] text-white/75 line-clamp-1">{alb.description}</p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </Reveal>

        {/* Responsive Masonry Layout */}
        {photos.length === 0 ? (
          <div className="rounded-2xl border border-[#E5DEC9] dark:border-[#2E2A22] bg-white dark:bg-[#141416] p-12 text-center text-sm text-[#78716C]">
            لا توجد صور في هذا الألبوم حالياً.
          </div>
        ) : (
          <div className="columns-1 sm:columns-2 lg:columns-3 gap-5 space-y-5">
            {photos.map((photo, index) => (
              <div
                key={photo.id}
                className="break-inside-avoid overflow-hidden border border-[#E5DEC9] dark:border-[#2A261E] bg-white dark:bg-[#141416] group"
                style={{ borderRadius: 'var(--card-radius, 14px)' }}
              >
                <button
                  type="button"
                  onClick={() => setLightboxIndex(index)}
                  className="relative block w-full overflow-hidden text-right"
                >
                  <SafeImage
                    src={photo.url}
                    alt={photo.title}
                    loading="lazy"
                    className="w-full h-auto object-cover group-hover:scale-[1.02] transition-transform duration-500"
                  />
                  <div className="absolute top-3 left-3 flex h-9 w-9 items-center justify-center rounded-full bg-black/50 text-white opacity-0 group-hover:opacity-100 transition-opacity">
                    <Maximize2 className="w-4 h-4" />
                  </div>
                </button>
                <div className="p-4 space-y-1">
                  <div className="flex items-center justify-between gap-2 text-xs text-[#78716C] dark:text-[#A8A29E]">
                    <span className="font-mono-num">{photo.takenAt}</span>
                    {photo.cameraNote && <span className="font-mono-num">{photo.cameraNote}</span>}
                  </div>
                  <h3 className="font-bold text-base text-[#141414] dark:text-[#F5F2EB]">{photo.title}</h3>
                  <p className="text-xs leading-relaxed text-[#57534E] dark:text-[#A8A29E]">{photo.caption}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Fullscreen Lightbox */}
      {activePhoto && lightboxIndex !== null && (
        <div
          className="fixed inset-0 z-50 flex flex-col justify-between bg-black/95 p-4 sm:p-6 text-white"
          onClick={() => setLightboxIndex(null)}
        >
          <div className="flex items-center justify-between" onClick={(e) => e.stopPropagation()}>
            <div>
              <h3 className="font-bold text-base sm:text-lg">{activePhoto.title}</h3>
              <p className="text-xs text-white/70 font-mono-num">
                {lightboxIndex + 1} / {photos.length} {activePhoto.cameraNote ? `· ${activePhoto.cameraNote}` : ''}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setLightboxIndex(null)}
              aria-label="إغلاق العرض"
              className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div
            className="relative flex-1 flex items-center justify-center my-4"
            onClick={(e) => e.stopPropagation()}
          >
            {photos.length > 1 && (
              <button
                type="button"
                onClick={() => setLightboxIndex((lightboxIndex - 1 + photos.length) % photos.length)}
                aria-label="الصورة السابقة"
                className="absolute right-2 sm:right-4 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-black/60 border border-white/20 hover:bg-black/80"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            )}

            <img
              src={activePhoto.url}
              alt={activePhoto.title}
              referrerPolicy="no-referrer"
              className="max-h-[75vh] max-w-full rounded-xl object-contain"
            />

            {photos.length > 1 && (
              <button
                type="button"
                onClick={() => setLightboxIndex((lightboxIndex + 1) % photos.length)}
                aria-label="الصورة التالية"
                className="absolute left-2 sm:left-4 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-black/60 border border-white/20 hover:bg-black/80"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}
          </div>

          <p className="text-center text-sm text-white/85 max-w-2xl mx-auto">{activePhoto.caption}</p>
        </div>
      )}
    </div>
  );
};

import React from 'react';
import { ExternalLink, Play } from 'lucide-react';

export function isSafeExternalUrl(rawUrl: string): boolean {
  if (!rawUrl) return false;
  if (rawUrl.startsWith('/') && !rawUrl.startsWith('//')) return true;
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function getEmbedInfo(rawUrl: string): { kind: 'youtube' | 'vimeo' | 'video' | 'external'; embedUrl?: string } {
  if (!isSafeExternalUrl(rawUrl)) return { kind: 'external' };

  if (rawUrl.startsWith('/uploads/') || /\.(mp4|webm)(\?.*)?$/i.test(rawUrl)) {
    return { kind: 'video', embedUrl: rawUrl };
  }

  try {
    const u = new URL(rawUrl);
    const hostname = u.hostname.toLowerCase();
    if (hostname === 'youtube.com' || hostname.endsWith('.youtube.com')) {
      const id = u.searchParams.get('v');
      if (id) return { kind: 'youtube', embedUrl: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}` };
      const parts = u.pathname.split('/').filter(Boolean);
      if (parts[0] === 'shorts' && parts[1]) {
        return { kind: 'youtube', embedUrl: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(parts[1])}` };
      }
    }
    if (hostname === 'youtu.be') {
      const id = u.pathname.replace('/', '');
      if (id) return { kind: 'youtube', embedUrl: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}` };
    }
    if (hostname === 'vimeo.com' || hostname.endsWith('.vimeo.com')) {
      const id = u.pathname.split('/').filter(Boolean)[0];
      if (id && /^\d+$/.test(id)) {
        return { kind: 'vimeo', embedUrl: `https://player.vimeo.com/video/${id}` };
      }
    }
  } catch {
    return { kind: 'external' };
  }

  return { kind: 'external' };
}

interface VideoEmbedProps {
  url: string;
  title: string;
  coverUrl?: string;
  embeddable: boolean;
  isVertical?: boolean;
}

export const VideoEmbed: React.FC<VideoEmbedProps> = ({ url, title, coverUrl, embeddable, isVertical = false }) => {
  const info = getEmbedInfo(url);
  const aspectClass = isVertical ? 'video-embed--vertical' : 'video-embed--landscape';

  if (embeddable && info.kind === 'video' && info.embedUrl) {
    return (
      <video
        src={info.embedUrl}
        poster={coverUrl}
        controls
        playsInline
        preload="none"
        className={`${aspectClass} rounded-xl bg-black object-contain`}
      />
    );
  }

  if (embeddable && (info.kind === 'youtube' || info.kind === 'vimeo') && info.embedUrl) {
    return (
      <div className={`relative ${aspectClass} overflow-hidden rounded-xl bg-black`}>
        <iframe
          src={info.embedUrl}
          title={title}
          loading="eager"
          referrerPolicy="strict-origin-when-cross-origin"
          allow="encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          className="absolute inset-0 h-full w-full border-0"
        />
      </div>
    );
  }

  return (
    <div className={`relative ${aspectClass} overflow-hidden rounded-xl border border-[#E5DEC9] dark:border-[#2E2A22] bg-[#141414]`}>
      {coverUrl && (
        <img
          src={coverUrl}
          alt={title}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover opacity-55"
        />
      )}
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center bg-black/45">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#C59B27] text-white">
          <Play className="h-5 w-5 fill-current" />
        </div>
        <p className="text-sm text-white/90 max-w-md">
          هذا الفيديو متاح للمشاهدة مباشرة عبر المصدر الأصلي.
        </p>
        {isSafeExternalUrl(url) && (
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2.5 text-sm font-medium text-[#141414] hover:bg-[#FAF8F4] transition-colors min-h-[44px]"
          >
            <span>فتح الفيديو في المصدر</span>
            <ExternalLink className="w-4 h-4" />
          </a>
        )}
      </div>
    </div>
  );
};

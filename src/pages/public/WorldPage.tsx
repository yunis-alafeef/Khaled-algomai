import React from 'react';
import { Disc3, ExternalLink } from 'lucide-react';
import { useSite } from '../../context/SiteContext';
import { SafeImage } from '../../components/common/SafeImage';
import { isSafeExternalUrl } from '../../components/common/VideoEmbed';
import { Reveal } from '../../components/common/Reveal';

export const WorldPage: React.FC = () => {
  const { content, loading } = useSite();

  if (loading || !content) {
    return <div className="mx-auto max-w-6xl px-5 py-16 text-center text-sm text-[#78716C]">جاري التحميل...</div>;
  }

  const items = [...content.worldItems].sort((a, b) => a.order - b.order);
  const { profile } = content;

  return (
    <div className="py-10 sm:py-14">
      <div className="mx-auto max-w-6xl px-5 sm:px-6 space-y-12">
        <Reveal>
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-semibold text-[#8B6508] dark:text-[#D4AF37]">عالمي · My World</p>
            <h1 className="text-3xl sm:text-4xl font-bold">الاهتمامات والأشياء التي أحبها</h1>
            <p className="text-sm sm:text-base text-[#57534E] dark:text-[#A8A29E]">
              نظرة قريبة على مصادر الإلهام اليومية، الطقوس الإبداعية، والهوايات التي تشكل ذائقتي.
            </p>
          </div>
        </Reveal>

        {profile.nowPlaying.enabled && (
          <Reveal>
            <div
              className="border border-[#C59B27]/45 bg-gradient-to-l from-[#FAF8F4] to-[#F3ECDC] dark:from-[#171510] dark:to-[#1E1A12] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              style={{ borderRadius: 'var(--card-radius, 16px)' }}
            >
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#C59B27]/15 text-[#8B6508] dark:text-[#D4AF37] shrink-0">
                  <Disc3 className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-[#8B6508] dark:text-[#D4AF37]">
                    {profile.nowPlaying.label} · {profile.nowPlaying.subtitle}
                  </p>
                  <h2 className="text-lg sm:text-xl font-bold">{profile.nowPlaying.title}</h2>
                </div>
              </div>
            </div>
          </Reveal>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {items.map((item, idx) => (
            <Reveal key={item.id} delay={idx * 0.05}>
              <article
                className="flex flex-col border border-[#E5DEC9] dark:border-[#2A261E] bg-white dark:bg-[#141416] overflow-hidden h-full"
                style={{ borderRadius: 'var(--card-radius, 14px)' }}
              >
                {item.imageUrl && (
                  <div className="aspect-[16/10] overflow-hidden bg-[#F3EFE6] dark:bg-[#1E1C18]">
                    <SafeImage src={item.imageUrl} alt={item.title} className="h-full w-full object-cover" />
                  </div>
                )}
                <div className="p-6 space-y-2.5 flex-1 flex flex-col justify-between">
                  <div className="space-y-2">
                    <p className="text-xs font-medium text-[#8B6508] dark:text-[#D4AF37]">{item.category}</p>
                    <h2 className="text-xl font-bold">{item.title}</h2>
                    <p className="text-sm leading-relaxed text-[#57534E] dark:text-[#A8A29E]">
                      {item.description}
                    </p>
                  </div>

                  {item.link && isSafeExternalUrl(item.link) && (
                    <a
                      href={item.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8B6508] dark:text-[#D4AF37] pt-2 hover:underline"
                    >
                      <span>استكشاف المزيد</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </div>
  );
};

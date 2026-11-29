import React from 'react';
import { useSite } from '../../context/SiteContext';
import { Reveal } from '../../components/common/Reveal';

export const JourneyPage: React.FC = () => {
  const { content, loading } = useSite();

  if (loading || !content) {
    return <div className="mx-auto max-w-4xl px-5 py-16 text-center text-sm text-[#78716C]">جاري التحميل...</div>;
  }

  const milestones = [...content.journey].sort((a, b) => a.order - b.order);

  return (
    <div className="py-10 sm:py-14">
      <div className="mx-auto max-w-4xl px-5 sm:px-6 space-y-12">
        <Reveal>
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-semibold text-[#8B6508] dark:text-[#D4AF37]">رحلتي · My Journey</p>
            <h1 className="text-3xl sm:text-4xl font-bold">محطات زمنية وإنجازات</h1>
            <p className="text-sm sm:text-base text-[#57534E] dark:text-[#A8A29E]">
              تسلسل زمني يوثق المراحل المفصلية والتجارب التي شكلت مسيرة {content.profile.nameAr}.
            </p>
          </div>
        </Reveal>

        <div className="relative space-y-6 before:absolute before:top-2 before:bottom-2 before:right-4 sm:before:right-6 before:w-px before:bg-[#E5DEC9] dark:before:bg-[#2E2A22]">
          {milestones.map((item, idx) => (
            <Reveal key={item.id} delay={idx * 0.05}>
              <div className="relative pr-11 sm:pr-14">
                <div className="absolute right-[10px] sm:right-[18px] top-6 h-3 w-3 rounded-full border-2 border-[#B8860B] dark:border-[#D4AF37] bg-[#FAF8F4] dark:bg-[#0B0B0C]" />
                <div
                  className="border border-[#E5DEC9] dark:border-[#2A261E] bg-white dark:bg-[#141416] p-5 sm:p-6 space-y-2.5"
                  style={{ borderRadius: 'var(--card-radius, 14px)' }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-mono-num font-bold text-[#8B6508] dark:text-[#D4AF37]">
                      {item.year}
                    </span>
                    {item.highlightMetric && (
                      <span className="text-[#78716C] dark:text-[#A8A29E]">{item.highlightMetric}</span>
                    )}
                  </div>
                  <h2 className="text-xl font-bold">{item.title}</h2>
                  <p className="text-xs font-medium text-[#8B6508] dark:text-[#D4AF37]">{item.subtitle}</p>
                  <p className="text-sm sm:text-base leading-relaxed text-[#57534E] dark:text-[#D6D3CD]">
                    {item.description}
                  </p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </div>
  );
};

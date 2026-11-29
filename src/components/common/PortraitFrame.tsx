import React, { useState } from 'react';
import { User } from 'lucide-react';

interface PortraitFrameProps {
  src?: string;
  nameAr: string;
  nameEn: string;
  className?: string;
  aspectClass?: string;
  showSlotHint?: boolean;
  loading?: 'eager' | 'lazy';
  fetchPriority?: 'high' | 'low' | 'auto';
  sizes?: string;
}

export const PortraitFrame: React.FC<PortraitFrameProps> = ({
  src,
  nameAr,
  nameEn,
  className = '',
  aspectClass = 'aspect-[3/4]',
  showSlotHint = false,
  loading = 'lazy',
  fetchPriority = 'auto',
  sizes = '(max-width: 768px) 90vw, 42vw',
}) => {
  const [failed, setFailed] = useState(false);
  const hasPhoto = Boolean(src && src.trim().length > 0 && !failed);

  return (
    <div
      className={`relative overflow-hidden border border-[#E5DEC9] dark:border-[#2E2A22] bg-[#FAF8F4] dark:bg-[#171614] ${aspectClass} ${className}`}
      style={{ borderRadius: 'var(--card-radius, 16px)' }}
    >
      {hasPhoto ? (
        <img
          src={src}
          alt={`${nameAr} | ${nameEn}`}
          referrerPolicy="no-referrer"
          loading={loading}
          fetchPriority={fetchPriority}
          decoding="async"
          sizes={sizes}
          onError={() => setFailed(true)}
          className="h-full w-full object-cover object-[50%_28%]"
        />
      ) : (
        <div className="relative flex h-full w-full flex-col items-center justify-between p-6 sm:p-8 text-center bg-gradient-to-b from-[#FFFFFF] via-[#FAF8F4] to-[#F3EDE0] dark:from-[#1C1B18] dark:via-[#141412] dark:to-[#0E0D0C]">
          {/* Subtle architectural gold hairline inner frame */}
          <div className="pointer-events-none absolute inset-4 rounded-xl border border-[#C59B27]/35 dark:border-[#D4AF37]/25" />

          <div className="relative z-10 w-full flex items-center justify-between text-[11px] text-[#8B6508] dark:text-[#D4AF37] pt-1 px-2">
            <span>الهوية الشخصية</span>
            <span className="font-serif-en tracking-wide">Portrait</span>
          </div>

          <div className="relative z-10 flex flex-col items-center gap-4 my-auto">
            <div className="flex h-20 w-20 sm:h-24 sm:w-24 items-center justify-center rounded-full border border-[#C59B27]/45 bg-white/80 dark:bg-[#1E1C18] shadow-sm">
              <User className="h-9 w-9 text-[#B8860B] dark:text-[#D4AF37]" strokeWidth={1.3} />
            </div>
            <div className="space-y-1">
              <p className="text-xl sm:text-2xl font-bold text-[#141414] dark:text-[#F5F2EB]">{nameAr}</p>
              <p className="font-serif-en text-sm sm:text-base tracking-wider text-[#8B6508] dark:text-[#D4AF37]">
                {nameEn}
              </p>
            </div>
            {showSlotHint && (
              <p className="max-w-[220px] text-xs leading-relaxed text-[#78716C] dark:text-[#A8A29E]">
                إطار الصورة الشخصية مهيأ لرفع صورة خالد الحقيقية من لوحة التحكم.
              </p>
            )}
          </div>

          <div className="relative z-10 w-full flex items-center justify-center gap-2 pb-1 text-[11px] text-[#78716C] dark:text-[#A8A29E]">
            <span>خ ج</span>
            <span aria-hidden="true">·</span>
            <span className="font-serif-en">K.A.</span>
          </div>
        </div>
      )}
    </div>
  );
};

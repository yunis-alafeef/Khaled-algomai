import React, { useState } from 'react';
import { ExternalLink, QrCode, X } from 'lucide-react';
import { useSite } from '../../context/SiteContext';
import { api } from '../../services/api';
import type { SocialAccount } from '../../types/site';
import { SocialIcon } from '../../components/common/SocialIcon';
import { QrCodeDisplay } from '../../components/common/QrCodeDisplay';
import { isSafeExternalUrl } from '../../components/common/VideoEmbed';
import { SafeImage } from '../../components/common/SafeImage';
import { Reveal } from '../../components/common/Reveal';

export const SocialPage: React.FC = () => {
  const { content, loading } = useSite();
  const [qrAccount, setQrAccount] = useState<SocialAccount | null>(null);

  if (loading || !content) {
    return <div className="mx-auto max-w-5xl px-5 py-16 text-center text-sm text-[#78716C]">جاري التحميل...</div>;
  }

  const accounts = [...content.socialAccounts]
    .filter((s) => s.visible)
    .sort((a, b) => a.order - b.order);

  const handleVisit = (acc: SocialAccount) => {
    void api.recordSocialClick(acc.id);
  };

  return (
    <div className="py-10 sm:py-14">
      <div className="mx-auto max-w-6xl px-5 sm:px-6 space-y-10">
        <Reveal>
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-semibold text-[#8B6508] dark:text-[#D4AF37]">حساباتي · Social Media</p>
            <h1 className="text-3xl sm:text-4xl font-bold">القنوات والحسابات الرسمية</h1>
            <p className="text-sm sm:text-base leading-relaxed text-[#57534E] dark:text-[#A8A29E]">
              جميع حسابات {content.profile.nameAr} الموثقة للتواصل المباشر ومتابعة المحتوى اليومي، مع رمز QR مستقل لكل منصة.
            </p>
          </div>
        </Reveal>

        {accounts.length === 0 ? (
          <div className="rounded-2xl border border-[#E5DEC9] dark:border-[#2E2A22] bg-white dark:bg-[#141416] p-10 text-center text-sm text-[#78716C]">
            لا توجد حسابات ظاهرة حالياً.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {accounts.map((acc, idx) => (
              <Reveal key={acc.id} delay={idx * 0.04}>
                <div
                  className="flex flex-col justify-between gap-5 border border-[#E5DEC9] dark:border-[#2A261E] bg-white dark:bg-[#141416] p-5 sm:p-6 hover:border-[#B8860B] transition-colors h-full"
                  style={{ borderRadius: 'var(--card-radius, 14px)' }}
                >
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        {acc.avatarUrl ? (
                          <SafeImage
                            src={acc.avatarUrl}
                            alt={acc.platformName}
                            className="h-12 w-12 rounded-xl object-cover border border-[#E5DEC9] dark:border-[#2E2A22]"
                          />
                        ) : (
                          <div
                            className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#E5DEC9] dark:border-[#2E2A22] bg-[#FAF8F4] dark:bg-[#1D1B17]"
                            style={{ color: acc.accentColor }}
                          >
                            <SocialIcon platform={acc.platform} className="w-5 h-5" />
                          </div>
                        )}

                        <div>
                          <h2 className="text-base font-bold text-[#141414] dark:text-[#F5F2EB]">
                            {acc.platformName}
                          </h2>
                          <p className="text-xs font-mono-num text-[#8B6508] dark:text-[#D4AF37]" dir="ltr">
                            {acc.username}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => setQrAccount(acc)}
                        aria-label={`رمز QR لحساب ${acc.platformName}`}
                        className="flex min-h-[42px] min-w-[42px] items-center justify-center rounded-xl border border-[#E5DEC9] dark:border-[#2E2A22] text-[#57534E] dark:text-[#D6D3CD] hover:border-[#C59B27] hover:text-[#B8860B] transition-colors"
                      >
                        <QrCode className="w-4 h-4" />
                      </button>
                    </div>

                    <p className="text-sm leading-relaxed text-[#57534E] dark:text-[#A8A29E]">
                      {acc.description}
                    </p>
                  </div>

                  <div className="flex items-center gap-2.5 pt-2 border-t border-[#F3EFE6] dark:border-[#22201C]">
                    <a
                      href={isSafeExternalUrl(acc.url) ? acc.url : '#'}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => handleVisit(acc)}
                      className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#141414] dark:bg-[#D4AF37] px-4 py-2.5 text-sm font-semibold text-white dark:text-[#141414] hover:bg-[#292524] dark:hover:bg-[#E5C158] transition-colors min-h-[44px]"
                    >
                      <span>زيارة الحساب</span>
                      <ExternalLink className="w-4 h-4" />
                    </a>
                    <button
                      type="button"
                      onClick={() => setQrAccount(acc)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#E5DEC9] dark:border-[#2E2A22] px-3.5 py-2.5 text-xs font-medium hover:border-[#C59B27] min-h-[44px]"
                    >
                      <span>QR</span>
                    </button>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        )}
      </div>

      {/* QR Modal */}
      {qrAccount && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          onClick={() => setQrAccount(null)}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-[#E5DEC9] dark:border-[#2E2A22] bg-white dark:bg-[#141416] p-6 text-center space-y-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div className="text-right">
                <h3 className="text-base font-bold">{qrAccount.platformName}</h3>
                <p className="text-xs font-mono-num text-[#8B6508] dark:text-[#D4AF37]" dir="ltr">
                  {qrAccount.username}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setQrAccount(null)}
                aria-label="إغلاق"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E5DEC9] dark:border-[#2E2A22]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <QrCodeDisplay
              value={qrAccount.url}
              size={200}
              label={`khaled-${qrAccount.platform}`}
              showDownload
            />

            <p className="text-xs text-[#78716C] dark:text-[#A8A29E] truncate" dir="ltr">
              {qrAccount.url}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

import React, { useState } from 'react';
import QRCode from 'qrcode';
import { Download, Mail, MapPin, Phone, Printer, Share2 } from 'lucide-react';
import { useSite } from '../../context/SiteContext';
import { PortraitFrame } from '../../components/common/PortraitFrame';
import { QrCodeDisplay } from '../../components/common/QrCodeDisplay';
import { SocialIcon } from '../../components/common/SocialIcon';
import { isSafeExternalUrl } from '../../components/common/VideoEmbed';

export const DigitalCardPage: React.FC = () => {
  const { content, loading, notify } = useSite();
  const [exportingPng, setExportingPng] = useState(false);

  if (loading || !content) {
    return <div className="mx-auto max-w-3xl px-5 py-16 text-center text-sm text-[#78716C]">جاري التحميل...</div>;
  }

  const { profile, socialAccounts } = content;
  const visibleSocials = [...socialAccounts].filter((s) => s.visible).sort((a, b) => a.order - b.order).slice(0, 6);
  const cardUrl = typeof window !== 'undefined' ? `${window.location.origin}/card` : 'https://khaledaljumai.com/card';

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${profile.nameAr} | ${profile.nameEn}`,
          text: profile.tagline,
          url: cardUrl,
        });
        return;
      } catch {
        // Fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(cardUrl);
      notify('تم نسخ رابط البطاقة الرقمية.');
    } catch {
      notify('تعذر نسخ الرابط.', 'error');
    }
  };

  const handleDownloadPng = async () => {
    setExportingPng(true);
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 1080;
      canvas.height = 1520;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas unavailable');

      // Background ivory luxury card
      ctx.fillStyle = '#FAF8F4';
      ctx.fillRect(0, 0, 1080, 1520);

      // Gold outer architectural border
      ctx.strokeStyle = '#C59B27';
      ctx.lineWidth = 4;
      ctx.strokeRect(48, 48, 984, 1424);

      ctx.strokeStyle = '#E5D5A6';
      ctx.lineWidth = 2;
      ctx.strokeRect(68, 68, 944, 1384);

      // Portrait circle or monogram
      const centerX = 540;
      const portraitY = 260;
      const radius = 125;

      if (profile.portraitUrl) {
        await new Promise<void>((resolve) => {
          const img = new Image();
          img.crossOrigin = 'anonymous';
          img.onload = () => {
            ctx.save();
            ctx.beginPath();
            ctx.arc(centerX, portraitY, radius, 0, Math.PI * 2);
            ctx.closePath();
            ctx.clip();
            const scale = Math.max((radius * 2) / img.width, (radius * 2) / img.height);
            const dw = img.width * scale;
            const dh = img.height * scale;
            ctx.drawImage(img, centerX - dw / 2, portraitY - dh / 2, dw, dh);
            ctx.restore();
            resolve();
          };
          img.onerror = () => resolve();
          img.src = profile.portraitUrl;
        });
      } else {
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(centerX, portraitY, radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#C59B27';
        ctx.lineWidth = 4;
        ctx.stroke();

        ctx.fillStyle = '#141414';
        ctx.font = 'bold 54px "IBM Plex Sans Arabic", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('خ ج', centerX, portraitY + 18);
      }

      // Name AR + EN
      ctx.fillStyle = '#141414';
      ctx.textAlign = 'center';
      ctx.font = 'bold 58px "IBM Plex Sans Arabic", sans-serif';
      ctx.fillText(profile.nameAr, centerX, 470);

      ctx.fillStyle = '#8B6508';
      ctx.font = '600 34px "Cormorant Garamond", Georgia, serif';
      ctx.fillText(profile.nameEn, centerX, 524);

      // Tagline wrapped
      ctx.fillStyle = '#57534E';
      ctx.font = '400 28px "IBM Plex Sans Arabic", sans-serif';
      const words = profile.tagline.split(' ');
      let line = '';
      let y = 595;
      for (const word of words) {
        const test = line ? `${line} ${word}` : word;
        if (ctx.measureText(test).width > 780) {
          ctx.fillText(line, centerX, y);
          line = word;
          y += 44;
        } else {
          line = test;
        }
      }
      if (line) ctx.fillText(line, centerX, y);

      // Divider
      ctx.strokeStyle = '#E5DEC9';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(180, 740);
      ctx.lineTo(900, 740);
      ctx.stroke();

      // Contact Details
      ctx.fillStyle = '#141414';
      ctx.font = '500 26px "IBM Plex Sans Arabic", sans-serif';
      ctx.fillText(`${profile.location}  ·  ${profile.email}`, centerX, 800);
      ctx.fillText(profile.phone, centerX, 845);

      // QR Code in center bottom
      const qrDataUrl = await QRCode.toDataURL(cardUrl, {
        width: 340,
        margin: 2,
        color: { dark: '#141414', light: '#FFFFFF' },
      });
      await new Promise<void>((resolve) => {
        const qrImg = new Image();
        qrImg.onload = () => {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(centerX - 180, 910, 360, 360);
          ctx.strokeStyle = '#E5DEC9';
          ctx.strokeRect(centerX - 180, 910, 360, 360);
          ctx.drawImage(qrImg, centerX - 170, 920, 340, 340);
          resolve();
        };
        qrImg.src = qrDataUrl;
      });

      ctx.fillStyle = '#8B6508';
      ctx.font = '500 24px "IBM Plex Sans Arabic", sans-serif';
      ctx.fillText('امسح الرمز لزيارة المنصة الرقمية', centerX, 1340);

      const url = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = url;
      a.download = 'khaled-aljumai-digital-card.png';
      a.click();
      notify('تم تحميل البطاقة الرقمية بصيغة PNG.');
    } catch {
      notify('تعذر تصدير البطاقة كصورة.', 'error');
    } finally {
      setExportingPng(false);
    }
  };

  const handlePrintPdf = () => {
    window.print();
  };

  return (
    <div className="py-10 sm:py-14">
      <div className="mx-auto max-w-2xl px-5 sm:px-6 space-y-8">
        <div className="text-center space-y-2 no-print">
          <p className="text-xs font-semibold text-[#8B6508] dark:text-[#D4AF37]">البطاقة الرقمية · Digital Card</p>
          <h1 className="text-3xl font-bold">بطاقة التعريف الرقمية</h1>
          <p className="text-sm text-[#57534E] dark:text-[#A8A29E]">
            بطاقة قابلة للمشاركة الفورية أو التنزيل بصيغة PNG و PDF.
          </p>
        </div>

        {/* Luxury Card Surface */}
        <div
          className="relative border border-[#C59B27]/45 bg-white dark:bg-[#141416] p-6 sm:p-10 shadow-md space-y-7 text-center"
          style={{ borderRadius: 'var(--card-radius, 20px)' }}
        >
          <div className="mx-auto w-36 sm:w-44">
            <PortraitFrame
              src={profile.portraitUrl}
              nameAr={profile.nameAr}
              nameEn={profile.nameEn}
              aspectClass="aspect-square"
              className="rounded-full"
            />
          </div>

          <div className="space-y-1.5">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#141414] dark:text-[#F5F2EB]">{profile.nameAr}</h2>
            <p className="font-serif-en text-xl text-[#8B6508] dark:text-[#D4AF37]">{profile.nameEn}</p>
            <p className="text-sm leading-relaxed text-[#57534E] dark:text-[#A8A29E] max-w-md mx-auto pt-2">
              {profile.tagline}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-[#57534E] dark:text-[#D6D3CD] border-y border-[#EFE9DA] dark:border-[#25221B] py-4">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#B8860B] dark:text-[#D4AF37]" />
              {profile.location}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-[#B8860B] dark:text-[#D4AF37]" />
              {profile.email}
            </span>
            <span className="inline-flex items-center gap-1.5 font-mono-num" dir="ltr">
              <Phone className="w-3.5 h-3.5 text-[#B8860B] dark:text-[#D4AF37]" />
              {profile.phone}
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5">
            {visibleSocials.map((acc) => (
              <a
                key={acc.id}
                href={isSafeExternalUrl(acc.url) ? acc.url : '#'}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={acc.platformName}
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#E5DEC9] dark:border-[#2E2A22] bg-[#FAF8F4] dark:bg-[#1C1B18] text-[#141414] dark:text-[#F5F2EB] hover:border-[#B8860B] hover:text-[#B8860B]"
              >
                <SocialIcon platform={acc.platform} className="w-4 h-4" />
              </a>
            ))}
          </div>

          <div className="pt-2">
            <QrCodeDisplay value={cardUrl} size={170} label="khaled-digital-card" />
            <p className="text-xs text-[#78716C] dark:text-[#A8A29E] mt-2">
              امسح رمز QR للوصول السريع إلى بطاقة خالد الجماعي
            </p>
          </div>
        </div>

        {/* Export & Share Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 no-print">
          <button
            type="button"
            onClick={() => void handleShare()}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#141414] dark:bg-[#D4AF37] px-4 py-3 text-sm font-semibold text-white dark:text-[#141414] min-h-[48px]"
          >
            <Share2 className="w-4 h-4" />
            <span>مشاركة البطاقة</span>
          </button>

          <button
            type="button"
            disabled={exportingPng}
            onClick={() => void handleDownloadPng()}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#E5DEC9] dark:border-[#2E2A22] bg-white dark:bg-[#141416] px-4 py-3 text-sm font-medium hover:border-[#B8860B] min-h-[48px]"
          >
            <Download className="w-4 h-4 text-[#B8860B] dark:text-[#D4AF37]" />
            <span>{exportingPng ? 'جاري التجهيز...' : 'تحميل PNG'}</span>
          </button>

          <button
            type="button"
            onClick={handlePrintPdf}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#E5DEC9] dark:border-[#2E2A22] bg-white dark:bg-[#141416] px-4 py-3 text-sm font-medium hover:border-[#B8860B] min-h-[48px]"
          >
            <Printer className="w-4 h-4 text-[#B8860B] dark:text-[#D4AF37]" />
            <span>حفظ PDF / طباعة</span>
          </button>
        </div>
      </div>
    </div>
  );
};

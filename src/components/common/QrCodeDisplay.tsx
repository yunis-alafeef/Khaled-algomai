import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Download } from 'lucide-react';

interface QrCodeDisplayProps {
  value: string;
  size?: number;
  fgColor?: string;
  bgColor?: string;
  label?: string;
  showDownload?: boolean;
  className?: string;
}

export const QrCodeDisplay: React.FC<QrCodeDisplayProps> = ({
  value,
  size = 180,
  fgColor = '#141414',
  bgColor = '#FFFFFF',
  label = 'qr-code',
  showDownload = false,
  className = '',
}) => {
  const [dataUrl, setDataUrl] = useState<string>('');
  const [svgMarkup, setSvgMarkup] = useState<string>('');

  const resolvedValue = React.useMemo(() => {
    if (!value) return 'https://khaledaljumai.com';
    if (value.startsWith('/') && typeof window !== 'undefined') {
      return `${window.location.origin}${value}`;
    }
    return value;
  }, [value]);

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(resolvedValue, {
      width: size * 2,
      margin: 2,
      color: { dark: fgColor, light: bgColor },
    })
      .then((url) => {
        if (active) setDataUrl(url);
      })
      .catch(() => undefined);

    QRCode.toString(resolvedValue, {
      type: 'svg',
      margin: 2,
      color: { dark: fgColor, light: bgColor },
    })
      .then((svg) => {
        if (active) setSvgMarkup(svg);
      })
      .catch(() => undefined);

    return () => {
      active = false;
    };
  }, [resolvedValue, size, fgColor, bgColor]);

  const downloadPng = () => {
    if (!dataUrl) return;
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `${label.replace(/\s+/g, '-').toLowerCase()}.png`;
    link.click();
  };

  const downloadSvg = () => {
    if (!svgMarkup) return;
    const blob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${label.replace(/\s+/g, '-').toLowerCase()}.svg`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className={`inline-flex flex-col items-center gap-3 ${className}`}>
      <div
        className="overflow-hidden rounded-xl border border-[#E5DEC9] dark:border-[#2E2A22] p-2 bg-white shadow-xs"
        style={{ backgroundColor: bgColor }}
      >
        {dataUrl ? (
          <img
            src={dataUrl}
            alt={`رمز QR لـ ${label}`}
            width={size}
            height={size}
            className="block rounded-lg"
            style={{ width: size, height: size }}
          />
        ) : (
          <div style={{ width: size, height: size }} className="animate-pulse rounded-lg bg-[#F3EFE6]" />
        )}
      </div>

      {showDownload && (
        <div className="flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={downloadPng}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5DEC9] dark:border-[#2E2A22] bg-white dark:bg-[#1C1B18] px-3 py-2 text-xs font-medium text-[#141414] dark:text-[#F5F2EB] hover:border-[#C59B27] transition-colors min-h-[40px]"
          >
            <Download className="w-3.5 h-3.5 text-[#B8860B] dark:text-[#D4AF37]" />
            <span>PNG</span>
          </button>
          <button
            type="button"
            onClick={downloadSvg}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5DEC9] dark:border-[#2E2A22] bg-white dark:bg-[#1C1B18] px-3 py-2 text-xs font-medium text-[#141414] dark:text-[#F5F2EB] hover:border-[#C59B27] transition-colors min-h-[40px]"
          >
            <Download className="w-3.5 h-3.5 text-[#B8860B] dark:text-[#D4AF37]" />
            <span>SVG</span>
          </button>
        </div>
      )}
    </div>
  );
};

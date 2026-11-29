import React, { useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  className?: string;
  compact?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ className = '', compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className={`inline-flex items-center justify-center gap-2 rounded-lg border border-[#C59B27]/40 bg-[#C59B27]/10 px-4 py-2.5 text-sm font-medium text-[#8B6508] dark:text-[#E5C158] hover:bg-[#C59B27]/20 transition-colors whitespace-nowrap shrink-0 min-h-[44px] ${className}`}
      >
        <Download className="w-4 h-4 shrink-0" />
        <span>{compact ? 'تثبيت التطبيق' : 'تثبيت منصة خالد كتطبيق'}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={`inline-flex items-center justify-center gap-2 rounded-lg border border-[#E5DEC9] dark:border-[#2E2A22] px-4 py-2.5 text-sm font-medium text-[#141414] dark:text-[#F5F2EB] hover:bg-[#F3EFE6] dark:hover:bg-[#1E1C18] transition-colors whitespace-nowrap shrink-0 min-h-[44px] ${className}`}
        >
          <Smartphone className="w-4 h-4 shrink-0 text-[#B8860B] dark:text-[#D4AF37]" />
          <span>{compact ? 'إضافة للشاشة الرئيسية' : 'تثبيت على iPhone'}</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="w-full max-w-sm rounded-2xl border border-[#E5DEC9] dark:border-[#2E2A22] bg-white dark:bg-[#141416] p-6 shadow-xl">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-base font-bold text-[#141414] dark:text-[#F5F2EB]">تثبيت التطبيق على iPhone / iPad</h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="إغلاق"
                  className="p-2 rounded-lg text-[#57534E] dark:text-[#A8A29E] hover:bg-[#F3EFE6] dark:hover:bg-[#22201C]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <ol className="space-y-2.5 text-sm text-[#44403C] dark:text-[#D6D3CD] leading-relaxed">
                <li>1. اضغط على زر <strong>المشاركة (Share)</strong> في شريط متصفح Safari.</li>
                <li>2. مرر للأسفل واختر <strong>إضافة إلى الشاشة الرئيسية (Add to Home Screen)</strong>.</li>
                <li>3. اضغط <strong>إضافة</strong> ليظهر التطبيق بأيقونته على جهازك.</li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full min-h-[44px] rounded-xl bg-[#141414] dark:bg-[#D4AF37] text-white dark:text-[#141414] text-sm font-medium"
              >
                حسناً
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};

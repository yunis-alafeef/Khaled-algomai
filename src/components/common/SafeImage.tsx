import React, { useState } from 'react';
import { Image as ImageIcon } from 'lucide-react';

interface SafeImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  fallbackTitle?: string;
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt,
  fallbackTitle,
  className = '',
  loading = 'lazy',
  decoding = 'async',
  fetchPriority = 'auto',
  ...rest
}) => {
  const [errored, setErrored] = useState(false);

  if (!src || errored) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#FAF8F4] to-[#EDE6D6] dark:from-[#1B1A17] dark:to-[#121110] p-4 text-center ${className}`}
      >
        <ImageIcon className="w-6 h-6 text-[#B8860B] dark:text-[#D4AF37]" strokeWidth={1.5} />
        {(fallbackTitle || alt) && (
          <span className="text-xs font-medium text-[#57534E] dark:text-[#A8A29E] line-clamp-2">
            {fallbackTitle || alt}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt || ''}
      referrerPolicy="no-referrer"
      loading={loading}
      decoding={decoding}
      fetchPriority={fetchPriority}
      onError={() => setErrored(true)}
      className={className}
      {...rest}
    />
  );
};

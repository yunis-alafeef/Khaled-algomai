import React from 'react';
import { Globe, MessageCircle, Send } from 'lucide-react';
import type { SocialPlatformKey } from '../../types/site';

interface SocialIconProps {
  platform: SocialPlatformKey;
  className?: string;
}

export const SocialIcon: React.FC<SocialIconProps> = ({ platform, className = 'w-5 h-5' }) => {
  switch (platform) {
    case 'instagram':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className}>
          <rect x="2" y="2" width="20" height="20" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'x':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      );
    case 'youtube':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className}>
          <rect x="2" y="5" width="20" height="14" rx="4" />
          <polygon points="10,9 16,12 10,15" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'snapchat':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className={className}>
          <path d="M12 3c-2.8 0-4.7 2-4.7 4.9v2.2c-.6.2-1.4.2-1.8.6-.3.3-.2.9.2 1.2.6.4 1.3.5 1.4 1-.2 1.1-1.3 2.3-2.6 2.9-.4.2-.6.6-.4 1 .3.6 1.5.9 2.4 1.1.3.1.5.5.6.9.1.4.5.7 1 .6.8-.1 1.7-.4 2.6-.4h2.6c.9 0 1.8.3 2.6.4.5.1.9-.2 1-.6.1-.4.3-.8.6-.9.9-.2 2.1-.5 2.4-1.1.2-.4 0-.8-.4-1-1.3-.6-2.4-1.8-2.6-2.9.1-.5.8-.6 1.4-1 .4-.3.5-.9.2-1.2-.4-.4-1.2-.4-1.8-.6V7.9C16.7 5 14.8 3 12 3z" />
        </svg>
      );
    case 'tiktok':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className}>
          <path d="M14 4v10.5a3.5 3.5 0 1 1-3.5-3.5" strokeLinecap="round" />
          <path d="M14 4c.8 2.4 2.7 4 5 4.2" strokeLinecap="round" />
        </svg>
      );
    case 'facebook':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className}>
          <path d="M15 3h-3a4 4 0 0 0-4 4v3H5v4h3v7h4v-7h3l1-4h-4V7a1 1 0 0 1 1-1h2V3z" strokeLinejoin="round" />
        </svg>
      );
    case 'linkedin':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className}>
          <rect x="3" y="3" width="18" height="18" rx="3" />
          <path d="M8 11v5M8 8v.01M12 16v-5M16 16v-3a2 2 0 0 0-4 0" strokeLinecap="round" />
        </svg>
      );
    case 'telegram':
      return <Send className={className} strokeWidth={1.8} />;
    case 'whatsapp':
      return <MessageCircle className={className} strokeWidth={1.8} />;
    default:
      return <Globe className={className} strokeWidth={1.8} />;
  }
};

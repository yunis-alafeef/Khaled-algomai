export type ThemeMode = 'light' | 'dark';

export type HeroLayoutStyle = 'split' | 'cinematic' | 'editorial' | 'minimal';

export type CardRadiusStyle = 'sharp' | 'refined' | 'soft';

export type FontFamilyChoice = 'IBM Plex Sans Arabic' | 'Tajawal' | 'Cairo';

export interface ProfileData {
  nameAr: string;
  nameEn: string;
  welcomePhrase: string;
  tagline: string;
  shortBio: string;
  fullBio: string;
  personalDefinition: string;
  location: string;
  email: string;
  phone: string;
  websiteUrl: string;
  portraitUrl: string; // Empty string when awaiting Khaled's real uploaded photo
  coverUrl: string;
  interests: string[];
  hobbies: string[];
  nowPlaying: {
    enabled: boolean;
    label: string;
    title: string;
    subtitle: string;
    link?: string;
  };
}

export type SocialPlatformKey =
  | 'instagram'
  | 'snapchat'
  | 'facebook'
  | 'tiktok'
  | 'youtube'
  | 'x'
  | 'telegram'
  | 'whatsapp'
  | 'linkedin'
  | 'custom';

export interface SocialAccount {
  id: string;
  platform: SocialPlatformKey;
  platformName: string;
  username: string;
  url: string;
  description: string;
  avatarUrl?: string;
  accentColor: string;
  order: number;
  visible: boolean;
  clicks: number;
  featuredOnHome: boolean;
}

export type VideoFormat = 'landscape' | 'reel';

export interface VideoItem {
  id: string;
  title: string;
  description: string;
  url: string;
  coverUrl: string;
  category: string;
  format?: VideoFormat;
  platform?: string;
  duration: string;
  publishedAt: string;
  featured: boolean;
  embeddable: boolean;
  order: number;
  views: number;
}

export interface GalleryAlbum {
  id: string;
  title: string;
  description: string;
  coverUrl: string;
  order: number;
}

export interface GalleryPhoto {
  id: string;
  albumId: string;
  title: string;
  caption: string;
  url: string;
  takenAt: string;
  cameraNote?: string;
  aspectRatio?: 'portrait' | 'landscape' | 'square';
  featured: boolean;
  order: number;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  coverUrl: string;
  category: string;
  publishedAt: string;
  readTimeMinutes: number;
  featured: boolean;
  published: boolean;
}

export interface JourneyMilestone {
  id: string;
  year: string;
  title: string;
  subtitle: string;
  description: string;
  highlightMetric?: string;
  order: number;
}

export interface WorldItem {
  id: string;
  title: string;
  category: string;
  description: string;
  imageUrl?: string;
  link?: string;
  order: number;
}

export type GuestbookStatus = 'pending' | 'approved' | 'archived';

export interface GuestbookMessage {
  id: string;
  authorName: string;
  authorLocation?: string;
  message: string;
  createdAt: string;
  status: GuestbookStatus;
}

export type CommunityContentType = 'video' | 'article';
export type CommunityCommentStatus = 'pending' | 'approved' | 'hidden' | 'reported';

export interface CommunityComment {
  id: string;
  isBanned?: boolean;
  contentType: CommunityContentType;
  contentId: string;
  parentId?: string;
  authorName: string;
  avatarUrl?: string;
  body: string;
  status: CommunityCommentStatus;
  isPinned: boolean;
  reportCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface CommunityFeed {
  comments: CommunityComment[];
  likeCount: number;
  liked: boolean;
}

export interface CommunityBan {
  banId: string;
  reason: string;
  createdAt: string;
  createdBy: string;
}

export interface AdminCommunitySnapshot {
  comments: CommunityComment[];
  bans: CommunityBan[];
  counts: {
    pending: number;
    reported: number;
    approved: number;
    hidden: number;
  };
}

export interface MediaAsset {
  id: string;
  name: string;
  url: string;
  type: 'image' | 'video';
  sizeBytes?: number;
  createdAt: string;
  folder: string;
}

export interface CustomQrItem {
  id: string;
  label: string;
  targetUrl: string;
  foregroundColor: string;
  backgroundColor: string;
  createdAt: string;
}

export type HomeSectionId =
  | 'hero'
  | 'social'
  | 'videos'
  | 'gallery'
  | 'blog'
  | 'about'
  | 'journey'
  | 'cta';

export interface HomeSectionConfig {
  id: HomeSectionId;
  title: string;
  subtitle: string;
  visible: boolean;
  order: number;
  backgroundTone: 'default' | 'ivory' | 'dark' | 'gold-tint';
  pinnedItemId?: string;
}

export interface WebsiteBuilderConfig {
  sections: HomeSectionConfig[];
  heroPrimaryCtaLabel: string;
  heroSecondaryCtaLabel: string;
  followCtaTitle: string;
  followCtaDescription: string;
}

export interface AppearanceConfig {
  defaultTheme: ThemeMode;
  goldAccent: string;
  fontFamily: FontFamilyChoice;
  heroStyle: HeroLayoutStyle;
  cardRadius: CardRadiusStyle;
  motionEnabled: boolean;
  logoText: string;
  customBgTint: string;
}

export interface SeoConfig {
  siteTitle: string;
  metaDescription: string;
  keywords: string;
  ogImageUrl: string;
  robotsIndex: boolean;
}

export interface GeneralSettings {
  pwaAppName: string;
  pwaShortName: string;
  showVisitCounter: boolean;
  enableGuestbook: boolean;
  enableDarkModeToggle: boolean;
  commentsRequireApproval?: boolean;
  maintenanceMode: boolean;
  maintenanceMessage: string;
}

export interface DailyVisitStat {
  date: string;
  visits: number;
  clicks: number;
}

export interface AnalyticsData {
  totalVisits: number;
  totalSocialClicks: number;
  totalVideoViews: number;
  dailyStats: DailyVisitStat[];
}

export interface SiteContentBundle {
  profile: ProfileData;
  socialAccounts: SocialAccount[];
  videos: VideoItem[];
  albums: GalleryAlbum[];
  photos: GalleryPhoto[];
  blogPosts: BlogPost[];
  journey: JourneyMilestone[];
  worldItems: WorldItem[];
  builder: WebsiteBuilderConfig;
  appearance: AppearanceConfig;
  seo: SeoConfig;
  settings: GeneralSettings;
}

export interface FullSiteDatabase {
  published: SiteContentBundle;
  draft: SiteContentBundle;
  hasUnpublishedDraft: boolean;
  lastPublishedAt: string;
  guestbook: GuestbookMessage[];
  mediaLibrary: MediaAsset[];
  customQrs: CustomQrItem[];
  analytics: AnalyticsData;
}

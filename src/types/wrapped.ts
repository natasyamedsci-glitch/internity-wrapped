export type CategoryType =
  | 'ranking'
  | 'single_winner'
  | 'team'
  | 'statistic'
  | 'quote'
  | 'photo_collage'
  | 'custom';

export type SlideTemplate =
  | 'hero_winner'
  | 'top_ranking'
  | 'sticker_board'
  | 'team_spotlight'
  | 'memory_card'
  | 'big_number';

export type RevealStyle = 'toy_box' | 'curtain' | 'card_flip' | 'bounce' | 'slide';

export type BackgroundPreset = 'andys_room' | 'checkerboard' | 'toy_box_sky';

export interface AssetRecord {
  id: string;
  fileName: string;
  mimeType: string;
  dataUrl: string;
  createdAt: string;
}

export interface BPMateProfile {
  id: string;
  fullName: string;
  displayName?: string;
  photoAssetId?: string;
  division?: string;
  bio?: string;
  tags: string[];
}

export interface CategoryEntry {
  id: string;
  profileId?: string;
  customTitle?: string;
  customImageAssetId?: string;
  description?: string;
  caption?: string;
  rankLabel?: string;
  sortOrder: number;
  extraData?: {
    statValue?: string;
    statUnit?: string;
    quoteAuthor?: string;
  };
}

export interface Category {
  id: string;
  title: string;
  subtitle?: string;
  type: CategoryType;
  template: SlideTemplate;
  icon: string;
  coverAssetId?: string;
  accentColor: string;
  displayLimit: number;
  showRanks: boolean;
  showDescriptions: boolean;
  isVisible: boolean;
  sortOrder: number;
  revealStyle: RevealStyle;
  entries: CategoryEntry[];
}

export interface StatItem {
  id: string;
  label: string;
  value: number;
  suffix?: string;
  icon: string;
}

export interface ThemeSettings {
  backgroundPreset: BackgroundPreset;
  accentColor: string;
  showCustomCursor: boolean;
  showSparkleTrail: boolean;
  reduceMotion: boolean;
  soundEnabled: boolean;
}

export interface PresentationSettings {
  autoplayIntervalMs: number;
  autoPlayDefault: boolean;
  includeIntro: boolean;
  includeStats: boolean;
  includeClosing: boolean;
  statsTitle: string;
  statsItems: StatItem[];
}

export interface WrappedProject {
  id: string;
  title: string;
  subtitle: string;
  internshipPeriod: string;
  openingMessage: string;
  closingTitle: string;
  closingMessage: string;
  organizationName: string;
  logoAssetId?: string;
  groupPhotoAssetId?: string;
  themeSettings: ThemeSettings;
  presentationSettings: PresentationSettings;
  categories: Category[];
  profiles: BPMateProfile[];
  createdAt: string;
  updatedAt: string;
  status: 'draft' | 'published';
}

export interface ProjectBackupBundle {
  version: 1;
  exportedAt: string;
  project: WrappedProject;
  assets: AssetRecord[];
}

export type SlideDescriptor =
  | { kind: 'intro'; id: string }
  | { kind: 'stats'; id: string }
  | { kind: 'category'; id: string; category: Category }
  | { kind: 'closing'; id: string };

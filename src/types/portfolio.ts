import type { LocalizedText } from '@/i18n/translations';

export type SectorCategory =
  | '金融・トレード'
  | '開発・Android'
  | '語学・AI学習'
  | 'Webツール・ツクルバコ'
  | 'インフラ・Web';

export interface HoldingLink {
  label: string;
  url: string;
  type: 'github' | 'live';
}

export interface HoldingMetric {
  label: LocalizedText | string;
  value: LocalizedText | string;
}

export interface HoldingItem {
  ticker: string;
  code: string;
  name: LocalizedText;
  shortName: LocalizedText;
  sector: SectorCategory;
  status: string;
  weight: number;
  activity: number;
  changePct: number;
  rating: string;
  year: string;
  image: string;
  imageLight?: string;
  summary: LocalizedText;
  stack: string[];
  metrics: HoldingMetric[];
  links: HoldingLink[];
  sparkline: number[];
}

export interface IndexItem {
  symbol: string;
  name: LocalizedText;
  group: 'LANGUAGE' | 'STACK' | 'CERT';
  badge: LocalizedText;
  value: LocalizedText | string;
  unit: string;
  delta: string;
  changePct: number;
  summary: LocalizedText;
  tags: string[];
  sparkline: number[];
}

export interface OhlcCandle {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  event?: LocalizedText;
}

export type TimeframeKey = '1M' | '1W' | '1D';

export interface OrderBookLevel {
  price: string;
  size: number;
  label: LocalizedText;
  detail: LocalizedText;
  ticker: string;
}

export interface OrderBookData {
  bids: OrderBookLevel[];
  asks: OrderBookLevel[];
}

export interface TapeEvent {
  id: string;
  timestamp: string;
  ticker: string;
  side: string;
  price: string;
  size: string;
  title: LocalizedText | string;
  source: 'MILESTONE' | 'GITHUB';
  url?: string;
}

export interface CredentialItem {
  code: string;
  name: LocalizedText;
  result: LocalizedText;
  date: string;
  category: 'IT' | 'FINANCE' | 'ENGLISH' | 'CHINESE';
}

export interface ProfileData {
  ticker: string;
  code: string;
  exchange: string;
  name: string;
  handle: string;
  tagline: LocalizedText;
  avatar: string;
  banner: string;
  quote: {
    price: number;
    change: number;
    changePct: number;
    high: number;
    low: number;
    perLabel: LocalizedText;
    pbrLabel: LocalizedText;
  };
  introShort: LocalizedText;
  aboutParagraphs: {
    ja: string[];
    en: string[];
  };
  credentials: CredentialItem[];
  links: {
    mainSite: string;
    tsukurubako: string;
    github: string;
    repo: string;
    x: string;
    instagram: string;
    qiita: string;
    zenn: string;
    cpopBlog: string;
  };
  contacts: {
    sessionId: string;
    discordId: string;
  };
  deskSpecs: Array<{
    label: string;
    role: LocalizedText;
    detail: LocalizedText;
  }>;
}

export interface TsukurubakoApp {
  id: string;
  ticker: string;
  name: LocalizedText | string;
  desc: LocalizedText | string;
  url: string;
  iconLight: string;
  iconDark: string;
  tag: LocalizedText | string;
}

export interface ServiceItem {
  id: string;
  name: LocalizedText | string;
  description: LocalizedText | string;
  url?: string;
  image: string;
  imageFit: 'cover' | 'contain';
  imageBg?: string;
  badge: LocalizedText | string;
  price?: LocalizedText | string;
  displayPrice?: boolean;
  external?: boolean;
  status?: 'live' | 'wip';
}

export interface ArticleSummary {
  title: string;
  slug: string;
  created_at: string;
  tags: string[];
}

export interface ArticleDetail extends ArticleSummary {
  content: string;
  updated_at?: string | null;
  category?: string | null;
  is_published?: boolean;
}

export interface TagCount {
  name: string;
  article_count: number;
}

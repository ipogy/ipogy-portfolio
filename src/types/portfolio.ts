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
  label: string;
  value: string;
}

export interface HoldingItem {
  ticker: string;
  code: string;
  name: string;
  shortName: string;
  sector: SectorCategory;
  status: string;
  weight: number;
  activity: number;
  changePct: number;
  rating: string;
  year: string;
  image: string;
  imageLight?: string;
  summary: string;
  thesis: string;
  stack: string[];
  metrics: HoldingMetric[];
  links: HoldingLink[];
  sparkline: number[];
}

export interface IndexItem {
  symbol: string;
  name: string;
  group: 'LANGUAGE' | 'STACK' | 'CERT';
  badge: string;
  value: string;
  unit: string;
  delta: string;
  changePct: number;
  summary: string;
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
  event?: string;
}

export type TimeframeKey = '1M' | '1W' | '1D';

export interface OrderBookLevel {
  price: string;
  size: number;
  label: string;
  detail: string;
  ticker: string;
}

export interface OrderBookData {
  spreadLabel: string;
  bestBid: string;
  bestAsk: string;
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
  title: string;
  source: 'MILESTONE' | 'GITHUB';
  url?: string;
}

export interface CredentialItem {
  code: string;
  name: string;
  result: string;
  date: string;
  category: 'IT' | 'FINANCE' | 'ENGLISH' | 'CHINESE';
}

export interface ProfileData {
  ticker: string;
  code: string;
  exchange: string;
  name: string;
  handle: string;
  tagline: string;
  subtitle: string;
  avatar: string;
  banner: string;
  quote: {
    price: number;
    change: number;
    changePct: number;
    open: number;
    high: number;
    low: number;
    prevClose: number;
    volume: number;
    marketCapLabel: string;
    perLabel: string;
    pbrLabel: string;
    roeLabel: string;
  };
  introShort: string;
  aboutParagraphs: string[];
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
    role: string;
    detail: string;
  }>;
}

export interface TsukurubakoApp {
  id: string;
  ticker: string;
  name: string;
  desc: string;
  url: string;
  iconLight: string;
  iconDark: string;
  tag: string;
}

export interface ServiceItem {
  id: string;
  name: string;
  description: string;
  url?: string;
  image: string;
  imageFit: 'cover' | 'contain';
  imageBg?: string;
  badge: string;
  price?: string;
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

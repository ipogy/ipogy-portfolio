import profileJson from '@data/profile.json';
import holdingsJson from '@data/holdings.json';
import indicesJson from '@data/indices.json';
import ohlcJson from '@data/ohlc.json';
import tapeAndBookJson from '@data/tape_and_book.json';
import servicesJson from '@data/services.json';
import type {
  HoldingItem,
  IndexItem,
  OhlcCandle,
  OrderBookData,
  ProfileData,
  SectorCategory,
  ServiceItem,
  TapeEvent,
  TimeframeKey,
  TsukurubakoApp,
} from '@/types/portfolio';

export const profileData = profileJson as ProfileData;
export const holdingsData = holdingsJson as HoldingItem[];
export const indicesData = indicesJson as IndexItem[];
export const ohlcByTimeframe = ohlcJson.timeframes as Record<TimeframeKey, OhlcCandle[]>;
export const orderBookData = tapeAndBookJson.orderBook as OrderBookData;
export const baseMilestones = tapeAndBookJson.milestones as TapeEvent[];
export const tsukurubakoApps = servicesJson.tsukurubakoApps as TsukurubakoApp[];
export const servicesList = servicesJson.services as ServiceItem[];

export const SECTOR_CATEGORIES: SectorCategory[] = [
  '金融・トレード',
  '開発・Android',
  '語学・AI学習',
  'Webツール・ツクルバコ',
  'インフラ・Web',
];

export const SECTOR_META: Record<
  SectorCategory,
  { color: string; softBg: string; ja: string; en: string }
> = {
  '金融・トレード': {
    color: '#f59e0b',
    softBg: 'rgba(245, 158, 11, 0.16)',
    ja: '金融・トレード',
    en: 'FINANCE',
  },
  '開発・Android': {
    color: '#06b6d4',
    softBg: 'rgba(6, 182, 212, 0.16)',
    ja: '開発・アプリ',
    en: 'DEV / APPS',
  },
  '語学・AI学習': {
    color: '#a855f7',
    softBg: 'rgba(168, 85, 247, 0.16)',
    ja: '語学・AI',
    en: 'LANG / AI',
  },
  'Webツール・ツクルバコ': {
    color: '#3b82f6',
    softBg: 'rgba(59, 130, 246, 0.16)',
    ja: 'ツクルバコ',
    en: 'TOOLS',
  },
  'インフラ・Web': {
    color: '#10b981',
    softBg: 'rgba(16, 185, 129, 0.16)',
    ja: 'Web・業務',
    en: 'WEB / OPS',
  },
};

export function assetUrl(relativePath: string): string {
  const base = import.meta.env.BASE_URL || '/portfolio/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  const cleanPath = relativePath.replace(/^\/+/, '');
  return `${normalizedBase}${cleanPath}`;
}

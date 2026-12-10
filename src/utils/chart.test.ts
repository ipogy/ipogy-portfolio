import { describe, expect, it } from 'vitest';
import { ohlcByTimeframe } from '@/data/terminalData';

function parseMonth(ym: string): number {
  const [y, m] = ym.split('-').map(Number);
  return y * 12 + (m - 1);
}

function parseIsoDayUtc(ymd: string): number {
  const [y, m, d] = ymd.split('-').map(Number);
  return Math.floor(Date.UTC(y, m - 1, d) / (24 * 60 * 60 * 1000));
}

describe('OHLC motivation chart invariants', () => {
  it('enforces dense bars (>= 30) and both upward and downward candles on all timeframes', () => {
    for (const tf of ['1M', '1W', '1D'] as const) {
      const candles = ohlcByTimeframe[tf];
      expect(candles.length).toBeGreaterThanOrEqual(30);

      const upCount = candles.filter((c) => c.close > c.open).length;
      const downCount = candles.filter((c) => c.close < c.open).length;
      expect(upCount).toBeGreaterThanOrEqual(8);
      expect(downCount).toBeGreaterThanOrEqual(8);

      for (const c of candles) {
        expect(c.low).toBeLessThanOrEqual(Math.min(c.open, c.close));
        expect(c.high).toBeGreaterThanOrEqual(Math.max(c.open, c.close));
        expect(c.volume).toBeGreaterThan(0);
      }
    }
  });

  it('enforces strictly uniform 1-month intervals for 1M', () => {
    const candles = ohlcByTimeframe['1M'];
    for (let i = 1; i < candles.length; i += 1) {
      const diff = parseMonth(candles[i].date) - parseMonth(candles[i - 1].date);
      expect(diff).toBe(1);
    }
  });

  it('enforces strictly uniform 7-day intervals for 1W', () => {
    const candles = ohlcByTimeframe['1W'];
    for (let i = 1; i < candles.length; i += 1) {
      const diff = parseIsoDayUtc(candles[i].date) - parseIsoDayUtc(candles[i - 1].date);
      expect(diff).toBe(7);
    }
  });

  it('enforces strictly uniform 1-day intervals for 1D', () => {
    const candles = ohlcByTimeframe['1D'];
    for (let i = 1; i < candles.length; i += 1) {
      const diff = parseIsoDayUtc(candles[i].date) - parseIsoDayUtc(candles[i - 1].date);
      expect(diff).toBe(1);
    }
  });
});

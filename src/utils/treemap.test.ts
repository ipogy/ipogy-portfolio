import { describe, expect, it } from 'vitest';
import { computeSquarifiedTreemap } from './treemap';

describe('computeSquarifiedTreemap', () => {
  it('returns empty array for empty inputs or non-positive viewport', () => {
    expect(computeSquarifiedTreemap([], 500, 300)).toEqual([]);
    expect(computeSquarifiedTreemap([{ id: 'A', value: 10, data: 'A' }], 0, 300)).toEqual([]);
    expect(computeSquarifiedTreemap([{ id: 'A', value: 10, data: 'A' }], 500, 0)).toEqual([]);
  });

  it('fills the full viewport area with proportional tile areas and no negative sizes', () => {
    const inputs = [
      { id: 'PTRD', value: 100, data: 'Period Trader' },
      { id: 'KZML', value: 60, data: 'KazeMail' },
      { id: 'LGMK', value: 40, data: 'LinguaMock' },
    ];
    const width = 600;
    const height = 400;
    const rects = computeSquarifiedTreemap(inputs, width, height);

    expect(rects).toHaveLength(3);
    const totalArea = rects.reduce((acc, r) => acc + r.width * r.height, 0);
    expect(totalArea).toBeCloseTo(width * height, 4);

    for (const r of rects) {
      expect(r.width).toBeGreaterThan(0);
      expect(r.height).toBeGreaterThan(0);
      expect(r.x).toBeGreaterThanOrEqual(0);
      expect(r.y).toBeGreaterThanOrEqual(0);
      expect(r.x + r.width).toBeLessThanOrEqual(width + 0.01);
      expect(r.y + r.height).toBeLessThanOrEqual(height + 0.01);
    }

    const ptrd = rects.find((r) => r.id === 'PTRD')!;
    const kzml = rects.find((r) => r.id === 'KZML')!;
    expect(ptrd.sharePct).toBeCloseTo(50, 1);
    expect(kzml.sharePct).toBeCloseTo(30, 1);
  });
});

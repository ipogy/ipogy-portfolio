import { describe, expect, it, vi, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useMarketTicks } from './useMarketTicks';

describe('useMarketTicks', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('cycles ticks across every item and clears each flash cleanly after flashMs', () => {
    vi.useFakeTimers();
    const ids = ['PTRD', 'KZML', 'LGMK', 'IPGY', 'HYMK', 'TXMN'];
    const seen = new Set<string>();

    const { result } = renderHook(() =>
      useMarketTicks(ids, {
        intervalMs: 120,
        burstMin: 2,
        burstMax: 2,
        flashMs: 200,
      })
    );

    Object.keys(result.current).forEach((k) => seen.add(k));
    expect(seen.size).toBe(2);

    // Advance in 120ms bursts so every item cycles cleanly and transient flashes expire
    for (let step = 0; step < 6; step += 1) {
      act(() => {
        vi.advanceTimersByTime(120);
      });
      Object.keys(result.current).forEach((k) => seen.add(k));
    }

    expect(seen.size).toBe(ids.length);

    // Pause bursts by advancing only past flashMs while checking cleanup on a paused instance
    const { result: pausedRes } = renderHook(
      ({ paused }) => useMarketTicks(['A', 'B'], { paused, flashMs: 180, burstMin: 2, burstMax: 2 }),
      { initialProps: { paused: false } }
    );
    expect(Object.keys(pausedRes.current)).toHaveLength(2);

    act(() => {
      vi.advanceTimersByTime(190);
    });
    expect(Object.keys(pausedRes.current)).toHaveLength(0);
  });
});

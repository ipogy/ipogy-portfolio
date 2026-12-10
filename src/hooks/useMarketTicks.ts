import { useEffect, useMemo, useRef, useState } from 'react';

export type TickDirection = 'green' | 'red';

interface UseMarketTicksOptions {
  paused?: boolean;
  intervalMs?: number;
  burstMin?: number;
  burstMax?: number;
  flashMs?: number;
}

function shuffleIds(list: readonly string[]): string[] {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Emulates asynchronous stock-board quote ticks across every ID in `ids`
 * via a shuffled round-robin deck so all tiles/cards participate continuously.
 */
export function useMarketTicks(
  ids: readonly string[],
  {
    paused = false,
    intervalMs = 150,
    burstMin = 2,
    burstMax = 4,
    flashMs = 260,
  }: UseMarketTicksOptions = {}
): Record<string, TickDirection | undefined> {
  const [ticks, setTicks] = useState<Record<string, TickDirection | undefined>>({});
  const timeoutsRef = useRef<number[]>([]);
  const expiresRef = useRef<Map<string, number>>(new Map());
  const deckRef = useRef<string[]>([]);

  const idsKey = useMemo(() => ids.join('|'), [ids]);

  useEffect(() => {
    const idList = idsKey ? idsKey.split('|') : [];
    const reducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    setTicks({});
    expiresRef.current.clear();
    deckRef.current = shuffleIds(idList);

    if (paused || idList.length === 0 || reducedMotion) {
      return;
    }

    const pullNextId = (now: number): string | null => {
      for (let attempt = 0; attempt < 2; attempt += 1) {
        if (deckRef.current.length === 0) {
          deckRef.current = shuffleIds(idList);
        }
        const scanLimit = deckRef.current.length;
        for (let i = 0; i < scanLimit; i += 1) {
          const candidate = deckRef.current[i];
          if ((expiresRef.current.get(candidate) ?? 0) <= now) {
            deckRef.current.splice(i, 1);
            return candidate;
          }
        }
        deckRef.current = shuffleIds(idList);
      }
      return null;
    };

    const runBurst = () => {
      const now = Date.now();
      const span = Math.max(0, burstMax - burstMin);
      const count = burstMin + Math.floor(Math.random() * (span + 1));
      const chosen: Array<{ id: string; dir: TickDirection }> = [];

      for (let i = 0; i < count; i += 1) {
        const nextId = pullNextId(now);
        if (!nextId) break;
        const dir: TickDirection = Math.random() < 0.5 ? 'green' : 'red';
        expiresRef.current.set(nextId, now + flashMs + 30);
        chosen.push({ id: nextId, dir });
      }

      if (chosen.length === 0) return;

      setTicks((prev) => {
        const next = { ...prev };
        for (const item of chosen) {
          next[item.id] = item.dir;
        }
        return next;
      });

      const clearId = window.setTimeout(() => {
        const checkAt = Date.now();
        setTicks((prev) => {
          const next = { ...prev };
          for (const item of chosen) {
            if ((expiresRef.current.get(item.id) ?? 0) <= checkAt) {
              delete next[item.id];
            }
          }
          return next;
        });
      }, flashMs);
      timeoutsRef.current.push(clearId);
    };

    runBurst();
    const intervalId = window.setInterval(runBurst, intervalMs);
    return () => {
      window.clearInterval(intervalId);
      timeoutsRef.current.forEach((id) => window.clearTimeout(id));
      timeoutsRef.current = [];
    };
  }, [idsKey, paused, intervalMs, burstMin, burstMax, flashMs]);

  return ticks;
}

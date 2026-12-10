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
 * via a shuffled round-robin deck, clearing each flash cleanly after `flashMs`
 * so CSS keyframe animations reliably replay on every subsequent tick.
 */
export function useMarketTicks(
  ids: readonly string[],
  {
    paused = false,
    intervalMs = 420,
    burstMin = 1,
    burstMax = 3,
    flashMs = 260,
  }: UseMarketTicksOptions = {}
): Record<string, TickDirection | undefined> {
  const [ticks, setTicks] = useState<Record<string, TickDirection | undefined>>({});
  const timeoutsRef = useRef<number[]>([]);
  const cooldownUntilRef = useRef<Map<string, number>>(new Map());
  const activeSeqRef = useRef<Map<string, number>>(new Map());
  const seqCounterRef = useRef(0);
  const deckRef = useRef<string[]>([]);

  const idsKey = useMemo(() => ids.join('|'), [ids]);

  useEffect(() => {
    const idList = idsKey ? idsKey.split('|') : [];
    const reducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    setTicks({});
    cooldownUntilRef.current.clear();
    activeSeqRef.current.clear();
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
          if ((cooldownUntilRef.current.get(candidate) ?? 0) <= now) {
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
      const chosen: Array<{ id: string; dir: TickDirection; seq: number }> = [];

      for (let i = 0; i < count; i += 1) {
        const nextId = pullNextId(now);
        if (!nextId) break;
        const dir: TickDirection = Math.random() < 0.5 ? 'green' : 'red';
        seqCounterRef.current += 1;
        const seq = seqCounterRef.current;
        activeSeqRef.current.set(nextId, seq);
        cooldownUntilRef.current.set(nextId, now + flashMs + 50);
        chosen.push({ id: nextId, dir, seq });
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
        setTicks((prev) => {
          let changed = false;
          const next = { ...prev };
          for (const item of chosen) {
            if (activeSeqRef.current.get(item.id) === item.seq && item.id in next) {
              delete next[item.id];
              changed = true;
            }
          }
          return changed ? next : prev;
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

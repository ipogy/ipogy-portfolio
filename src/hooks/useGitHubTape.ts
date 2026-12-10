import { useEffect, useState } from 'react';
import { baseMilestones, holdingsData } from '@/data/terminalData';
import type { TapeEvent } from '@/types/portfolio';

interface GitHubPublicEvent {
  id: string;
  type: string;
  created_at: string;
  repo: {
    name: string;
  };
  payload?: {
    ref?: string;
    ref_type?: string;
    action?: string;
    commits?: Array<{ message?: string }>;
    release?: { tag_name?: string; name?: string; html_url?: string };
  };
}

const CACHE_KEY = 'ipogy_github_events_v2';
const CACHE_TTL_MS = 10 * 60 * 1000;

function formatJstTimestamp(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso.slice(0, 16).replace('T', ' ');
  return new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Asia/Tokyo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date);
}

function repoToTicker(repoName: string): string {
  const short = repoName.replace(/^ipogy\//i, '').toLowerCase();
  const map: Record<string, string> = {
    'period-trader': 'PTRD',
    kazemail: 'KZML',
    'linguamock-ip': 'LGMK',
    'ipogy-homepage': 'IPGY',
    'ipogy-portfolio': 'IPGY',
    aimensetu: 'AIMS',
    bookgen: 'BKGN',
    'bookgen-android': 'BKGN',
    'python-ja-zh-text-mining': 'TXMN',
  };
  if (map[short]) return map[short];
  const matched = holdingsData.find(
    (h) =>
      h.shortName.en.toLowerCase().includes(short) ||
      h.shortName.ja.toLowerCase().includes(short) ||
      short.includes(h.ticker.toLowerCase())
  );
  return matched ? matched.ticker : short.slice(0, 4).toUpperCase();
}

function mapGitHubEventToTape(ev: GitHubPublicEvent): TapeEvent | null {
  const repoShort = ev.repo.name.replace(/^ipogy\//i, '');
  const ticker = repoToTicker(ev.repo.name);
  const ts = formatJstTimestamp(ev.created_at);
  const url = ev.payload?.release?.html_url || `https://github.com/${ev.repo.name}`;

  if (ev.type === 'PushEvent') {
    const commitMsg = ev.payload?.commits?.[0]?.message?.split('\n')[0];
    const count = ev.payload?.commits?.length || 1;
    return {
      id: `gh-${ev.id}`,
      timestamp: ts,
      ticker,
      side: 'COMMIT',
      price: 'GH-PUSH',
      size: `${count}c`,
      title: commitMsg
        ? `${repoShort}: ${commitMsg}`
        : { ja: `${repoShort} へプッシュ`, en: `Pushed to ${repoShort}` },
      source: 'GITHUB',
      url,
    };
  }

  if (ev.type === 'ReleaseEvent') {
    const tag = ev.payload?.release?.tag_name || 'release';
    return {
      id: `gh-${ev.id}`,
      timestamp: ts,
      ticker,
      side: 'RELEASE',
      price: tag,
      size: 'REL',
      title: { ja: `${repoShort} ${tag} リリース`, en: `Released ${repoShort} ${tag}` },
      source: 'GITHUB',
      url,
    };
  }

  if (ev.type === 'CreateEvent') {
    const ref = ev.payload?.ref || 'main';
    return {
      id: `gh-${ev.id}`,
      timestamp: ts,
      ticker,
      side: 'CREATE',
      price: (ev.payload?.ref_type || 'repo').toUpperCase(),
      size: 'NEW',
      title: { ja: `${repoShort} (${ref}) 作成`, en: `Created ${repoShort} (${ref})` },
      source: 'GITHUB',
      url,
    };
  }

  return null;
}

export function useGitHubTape() {
  const [events, setEvents] = useState<TapeEvent[]>(baseMilestones);
  const [liveConnected, setLiveConnected] = useState<boolean>(false);

  useEffect(() => {
    let active = true;

    const mergeEvents = (githubEvents: TapeEvent[]) => {
      const merged = [...githubEvents, ...baseMilestones];
      const seen = new Set<string>();
      const unique = merged.filter((item) => {
        if (seen.has(item.id)) return false;
        seen.add(item.id);
        return true;
      });
      unique.sort((a, b) => b.timestamp.localeCompare(a.timestamp));
      return unique;
    };

    try {
      const rawCache = sessionStorage.getItem(CACHE_KEY);
      if (rawCache) {
        const parsed = JSON.parse(rawCache) as { ts: number; items: TapeEvent[] };
        if (Date.now() - parsed.ts < CACHE_TTL_MS && Array.isArray(parsed.items)) {
          setEvents(mergeEvents(parsed.items));
          setLiveConnected(true);
          return;
        }
      }
    } catch {
      // Ignore storage errors
    }

    const controller = new AbortController();
    fetch('https://api.github.com/users/ipogy/events/public?per_page=15', {
      signal: controller.signal,
      headers: { Accept: 'application/vnd.github+json' },
    })
      .then((res) => {
        if (!res.ok) throw new Error(`GitHub status ${res.status}`);
        return res.json() as Promise<GitHubPublicEvent[]>;
      })
      .then((raw) => {
        if (!active || !Array.isArray(raw)) return;
        const mapped = raw
          .map(mapGitHubEventToTape)
          .filter((item): item is TapeEvent => item !== null);
        try {
          sessionStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), items: mapped }));
        } catch {
          // Ignore storage quota errors
        }
        setEvents(mergeEvents(mapped));
        setLiveConnected(true);
      })
      .catch(() => {
        if (active) {
          setEvents(baseMilestones);
          setLiveConnected(false);
        }
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, []);

  return { events, liveConnected };
}

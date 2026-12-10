import React, { useEffect, useMemo, useState } from 'react';
import { ExternalLink, Pause, Play, Radio } from 'lucide-react';
import { orderBookData } from '@/data/terminalData';
import { useTerminal } from '@/context/TerminalContext';
import { useGitHubTape } from '@/hooks/useGitHubTape';
import type { OrderBookLevel, TapeEvent } from '@/types/portfolio';
import styles from './OrderBookTape.module.css';

interface OrderBookTapeProps {
  openModalOnSelect?: boolean;
}

const OrderBookTape: React.FC<OrderBookTapeProps> = ({ openModalOnSelect = false }) => {
  const { selectHolding, selectedSubject } = useTerminal();
  const { events, liveConnected } = useGitHubTape();

  const [tapeFilter, setTapeFilter] = useState<'ALL' | 'GITHUB' | 'MILESTONE'>('ALL');
  const [streamActive, setStreamActive] = useState(true);
  const [pulseCursor, setPulseCursor] = useState(0);

  const filteredTape = useMemo(() => {
    return events.filter((ev) => (tapeFilter === 'ALL' ? true : ev.source === tapeFilter));
  }, [events, tapeFilter]);

  useEffect(() => {
    if (!streamActive || filteredTape.length === 0) return;
    const id = window.setInterval(() => {
      setPulseCursor((prev) => (prev + 1) % Math.min(filteredTape.length, 6));
    }, 2600);
    return () => window.clearInterval(id);
  }, [streamActive, filteredTape.length]);

  const asksOrdered = useMemo(() => [...orderBookData.asks].reverse(), []);
  const maxBookSize = useMemo(() => {
    const sizes = [...orderBookData.asks, ...orderBookData.bids].map((b) => b.size);
    return Math.max(...sizes, 100);
  }, []);

  const selectedTicker =
    selectedSubject.kind === 'holding' ? selectedSubject.item.ticker : undefined;

  const renderBookRow = (level: OrderBookLevel, side: 'ask' | 'bid') => {
    const pct = Math.min(100, Math.round((level.size / maxBookSize) * 100));
    const isHighlighted = selectedTicker === level.ticker;

    return (
      <button
        key={`${side}-${level.price}-${level.label}`}
        type="button"
        onClick={() => selectHolding(level.ticker, openModalOnSelect)}
        className={`${styles.bookRow} ${
          side === 'ask' ? styles.askRow : styles.bidRow
        } ${isHighlighted ? styles.rowSelected : ''}`}
        title={level.detail}
      >
        <span
          className={`${styles.depthBar} ${side === 'ask' ? styles.askBar : styles.bidBar}`}
          style={{ width: `${pct}%` }}
        />
        <span className={`${styles.bookPrice} mono`}>{level.price}</span>
        <span className={styles.bookLabel}>{level.label}</span>
        <span className={`${styles.bookTicker} mono`}>{level.ticker}</span>
        <span className={`${styles.bookSize} mono`}>{level.size}</span>
      </button>
    );
  };

  const handleTapeClick = (ev: TapeEvent) => {
    selectHolding(ev.ticker, openModalOnSelect);
  };

  return (
    <div className={styles.container}>
      {/* Left / Top: Order Book */}
      <section className={styles.subPane} aria-label="板情報">
        <div className={styles.subHeader}>
          <span className={styles.subTitle}>ORDER BOOK · 板情報 (技術需給)</span>
          <span className={`${styles.subBadge} mono`}>CAPA / R&amp;D</span>
        </div>

        <div className={styles.bookHeadRow}>
          <span>TIER</span>
          <span>CAPABILITY / PIPELINE</span>
          <span>TICKER</span>
          <span>IDX</span>
        </div>

        <div className={styles.bookBody}>
          <div className={styles.asksWrap}>
            {asksOrdered.map((level) => renderBookRow(level, 'ask'))}
          </div>

          <div className={styles.spreadBar}>
            <span className="mono">{orderBookData.spreadLabel}</span>
            <span className={styles.spreadHint}>
              R&amp;D ⇄ PRODUCTION
            </span>
          </div>

          <div className={styles.bidsWrap}>
            {orderBookData.bids.map((level) => renderBookRow(level, 'bid'))}
          </div>
        </div>
      </section>

      {/* Right / Bottom: Time & Sales */}
      <section className={styles.subPane} aria-label="歩み値">
        <div className={styles.subHeader}>
          <div className={styles.tapeTitleRow}>
            <span className={styles.subTitle}>TIME &amp; SALES · 歩み値</span>
            <span className={`${styles.feedStatus} ${liveConnected ? styles.feedLive : ''}`}>
              <Radio size={11} />
              <span>{liveConnected ? 'GH LIVE' : 'LOCAL TAPE'}</span>
            </span>
          </div>

          <div className={styles.tapeControls}>
            {(['ALL', 'GITHUB', 'MILESTONE'] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setTapeFilter(f)}
                className={`${styles.miniBtn} ${tapeFilter === f ? styles.miniBtnActive : ''}`}
              >
                {f}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setStreamActive((prev) => !prev)}
              className={styles.miniBtn}
              title={streamActive ? '歩み値ハイライト停止' : '歩み値ハイライト再生'}
              aria-label={streamActive ? '歩み値ハイライト停止' : '歩み値ハイライト再生'}
            >
              {streamActive ? <Pause size={11} /> : <Play size={11} />}
            </button>
          </div>
        </div>

        <div className={styles.tapeList}>
          {filteredTape.map((ev, index) => {
            const isPulsed = streamActive && index === pulseCursor;
            const isSelected = selectedTicker === ev.ticker;
            const isPositiveSide = ev.side === 'RELEASE' || ev.side === 'DEPLOY' || ev.side === 'COMMIT';

            return (
              <div
                key={ev.id}
                onClick={() => handleTapeClick(ev)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleTapeClick(ev);
                  }
                }}
                role="button"
                tabIndex={0}
                className={`${styles.tapeRow} ${isPulsed ? styles.tapePulsed : ''} ${
                  isSelected ? styles.tapeSelected : ''
                }`}
              >
                <span className={`${styles.tapeTime} mono`}>{ev.timestamp}</span>
                <span className={`${styles.tapeTicker} mono`}>{ev.ticker}</span>
                <span
                  className={`${styles.tapeSide} mono ${
                    isPositiveSide ? styles.sideUp : styles.sideNeutral
                  }`}
                >
                  {ev.side}
                </span>
                <span className={styles.tapeTitle} title={ev.title}>
                  {ev.title}
                </span>
                <span className={`${styles.tapeSize} mono`}>{ev.size}</span>
                {ev.url && (
                  <a
                    href={ev.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.tapeExtLink}
                    onClick={(e) => e.stopPropagation()}
                    aria-label={`${ev.ticker} のGitHubを開く`}
                  >
                    <ExternalLink size={11} />
                  </a>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export default OrderBookTape;

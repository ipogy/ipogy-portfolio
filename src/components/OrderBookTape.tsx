import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ExternalLink, Pause, Play, Radio } from 'lucide-react';
import { orderBookData } from '@/data/terminalData';
import { useTerminal } from '@/context/TerminalContext';
import { useGitHubTape } from '@/hooks/useGitHubTape';
import { useIsMobile } from '@/hooks/useIsMobile';
import { pickText, UI_TEXT } from '@/i18n/translations';
import type { OrderBookLevel, TapeEvent } from '@/types/portfolio';
import styles from './OrderBookTape.module.css';

interface OrderBookTapeProps {
  openModalOnSelect?: boolean;
}

const OrderBookTape: React.FC<OrderBookTapeProps> = ({ openModalOnSelect = false }) => {
  const {
    selectHolding,
    selectedSubject,
    locale,
    manualHoldUntil,
    clearManualHold,
    isDetailModalOpen,
    isBooting,
  } = useTerminal();
  const { events, liveConnected } = useGitHubTape();
  const isNarrow = useIsMobile(640);
  const isMobile = useIsMobile(900);
  const t = UI_TEXT[locale];

  const [mobilePane, setMobilePane] = useState<'tape' | 'book'>('tape');
  const [tapeFilter, setTapeFilter] = useState<'ALL' | 'GITHUB' | 'MILESTONE'>('ALL');
  const [streamActive, setStreamActive] = useState(true);
  const [isHovering, setIsHovering] = useState(false);
  const [pulseCursor, setPulseCursor] = useState(0);
  const tapeListRef = useRef<HTMLDivElement>(null);
  const rowRefs = useRef<Array<HTMLDivElement | null>>([]);
  const hasAutoSteppedRef = useRef(false);

  const filteredTape = useMemo(() => {
    return events.filter((ev) => (tapeFilter === 'ALL' ? true : ev.source === tapeFilter));
  }, [events, tapeFilter]);

  useEffect(() => {
    setPulseCursor(0);
    hasAutoSteppedRef.current = false;
  }, [tapeFilter]);

  useEffect(() => {
    if (!streamActive || isBooting || isHovering || isDetailModalOpen || filteredTape.length === 0) {
      return;
    }
    const id = window.setInterval(() => {
      if (Date.now() < manualHoldUntil) return;
      hasAutoSteppedRef.current = true;
      setPulseCursor((prev) => (prev + 1) % filteredTape.length);
    }, 2800);
    return () => window.clearInterval(id);
  }, [streamActive, isBooting, isHovering, isDetailModalOpen, filteredTape.length, manualHoldUntil]);

  useEffect(() => {
    if (!hasAutoSteppedRef.current) return;
    const activeEvent = filteredTape[pulseCursor];
    if (!activeEvent) return;

    selectHolding(activeEvent.ticker, false, { silent: true });

    const container = tapeListRef.current;
    const rowEl = rowRefs.current[pulseCursor];
    if (container && rowEl && container.clientHeight > 0) {
      const targetTop = Math.max(
        0,
        rowEl.offsetTop - container.clientHeight / 2 + rowEl.offsetHeight / 2
      );
      if (typeof container.scrollTo === 'function') {
        container.scrollTo({ top: targetTop, behavior: 'smooth' });
      } else {
        container.scrollTop = targetTop;
      }
    }
  }, [pulseCursor, filteredTape, selectHolding]);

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
        key={`${side}-${level.ticker}-${pickText(level.label, 'ja')}`}
        type="button"
        onClick={() => selectHolding(level.ticker, openModalOnSelect || isMobile)}
        className={`${styles.bookRow} ${
          side === 'ask' ? styles.askRow : styles.bidRow
        } ${isHighlighted ? styles.rowSelected : ''}`}
        title={pickText(level.detail, locale)}
      >
        <span
          className={`${styles.depthBar} ${side === 'ask' ? styles.askBar : styles.bidBar}`}
          style={{ width: `${pct}%` }}
        />
        <span className={styles.bookLabel}>{pickText(level.label, locale)}</span>
        <span className={`${styles.bookTicker} mono`}>{level.ticker}</span>
        <span className={`${styles.bookSize} mono`}>{level.size}</span>
      </button>
    );
  };

  const handleTapeClick = (ev: TapeEvent, index: number) => {
    hasAutoSteppedRef.current = false;
    setPulseCursor(index);
    selectHolding(ev.ticker, openModalOnSelect || isMobile);
  };

  const showBook = !isNarrow || mobilePane === 'book';
  const showTape = !isNarrow || mobilePane === 'tape';

  return (
    <div
      className={styles.container}
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
    >
      {isNarrow && (
        <div className={styles.mobileSwitchBar}>
          <button
            type="button"
            onClick={() => setMobilePane('tape')}
            className={`${styles.mobileTab} ${mobilePane === 'tape' ? styles.mobileTabActive : ''}`}
          >
            {t.orderBook.tapeTitle}
          </button>
          <button
            type="button"
            onClick={() => setMobilePane('book')}
            className={`${styles.mobileTab} ${mobilePane === 'book' ? styles.mobileTabActive : ''}`}
          >
            {t.orderBook.bookTitle}
          </button>
        </div>
      )}

      {showBook && (
        <section className={styles.subPane} aria-label={t.orderBook.bookTitle}>
          <div className={styles.subHeader}>
            <span className={styles.subTitle}>{t.orderBook.bookTitle}</span>
            <span className={`${styles.subBadge} mono`}>{t.orderBook.bookSub}</span>
          </div>

          <div className={styles.bookHeadRow}>
            <span>{t.orderBook.labelCol}</span>
            <span>{t.orderBook.tickerCol}</span>
            <span>{t.orderBook.idxCol}</span>
          </div>

          <div className={styles.bookBody}>
            <div className={styles.asksWrap}>
              {asksOrdered.map((level) => renderBookRow(level, 'ask'))}
            </div>

            <div className={styles.spreadBar}>
              <span className="mono">{t.orderBook.spread}</span>
            </div>

            <div className={styles.bidsWrap}>
              {orderBookData.bids.map((level) => renderBookRow(level, 'bid'))}
            </div>
          </div>
        </section>
      )}

      {showTape && (
        <section className={styles.subPane} aria-label={t.orderBook.tapeTitle}>
          <div className={styles.subHeader}>
            <div className={styles.tapeTitleRow}>
              <span className={styles.subTitle}>{t.orderBook.tapeTitle}</span>
              <span className={`${styles.feedStatus} ${liveConnected ? styles.feedLive : ''}`}>
                <Radio size={11} />
                <span>{liveConnected ? t.orderBook.ghLive : t.orderBook.localTape}</span>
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
                  {f === 'ALL' ? t.orderBook.all : f === 'GITHUB' ? 'GH' : 'LOG'}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  const next = !streamActive;
                  setStreamActive(next);
                  if (next) clearManualHold();
                }}
                className={styles.miniBtn}
                aria-label={streamActive ? 'Pause tape' : 'Play tape'}
              >
                {streamActive ? <Pause size={11} /> : <Play size={11} />}
              </button>
            </div>
          </div>

          <div ref={tapeListRef} className={styles.tapeList}>
            {filteredTape.map((ev, index) => {
              const isPulsed = streamActive && index === pulseCursor;
              const isSelected = selectedTicker === ev.ticker;
              const isPositiveSide =
                ev.side === 'RELEASE' || ev.side === 'DEPLOY' || ev.side === 'COMMIT';
              const evTitle = pickText(ev.title, locale);

              return (
                <div
                  key={ev.id}
                  ref={(el) => {
                    rowRefs.current[index] = el;
                  }}
                  onClick={() => handleTapeClick(ev, index)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleTapeClick(ev, index);
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  className={`${styles.tapeRow} ${isPulsed ? styles.tapePulsed : ''} ${
                    isSelected ? styles.tapeSelected : ''
                  }`}
                >
                  <span className={`${styles.tapeTime} mono`}>{ev.timestamp.slice(5)}</span>
                  <span className={`${styles.tapeTicker} mono`}>{ev.ticker}</span>
                  <span
                    className={`${styles.tapeSide} mono ${
                      isPositiveSide ? styles.sideUp : styles.sideNeutral
                    }`}
                  >
                    {ev.side}
                  </span>
                  <span className={styles.tapeTitle} title={evTitle}>
                    {evTitle}
                  </span>
                  {ev.url && (
                    <a
                      href={ev.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.tapeExtLink}
                      onClick={(e) => e.stopPropagation()}
                      aria-label={ev.ticker}
                    >
                      <ExternalLink size={11} />
                    </a>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
};

export default OrderBookTape;

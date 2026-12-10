import React, { useEffect, useMemo, useRef, useState } from 'react';
import { assetUrl, holdingsData, SECTOR_CATEGORIES, SECTOR_META } from '@/data/terminalData';
import { useTerminal } from '@/context/TerminalContext';
import { useIsMobile } from '@/hooks/useIsMobile';
import { pickText, SECTOR_LABELS, UI_TEXT } from '@/i18n/translations';
import { computeSquarifiedTreemap } from '@/utils/treemap';
import type { HoldingItem, SectorCategory } from '@/types/portfolio';
import styles from './PortfolioHeatmap.module.css';

type SizeMetric = 'weight' | 'activity';
type ColorMode = 'sector' | 'momentum';

interface PortfolioHeatmapProps {
  openModalOnSelect?: boolean;
}

function momentumTileStyle(
  changePct: number,
  colorConvention: 'jp' | 'global',
  theme: 'dark' | 'light'
): { bg: string; border: string } {
  const clamped = Math.max(0, Math.min(1, changePct / 18));
  const isUp = changePct >= 0;
  const useRed = (isUp && colorConvention === 'jp') || (!isUp && colorConvention === 'global');

  const alpha = theme === 'dark' ? 0.24 + clamped * 0.52 : 0.18 + clamped * 0.48;
  const borderAlpha = Math.min(0.95, alpha + 0.24);

  if (useRed) {
    return {
      bg: `rgba(220, 38, 38, ${alpha.toFixed(2)})`,
      border: `rgba(248, 113, 113, ${borderAlpha.toFixed(2)})`,
    };
  }
  return {
    bg: `rgba(5, 150, 105, ${alpha.toFixed(2)})`,
    border: `rgba(52, 211, 153, ${borderAlpha.toFixed(2)})`,
  };
}

const PortfolioHeatmap: React.FC<PortfolioHeatmapProps> = ({ openModalOnSelect = false }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 640, height: 390 });
  const [sizeMetric, setSizeMetric] = useState<SizeMetric>('weight');
  const [colorMode, setColorMode] = useState<ColorMode>('sector');
  const [sectorFilter, setSectorFilter] = useState<'ALL' | SectorCategory>('ALL');
  const [hoveredItem, setHoveredItem] = useState<HoldingItem | null>(null);
  const [tickFlashes, setTickFlashes] = useState<Record<string, 'green' | 'red'>>({});
  const timeoutsRef = useRef<number[]>([]);
  const expiresRef = useRef<Map<string, number>>(new Map());

  const { selectedSubject, selectHolding, colorConvention, theme, locale, isBooting } = useTerminal();
  const isMobile = useIsMobile(900);
  const isNarrow = useIsMobile(640);
  const t = UI_TEXT[locale];

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 40 && rect.height > 40) {
        setSize({ width: Math.floor(rect.width), height: Math.floor(rect.height) });
      }
    };

    updateSize();
    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(updateSize);
      observer.observe(el);
      return () => observer.disconnect();
    }
    return undefined;
  }, [isNarrow]);

  const filteredHoldings = useMemo(() => {
    return holdingsData.filter((item) =>
      sectorFilter === 'ALL' ? true : item.sector === sectorFilter
    );
  }, [sectorFilter]);

  const sortedForMobile = useMemo(() => {
    return [...filteredHoldings].sort((a, b) => {
      const aVal = sizeMetric === 'weight' ? a.weight : a.activity;
      const bVal = sizeMetric === 'weight' ? b.weight : b.activity;
      return bVal - aVal;
    });
  }, [filteredHoldings, sizeMetric]);

  const rects = useMemo(() => {
    const inputs = filteredHoldings.map((item) => ({
      id: item.ticker,
      value: sizeMetric === 'weight' ? item.weight : item.activity,
      data: item,
    }));
    return computeSquarifiedTreemap(inputs, size.width, size.height);
  }, [filteredHoldings, sizeMetric, size.width, size.height]);

  useEffect(() => {
    if (
      isBooting ||
      filteredHoldings.length === 0 ||
      (typeof window !== 'undefined' &&
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    ) {
      return;
    }

    const triggerTick = () => {
      const now = Date.now();
      const burstCount = Math.random() < 0.4 ? 2 : 1;
      const pool = filteredHoldings.filter((h) => (expiresRef.current.get(h.ticker) ?? 0) <= now);
      if (pool.length === 0) return;

      const pickedList: Array<{ ticker: string; color: 'green' | 'red' }> = [];
      for (let i = 0; i < Math.min(burstCount, pool.length); i += 1) {
        const pickIdx = Math.floor(Math.random() * pool.length);
        const [picked] = pool.splice(pickIdx, 1);
        const color: 'green' | 'red' = Math.random() < 0.5 ? 'green' : 'red';
        expiresRef.current.set(picked.ticker, now + 620);
        pickedList.push({ ticker: picked.ticker, color });
      }

      setTickFlashes((prev) => {
        const next = { ...prev };
        for (const item of pickedList) {
          next[item.ticker] = item.color;
        }
        return next;
      });

      const clearId = window.setTimeout(() => {
        const checkAt = Date.now();
        setTickFlashes((prev) => {
          const next = { ...prev };
          for (const item of pickedList) {
            if ((expiresRef.current.get(item.ticker) ?? 0) <= checkAt) {
              delete next[item.ticker];
            }
          }
          return next;
        });
      }, 640);
      timeoutsRef.current.push(clearId);
    };

    const intervalId = window.setInterval(triggerTick, 460);
    return () => {
      window.clearInterval(intervalId);
      timeoutsRef.current.forEach((id) => window.clearTimeout(id));
      timeoutsRef.current = [];
    };
  }, [isBooting, filteredHoldings]);

  const renderTileThemeColors = (item: HoldingItem, isSelected: boolean) => {
    const sectorMeta = SECTOR_META[item.sector];
    const momStyle = momentumTileStyle(item.changePct, colorConvention, theme);
    const bg =
      colorMode === 'sector'
        ? theme === 'dark'
          ? `${sectorMeta.color}30`
          : `${sectorMeta.color}24`
        : momStyle.bg;

    const borderColor = isSelected
      ? 'var(--accent)'
      : colorMode === 'sector'
      ? `${sectorMeta.color}88`
      : momStyle.border;

    return { bg, borderColor, sectorMeta };
  };

  return (
    <div className={styles.wrapper}>
      <div className={styles.toolbar}>
        <div className={styles.sectorPills}>
          <button
            type="button"
            onClick={() => setSectorFilter('ALL')}
            className={`${styles.pill} ${sectorFilter === 'ALL' ? styles.pillActive : ''}`}
          >
            {t.heatmap.all} ({holdingsData.length})
          </button>
          {SECTOR_CATEGORIES.map((sec) => (
            <button
              key={sec}
              type="button"
              onClick={() => setSectorFilter(sec)}
              className={`${styles.pill} ${sectorFilter === sec ? styles.pillActive : ''}`}
            >
              <span className={styles.dot} style={{ backgroundColor: SECTOR_META[sec].color }} />
              <span>{SECTOR_LABELS[sec]?.[locale] || sec}</span>
            </button>
          ))}
        </div>

        <div className={styles.modeSwitches}>
          <div className={styles.segGroup}>
            <button
              type="button"
              onClick={() => setSizeMetric('weight')}
              className={`${styles.segBtn} ${sizeMetric === 'weight' ? styles.segActive : ''}`}
            >
              {t.heatmap.sizeWeight}
            </button>
            <button
              type="button"
              onClick={() => setSizeMetric('activity')}
              className={`${styles.segBtn} ${sizeMetric === 'activity' ? styles.segActive : ''}`}
            >
              {t.heatmap.sizeActivity}
            </button>
          </div>

          <div className={styles.segGroup}>
            <button
              type="button"
              onClick={() => setColorMode('sector')}
              className={`${styles.segBtn} ${colorMode === 'sector' ? styles.segActive : ''}`}
            >
              {t.heatmap.colorSector}
            </button>
            <button
              type="button"
              onClick={() => setColorMode('momentum')}
              className={`${styles.segBtn} ${colorMode === 'momentum' ? styles.segActive : ''}`}
            >
              {t.heatmap.colorMomentum}
            </button>
          </div>
        </div>
      </div>

      {/* Narrow Mobile (< 640px): Crisp Bento Heatmap Grid with zero collisions */}
      {isNarrow ? (
        <div className={styles.mobileGrid} role="grid" aria-label={t.home.mon2}>
          {sortedForMobile.map((item) => {
            const isSelected =
              selectedSubject.kind === 'holding' && selectedSubject.item.ticker === item.ticker;
            const { bg, borderColor, sectorMeta } = renderTileThemeColors(item, isSelected);
            const imgSrc = assetUrl(
              theme === 'light' && item.imageLight ? item.imageLight : item.image
            );
            const titleText = pickText(item.shortName, locale);
            const fullName = pickText(item.name, locale);
            const metricVal = sizeMetric === 'weight' ? item.weight : item.activity;
            const isFlagship = metricVal >= 86;
            const tickColor = tickFlashes[item.ticker];
            const tickClass =
              tickColor === 'green'
                ? styles.tileTickGreen
                : tickColor === 'red'
                ? styles.tileTickRed
                : '';

            return (
              <button
                key={item.ticker}
                type="button"
                onClick={() => selectHolding(item.ticker, true)}
                style={{ backgroundColor: bg, borderColor }}
                className={`${styles.mobileTile} ${
                  isFlagship ? styles.mobileTileWide : ''
                } ${isSelected ? styles.tileSelected : ''} ${tickClass}`}
                title={`${item.ticker} · ${fullName} (+${item.changePct}%)`}
              >
                <div className={styles.mobileTileTop}>
                  <div className={styles.tileIdentity}>
                    <img
                      src={imgSrc}
                      alt={titleText}
                      className={`${styles.tileThumb} ${styles.tileThumbLg}`}
                    />
                    <span className={`${styles.tileTicker} mono`}>{item.ticker}</span>
                  </div>
                  <span className={`${styles.tilePct} mono`}>
                    +{item.changePct.toFixed(1)}%
                  </span>
                </div>
                <div className={styles.mobileTileTitle}>{titleText}</div>
                <div className={styles.mobileBarTrack}>
                  <div
                    className={styles.mobileBarFill}
                    style={{
                      width: `${Math.min(100, metricVal)}%`,
                      backgroundColor: sectorMeta.color,
                    }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      ) : (
        /* Desktop / Tablet (>= 640px): Squarified Treemap */
        <div
          ref={containerRef}
          className={styles.treemapStage}
          role="grid"
          aria-label={t.home.mon2}
        >
          {rects.map((rect) => {
            const item = rect.data;
            const isSelected =
              selectedSubject.kind === 'holding' && selectedSubject.item.ticker === item.ticker;
            const { bg, borderColor, sectorMeta } = renderTileThemeColors(item, isSelected);

            const showPctTop = rect.width >= 116 && rect.height >= 42;
            const showPctFooter = !showPctTop && rect.width >= 68 && rect.height >= 80;
            const showTitle = rect.width >= 86 && rect.height >= 54;
            const showMeta = rect.width >= 114 && rect.height >= 76;
            const isLargeTile = rect.width >= 112 && rect.height >= 70;
            const isTinyTile = rect.width < 68 || rect.height < 46;
            const imgSrc = assetUrl(
              theme === 'light' && item.imageLight ? item.imageLight : item.image
            );
            const titleText = pickText(item.shortName, locale);
            const fullName = pickText(item.name, locale);
            const tickColor = tickFlashes[item.ticker];
            const tickClass =
              tickColor === 'green'
                ? styles.tileTickGreen
                : tickColor === 'red'
                ? styles.tileTickRed
                : '';

            return (
              <button
                key={rect.id}
                type="button"
                onClick={() => selectHolding(item.ticker, openModalOnSelect || isMobile)}
                onMouseEnter={() => setHoveredItem(item)}
                onMouseLeave={() => setHoveredItem(null)}
                style={{
                  left: `${rect.x}px`,
                  top: `${rect.y}px`,
                  width: `${rect.width}px`,
                  height: `${rect.height}px`,
                  backgroundColor: bg,
                  borderColor,
                }}
                className={`${styles.tile} ${isSelected ? styles.tileSelected : ''} ${tickClass}`}
                title={`${item.ticker} · ${fullName} (+${item.changePct}%)`}
              >
                {isLargeTile && (
                  <img src={imgSrc} alt="" aria-hidden="true" className={styles.tileWatermark} />
                )}

                <div className={styles.tileInner}>
                  <div className={styles.tileTop}>
                    <div className={styles.tileIdentity}>
                      <img
                        src={imgSrc}
                        alt={titleText}
                        className={`${styles.tileThumb} ${
                          isLargeTile
                            ? styles.tileThumbLg
                            : isTinyTile
                            ? styles.tileThumbXs
                            : styles.tileThumbSm
                        }`}
                      />
                      <span className={`${styles.tileTicker} mono`}>{item.ticker}</span>
                    </div>
                    {showPctTop && (
                      <span className={`${styles.tilePct} mono`}>
                        +{item.changePct.toFixed(1)}%
                      </span>
                    )}
                  </div>

                  {showTitle && <div className={styles.tileTitle}>{titleText}</div>}

                  {showMeta ? (
                    <div className={styles.tileFooter}>
                      <span>{sectorMeta[locale]}</span>
                      <span className="mono">{rect.sharePct.toFixed(1)}%</span>
                    </div>
                  ) : showPctFooter ? (
                    <div className={styles.tileFooter}>
                      <span className="mono">+{item.changePct.toFixed(1)}%</span>
                    </div>
                  ) : null}
                </div>
              </button>
            );
          })}
        </div>
      )}

      {hoveredItem && (
        <div className={styles.statusFooter}>
          <div className={styles.hoverReadout}>
            <img
              src={assetUrl(
                theme === 'light' && hoveredItem.imageLight
                  ? hoveredItem.imageLight
                  : hoveredItem.image
              )}
              alt=""
              className={styles.hoverThumb}
            />
            <span className={`${styles.hoverTicker} mono`}>{hoveredItem.ticker}</span>
            <strong>{pickText(hoveredItem.name, locale)}</strong>
            <span className={`${hoveredItem.changePct >= 0 ? 'upText' : 'downText'} mono`}>
              +{hoveredItem.changePct.toFixed(1)}%
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default PortfolioHeatmap;

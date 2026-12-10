import React, { useEffect, useMemo, useRef, useState } from 'react';
import { assetUrl, holdingsData, SECTOR_CATEGORIES, SECTOR_META } from '@/data/terminalData';
import { useTerminal } from '@/context/TerminalContext';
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
  const [size, setSize] = useState({ width: 640, height: 370 });
  const [sizeMetric, setSizeMetric] = useState<SizeMetric>('weight');
  const [colorMode, setColorMode] = useState<ColorMode>('sector');
  const [sectorFilter, setSectorFilter] = useState<'ALL' | SectorCategory>('ALL');
  const [hoveredItem, setHoveredItem] = useState<HoldingItem | null>(null);

  const { selectedSubject, selectHolding, colorConvention, theme } = useTerminal();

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
  }, []);

  const filteredHoldings = useMemo(() => {
    return holdingsData.filter((item) =>
      sectorFilter === 'ALL' ? true : item.sector === sectorFilter
    );
  }, [sectorFilter]);

  const rects = useMemo(() => {
    const inputs = filteredHoldings.map((item) => ({
      id: item.ticker,
      value: sizeMetric === 'weight' ? item.weight : item.activity,
      data: item,
    }));
    return computeSquarifiedTreemap(inputs, size.width, size.height);
  }, [filteredHoldings, sizeMetric, size.width, size.height]);

  return (
    <div className={styles.wrapper}>
      <div className={styles.toolbar}>
        <div className={styles.sectorPills}>
          <button
            type="button"
            onClick={() => setSectorFilter('ALL')}
            className={`${styles.pill} ${sectorFilter === 'ALL' ? styles.pillActive : ''}`}
          >
            ALL ({holdingsData.length})
          </button>
          {SECTOR_CATEGORIES.map((sec) => (
            <button
              key={sec}
              type="button"
              onClick={() => setSectorFilter(sec)}
              className={`${styles.pill} ${sectorFilter === sec ? styles.pillActive : ''}`}
            >
              <span
                className={styles.dot}
                style={{ backgroundColor: SECTOR_META[sec].color }}
              />
              <span>{sec}</span>
            </button>
          ))}
        </div>

        <div className={styles.modeSwitches}>
          <div className={styles.segGroup} aria-label="面積基準">
            <button
              type="button"
              onClick={() => setSizeMetric('weight')}
              className={`${styles.segBtn} ${sizeMetric === 'weight' ? styles.segActive : ''}`}
            >
              面積: 評価比重
            </button>
            <button
              type="button"
              onClick={() => setSizeMetric('activity')}
              className={`${styles.segBtn} ${sizeMetric === 'activity' ? styles.segActive : ''}`}
            >
              面積: 開発活発度
            </button>
          </div>

          <div className={styles.segGroup} aria-label="カラー基準">
            <button
              type="button"
              onClick={() => setColorMode('sector')}
              className={`${styles.segBtn} ${colorMode === 'sector' ? styles.segActive : ''}`}
            >
              色: カテゴリ
            </button>
            <button
              type="button"
              onClick={() => setColorMode('momentum')}
              className={`${styles.segBtn} ${colorMode === 'momentum' ? styles.segActive : ''}`}
            >
              色: 騰落率
            </button>
          </div>
        </div>
      </div>

      {/* Treemap Stage */}
      <div
        ref={containerRef}
        className={styles.treemapStage}
        role="grid"
        aria-label="ポートフォリオ・ヒートマップ"
      >
        {rects.map((rect) => {
          const item = rect.data;
          const isSelected =
            selectedSubject.kind === 'holding' && selectedSubject.item.ticker === item.ticker;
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

          const showTitle = rect.width >= 82 && rect.height >= 50;
          const showMeta = rect.width >= 112 && rect.height >= 76;
          const isLargeTile = rect.width >= 108 && rect.height >= 70;
          const isTinyTile = rect.width < 68 || rect.height < 46;
          const imgSrc = assetUrl(
            theme === 'light' && item.imageLight ? item.imageLight : item.image
          );

          return (
            <button
              key={rect.id}
              type="button"
              onClick={() => selectHolding(item.ticker, openModalOnSelect)}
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
              className={`${styles.tile} ${isSelected ? styles.tileSelected : ''}`}
              title={`${item.ticker} · ${item.name} (+${item.changePct}%)`}
            >
              {/* Subtle corner artwork accent on larger tiles */}
              {isLargeTile && (
                <img
                  src={imgSrc}
                  alt=""
                  aria-hidden="true"
                  className={styles.tileWatermark}
                />
              )}

              <div className={styles.tileInner}>
                <div className={styles.tileTop}>
                  <div className={styles.tileIdentity}>
                    <img
                      src={imgSrc}
                      alt={item.shortName}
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
                  {rect.width >= 84 && (
                    <span className={`${styles.tilePct} mono`}>
                      +{item.changePct.toFixed(1)}%
                    </span>
                  )}
                </div>

                {showTitle && <div className={styles.tileTitle}>{item.shortName}</div>}

                {showMeta && (
                  <div className={styles.tileFooter}>
                    <span>{sectorMeta.shortLabel}</span>
                    <span className="mono">{rect.sharePct.toFixed(1)}%</span>
                  </div>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Hover Status Footer */}
      <div className={styles.statusFooter}>
        {hoveredItem ? (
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
            <strong>{hoveredItem.name}</strong>
            <span className={styles.hoverSector}>{hoveredItem.sector}</span>
            <span className={`${hoveredItem.changePct >= 0 ? 'upText' : 'downText'} mono`}>
              +{hoveredItem.changePct.toFixed(1)}%
            </span>
          </div>
        ) : (
          <div className={styles.hoverHint}>
            タイルをクリックすると詳細（銘柄情報）が開きます ·
            {colorMode === 'momentum'
              ? colorConvention === 'jp'
                ? ' 日本式カラー（赤＝強気/上昇）'
                : ' 国際式カラー（緑＝強気/上昇）'
              : ' カテゴリ別セクター色分け'}
          </div>
        )}
      </div>
    </div>
  );
};

export default PortfolioHeatmap;

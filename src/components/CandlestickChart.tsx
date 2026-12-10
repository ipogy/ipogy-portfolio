import React, { useEffect, useId, useMemo, useState } from 'react';
import { useTerminal } from '@/context/TerminalContext';
import { pickText, UI_TEXT } from '@/i18n/translations';
import { ohlcByTimeframe } from '@/data/terminalData';
import type { OhlcCandle, TimeframeKey } from '@/types/portfolio';
import styles from './CandlestickChart.module.css';

interface CandlestickChartProps {
  compact?: boolean;
}

function calcSma(candles: OhlcCandle[], period: number): Array<number | null> {
  return candles.map((_, idx) => {
    if (idx < period - 1) return null;
    let sum = 0;
    for (let j = idx - period + 1; j <= idx; j += 1) {
      sum += candles[j].close;
    }
    return sum / period;
  });
}

function formatAxisDate(raw: string, tf: TimeframeKey): string {
  if (tf === '1M') {
    const [y, m] = raw.split('-');
    return `${y.slice(2)}/${m}`;
  }
  const parts = raw.split('-');
  return `${parts[1]}/${parts[2]}`;
}

const CHART_W = 720;
const CHART_H = 240;
const PAD_LEFT = 12;
const PAD_RIGHT = 48;
const PAD_TOP = 14;
const PRICE_H = 158;
const VOL_TOP = 186;
const VOL_H = 34;
const PAD_BOTTOM = 18;

let hasPlayedInitialChartDraw = false;

const CandlestickChart: React.FC<CandlestickChartProps> = ({ compact = false }) => {
  const { locale, isBooting } = useTerminal();
  const t = UI_TEXT[locale];
  const [timeframe, setTimeframe] = useState<TimeframeKey>('1M');
  const [showSma, setShowSma] = useState(true);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const rawId = useId().replace(/:/g, '');
  const revealClipId = `chart-reveal-${rawId}`;
  const [drawProgress, setDrawProgress] = useState<number>(() => {
    const reduced =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (hasPlayedInitialChartDraw || reduced || typeof requestAnimationFrame !== 'function') {
      return 1;
    }
    return 0;
  });

  useEffect(() => {
    if (hasPlayedInitialChartDraw || isBooting) return;
    if (
      typeof window === 'undefined' ||
      typeof window.requestAnimationFrame !== 'function' ||
      (typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    ) {
      hasPlayedInitialChartDraw = true;
      setDrawProgress(1);
      return;
    }

    const durationMs = 1150;
    let startTime: number | null = null;
    let rafId = 0;

    const step = (ts: number) => {
      if (startTime === null) startTime = ts;
      const tLinear = Math.min(1, (ts - startTime) / durationMs);
      const eased = 1 - Math.pow(1 - tLinear, 3);
      setDrawProgress(eased);
      if (tLinear < 1) {
        rafId = window.requestAnimationFrame(step);
      } else {
        hasPlayedInitialChartDraw = true;
        setDrawProgress(1);
      }
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [isBooting]);

  const candles = ohlcByTimeframe[timeframe];

  const metrics = useMemo(() => {
    const highs = candles.map((c) => c.high);
    const lows = candles.map((c) => c.low);
    const vols = candles.map((c) => c.volume);
    const minPrice = Math.min(...lows);
    const maxPrice = Math.max(...highs);
    const padRange = Math.max((maxPrice - minPrice) * 0.1, 40);
    const yMin = minPrice - padRange;
    const yMax = maxPrice + padRange;
    const maxVol = Math.max(...vols, 1);
    const sma5 = calcSma(candles, 5);
    const sma15 = calcSma(candles, 15);
    return { yMin, yMax, maxVol, sma5, sma15 };
  }, [candles]);

  const activeCandle =
    activeIndex !== null && candles[activeIndex]
      ? candles[activeIndex]
      : candles[candles.length - 1];

  const activeChangePct =
    activeCandle.open > 0
      ? ((activeCandle.close - activeCandle.open) / activeCandle.open) * 100
      : 0;

  const plotW = CHART_W - PAD_LEFT - PAD_RIGHT;
  const stepX = plotW / Math.max(candles.length, 1);
  const bodyW = Math.max(4, Math.min(14, stepX * 0.62));
  const labelStride = Math.max(1, Math.ceil(candles.length / 7));

  const priceToY = (price: number) => {
    const ratio = (price - metrics.yMin) / (metrics.yMax - metrics.yMin || 1);
    return PAD_TOP + PRICE_H - ratio * PRICE_H;
  };

  const buildSmaPath = (values: Array<number | null>) => {
    const parts: string[] = [];
    values.forEach((val, idx) => {
      if (val === null) return;
      const x = PAD_LEFT + idx * stepX + stepX / 2;
      const y = priceToY(val);
      parts.push(`${parts.length === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`);
    });
    return parts.join(' ');
  };

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((tick) => {
    const val = metrics.yMin + (metrics.yMax - metrics.yMin) * tick;
    return { value: Math.round(val), y: priceToY(val) };
  });

  return (
    <div className={styles.wrapper}>
      <div className={styles.toolbar}>
        <div className={styles.ohlcReadout}>
          <span className={styles.chartLabel}>{t.home.chartTitle}</span>
          <span className={`${styles.readoutDate} mono`}>{activeCandle.date}</span>
          <span className="mono">
            O<strong>{activeCandle.open}</strong>
          </span>
          <span className="mono">
            H<strong>{activeCandle.high}</strong>
          </span>
          <span className="mono">
            L<strong>{activeCandle.low}</strong>
          </span>
          <span className="mono">
            C<strong>{activeCandle.close}</strong>
          </span>
          <span className={`mono ${activeChangePct >= 0 ? 'upText' : 'downText'}`}>
            {activeChangePct >= 0 ? '+' : ''}
            {activeChangePct.toFixed(1)}%
          </span>
          {activeCandle.event && (
            <span className={styles.eventBadge}>{pickText(activeCandle.event, locale)}</span>
          )}
        </div>

        <div className={styles.controls}>
          <button
            type="button"
            onClick={() => setShowSma((prev) => !prev)}
            className={`${styles.ctrlBtn} ${showSma ? styles.ctrlActive : ''}`}
          >
            SMA
          </button>
          {(['1M', '1W', '1D'] as TimeframeKey[]).map((tf) => (
            <button
              key={tf}
              type="button"
              onClick={() => {
                setTimeframe(tf);
                setActiveIndex(null);
              }}
              className={`${styles.ctrlBtn} ${timeframe === tf ? styles.ctrlActive : ''}`}
            >
              {tf}
            </button>
          ))}
        </div>
      </div>

      <div className={`${styles.chartBox} ${compact ? styles.chartCompact : ''}`}>
        <svg
          viewBox={`0 0 ${CHART_W} ${CHART_H}`}
          className={styles.svg}
          role="img"
          aria-label="IPOGY Motivation Chart"
          onMouseLeave={() => setActiveIndex(null)}
        >
          {yTicks.map((tick) => (
            <g key={tick.value}>
              <line
                x1={PAD_LEFT}
                y1={tick.y}
                x2={CHART_W - PAD_RIGHT}
                y2={tick.y}
                stroke="var(--grid-line)"
                strokeDasharray="3 3"
              />
              <text
                x={CHART_W - PAD_RIGHT + 6}
                y={tick.y + 3}
                fill="var(--text-muted)"
                fontSize="10"
                fontFamily="var(--font-mono)"
              >
                {tick.value}
              </text>
            </g>
          ))}

          <line
            x1={PAD_LEFT}
            y1={VOL_TOP - 6}
            x2={CHART_W - PAD_RIGHT}
            y2={VOL_TOP - 6}
            stroke="var(--border)"
          />

          <defs>
            <clipPath id={revealClipId}>
              <rect
                x={PAD_LEFT}
                y={0}
                width={Math.max(0, plotW * drawProgress)}
                height={CHART_H}
              />
            </clipPath>
          </defs>

          <g clipPath={drawProgress < 1 ? `url(#${revealClipId})` : undefined}>
            {showSma && (
              <>
                <path
                  d={buildSmaPath(metrics.sma5)}
                  fill="none"
                  stroke="#f59e0b"
                  strokeWidth="1.3"
                  strokeOpacity="0.9"
                />
                <path
                  d={buildSmaPath(metrics.sma15)}
                  fill="none"
                  stroke="#38bdf8"
                  strokeWidth="1.3"
                  strokeOpacity="0.85"
                />
              </>
            )}

            {candles.map((candle, idx) => {
              const centerX = PAD_LEFT + idx * stepX + stepX / 2;
              const isUp = candle.close >= candle.open;
              const color = isUp ? 'var(--up-color)' : 'var(--down-color)';
              const highY = priceToY(candle.high);
              const lowY = priceToY(candle.low);
              const openY = priceToY(candle.open);
              const closeY = priceToY(candle.close);
              const bodyTop = Math.min(openY, closeY);
              const bodyHeight = Math.max(2, Math.abs(closeY - openY));

              const volH = (candle.volume / metrics.maxVol) * VOL_H;
              const volY = VOL_TOP + VOL_H - volH;
              const isHovered = activeIndex === idx;
              const showDateLabel = idx % labelStride === 0;

              return (
                <g
                  key={`${timeframe}-${candle.date}`}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => setActiveIndex(idx)}
                  style={{ cursor: 'crosshair' }}
                >
                  {isHovered && (
                    <>
                      <rect
                        x={PAD_LEFT + idx * stepX}
                        y={PAD_TOP}
                        width={stepX}
                        height={CHART_H - PAD_TOP - PAD_BOTTOM}
                        fill="var(--accent)"
                        fillOpacity="0.08"
                      />
                      <line
                        x1={centerX}
                        y1={PAD_TOP}
                        x2={centerX}
                        y2={VOL_TOP + VOL_H}
                        stroke="var(--accent)"
                        strokeWidth="1"
                        strokeDasharray="3 3"
                      />
                    </>
                  )}

                  <line x1={centerX} y1={highY} x2={centerX} y2={lowY} stroke={color} strokeWidth="1.2" />
                  <rect x={centerX - bodyW / 2} y={bodyTop} width={bodyW} height={bodyHeight} fill={color} rx="1" />

                  {candle.event && (
                    <circle
                      cx={centerX}
                      cy={Math.max(PAD_TOP + 4, highY - 6)}
                      r={isHovered ? 3.8 : 2.6}
                      fill="var(--amber)"
                      stroke="var(--bg)"
                      strokeWidth="0.9"
                    />
                  )}

                  <rect
                    x={centerX - bodyW / 2}
                    y={volY}
                    width={bodyW}
                    height={Math.max(2, volH)}
                    fill={color}
                    fillOpacity="0.45"
                    rx="1"
                  />

                  {showDateLabel && (
                    <text
                      x={centerX}
                      y={CHART_H - 4}
                      textAnchor="middle"
                      fill={isHovered ? 'var(--accent)' : 'var(--text-muted)'}
                      fontSize="9.5"
                      fontFamily="var(--font-mono)"
                    >
                      {formatAxisDate(candle.date, timeframe)}
                    </text>
                  )}

                  <rect x={PAD_LEFT + idx * stepX} y={0} width={stepX} height={CHART_H} fill="transparent" />
                </g>
              );
            })}
          </g>

          {drawProgress > 0 && drawProgress < 1 && (
            <line
              x1={PAD_LEFT + plotW * drawProgress}
              y1={PAD_TOP}
              x2={PAD_LEFT + plotW * drawProgress}
              y2={VOL_TOP + VOL_H}
              stroke="var(--accent)"
              strokeWidth="1.4"
              strokeOpacity="0.85"
            />
          )}
        </svg>
      </div>
    </div>
  );
};

export default CandlestickChart;

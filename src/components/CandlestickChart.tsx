import React, { useMemo, useState } from 'react';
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

const CHART_W = 720;
const CHART_H = 250;
const PAD_LEFT = 14;
const PAD_RIGHT = 52;
const PAD_TOP = 16;
const PRICE_H = 164;
const VOL_TOP = 192;
const VOL_H = 38;
const PAD_BOTTOM = 20;

const CandlestickChart: React.FC<CandlestickChartProps> = ({ compact = false }) => {
  const [timeframe, setTimeframe] = useState<TimeframeKey>('1M');
  const [showSma, setShowSma] = useState(true);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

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
    const sma3 = calcSma(candles, 3);
    const sma6 = calcSma(candles, 6);
    return { yMin, yMax, maxVol, sma3, sma6 };
  }, [candles]);

  const activeCandle =
    hoveredIndex !== null && candles[hoveredIndex]
      ? candles[hoveredIndex]
      : candles[candles.length - 1];

  const activeChangePct =
    activeCandle.open > 0
      ? ((activeCandle.close - activeCandle.open) / activeCandle.open) * 100
      : 0;

  const plotW = CHART_W - PAD_LEFT - PAD_RIGHT;
  const stepX = plotW / Math.max(candles.length, 1);
  const bodyW = Math.max(8, Math.min(24, stepX * 0.54));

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

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => {
    const val = metrics.yMin + (metrics.yMax - metrics.yMin) * t;
    return {
      value: Math.round(val),
      y: priceToY(val),
    };
  });

  return (
    <div className={styles.wrapper}>
      <div className={styles.toolbar}>
        <div className={styles.ohlcReadout}>
          <span className={`${styles.readoutDate} mono`}>{activeCandle.date}</span>
          <span className="mono">
            O <strong>{activeCandle.open}</strong>
          </span>
          <span className="mono">
            H <strong>{activeCandle.high}</strong>
          </span>
          <span className="mono">
            L <strong>{activeCandle.low}</strong>
          </span>
          <span className="mono">
            C <strong>{activeCandle.close}</strong>
          </span>
          <span className={`mono ${activeChangePct >= 0 ? 'upText' : 'downText'}`}>
            {activeChangePct >= 0 ? '+' : ''}
            {activeChangePct.toFixed(2)}%
          </span>
          <span className="mono">
            VOL <strong>{activeCandle.volume}</strong>
          </span>
          {activeCandle.event && (
            <span className={styles.eventBadge}>{activeCandle.event}</span>
          )}
        </div>

        <div className={styles.controls}>
          <button
            type="button"
            onClick={() => setShowSma((prev) => !prev)}
            className={`${styles.ctrlBtn} ${showSma ? styles.ctrlActive : ''}`}
          >
            SMA 3/6
          </button>
          {(['1M', '1W', '1D'] as TimeframeKey[]).map((tf) => (
            <button
              key={tf}
              type="button"
              onClick={() => {
                setTimeframe(tf);
                setHoveredIndex(null);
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
          aria-label="IPOGY 成長履歴ローソク足チャート"
          onMouseLeave={() => setHoveredIndex(null)}
        >
          {/* Horizontal Price Grid */}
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

          {/* Divider above Volume */}
          <line
            x1={PAD_LEFT}
            y1={VOL_TOP - 6}
            x2={CHART_W - PAD_RIGHT}
            y2={VOL_TOP - 6}
            stroke="var(--border)"
          />

          {/* SMA Overlays */}
          {showSma && (
            <>
              <path
                d={buildSmaPath(metrics.sma3)}
                fill="none"
                stroke="#f59e0b"
                strokeWidth="1.4"
                strokeOpacity="0.9"
              />
              <path
                d={buildSmaPath(metrics.sma6)}
                fill="none"
                stroke="#38bdf8"
                strokeWidth="1.4"
                strokeOpacity="0.85"
              />
            </>
          )}

          {/* Candles + Volume + Crosshair Hit Targets */}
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
            const isHovered = hoveredIndex === idx;
            const showDateLabel =
              candles.length <= 10 || idx % 2 === 0 || idx === candles.length - 1;

            return (
              <g
                key={`${timeframe}-${candle.date}`}
                onMouseEnter={() => setHoveredIndex(idx)}
                style={{ cursor: 'crosshair' }}
              >
                {/* Hover highlight column */}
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

                {/* Wick */}
                <line
                  x1={centerX}
                  y1={highY}
                  x2={centerX}
                  y2={lowY}
                  stroke={color}
                  strokeWidth="1.5"
                />

                {/* Body */}
                <rect
                  x={centerX - bodyW / 2}
                  y={bodyTop}
                  width={bodyW}
                  height={bodyHeight}
                  fill={color}
                  rx="1"
                />

                {/* Event Marker Dot */}
                {candle.event && (
                  <circle
                    cx={centerX}
                    cy={Math.max(PAD_TOP + 4, highY - 7)}
                    r={isHovered ? 4.2 : 3}
                    fill="var(--amber)"
                    stroke="var(--bg)"
                    strokeWidth="1"
                  />
                )}

                {/* Volume Bar */}
                <rect
                  x={centerX - bodyW / 2}
                  y={volY}
                  width={bodyW}
                  height={Math.max(2, volH)}
                  fill={color}
                  fillOpacity="0.45"
                  rx="1"
                />

                {/* X-axis tick label */}
                {showDateLabel && (
                  <text
                    x={centerX}
                    y={CHART_H - 4}
                    textAnchor="middle"
                    fill={isHovered ? 'var(--accent)' : 'var(--text-muted)'}
                    fontSize="9.5"
                    fontFamily="var(--font-mono)"
                  >
                    {candle.date}
                  </text>
                )}

                {/* Invisible wide hit area */}
                <rect
                  x={PAD_LEFT + idx * stepX}
                  y={0}
                  width={stepX}
                  height={CHART_H}
                  fill="transparent"
                />
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};

export default CandlestickChart;

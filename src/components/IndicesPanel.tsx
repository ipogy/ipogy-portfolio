import React, { useMemo, useState } from 'react';
import { Award, Cpu, Globe } from 'lucide-react';
import { indicesData } from '@/data/terminalData';
import { useTerminal } from '@/context/TerminalContext';
import { useIsMobile } from '@/hooks/useIsMobile';
import { useMarketTicks } from '@/hooks/useMarketTicks';
import { pickText, UI_TEXT } from '@/i18n/translations';
import Sparkline from './Sparkline';
import styles from './IndicesPanel.module.css';

interface IndicesPanelProps {
  openModalOnSelect?: boolean;
}

const IndicesPanel: React.FC<IndicesPanelProps> = ({ openModalOnSelect = false }) => {
  const [groupFilter, setGroupFilter] = useState<'ALL' | 'LANGUAGE' | 'CERT' | 'STACK'>('ALL');
  const { selectedSubject, selectIndex, locale, isBooting } = useTerminal();
  const isMobile = useIsMobile();
  const t = UI_TEXT[locale];

  const visibleIndices = useMemo(
    () =>
      indicesData.filter((idx) => (groupFilter === 'ALL' ? true : idx.group === groupFilter)),
    [groupFilter]
  );

  const tickIds = useMemo(() => visibleIndices.map((idx) => idx.symbol), [visibleIndices]);
  const tickFlashes = useMarketTicks(tickIds, {
    paused: isBooting,
    intervalMs: 150,
    burstMin: 2,
    burstMax: 4,
    flashMs: 240,
  });

  return (
    <div className={styles.panel}>
      <div className={styles.headerRow}>
        <div className={styles.titleGroup}>
          <span className={styles.title}>{t.indices.title}</span>
        </div>

        <div className={styles.filterTabs} role="tablist" aria-label={t.indices.title}>
          <button
            type="button"
            onClick={() => setGroupFilter('ALL')}
            className={`${styles.filterBtn} ${groupFilter === 'ALL' ? styles.filterActive : ''}`}
          >
            {t.indices.all}
          </button>
          <button
            type="button"
            onClick={() => setGroupFilter('LANGUAGE')}
            className={`${styles.filterBtn} ${groupFilter === 'LANGUAGE' ? styles.filterActive : ''}`}
          >
            <Globe size={11} />
            <span>{t.indices.lang}</span>
          </button>
          <button
            type="button"
            onClick={() => setGroupFilter('CERT')}
            className={`${styles.filterBtn} ${groupFilter === 'CERT' ? styles.filterActive : ''}`}
          >
            <Award size={11} />
            <span>{t.indices.cert}</span>
          </button>
          <button
            type="button"
            onClick={() => setGroupFilter('STACK')}
            className={`${styles.filterBtn} ${groupFilter === 'STACK' ? styles.filterActive : ''}`}
          >
            <Cpu size={11} />
            <span>{t.indices.stack}</span>
          </button>
        </div>
      </div>

      <div className={styles.grid}>
        {visibleIndices.map((idx) => {
          const isSelected =
            selectedSubject.kind === 'index' && selectedSubject.item.symbol === idx.symbol;
          const isPositive = idx.changePct >= 0;
          const displayName = pickText(idx.name, locale);
          const displayBadge = pickText(idx.badge, locale);
          const tickColor = tickFlashes[idx.symbol];
          const tickClass =
            tickColor === 'green'
              ? styles.cardTickGreen
              : tickColor === 'red'
              ? styles.cardTickRed
              : '';

          return (
            <button
              key={idx.symbol}
              type="button"
              onClick={() => selectIndex(idx.symbol, openModalOnSelect || isMobile)}
              className={`${styles.card} ${isSelected ? styles.cardSelected : ''} ${tickClass}`}
            >
              <div className={styles.cardTop}>
                <div className={styles.symbolWrap}>
                  <span className={`${styles.symbol} mono`}>{idx.symbol}</span>
                  <span className={styles.badge}>{displayBadge}</span>
                </div>
                <Sparkline values={idx.sparkline} positive={isPositive} width={56} height={20} />
              </div>

              <div className={styles.cardName}>{displayName}</div>

              <div className={styles.cardBottom}>
                <span className={`${styles.value} mono`}>
                  {pickText(idx.value, locale)} <small>{idx.unit}</small>
                </span>
                <span className={`${styles.delta} mono ${isPositive ? 'upText' : 'downText'}`}>
                  {idx.delta}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default IndicesPanel;

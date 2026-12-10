import React, { useState } from 'react';
import { Award, Cpu, Globe } from 'lucide-react';
import { indicesData } from '@/data/terminalData';
import { useTerminal } from '@/context/TerminalContext';
import Sparkline from './Sparkline';
import styles from './IndicesPanel.module.css';

interface IndicesPanelProps {
  openModalOnSelect?: boolean;
}

const IndicesPanel: React.FC<IndicesPanelProps> = ({ openModalOnSelect = false }) => {
  const [groupFilter, setGroupFilter] = useState<'ALL' | 'LANGUAGE' | 'CERT' | 'STACK'>('ALL');
  const { selectedSubject, selectIndex } = useTerminal();

  const visibleIndices = indicesData.filter((idx) =>
    groupFilter === 'ALL' ? true : idx.group === groupFilter
  );

  return (
    <div className={styles.panel}>
      <div className={styles.headerRow}>
        <div className={styles.titleGroup}>
          <span className={styles.title}>MARKET INDICES · 語学・資格・開発スタック指標</span>
        </div>

        <div className={styles.filterTabs} role="tablist" aria-label="指標グループ">
          <button
            type="button"
            onClick={() => setGroupFilter('ALL')}
            className={`${styles.filterBtn} ${groupFilter === 'ALL' ? styles.filterActive : ''}`}
          >
            ALL ({indicesData.length})
          </button>
          <button
            type="button"
            onClick={() => setGroupFilter('LANGUAGE')}
            className={`${styles.filterBtn} ${groupFilter === 'LANGUAGE' ? styles.filterActive : ''}`}
          >
            <Globe size={11} />
            <span>語学</span>
          </button>
          <button
            type="button"
            onClick={() => setGroupFilter('CERT')}
            className={`${styles.filterBtn} ${groupFilter === 'CERT' ? styles.filterActive : ''}`}
          >
            <Award size={11} />
            <span>資格</span>
          </button>
          <button
            type="button"
            onClick={() => setGroupFilter('STACK')}
            className={`${styles.filterBtn} ${groupFilter === 'STACK' ? styles.filterActive : ''}`}
          >
            <Cpu size={11} />
            <span>スタック</span>
          </button>
        </div>
      </div>

      <div className={styles.grid}>
        {visibleIndices.map((idx) => {
          const isSelected =
            selectedSubject.kind === 'index' && selectedSubject.item.symbol === idx.symbol;
          const isPositive = idx.changePct >= 0;

          return (
            <button
              key={idx.symbol}
              type="button"
              onClick={() => selectIndex(idx.symbol, openModalOnSelect)}
              className={`${styles.card} ${isSelected ? styles.cardSelected : ''}`}
            >
              <div className={styles.cardTop}>
                <div className={styles.symbolWrap}>
                  <span className={`${styles.symbol} mono`}>{idx.symbol}</span>
                  <span className={styles.badge}>{idx.badge}</span>
                </div>
                <Sparkline values={idx.sparkline} positive={isPositive} width={66} height={22} />
              </div>

              <div className={styles.cardName}>{idx.name}</div>

              <div className={styles.cardBottom}>
                <span className={`${styles.value} mono`}>
                  {idx.value} <small>{idx.unit}</small>
                </span>
                <span className={`${styles.delta} mono ${isPositive ? 'upText' : 'downText'}`}>
                  {idx.delta} ({isPositive ? '+' : ''}
                  {idx.changePct.toFixed(1)}%)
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

import React, { useEffect, useState } from 'react';
import { Maximize2, Minimize2 } from 'lucide-react';
import { useTerminal, type MonitorLayout } from '@/context/TerminalContext';
import { pickText, UI_TEXT } from '@/i18n/translations';
import { assetUrl, profileData } from '@/data/terminalData';
import PageTitle from '@/components/PageTitle';
import CandlestickChart from '@/components/CandlestickChart';
import IndicesPanel from '@/components/IndicesPanel';
import PortfolioHeatmap from '@/components/PortfolioHeatmap';
import OrderBookTape from '@/components/OrderBookTape';
import StockInspector from '@/components/StockInspector';
import styles from './TerminalHome.module.css';

const TerminalHome: React.FC = () => {
  const { monitorLayout, setMonitorLayout, locale, isBooting } = useTerminal();
  const [showBootOverlay, setShowBootOverlay] = useState(isBooting);
  const [bootFading, setBootFading] = useState(false);
  const t = UI_TEXT[locale];
  const q = profileData.quote;
  const isUp = q.changePct >= 0;

  useEffect(() => {
    if (!isBooting && showBootOverlay) {
      setBootFading(true);
      const id = window.setTimeout(() => setShowBootOverlay(false), 240);
      return () => window.clearTimeout(id);
    }
    return undefined;
  }, [isBooting, showBootOverlay]);

  const isVisible = (mon: Exclude<MonitorLayout, 'quad'>) =>
    monitorLayout === 'quad' || monitorLayout === mon;

  const toggleZoom = (mon: Exclude<MonitorLayout, 'quad'>) => {
    setMonitorLayout(monitorLayout === mon ? 'quad' : mon);
  };

  return (
    <div className={styles.deskWrapper}>
      <PageTitle title={t.home.pageTitle} />

      {showBootOverlay && (
        <div
          className={`${styles.bootOverlay} ${bootFading ? styles.bootOverlayFade : ''}`}
          aria-hidden="true"
        >
          <div className={styles.bootCard}>
            <div className={`${styles.bootHead} mono`}>
              <span>IPOGY TERMINAL</span>
              <span className={styles.bootBadge}>INIT</span>
            </div>
            <div className={styles.bootTrack}>
              <div className={styles.bootBar} />
            </div>
            <div className={`${styles.bootSub} mono`}>
              {locale === 'ja'
                ? 'チャート・指標・板情報を同期中...'
                : 'SYNCING CHART · INDICES · ORDER BOOK...'}
            </div>
          </div>
        </div>
      )}

      {/* Streamlined Top Quote Bar */}
      <section className={styles.quoteBanner} aria-label="IPOGY Quote">
        <div className={styles.identityBlock}>
          <img src={assetUrl(profileData.avatar)} alt="Ipogy" className={styles.avatar} />
          <div className={styles.identityText}>
            <div className={styles.tickerTopRow}>
              <span className={`${styles.masterTicker} mono`}>{profileData.ticker}</span>
              <h1 className={styles.masterTitle}>{profileData.name}</h1>
            </div>
            <p className={styles.masterSub}>{pickText(profileData.tagline, locale)}</p>
          </div>
        </div>

        <div className={styles.priceBox}>
          <span className={styles.metricLabel}>{t.home.chartTitle}</span>
          <div className={styles.priceValueRow}>
            <strong className={`${styles.bigPrice} mono`}>{q.price.toLocaleString()}</strong>
            <span className={`${isUp ? 'upText' : 'downText'} mono ${styles.deltaText}`}>
              +{q.changePct.toFixed(1)}%
            </span>
          </div>
        </div>
      </section>

      {/* 4-Monitor Matrix */}
      <div
        className={`${styles.monitorsGrid} ${
          monitorLayout !== 'quad' ? styles.monitorsSingle : ''
        }`}
      >
        {isVisible('mon1') && (
          <section className={styles.monitorPane} aria-label={t.home.mon1}>
            <header className={styles.paneHeader}>
              <div className={styles.paneTitleGroup}>
                <h2 className={styles.paneTitle}>{t.home.mon1}</h2>
              </div>
              <button
                type="button"
                onClick={() => toggleZoom('mon1')}
                className={styles.zoomBtn}
                aria-label={`Toggle ${t.home.mon1}`}
              >
                {monitorLayout === 'mon1' ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
              </button>
            </header>
            <div className={styles.paneBody}>
              <CandlestickChart compact={monitorLayout === 'quad'} />
              <IndicesPanel openModalOnSelect={monitorLayout !== 'quad'} />
            </div>
          </section>
        )}

        {isVisible('mon2') && (
          <section className={styles.monitorPane} aria-label={t.home.mon2}>
            <header className={styles.paneHeader}>
              <div className={styles.paneTitleGroup}>
                <h2 className={styles.paneTitle}>{t.home.mon2}</h2>
              </div>
              <button
                type="button"
                onClick={() => toggleZoom('mon2')}
                className={styles.zoomBtn}
                aria-label={`Toggle ${t.home.mon2}`}
              >
                {monitorLayout === 'mon2' ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
              </button>
            </header>
            <div className={styles.paneBody}>
              <PortfolioHeatmap openModalOnSelect={monitorLayout !== 'quad'} />
            </div>
          </section>
        )}

        {isVisible('mon3') && (
          <section className={styles.monitorPane} aria-label={t.home.mon3}>
            <header className={styles.paneHeader}>
              <div className={styles.paneTitleGroup}>
                <h2 className={styles.paneTitle}>{t.home.mon3}</h2>
              </div>
              <button
                type="button"
                onClick={() => toggleZoom('mon3')}
                className={styles.zoomBtn}
                aria-label={`Toggle ${t.home.mon3}`}
              >
                {monitorLayout === 'mon3' ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
              </button>
            </header>
            <div className={styles.paneBody}>
              <OrderBookTape openModalOnSelect={monitorLayout !== 'quad'} />
            </div>
          </section>
        )}

        {isVisible('mon4') && (
          <section className={styles.monitorPane} aria-label={t.home.mon4}>
            <header className={styles.paneHeader}>
              <div className={styles.paneTitleGroup}>
                <h2 className={styles.paneTitle}>{t.home.mon4}</h2>
              </div>
              <button
                type="button"
                onClick={() => toggleZoom('mon4')}
                className={styles.zoomBtn}
                aria-label={`Toggle ${t.home.mon4}`}
              >
                {monitorLayout === 'mon4' ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
              </button>
            </header>
            <div className={styles.paneBody}>
              <StockInspector />
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default TerminalHome;

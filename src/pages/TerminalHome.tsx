import React from 'react';
import { LayoutGrid, Maximize2, Minimize2, Monitor } from 'lucide-react';
import { useTerminal, type MonitorLayout } from '@/context/TerminalContext';
import { useIsMobile } from '@/hooks/useIsMobile';
import { pickText, UI_TEXT } from '@/i18n/translations';
import { assetUrl, holdingsData, profileData } from '@/data/terminalData';
import PageTitle from '@/components/PageTitle';
import CandlestickChart from '@/components/CandlestickChart';
import IndicesPanel from '@/components/IndicesPanel';
import PortfolioHeatmap from '@/components/PortfolioHeatmap';
import OrderBookTape from '@/components/OrderBookTape';
import StockInspector from '@/components/StockInspector';
import ScrollToTopLink from '@/components/ScrollToTopLink';
import styles from './TerminalHome.module.css';

const TerminalHome: React.FC = () => {
  const { monitorLayout, setMonitorLayout, locale } = useTerminal();
  const isMobile = useIsMobile(900);
  const t = UI_TEXT[locale];
  const q = profileData.quote;
  const isUp = q.changePct >= 0;

  const monitorTabs: Array<{ id: MonitorLayout; code: string; shortName: string }> = [
    { id: 'quad', code: t.home.quadLabel, shortName: t.home.quadLabel },
    { id: 'mon1', code: 'MON-01', shortName: t.home.mon1 },
    { id: 'mon2', code: 'MON-02', shortName: t.home.mon2 },
    { id: 'mon3', code: 'MON-03', shortName: t.home.mon3 },
    { id: 'mon4', code: 'MON-04', shortName: t.home.mon4 },
  ];

  const isVisible = (mon: Exclude<MonitorLayout, 'quad'>) =>
    monitorLayout === 'quad' || monitorLayout === mon;

  const toggleZoom = (mon: Exclude<MonitorLayout, 'quad'>) => {
    setMonitorLayout(monitorLayout === mon ? 'quad' : mon);
  };

  return (
    <div className={styles.deskWrapper}>
      <PageTitle title={t.home.pageTitle} />

      {/* Top Master Quote Bar */}
      <section className={styles.quoteBanner} aria-label="IPOGY Quote">
        <div className={styles.identityBlock}>
          <img src={assetUrl(profileData.avatar)} alt="Ipogy" className={styles.avatar} />
          <div className={styles.identityText}>
            <div className={styles.tickerTopRow}>
              <span className={`${styles.masterTicker} mono`}>{profileData.ticker}</span>
              <span className={`${styles.masterCode} mono`}>{profileData.code}</span>
              <span className={styles.marketBadge}>{profileData.exchange}</span>
            </div>
            <h1 className={styles.masterTitle}>{profileData.name}</h1>
            <p className={styles.masterSub}>{pickText(profileData.tagline, locale)}</p>
          </div>
        </div>

        <div className={styles.quoteMetricsRow}>
          <div className={styles.priceBox}>
            <span className={styles.metricLabel}>INDEX</span>
            <div className={styles.priceValueRow}>
              <strong className={`${styles.bigPrice} mono`}>{q.price.toLocaleString()}</strong>
              <span className={`${isUp ? 'upText' : 'downText'} mono ${styles.deltaText}`}>
                +{q.changePct.toFixed(1)}%
              </span>
            </div>
          </div>

          <div className={styles.statGrid}>
            <div>
              <span>{t.home.holdingsLabel}</span>
              <strong className="mono">{holdingsData.length}</strong>
            </div>
            <div>
              <span>{t.home.langLabel}</span>
              <strong className="mono">{pickText(q.perLabel, locale)}</strong>
            </div>
            <div>
              <span>{t.home.certLabel}</span>
              <strong className="mono">{pickText(q.pbrLabel, locale)}</strong>
            </div>
            <div>
              <span>H / L</span>
              <strong className="mono">
                {q.high} / {q.low}
              </strong>
            </div>
          </div>
        </div>

        <div className={styles.bannerRightActions}>
          <div className={styles.monitorSwitcher} role="group" aria-label="Monitor Layout">
            {monitorTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setMonitorLayout(tab.id)}
                className={`${styles.monBtn} ${monitorLayout === tab.id ? styles.monBtnActive : ''}`}
                aria-label={tab.code}
              >
                {tab.id === 'quad' ? <LayoutGrid size={12} /> : <Monitor size={12} />}
                <span className={isMobile ? '' : 'mono'}>
                  {isMobile ? tab.shortName : tab.code}
                </span>
              </button>
            ))}
          </div>

          <div className={styles.quickNavPills}>
            <ScrollToTopLink to="/services" className={styles.quickPill}>
              {t.home.servicesBtn}
            </ScrollToTopLink>
            <ScrollToTopLink to="/blog" className={styles.quickPill}>
              {t.home.blogBtn}
            </ScrollToTopLink>
            <ScrollToTopLink to="/contact" className={styles.quickPillAccent}>
              {t.home.contactBtn}
            </ScrollToTopLink>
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
                <span className={`${styles.paneId} mono`}>MON-01</span>
                <h2 className={styles.paneTitle}>{t.home.mon1}</h2>
              </div>
              <button
                type="button"
                onClick={() => toggleZoom('mon1')}
                className={styles.zoomBtn}
                aria-label="Toggle MON-01"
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
                <span className={`${styles.paneId} mono`}>MON-02</span>
                <h2 className={styles.paneTitle}>{t.home.mon2}</h2>
              </div>
              <button
                type="button"
                onClick={() => toggleZoom('mon2')}
                className={styles.zoomBtn}
                aria-label="Toggle MON-02"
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
                <span className={`${styles.paneId} mono`}>MON-03</span>
                <h2 className={styles.paneTitle}>{t.home.mon3}</h2>
              </div>
              <button
                type="button"
                onClick={() => toggleZoom('mon3')}
                className={styles.zoomBtn}
                aria-label="Toggle MON-03"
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
                <span className={`${styles.paneId} mono`}>MON-04</span>
                <h2 className={styles.paneTitle}>{t.home.mon4}</h2>
              </div>
              <button
                type="button"
                onClick={() => toggleZoom('mon4')}
                className={styles.zoomBtn}
                aria-label="Toggle MON-04"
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

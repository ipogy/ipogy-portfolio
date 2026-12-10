import React from 'react';
import { LayoutGrid, Maximize2, Minimize2, Monitor } from 'lucide-react';
import { useTerminal, type MonitorLayout } from '@/context/TerminalContext';
import { assetUrl, holdingsData, profileData } from '@/data/terminalData';
import PageTitle from '@/components/PageTitle';
import CandlestickChart from '@/components/CandlestickChart';
import IndicesPanel from '@/components/IndicesPanel';
import PortfolioHeatmap from '@/components/PortfolioHeatmap';
import OrderBookTape from '@/components/OrderBookTape';
import StockInspector from '@/components/StockInspector';
import ScrollToTopLink from '@/components/ScrollToTopLink';
import styles from './TerminalHome.module.css';

const MONITOR_TABS: Array<{ id: MonitorLayout; label: string; sub: string }> = [
  { id: 'quad', label: '4-MON QUAD', sub: '全画面' },
  { id: 'mon1', label: 'MON-01', sub: 'チャート・指標' },
  { id: 'mon2', label: 'MON-02', sub: 'ヒートマップ' },
  { id: 'mon3', label: 'MON-03', sub: '板情報・歩み値' },
  { id: 'mon4', label: 'MON-04', sub: '詳細・ブログ' },
];

const TerminalHome: React.FC = () => {
  const { monitorLayout, setMonitorLayout } = useTerminal();
  const q = profileData.quote;
  const isUp = q.changePct >= 0;

  const isVisible = (mon: Exclude<MonitorLayout, 'quad'>) =>
    monitorLayout === 'quad' || monitorLayout === mon;

  const toggleZoom = (mon: Exclude<MonitorLayout, 'quad'>) => {
    setMonitorLayout(monitorLayout === mon ? 'quad' : mon);
  };

  return (
    <div className={styles.deskWrapper}>
      <PageTitle title="IPOGY TERMINAL | 4040.T ポートフォリオ監視室" />

      {/* Top Master Quote Bar for Ticker IPOGY */}
      <section className={styles.quoteBanner} aria-label="IPOGY 銘柄サマリー">
        <div className={styles.identityBlock}>
          <img
            src={assetUrl(profileData.avatar)}
            alt="Ipogy"
            className={styles.avatar}
          />
          <div>
            <div className={styles.tickerTopRow}>
              <span className={`${styles.masterTicker} mono`}>{profileData.ticker}</span>
              <span className={`${styles.masterCode} mono`}>{profileData.code}</span>
              <span className={styles.marketBadge}>{profileData.exchange}</span>
            </div>
            <h1 className={styles.masterTitle}>
              {profileData.name} <span className={styles.handleSub}>/ {profileData.handle}</span>
            </h1>
            <p className={styles.masterSub}>{profileData.tagline}</p>
          </div>
        </div>

        <div className={styles.quoteMetricsRow}>
          <div className={styles.priceBox}>
            <span className={styles.metricLabel}>COMPOSITE IDX</span>
            <div className={styles.priceValueRow}>
              <strong className={`${styles.bigPrice} mono`}>{q.price.toLocaleString()}</strong>
              <span className={`${isUp ? 'upText' : 'downText'} mono ${styles.deltaText}`}>
                {isUp ? '+' : ''}
                {q.change} ({isUp ? '+' : ''}
                {q.changePct.toFixed(2)}%)
              </span>
            </div>
          </div>

          <div className={styles.statGrid}>
            <div>
              <span>HIGH / LOW</span>
              <strong className="mono">
                {q.high} / {q.low}
              </strong>
            </div>
            <div>
              <span>HOLDINGS</span>
              <strong className="mono">{holdingsData.length} TICKERS</strong>
            </div>
            <div>
              <span>LANGUAGES</span>
              <strong className="mono">{q.perLabel}</strong>
            </div>
            <div>
              <span>DESK SETUP</span>
              <strong className="mono">{q.roeLabel}</strong>
            </div>
          </div>
        </div>

        <div className={styles.bannerRightActions}>
          <div className={styles.monitorSwitcher} role="group" aria-label="モニター表示切替">
            {MONITOR_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setMonitorLayout(tab.id)}
                className={`${styles.monBtn} ${monitorLayout === tab.id ? styles.monBtnActive : ''}`}
              >
                {tab.id === 'quad' ? <LayoutGrid size={12} /> : <Monitor size={12} />}
                <span className="mono">{tab.label}</span>
              </button>
            ))}
          </div>

          <div className={styles.quickNavPills}>
            <ScrollToTopLink to="/services" className={styles.quickPill}>
              サービス一覧
            </ScrollToTopLink>
            <ScrollToTopLink to="/blog" className={styles.quickPill}>
              技術ブログ
            </ScrollToTopLink>
            <ScrollToTopLink to="/contact" className={styles.quickPillAccent}>
              お仕事・開発相談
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
        {/* MON-01: Main Chart + Language/Tech Market Indices */}
        {isVisible('mon1') && (
          <section className={styles.monitorPane} aria-label="MON-01 チャートと指標パネル">
            <header className={styles.paneHeader}>
              <div className={styles.paneTitleGroup}>
                <span className={`${styles.paneId} mono`}>MON-01</span>
                <h2 className={styles.paneTitle}>IPOGY 成長チャート &amp; 指標パネル</h2>
              </div>
              <button
                type="button"
                onClick={() => toggleZoom('mon1')}
                className={styles.zoomBtn}
                title={monitorLayout === 'mon1' ? '4画面表示に戻す' : 'MON-01を拡大'}
                aria-label="MON-01 拡大切替"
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

        {/* MON-02: Portfolio Treemap Heatmap */}
        {isVisible('mon2') && (
          <section className={styles.monitorPane} aria-label="MON-02 ポートフォリオ・ヒートマップ">
            <header className={styles.paneHeader}>
              <div className={styles.paneTitleGroup}>
                <span className={`${styles.paneId} mono`}>MON-02</span>
                <h2 className={styles.paneTitle}>制作アプリ・スキル ヒートマップ (面積比)</h2>
              </div>
              <button
                type="button"
                onClick={() => toggleZoom('mon2')}
                className={styles.zoomBtn}
                title={monitorLayout === 'mon2' ? '4画面表示に戻す' : 'MON-02を拡大'}
                aria-label="MON-02 拡大切替"
              >
                {monitorLayout === 'mon2' ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
              </button>
            </header>
            <div className={styles.paneBody}>
              <PortfolioHeatmap openModalOnSelect={monitorLayout !== 'quad'} />
            </div>
          </section>
        )}

        {/* MON-03: Order Book & Time & Sales */}
        {isVisible('mon3') && (
          <section className={styles.monitorPane} aria-label="MON-03 板情報と歩み値">
            <header className={styles.paneHeader}>
              <div className={styles.paneTitleGroup}>
                <span className={`${styles.paneId} mono`}>MON-03</span>
                <h2 className={styles.paneTitle}>板情報・歩み値 (コミット &amp; 開発経歴ストリーム)</h2>
              </div>
              <button
                type="button"
                onClick={() => toggleZoom('mon3')}
                className={styles.zoomBtn}
                title={monitorLayout === 'mon3' ? '4画面表示に戻す' : 'MON-03を拡大'}
                aria-label="MON-03 拡大切替"
              >
                {monitorLayout === 'mon3' ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
              </button>
            </header>
            <div className={styles.paneBody}>
              <OrderBookTape openModalOnSelect={monitorLayout !== 'quad'} />
            </div>
          </section>
        )}

        {/* MON-04: Stock Detail Inspector / Tsukurubako / Blog / IR */}
        {isVisible('mon4') && (
          <section className={styles.monitorPane} aria-label="MON-04 銘柄詳細とブログ">
            <header className={styles.paneHeader}>
              <div className={styles.paneTitleGroup}>
                <span className={`${styles.paneId} mono`}>MON-04</span>
                <h2 className={styles.paneTitle}>銘柄詳細インスペクター · ツクルバコ · 記事</h2>
              </div>
              <button
                type="button"
                onClick={() => toggleZoom('mon4')}
                className={styles.zoomBtn}
                title={monitorLayout === 'mon4' ? '4画面表示に戻す' : 'MON-04を拡大'}
                aria-label="MON-04 拡大切替"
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

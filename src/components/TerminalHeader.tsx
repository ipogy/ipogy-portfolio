import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity,
  ExternalLink,
  Menu,
  Moon,
  Sun,
  X,
  ArrowUpDown,
  Pause,
  Play,
} from 'lucide-react';
import { useTerminal } from '@/context/TerminalContext';
import { assetUrl, holdingsData, indicesData, profileData } from '@/data/terminalData';
import ScrollToTopLink from './ScrollToTopLink';
import styles from './TerminalHeader.module.css';

const NAV_ITEMS = [
  { to: '/', label: 'TERMINAL', jp: '監視室' },
  { to: '/about', label: 'ABOUT', jp: '銘柄概要' },
  { to: '/services', label: 'SERVICES', jp: '事業一覧' },
  { to: '/blog', label: 'BLOG', jp: '記事' },
  { to: '/contact', label: 'CONTACT', jp: '注文/相談' },
  { to: '/admin', label: 'ADMIN', jp: '管理' },
];

function getJstClock(): string {
  return new Intl.DateTimeFormat('ja-JP', {
    timeZone: 'Asia/Tokyo',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(new Date());
}

const TerminalHeader: React.FC = () => {
  const {
    theme,
    toggleTheme,
    colorConvention,
    toggleColorConvention,
    selectHolding,
    selectIndex,
  } = useTerminal();

  const [menuOpen, setMenuOpen] = useState(false);
  const [tapePaused, setTapePaused] = useState(false);
  const [jstClock, setJstClock] = useState(getJstClock);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const id = window.setInterval(() => setJstClock(getJstClock()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  const tickerTapeItems = [
    {
      kind: 'holding' as const,
      id: 'PTRD',
      symbol: profileData.ticker,
      price: String(profileData.quote.price),
      pct: profileData.quote.changePct,
    },
    ...indicesData.slice(0, 6).map((idx) => ({
      kind: 'index' as const,
      id: idx.symbol,
      symbol: idx.symbol,
      price: idx.value,
      pct: idx.changePct,
    })),
    ...holdingsData.slice(0, 8).map((h) => ({
      kind: 'holding' as const,
      id: h.ticker,
      symbol: h.ticker,
      price: h.code.replace('.T', ''),
      pct: h.changePct,
    })),
  ];

  const handleTickerClick = (item: (typeof tickerTapeItems)[number]) => {
    if (item.kind === 'holding') {
      selectHolding(item.id, location.pathname !== '/');
    } else {
      selectIndex(item.id, location.pathname !== '/');
    }
    if (location.pathname !== '/') {
      navigate('/');
    }
  };

  return (
    <header className={styles.headerWrapper}>
      <div className={styles.commandBar}>
        <div className={styles.commandInner}>
          <div className={styles.brandCluster}>
            <Link to="/" className={styles.brandLink} onClick={() => setMenuOpen(false)}>
              <img
                src={assetUrl(theme === 'dark' ? 'favicon.svg' : 'favicon_light.svg')}
                alt="Ipogy"
                className={styles.brandIcon}
              />
              <div className={styles.brandTextGroup}>
                <span className={styles.brandTitle}>IPOGY TERMINAL</span>
                <span className={styles.brandCode}>
                  {profileData.code} · {profileData.exchange}
                </span>
              </div>
            </Link>

            <div className={styles.liveBadge} title="4-Monitor Trading & Dev Environment">
              <span className={styles.liveDot} />
              <span>DESK OPEN</span>
              <span className={`${styles.clockText} mono`}>{jstClock} JST</span>
            </div>
          </div>

          <nav
            className={`${styles.nav} ${menuOpen ? styles.navOpen : ''}`}
            aria-label="メインナビゲーション"
          >
            <ul>
              {NAV_ITEMS.map((item) => (
                <li key={item.to}>
                  <ScrollToTopLink
                    to={item.to}
                    className={`${styles.navLink} ${isActive(item.to) ? styles.navActive : ''}`}
                    onClick={() => setMenuOpen(false)}
                  >
                    <span className={styles.navCode}>{item.label}</span>
                    <span className={styles.navJp}>{item.jp}</span>
                  </ScrollToTopLink>
                </li>
              ))}
              <li>
                <a
                  href={profileData.links.tsukurubako}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.extNavLink}
                  onClick={() => setMenuOpen(false)}
                >
                  <span>ツクルバコ</span>
                  <ExternalLink size={12} />
                </a>
              </li>
            </ul>
          </nav>

          <div className={styles.controlsCluster}>
            <button
              type="button"
              onClick={toggleColorConvention}
              className={styles.controlBtn}
              title={
                colorConvention === 'jp'
                  ? '現在: 日本式カラー (赤=上昇 / 緑=下落) — クリックで国際式へ'
                  : '現在: 国際式カラー (緑=上昇 / 赤=下落) — クリックで日本式へ'
              }
            >
              <ArrowUpDown size={14} />
              <span className={styles.controlLabel}>
                {colorConvention === 'jp' ? 'JP 赤↑/緑↓' : 'GLB 緑↑/赤↓'}
              </span>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              className={styles.iconBtn}
              aria-label={theme === 'dark' ? 'ライトモードに切替' : 'ダークモードに切替'}
              title={theme === 'dark' ? 'ライトモードに切替' : 'ダークモードに切替'}
            >
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              className={`${styles.iconBtn} ${styles.hamburger}`}
              aria-label={menuOpen ? 'メニューを閉じる' : 'メニューを開く'}
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>
      </div>

      {/* Scrolling Ticker Tape */}
      <div className={styles.tickerBar}>
        <div className={styles.tickerLabel}>
          <Activity size={12} />
          <span>FEED</span>
        </div>

        <div className={styles.tickerViewport}>
          <div className={`${styles.tickerTrack} ${tapePaused ? styles.tapePaused : ''}`}>
            {[...tickerTapeItems, ...tickerTapeItems].map((item, idx) => {
              const isDuplicate = idx >= tickerTapeItems.length;
              return (
                <button
                  type="button"
                  key={`${item.symbol}-${idx}`}
                  className={styles.tickerChip}
                  onClick={() => handleTickerClick(item)}
                  aria-hidden={isDuplicate}
                  tabIndex={isDuplicate ? -1 : undefined}
                >
                  <span className={styles.tickerSymbol}>{item.symbol}</span>
                  <span className={`${styles.tickerVal} mono`}>{item.price}</span>
                  <span className={`${item.pct >= 0 ? 'upText' : 'downText'} mono`}>
                    {item.pct >= 0 ? '+' : ''}
                    {item.pct.toFixed(1)}%
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          className={styles.tapeToggleBtn}
          onClick={() => setTapePaused((prev) => !prev)}
          aria-label={tapePaused ? 'ティッカー再生' : 'ティッカー停止'}
          title={tapePaused ? 'ティッカー再生' : 'ティッカー一時停止'}
        >
          {tapePaused ? <Play size={12} /> : <Pause size={12} />}
        </button>
      </div>
    </header>
  );
};

export default TerminalHeader;

import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity,
  ExternalLink,
  Languages,
  Menu,
  Moon,
  Sun,
  X,
  ArrowUpDown,
  Pause,
  Play,
} from 'lucide-react';
import { useTerminal } from '@/context/TerminalContext';
import { UI_TEXT } from '@/i18n/translations';
import { assetUrl, holdingsData, indicesData, profileData } from '@/data/terminalData';
import ScrollToTopLink from './ScrollToTopLink';
import styles from './TerminalHeader.module.css';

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
    locale,
    toggleLocale,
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

  const t = UI_TEXT[locale];

  const navItems = [
    { to: '/', label: t.nav.terminal },
    { to: '/about', label: t.nav.about },
    { to: '/services', label: t.nav.services },
    { to: '/blog', label: t.nav.blog },
    { to: '/contact', label: t.nav.contact },
    { to: '/admin', label: t.nav.admin },
  ];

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
      price: typeof idx.value === 'string' ? idx.value : idx.value[locale],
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
                <span className={styles.brandTitle}>IPOGY</span>
                <span className={styles.brandCode}>{profileData.code}</span>
              </div>
            </Link>

            <div className={styles.liveBadge}>
              <span className={styles.liveDot} />
              <span>{t.header.deskOpen}</span>
              <span className={`${styles.clockText} mono`}>{jstClock}</span>
            </div>
          </div>

          <nav
            className={`${styles.nav} ${menuOpen ? styles.navOpen : ''}`}
            aria-label="Main Navigation"
          >
            <ul>
              {navItems.map((item) => (
                <li key={item.to}>
                  <ScrollToTopLink
                    to={item.to}
                    className={`${styles.navLink} ${isActive(item.to) ? styles.navActive : ''}`}
                    onClick={() => setMenuOpen(false)}
                  >
                    <span>{item.label}</span>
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
                  <span>{t.nav.tools}</span>
                  <ExternalLink size={12} />
                </a>
              </li>
            </ul>
          </nav>

          <div className={styles.controlsCluster}>
            <button
              type="button"
              onClick={toggleLocale}
              className={styles.controlBtn}
              title={t.header.langTitle}
              aria-label={t.header.langTitle}
            >
              <Languages size={14} />
              <span className="mono">{t.header.langSwitch}</span>
            </button>

            <button
              type="button"
              onClick={toggleColorConvention}
              className={styles.controlBtn}
              title={
                colorConvention === 'jp' ? t.header.colorTitleJp : t.header.colorTitleGlobal
              }
            >
              <ArrowUpDown size={13} />
              <span className={`${styles.controlLabel} mono`}>
                {colorConvention === 'jp' ? t.header.jpColors : t.header.globalColors}
              </span>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              className={styles.iconBtn}
              aria-label={theme === 'dark' ? t.header.themeToLight : t.header.themeToDark}
              title={theme === 'dark' ? t.header.themeToLight : t.header.themeToDark}
            >
              {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              className={`${styles.iconBtn} ${styles.hamburger}`}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X size={17} /> : <Menu size={17} />}
            </button>
          </div>
        </div>
      </div>

      {/* Scrolling Ticker Tape */}
      <div className={styles.tickerBar}>
        <div className={styles.tickerLabel}>
          <Activity size={11} />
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
          aria-label={tapePaused ? 'Play ticker' : 'Pause ticker'}
        >
          {tapePaused ? <Play size={11} /> : <Pause size={11} />}
        </button>
      </div>
    </header>
  );
};

export default TerminalHeader;

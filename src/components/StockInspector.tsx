import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Award,
  Copy,
  ExternalLink,
  Github,
  Maximize2,
  Newspaper,
  Wrench,
  X,
} from 'lucide-react';
import { toast } from 'react-toastify';
import { useTerminal } from '@/context/TerminalContext';
import { pickText, UI_TEXT } from '@/i18n/translations';
import {
  assetUrl,
  holdingsData,
  profileData,
  SECTOR_META,
  tsukurubakoApps,
} from '@/data/terminalData';
import type { ArticleSummary } from '@/types/portfolio';
import ScrollToTopLink from './ScrollToTopLink';
import Sparkline from './Sparkline';
import styles from './StockInspector.module.css';

type InspectorTab = 'detail' | 'credentials' | 'tsukurubako' | 'blog' | 'ir';

export const SubjectDetailBody: React.FC = () => {
  const { selectedSubject, selectHolding, theme, locale } = useTerminal();
  const t = UI_TEXT[locale];

  if (selectedSubject.kind === 'index') {
    const idx = selectedSubject.item;
    const isPositive = idx.changePct >= 0;
    const displayName = pickText(idx.name, locale);
    const displayBadge = pickText(idx.badge, locale);
    const displaySummary = pickText(idx.summary, locale);
    const related = holdingsData.filter(
      (h) =>
        h.stack.some((s) => s.toLowerCase().includes(idx.symbol.split('/')[0].toLowerCase())) ||
        idx.tags.some(
          (tag) =>
            pickText(h.summary, locale).includes(tag) || h.stack.join(' ').includes(tag)
        )
    );

    return (
      <div className={styles.detailBody}>
        <div className={styles.quoteHead}>
          <div>
            <div className={styles.tickerLine}>
              <span className={`${styles.heroTicker} mono`}>{idx.symbol}</span>
              <span className={styles.statusChip}>{displayBadge}</span>
            </div>
            <h3 className={styles.itemTitle}>{displayName}</h3>
          </div>

          <div className={styles.quoteRight}>
            <div className={`${styles.priceBig} mono`}>
              {pickText(idx.value, locale)} <small>{idx.unit}</small>
            </div>
            <div className={`mono ${isPositive ? 'upText' : 'downText'} ${styles.pctSmall}`}>
              {idx.delta} ({isPositive ? '+' : ''}
              {idx.changePct.toFixed(1)}%)
            </div>
          </div>
        </div>

        <div className={styles.sparkRow}>
          <Sparkline values={idx.sparkline} positive={isPositive} width={160} height={32} />
          <p className={styles.summaryText}>{displaySummary}</p>
        </div>

        <div className={styles.tagCloud}>
          {idx.tags.map((tag) => (
            <span key={tag} className={styles.stackTag}>
              #{tag}
            </span>
          ))}
        </div>

        {related.length > 0 && (
          <div className={styles.relatedSection}>
            <span className={styles.subSectionLabel}>{t.inspector.related}</span>
            <div className={styles.relatedChips}>
              {related.slice(0, 6).map((h) => (
                <button
                  key={h.ticker}
                  type="button"
                  onClick={() => selectHolding(h.ticker)}
                  className={styles.relatedChip}
                >
                  <span className="mono">{h.ticker}</span>
                  <span>{pickText(h.shortName, locale)}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  const h = selectedSubject.item;
  const sectorMeta = SECTOR_META[h.sector];
  const isPositive = h.changePct >= 0;
  const imgSrc = assetUrl(theme === 'light' && h.imageLight ? h.imageLight : h.image);
  const fullName = pickText(h.name, locale);
  const summaryText = pickText(h.summary, locale);

  return (
    <div className={styles.detailBody}>
      <div className={styles.quoteHead}>
        <div className={styles.quoteTitleWrap}>
          <img src={imgSrc} alt={fullName} className={styles.detailThumb} />
          <div>
            <div className={styles.tickerLine}>
              <span className={`${styles.heroTicker} mono`}>{h.ticker}</span>
              <span className={`${styles.codeChip} mono`}>{h.code}</span>
              <span
                className={styles.sectorChip}
                style={{
                  backgroundColor: sectorMeta.softBg,
                  color: sectorMeta.color,
                  borderColor: `${sectorMeta.color}55`,
                }}
              >
                {sectorMeta[locale]}
              </span>
            </div>
            <h3 className={styles.itemTitle}>{fullName}</h3>
          </div>
        </div>

        <div className={styles.quoteRight}>
          <div className={`${styles.priceBig} mono`}>IDX {h.weight}</div>
          <div className={`mono ${isPositive ? 'upText' : 'downText'} ${styles.pctSmall}`}>
            +{h.changePct.toFixed(1)}% · {h.year}
          </div>
        </div>
      </div>

      <div className={styles.sparkRow}>
        <Sparkline values={h.sparkline} positive={isPositive} width={150} height={30} />
        <p className={styles.summaryText}>{summaryText}</p>
      </div>

      {h.metrics.length > 0 && (
        <div className={styles.metricsGrid}>
          {h.metrics.map((m, idx) => (
            <div key={idx} className={styles.metricCell}>
              <span className={styles.metricLabel}>{pickText(m.label, locale)}</span>
              <strong className={`${styles.metricVal} mono`}>{pickText(m.value, locale)}</strong>
            </div>
          ))}
        </div>
      )}

      <div className={styles.tagCloud}>
        {h.stack.map((tech) => (
          <span key={tech} className={styles.stackTag}>
            {tech}
          </span>
        ))}
      </div>

      {h.links.length > 0 && (
        <div className={styles.linkRow}>
          {h.links.map((lk) => (
            <a
              key={lk.url}
              href={lk.url}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.actionLink}
            >
              {lk.type === 'github' ? <Github size={14} /> : <ExternalLink size={14} />}
              <span>{lk.label}</span>
            </a>
          ))}
        </div>
      )}
    </div>
  );
};

export const StockDetailModal: React.FC = () => {
  const { isDetailModalOpen, closeDetailModal, selectedSubject, locale } = useTerminal();
  const t = UI_TEXT[locale];

  useEffect(() => {
    if (!isDetailModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeDetailModal();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isDetailModalOpen, closeDetailModal]);

  if (!isDetailModalOpen) return null;

  const label =
    selectedSubject.kind === 'holding'
      ? `${selectedSubject.item.ticker} · ${pickText(selectedSubject.item.name, locale)}`
      : `${selectedSubject.item.symbol} · ${pickText(selectedSubject.item.name, locale)}`;

  return (
    <div
      className={styles.modalBackdrop}
      role="dialog"
      aria-modal="true"
      aria-label={label}
      onClick={closeDetailModal}
    >
      <div className={styles.modalWindow} onClick={(e) => e.stopPropagation()}>
        <div className={styles.modalHeader}>
          <span className="mono">
            {t.inspector.modalPrefix} · {label}
          </span>
          <button
            type="button"
            onClick={closeDetailModal}
            className={styles.modalCloseBtn}
            aria-label="Close"
          >
            <X size={16} />
          </button>
        </div>
        <div className={styles.modalContent}>
          <SubjectDetailBody />
        </div>
      </div>
    </div>
  );
};

const StockInspector: React.FC = () => {
  const [activeTab, setActiveTab] = useState<InspectorTab>('detail');
  const [articles, setArticles] = useState<ArticleSummary[]>([]);
  const [loadingArticles, setLoadingArticles] = useState(true);
  const { theme, openDetailModal, selectedSubject, locale } = useTerminal();
  const isFirstSelection = useRef(true);
  const t = UI_TEXT[locale];

  useEffect(() => {
    if (isFirstSelection.current) {
      isFirstSelection.current = false;
      return;
    }
    setActiveTab('detail');
  }, [selectedSubject]);

  useEffect(() => {
    let active = true;
    fetch(`${__API_BASE_URL__}/articles?page=1&limit=6`)
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (active && Array.isArray(data)) {
          setArticles(data);
        }
      })
      .catch(() => {
        if (active) setArticles([]);
      })
      .finally(() => {
        if (active) setLoadingArticles(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const copyId = async (value: string, label: string) => {
    try {
      await navigator.clipboard.writeText(value);
      toast.success(`${label} ${t.about.copySuccess}`);
    } catch {
      toast.error(t.about.copyFail);
    }
  };

  const selectedCode =
    selectedSubject.kind === 'holding'
      ? selectedSubject.item.ticker
      : selectedSubject.item.symbol;

  return (
    <div className={styles.wrapper}>
      <div className={styles.tabHeader}>
        <div className={styles.tabs} role="tablist" aria-label="Inspector Tabs">
          <button
            type="button"
            onClick={() => setActiveTab('detail')}
            className={`${styles.tabBtn} ${activeTab === 'detail' ? styles.tabActive : ''}`}
          >
            <span>{t.inspector.tabDetail}</span>
            <span className={`${styles.selectedPill} mono`}>{selectedCode}</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('credentials')}
            className={`${styles.tabBtn} ${activeTab === 'credentials' ? styles.tabActive : ''}`}
          >
            <Award size={12} />
            <span>{t.inspector.tabCreds}</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('tsukurubako')}
            className={`${styles.tabBtn} ${activeTab === 'tsukurubako' ? styles.tabActive : ''}`}
          >
            <Wrench size={12} />
            <span>{t.inspector.tabTools}</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('blog')}
            className={`${styles.tabBtn} ${activeTab === 'blog' ? styles.tabActive : ''}`}
          >
            <Newspaper size={12} />
            <span>{t.inspector.tabBlog}</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('ir')}
            className={`${styles.tabBtn} ${activeTab === 'ir' ? styles.tabActive : ''}`}
          >
            <span>{t.inspector.tabIr}</span>
          </button>
        </div>

        {activeTab === 'detail' && (
          <button
            type="button"
            onClick={openDetailModal}
            className={styles.expandModalBtn}
            title={t.inspector.expandModal}
          >
            <Maximize2 size={12} />
            <span>{t.inspector.expandModal}</span>
          </button>
        )}
      </div>

      <div className={styles.panelBody}>
        {activeTab === 'detail' && <SubjectDetailBody />}

        {activeTab === 'credentials' && (
          <div className={styles.credSection}>
            <div className={styles.sectionNote}>
              <span>{t.inspector.credsNote}</span>
              <ScrollToTopLink to="/about" className={styles.inlineAction}>
                {t.inspector.aboutBtn} <ArrowRight size={12} />
              </ScrollToTopLink>
            </div>
            <div className={styles.credGrid}>
              {profileData.credentials.map((cred) => (
                <div key={`${cred.code}-${cred.date}`} className={styles.credCard}>
                  <div className={styles.credTop}>
                    <span className={`${styles.credCode} mono`}>{cred.code}</span>
                    <span className={`${styles.credDate} mono`}>{cred.date}</span>
                  </div>
                  <strong className={styles.credName}>{pickText(cred.name, locale)}</strong>
                  <span className={`${styles.credResult} mono`}>
                    {pickText(cred.result, locale)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'tsukurubako' && (
          <div className={styles.toolsSection}>
            <div className={styles.sectionNote}>
              <span>{t.inspector.toolsNote}</span>
              <a
                href={profileData.links.tsukurubako}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.inlineAction}
              >
                {t.inspector.openTools} <ExternalLink size={12} />
              </a>
            </div>
            <div className={styles.toolsGrid}>
              {tsukurubakoApps.map((app) => (
                <a
                  key={app.id}
                  href={app.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.toolCard}
                >
                  <div className={styles.toolTop}>
                    <img
                      src={assetUrl(theme === 'dark' ? app.iconDark : app.iconLight)}
                      alt={pickText(app.name, locale)}
                      className={styles.toolIcon}
                    />
                    <span className={`${styles.toolTag} mono`}>{pickText(app.tag, locale)}</span>
                  </div>
                  <h4>{pickText(app.name, locale)}</h4>
                  <p>{pickText(app.desc, locale)}</p>
                </a>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'blog' && (
          <div className={styles.blogSection}>
            <div className={styles.sectionNote}>
              <span>{t.inspector.blogNote}</span>
              <ScrollToTopLink to="/blog" className={styles.inlineAction}>
                {t.inspector.allArticles} <ArrowRight size={12} />
              </ScrollToTopLink>
            </div>
            {loadingArticles ? (
              <div className={styles.emptyBox}>{t.inspector.loadingArticles}</div>
            ) : articles.length === 0 ? (
              <div className={styles.emptyBox}>
                <p>{t.inspector.noArticles}</p>
                <ScrollToTopLink to="/admin" className={styles.inlineAction}>
                  {t.inspector.writeArticle}
                </ScrollToTopLink>
              </div>
            ) : (
              <div className={styles.articleList}>
                {articles.map((a) => (
                  <ScrollToTopLink
                    key={a.slug}
                    to={`/blog/${a.slug}`}
                    className={styles.articleRow}
                  >
                    <span className={`${styles.articleDate} mono`}>
                      {new Date(a.created_at).toLocaleDateString(
                        locale === 'ja' ? 'ja-JP' : 'en-US'
                      )}
                    </span>
                    <strong className={styles.articleTitle}>{a.title}</strong>
                    <div className={styles.articleTags}>
                      {a.tags?.slice(0, 3).map((tag) => (
                        <span key={tag} className={styles.miniTag}>
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </ScrollToTopLink>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'ir' && (
          <div className={styles.irSection}>
            <div className={styles.irCard}>
              <img src={assetUrl(profileData.avatar)} alt="Ipogy" className={styles.irAvatar} />
              <div>
                <h4>
                  {profileData.name} ({profileData.code})
                </h4>
                <p>{pickText(profileData.introShort, locale)}</p>
              </div>
            </div>

            <div className={styles.irActions}>
              <ScrollToTopLink to="/about" className={styles.actionLink}>
                <span>{t.inspector.aboutBtn}</span>
                <ArrowRight size={13} />
              </ScrollToTopLink>
              <ScrollToTopLink to="/services" className={styles.actionLink}>
                <span>{t.inspector.servicesBtn}</span>
                <ArrowRight size={13} />
              </ScrollToTopLink>
              <ScrollToTopLink to="/contact" className={styles.actionLink}>
                <span>{t.inspector.contactBtn}</span>
                <ArrowRight size={13} />
              </ScrollToTopLink>
            </div>

            <div className={styles.copyStrip}>
              <button
                type="button"
                className={styles.copyBtn}
                onClick={() => copyId(profileData.contacts.discordId, 'Discord ID')}
              >
                <span>Discord: {profileData.contacts.discordId}</span>
                <Copy size={12} />
              </button>
              <button
                type="button"
                className={styles.copyBtn}
                onClick={() => copyId(profileData.contacts.sessionId, 'Session ID')}
              >
                <span>{t.about.copySession}</span>
                <Copy size={12} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default StockInspector;

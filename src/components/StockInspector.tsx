import React, { useEffect, useState } from 'react';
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

export const SubjectDetailBody: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { selectedSubject, selectHolding, theme } = useTerminal();

  if (selectedSubject.kind === 'index') {
    const idx = selectedSubject.item;
    const isPositive = idx.changePct >= 0;
    const related = holdingsData.filter(
      (h) =>
        h.stack.some((s) => s.toLowerCase().includes(idx.symbol.split('/')[0].toLowerCase())) ||
        idx.tags.some((t) => h.summary.includes(t) || h.stack.join(' ').includes(t))
    );

    const groupLabel =
      idx.group === 'LANGUAGE'
        ? '語学指標'
        : idx.group === 'CERT'
        ? '保有資格指標'
        : '開発スタック指標';

    return (
      <div className={styles.detailBody}>
        <div className={styles.quoteHead}>
          <div>
            <div className={styles.tickerLine}>
              <span className={`${styles.heroTicker} mono`}>{idx.symbol}</span>
              <span className={styles.statusChip}>{idx.badge}</span>
              <span className={styles.sectorChip}>{groupLabel}</span>
            </div>
            <h3 className={styles.itemTitle}>{idx.name}</h3>
          </div>

          <div className={styles.quoteRight}>
            <div className={`${styles.priceBig} mono`}>
              {idx.value} <small>{idx.unit}</small>
            </div>
            <div className={`mono ${isPositive ? 'upText' : 'downText'} ${styles.pctSmall}`}>
              {idx.delta} ({isPositive ? '+' : ''}
              {idx.changePct.toFixed(1)}%)
            </div>
          </div>
        </div>

        <div className={styles.sparkRow}>
          <Sparkline values={idx.sparkline} positive={isPositive} width={220} height={36} />
          <p className={styles.summaryText}>{idx.summary}</p>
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
            <span className={styles.subSectionLabel}>関連銘柄（クリックで銘柄切替）</span>
            <div className={styles.relatedChips}>
              {related.slice(0, 6).map((h) => (
                <button
                  key={h.ticker}
                  type="button"
                  onClick={() => selectHolding(h.ticker)}
                  className={styles.relatedChip}
                >
                  <span className="mono">{h.ticker}</span>
                  <span>{h.shortName}</span>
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

  return (
    <div className={styles.detailBody}>
      <div className={styles.quoteHead}>
        <div className={styles.quoteTitleWrap}>
          <img src={imgSrc} alt={h.name} className={styles.detailThumb} />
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
                {h.sector}
              </span>
              <span className={styles.ratingChip}>{h.rating}</span>
            </div>
            <h3 className={styles.itemTitle}>{h.name}</h3>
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
        <Sparkline values={h.sparkline} positive={isPositive} width={180} height={34} />
        <p className={styles.summaryText}>{h.summary}</p>
      </div>

      {!compact && <p className={styles.thesisText}>{h.thesis}</p>}

      <div className={styles.metricsGrid}>
        {h.metrics.map((m) => (
          <div key={m.label} className={styles.metricCell}>
            <span className={styles.metricLabel}>{m.label}</span>
            <strong className={`${styles.metricVal} mono`}>{m.value}</strong>
          </div>
        ))}
      </div>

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
  const { isDetailModalOpen, closeDetailModal, selectedSubject } = useTerminal();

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
      ? `${selectedSubject.item.ticker} · ${selectedSubject.item.name}`
      : `${selectedSubject.item.symbol} · ${selectedSubject.item.name}`;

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
          <span className="mono">STOCK DETAIL INSPECTOR · {label}</span>
          <button
            type="button"
            onClick={closeDetailModal}
            className={styles.modalCloseBtn}
            aria-label="閉じる"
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
  const { theme, openDetailModal, selectedSubject } = useTerminal();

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
      toast.success(`${label} をコピーしました`);
    } catch {
      toast.error(`${label} のコピーに失敗しました`);
    }
  };

  const selectedCode =
    selectedSubject.kind === 'holding'
      ? selectedSubject.item.ticker
      : selectedSubject.item.symbol;

  return (
    <div className={styles.wrapper}>
      <div className={styles.tabHeader}>
        <div className={styles.tabs} role="tablist" aria-label="インスペクタータブ">
          <button
            type="button"
            onClick={() => setActiveTab('detail')}
            className={`${styles.tabBtn} ${activeTab === 'detail' ? styles.tabActive : ''}`}
          >
            <span>銘柄詳細</span>
            <span className={`${styles.selectedPill} mono`}>{selectedCode}</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('credentials')}
            className={`${styles.tabBtn} ${activeTab === 'credentials' ? styles.tabActive : ''}`}
          >
            <Award size={12} />
            <span>保有資格</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('tsukurubako')}
            className={`${styles.tabBtn} ${activeTab === 'tsukurubako' ? styles.tabActive : ''}`}
          >
            <Wrench size={12} />
            <span>ツクルバコ</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('blog')}
            className={`${styles.tabBtn} ${activeTab === 'blog' ? styles.tabActive : ''}`}
          >
            <Newspaper size={12} />
            <span>最新ブログ</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('ir')}
            className={`${styles.tabBtn} ${activeTab === 'ir' ? styles.tabActive : ''}`}
          >
            <span>IR / 連絡</span>
          </button>
        </div>

        {activeTab === 'detail' && (
          <button
            type="button"
            onClick={openDetailModal}
            className={styles.expandModalBtn}
            title="銘柄詳細をモーダルで拡大表示"
          >
            <Maximize2 size={12} />
            <span>詳細モーダル</span>
          </button>
        )}
      </div>

      <div className={styles.panelBody}>
        {activeTab === 'detail' && <SubjectDetailBody />}

        {activeTab === 'credentials' && (
          <div className={styles.credSection}>
            <div className={styles.sectionNote}>
              <span>IT・金融・英語・中国語の取得資格およびスコア一覧</span>
              <ScrollToTopLink to="/about" className={styles.inlineAction}>
                プロフィール詳細へ <ArrowRight size={12} />
              </ScrollToTopLink>
            </div>
            <div className={styles.credGrid}>
              {profileData.credentials.map((cred) => (
                <div key={`${cred.code}-${cred.date}`} className={styles.credCard}>
                  <div className={styles.credTop}>
                    <span className={`${styles.credCode} mono`}>{cred.code}</span>
                    <span className={`${styles.credDate} mono`}>{cred.date}</span>
                  </div>
                  <strong className={styles.credName}>{cred.name}</strong>
                  <span className={`${styles.credResult} mono`}>{cred.result}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'tsukurubako' && (
          <div className={styles.toolsSection}>
            <div className={styles.sectionNote}>
              <span>登録不要・ブラウザからそのまま使える公開Webツール群</span>
              <a
                href={profileData.links.tsukurubako}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.inlineAction}
              >
                ツクルバコを開く <ExternalLink size={12} />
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
                      alt={app.name}
                      className={styles.toolIcon}
                    />
                    <span className={`${styles.toolTag} mono`}>{app.tag}</span>
                  </div>
                  <h4>{app.name}</h4>
                  <p>{app.desc}</p>
                </a>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'blog' && (
          <div className={styles.blogSection}>
            <div className={styles.sectionNote}>
              <span>ipogy.org API 連携フィード</span>
              <ScrollToTopLink to="/blog" className={styles.inlineAction}>
                記事一覧へ <ArrowRight size={12} />
              </ScrollToTopLink>
            </div>
            {loadingArticles ? (
              <div className={styles.emptyBox}>記事フィードを受信中...</div>
            ) : articles.length === 0 ? (
              <div className={styles.emptyBox}>
                <p>現在公開されている記事はまだありません。</p>
                <ScrollToTopLink to="/admin" className={styles.inlineAction}>
                  管理画面から記事を作成 →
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
                      {new Date(a.created_at).toLocaleDateString('ja-JP')}
                    </span>
                    <strong className={styles.articleTitle}>{a.title}</strong>
                    <div className={styles.articleTags}>
                      {a.tags?.slice(0, 3).map((t) => (
                        <span key={t} className={styles.miniTag}>
                          #{t}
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
              <img
                src={assetUrl(profileData.avatar)}
                alt="Ipogy"
                className={styles.irAvatar}
              />
              <div>
                <h4>
                  {profileData.name} ({profileData.code})
                </h4>
                <p>{profileData.introShort}</p>
              </div>
            </div>

            <div className={styles.irActions}>
              <ScrollToTopLink to="/about" className={styles.actionLink}>
                <span>プロフィール (About)</span>
                <ArrowRight size={13} />
              </ScrollToTopLink>
              <ScrollToTopLink to="/services" className={styles.actionLink}>
                <span>サービス一覧 (Services)</span>
                <ArrowRight size={13} />
              </ScrollToTopLink>
              <ScrollToTopLink to="/contact" className={styles.actionLink}>
                <span>お問い合わせ (Contact)</span>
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
                <span>Session ID をコピー</span>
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

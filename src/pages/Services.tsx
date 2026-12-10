import React from 'react';
import { ArrowRight, Construction, ExternalLink } from 'lucide-react';
import PageTitle from '@/components/PageTitle';
import ScrollToTopLink from '@/components/ScrollToTopLink';
import { useTerminal } from '@/context/TerminalContext';
import { assetUrl, servicesList, tsukurubakoApps } from '@/data/terminalData';
import styles from './Services.module.css';

const Services: React.FC = () => {
  const { theme } = useTerminal();

  return (
    <div className="page-container">
      <PageTitle title="Services | IPOGY TERMINAL" />

      <div className={styles.servicesPage}>
        <header className={styles.header}>
          <span className={`${styles.eyebrow} mono`}>PORTFOLIO &amp; SERVICES DESK</span>
          <h1>Services</h1>
          <p>公開中の Web ツール、開発中のプロジェクト、ブログ・技術発信の一覧です。</p>
        </header>

        <section className={styles.servicesList} aria-label="サービス一覧">
          {servicesList.map((service) => {
            const isWip = service.status === 'wip' || !service.url;
            const isExternal = Boolean(service.external || service.url?.startsWith('http'));

            const cardBody = (
              <>
                <div className={styles.cardTop}>
                  <div
                    className={styles.imageContainer}
                    style={{ background: service.imageBg || 'var(--surface-2)' }}
                  >
                    <img
                      src={assetUrl(service.image)}
                      alt={`${service.name} のビジュアル`}
                      className={
                        service.imageFit === 'contain' ? styles.imageContain : styles.imageCover
                      }
                    />
                  </div>

                  <div className={styles.cardBodyPadding}>
                    <div className={styles.metaRow}>
                      <span className={`${styles.badge} ${isWip ? styles.wipBadge : ''}`}>
                        {service.badge}
                      </span>
                      {service.price && service.displayPrice && (
                        <span className={styles.priceBadge}>{service.price}</span>
                      )}
                    </div>

                    <h3>{service.name}</h3>
                    <p className={styles.description}>{service.description}</p>
                  </div>
                </div>

                <div className={styles.cardFooter}>
                  {isWip ? (
                    <span className={styles.wipAction}>
                      <Construction size={15} />
                      <span>現在制作中（近日公開）</span>
                    </span>
                  ) : isExternal ? (
                    <span className={styles.actionButton}>
                      <span>サイトを開く</span>
                      <ExternalLink size={14} />
                    </span>
                  ) : (
                    <span className={styles.actionButton}>
                      <span>詳しく見る</span>
                      <ArrowRight size={15} />
                    </span>
                  )}
                </div>
              </>
            );

            if (isWip || !service.url) {
              return (
                <article key={service.id} className={`${styles.serviceCard} ${styles.wipCard}`}>
                  {cardBody}
                </article>
              );
            }

            if (isExternal) {
              return (
                <a
                  key={service.id}
                  href={service.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${styles.serviceCard} ${styles.clickableCard}`}
                >
                  {cardBody}
                </a>
              );
            }

            return (
              <ScrollToTopLink
                key={service.id}
                to={service.url}
                className={`${styles.serviceCard} ${styles.clickableCard}`}
              >
                {cardBody}
              </ScrollToTopLink>
            );
          })}
        </section>

        {/* Tsukurubako Web Tools */}
        <section className={styles.toolsSection}>
          <div className={styles.toolsHeader}>
            <div>
              <h2>ツクルバコ（公開中のWebツール）</h2>
              <p>登録不要でブラウザからそのまま使えます</p>
            </div>
            <a
              href="https://public.ipogy.org"
              target="_blank"
              rel="noopener noreferrer"
              className={styles.extHeaderLink}
            >
              <span>public.ipogy.org</span>
              <ExternalLink size={14} />
            </a>
          </div>

          <div className={styles.toolsGrid}>
            {tsukurubakoApps.map((tool) => (
              <a
                key={tool.id}
                href={tool.url}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.toolCard}
              >
                <div className={styles.toolTop}>
                  <img
                    src={assetUrl(theme === 'dark' ? tool.iconDark : tool.iconLight)}
                    alt={`${tool.name} アイコン`}
                    className={styles.toolIcon}
                  />
                  <span className={`${styles.toolTag} mono`}>{tool.tag}</span>
                </div>
                <h3>{tool.name}</h3>
                <p>{tool.desc}</p>
              </a>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export default Services;

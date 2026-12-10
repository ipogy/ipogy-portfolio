import React from 'react';
import { ArrowRight, Construction, ExternalLink } from 'lucide-react';
import PageTitle from '@/components/PageTitle';
import ScrollToTopLink from '@/components/ScrollToTopLink';
import { useTerminal } from '@/context/TerminalContext';
import { pickText, UI_TEXT } from '@/i18n/translations';
import { assetUrl, servicesList, tsukurubakoApps } from '@/data/terminalData';
import styles from './Services.module.css';

const Services: React.FC = () => {
  const { theme, locale } = useTerminal();
  const t = UI_TEXT[locale];

  return (
    <div className="page-container">
      <PageTitle title={t.services.pageTitle} />

      <div className={styles.servicesPage}>
        <header className={styles.header}>
          <h1>{t.services.title}</h1>
          <p>{t.services.subtitle}</p>
        </header>

        <section className={styles.servicesList} aria-label={t.services.title}>
          {servicesList.map((service) => {
            const isWip = service.status === 'wip' || !service.url;
            const isExternal = Boolean(service.external || service.url?.startsWith('http'));
            const sName = pickText(service.name, locale);
            const sDesc = pickText(service.description, locale);
            const sBadge = pickText(service.badge, locale);
            const sPrice = service.price ? pickText(service.price, locale) : '';

            const cardBody = (
              <>
                <div className={styles.cardTop}>
                  <div
                    className={styles.imageContainer}
                    style={{ background: service.imageBg || 'var(--surface-2)' }}
                  >
                    <img
                      src={assetUrl(service.image)}
                      alt={sName}
                      className={
                        service.imageFit === 'contain' ? styles.imageContain : styles.imageCover
                      }
                    />
                  </div>

                  <div className={styles.cardBodyPadding}>
                    <div className={styles.metaRow}>
                      <span className={`${styles.badge} ${isWip ? styles.wipBadge : ''}`}>
                        {sBadge}
                      </span>
                      {sPrice && service.displayPrice && (
                        <span className={styles.priceBadge}>{sPrice}</span>
                      )}
                    </div>

                    <h3>{sName}</h3>
                    <p className={styles.description}>{sDesc}</p>
                  </div>
                </div>

                <div className={styles.cardFooter}>
                  {isWip ? (
                    <span className={styles.wipAction}>
                      <Construction size={15} />
                      <span>{t.services.wipLabel}</span>
                    </span>
                  ) : isExternal ? (
                    <span className={styles.actionButton}>
                      <span>{t.services.openSite}</span>
                      <ExternalLink size={14} />
                    </span>
                  ) : (
                    <span className={styles.actionButton}>
                      <span>{t.services.detail}</span>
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

        <section className={styles.toolsSection}>
          <div className={styles.toolsHeader}>
            <div>
              <h2>{t.services.toolsHeading}</h2>
              <p>{t.services.toolsSub}</p>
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
            {tsukurubakoApps.map((tool) => {
              const tName = pickText(tool.name, locale);
              return (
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
                      alt={tName}
                      className={styles.toolIcon}
                    />
                    <span className={`${styles.toolTag} mono`}>{pickText(tool.tag, locale)}</span>
                  </div>
                  <h3>{tName}</h3>
                  <p>{pickText(tool.desc, locale)}</p>
                </a>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};

export default Services;

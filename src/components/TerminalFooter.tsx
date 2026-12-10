import React from 'react';
import { ExternalLink, Github, Instagram } from 'lucide-react';
import { SiX } from 'react-icons/si';
import { useTerminal } from '@/context/TerminalContext';
import { UI_TEXT } from '@/i18n/translations';
import { assetUrl, profileData } from '@/data/terminalData';
import ScrollToTopLink from './ScrollToTopLink';
import styles from './TerminalFooter.module.css';

const TerminalFooter: React.FC = () => {
  const { theme, locale } = useTerminal();
  const year = new Date().getFullYear();
  const t = UI_TEXT[locale];

  return (
    <footer className={styles.footer}>
      <div className={styles.footerInner}>
        <div className={styles.brandRow}>
          <div className={styles.brand}>
            <img
              src={assetUrl(theme === 'dark' ? 'favicon.svg' : 'favicon_light.svg')}
              alt="Ipogy"
              className={styles.brandIcon}
            />
            <div>
              <strong>IPOGY TERMINAL</strong>
              <p>CS &amp; Language · {profileData.code}</p>
            </div>
          </div>

          <div className={styles.socialLinks}>
            <a
              href={profileData.links.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
            >
              <Github size={15} />
            </a>
            <a
              href={profileData.links.x}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="X (@AmudottaN)"
            >
              <SiX size={13} />
            </a>
            <a
              href={profileData.links.instagram}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
            >
              <Instagram size={15} />
            </a>
          </div>
        </div>

        <div className={styles.bottomRow}>
          <p className={styles.copyright}>
            &copy; {year} Ipogy ·{' '}
            <a href={profileData.links.repo} target="_blank" rel="noopener noreferrer">
              GitHub Repo
            </a>
          </p>

          <nav className={styles.siteMap} aria-label="Footer">
            <ul>
              <li>
                <a href={profileData.links.mainSite} target="_blank" rel="noopener noreferrer">
                  ipogy.org <ExternalLink size={11} />
                </a>
              </li>
              <li>
                <a href={profileData.links.tsukurubako} target="_blank" rel="noopener noreferrer">
                  {t.nav.tools} <ExternalLink size={11} />
                </a>
              </li>
              <li>
                <ScrollToTopLink to="/services">{t.nav.services}</ScrollToTopLink>
              </li>
              <li>
                <ScrollToTopLink to="/privacy-policy">
                  {locale === 'ja' ? 'プライバシーポリシー' : 'Privacy'}
                </ScrollToTopLink>
              </li>
              <li>
                <ScrollToTopLink to="/terms-of-service">
                  {locale === 'ja' ? '利用規約' : 'Terms'}
                </ScrollToTopLink>
              </li>
              <li>
                <ScrollToTopLink to="/contact">{t.nav.contact}</ScrollToTopLink>
              </li>
            </ul>
          </nav>
        </div>
      </div>
    </footer>
  );
};

export default TerminalFooter;

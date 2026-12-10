import React from 'react';
import { ExternalLink, Github, Instagram } from 'lucide-react';
import { SiX } from 'react-icons/si';
import { useTerminal } from '@/context/TerminalContext';
import { UI_TEXT } from '@/i18n/translations';
import { profileData } from '@/data/terminalData';
import ScrollToTopLink from './ScrollToTopLink';
import styles from './TerminalFooter.module.css';

const TerminalFooter: React.FC = () => {
  const { locale } = useTerminal();
  const year = new Date().getFullYear();
  const t = UI_TEXT[locale];

  return (
    <footer className={styles.footer}>
      <div className={styles.footerInner}>
        <div className={styles.leftRow}>
          <span className={styles.copyright}>&copy; {year} Ipogy</span>
          <div className={styles.socialLinks}>
            <a
              href={profileData.links.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
            >
              <Github size={14} />
            </a>
            <a
              href={profileData.links.x}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="X (@AmudottaN)"
            >
              <SiX size={12} />
            </a>
            <a
              href={profileData.links.instagram}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
            >
              <Instagram size={14} />
            </a>
          </div>
        </div>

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
                {locale === 'ja' ? 'プライバシー' : 'Privacy'}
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
            <li>
              <ScrollToTopLink to="/admin">{t.nav.admin}</ScrollToTopLink>
            </li>
          </ul>
        </nav>
      </div>
    </footer>
  );
};

export default TerminalFooter;

import React from 'react';
import { ExternalLink, Github, Instagram } from 'lucide-react';
import { SiX } from 'react-icons/si';
import { useTerminal } from '@/context/TerminalContext';
import { assetUrl, profileData } from '@/data/terminalData';
import ScrollToTopLink from './ScrollToTopLink';
import styles from './TerminalFooter.module.css';

const TerminalFooter: React.FC = () => {
  const { theme } = useTerminal();
  const year = new Date().getFullYear();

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
              <p>CS &amp; Language · 4-Monitor Trading Portfolio</p>
            </div>
          </div>

          <div className={styles.socialLinks}>
            <a
              href={profileData.links.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              title="GitHub"
            >
              <Github size={16} />
            </a>
            <a
              href={profileData.links.x}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="X (@AmudottaN)"
              title="X (@AmudottaN)"
            >
              <SiX size={14} />
            </a>
            <a
              href={profileData.links.instagram}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              title="Instagram"
            >
              <Instagram size={16} />
            </a>
          </div>
        </div>

        <div className={styles.bottomRow}>
          <p className={styles.copyright}>
            &copy; {year} Ipogy · Data managed via{' '}
            <a href={profileData.links.repo} target="_blank" rel="noopener noreferrer">
              github.com/ipogy/ipogy-portfolio
            </a>
          </p>

          <nav className={styles.siteMap} aria-label="フッターリンク">
            <ul>
              <li>
                <a href={profileData.links.mainSite} target="_blank" rel="noopener noreferrer">
                  ipogy.org <ExternalLink size={11} />
                </a>
              </li>
              <li>
                <a href={profileData.links.tsukurubako} target="_blank" rel="noopener noreferrer">
                  ツクルバコ <ExternalLink size={11} />
                </a>
              </li>
              <li>
                <ScrollToTopLink to="/services">サービス一覧</ScrollToTopLink>
              </li>
              <li>
                <ScrollToTopLink to="/privacy-policy">プライバシーポリシー</ScrollToTopLink>
              </li>
              <li>
                <ScrollToTopLink to="/terms-of-service">利用規約</ScrollToTopLink>
              </li>
              <li>
                <ScrollToTopLink to="/contact">お問い合わせ</ScrollToTopLink>
              </li>
            </ul>
          </nav>
        </div>
      </div>
    </footer>
  );
};

export default TerminalFooter;

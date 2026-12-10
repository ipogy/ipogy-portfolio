import React from 'react';
import { Award, Copy, ExternalLink, Github, Instagram, Monitor } from 'lucide-react';
import { SiDiscord, SiQiita, SiSession, SiX, SiZenn } from 'react-icons/si';
import { toast } from 'react-toastify';
import PageTitle from '@/components/PageTitle';
import { useTerminal } from '@/context/TerminalContext';
import { pickText, UI_TEXT } from '@/i18n/translations';
import { assetUrl, profileData } from '@/data/terminalData';
import styles from './About.module.css';

const About: React.FC = () => {
  const { locale } = useTerminal();
  const t = UI_TEXT[locale];

  const copyToClipboard = async (value: string, label: string) => {
    try {
      await navigator.clipboard.writeText(value);
      toast.success(`${label} ${t.about.copySuccess}`);
    } catch {
      toast.error(t.about.copyFail);
    }
  };

  return (
    <div className="page-container">
      <PageTitle title={t.about.pageTitle} />

      <div className={styles.aboutWrapper}>
        <section className={styles.card}>
          <div className={styles.headerBlock}>
            <img
              src={assetUrl(profileData.avatar)}
              alt="Ipogy"
              className={styles.avatar}
            />
            <div className={styles.headerMeta}>
              <div className={styles.tickerRow}>
                <span className={`${styles.ticker} mono`}>{profileData.ticker}</span>
                <span className={`${styles.code} mono`}>{profileData.code}</span>
                <span className={styles.badge}>{profileData.exchange}</span>
              </div>
              <h1>{t.about.title}</h1>
              <p className={styles.lead}>{pickText(profileData.tagline, locale)}</p>
            </div>
          </div>

          <div className={styles.socialSection}>
            <div className={styles.socialLinks}>
              <a href={profileData.links.github} target="_blank" rel="noopener noreferrer">
                <Github size={15} />
                <span>GitHub</span>
              </a>
              <a href={profileData.links.x} target="_blank" rel="noopener noreferrer">
                <SiX size={14} />
                <span>@AmudottaN</span>
              </a>
              <a href={profileData.links.instagram} target="_blank" rel="noopener noreferrer">
                <Instagram size={15} />
                <span>Instagram</span>
              </a>
              <a href={profileData.links.qiita} target="_blank" rel="noopener noreferrer">
                <SiQiita size={16} />
                <span>Qiita</span>
              </a>
              <a href={profileData.links.zenn} target="_blank" rel="noopener noreferrer">
                <SiZenn size={14} />
                <span>Zenn</span>
              </a>
              <a href={profileData.links.mainSite} target="_blank" rel="noopener noreferrer">
                <ExternalLink size={14} />
                <span>ipogy.org</span>
              </a>
            </div>

            <div className={styles.copyButtons}>
              <button
                type="button"
                onClick={() => copyToClipboard(profileData.contacts.sessionId, 'Session ID')}
                className={styles.copyButton}
              >
                <SiSession size={15} />
                <span>{t.about.copySession}</span>
                <Copy size={13} />
              </button>

              <button
                type="button"
                onClick={() => copyToClipboard(profileData.contacts.discordId, 'Discord ID')}
                className={styles.copyButton}
              >
                <SiDiscord size={15} />
                <span>Discord: {profileData.contacts.discordId}</span>
                <Copy size={13} />
              </button>
            </div>
          </div>

          <hr className={styles.divider} />

          <div className={styles.prose}>
            {profileData.aboutParagraphs[locale].map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>
        </section>

        {/* Credentials & Licenses */}
        <section className={styles.card}>
          <div className={styles.specHeader}>
            <Award size={18} className={styles.specIcon} />
            <h2>{t.about.credHeading}</h2>
          </div>
          <div className={styles.credGrid}>
            {profileData.credentials.map((cred) => (
              <div key={`${cred.code}-${cred.date}`} className={styles.specItem}>
                <div className={styles.credTop}>
                  <span className={`${styles.specLabel} mono`}>{cred.code}</span>
                  <span className={`${styles.credDate} mono`}>{cred.date}</span>
                </div>
                <h3>{pickText(cred.name, locale)}</h3>
                <p className={styles.credResult}>{pickText(cred.result, locale)}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 4-Monitor Desk Spec Card */}
        <section className={styles.card}>
          <div className={styles.specHeader}>
            <Monitor size={18} className={styles.specIcon} />
            <h2>{t.about.deskHeading}</h2>
          </div>
          <div className={styles.specGrid}>
            {profileData.deskSpecs.map((spec) => (
              <div key={spec.label} className={styles.specItem}>
                <span className={`${styles.specLabel} mono`}>{spec.label}</span>
                <h3>{pickText(spec.role, locale)}</h3>
                <p>{pickText(spec.detail, locale)}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export default About;

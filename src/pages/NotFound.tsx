import React from 'react';
import PageTitle from '@/components/PageTitle';
import ScrollToTopLink from '@/components/ScrollToTopLink';
import { useTerminal } from '@/context/TerminalContext';
import { UI_TEXT } from '@/i18n/translations';
import styles from './LegalPage.module.css';

const NotFound: React.FC = () => {
  const { locale } = useTerminal();
  const t = UI_TEXT[locale].notFound;

  return (
    <div className="page-container">
      <PageTitle title={t.pageTitle} />
      <div className={styles.notFoundCard}>
        <h1 className={styles.notFoundCode}>404</h1>
        <p>{t.message}</p>
        <ScrollToTopLink to="/" className={styles.backHomeBtn}>
          {t.back}
        </ScrollToTopLink>
      </div>
    </div>
  );
};

export default NotFound;

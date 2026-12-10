import React from 'react';
import PageTitle from '@/components/PageTitle';
import ScrollToTopLink from '@/components/ScrollToTopLink';
import styles from './LegalPage.module.css';

const NotFound: React.FC = () => {
  return (
    <div className="page-container">
      <PageTitle title="404 | IPOGY TERMINAL" />
      <div className={styles.notFoundCard}>
        <div className={styles.notFoundCode}>404</div>
        <h1>TICKER NOT FOUND</h1>
        <p>指定された銘柄またはページは見つかりませんでした。</p>
        <ScrollToTopLink to="/" className={styles.backHomeBtn}>
          監視室（ターミナル）へ戻る
        </ScrollToTopLink>
      </div>
    </div>
  );
};

export default NotFound;

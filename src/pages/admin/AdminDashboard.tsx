import React from 'react';
import { Link } from 'react-router-dom';
import PageTitle from '@/components/PageTitle';
import styles from './Admin.module.css';

const AdminDashboard: React.FC = () => {
  return (
    <div>
      <PageTitle title="管理ダッシュボード | IPOGY TERMINAL" />
      <div className={styles.listHeader}>
        <h2>管理ダッシュボード</h2>
      </div>

      <div className={styles.dashboardGrid}>
        <div className={styles.dashCard}>
          <h3>記事一覧</h3>
          <Link to="/admin/articles" className={styles.dashLink}>
            記事一覧へ →
          </Link>
        </div>

        <div className={styles.dashCard}>
          <h3>新規記事作成</h3>
          <Link to="/admin/articles/new" className={styles.dashLink}>
            新しく記事を書く →
          </Link>
        </div>

        <div className={styles.dashCard}>
          <h3>公開ブログを見る</h3>
          <Link to="/blog" className={styles.dashLink}>
            公開ブログへ →
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;

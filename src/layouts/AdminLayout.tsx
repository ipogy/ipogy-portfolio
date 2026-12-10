import React from 'react';
import { Link, Outlet, useNavigate, useLocation } from 'react-router-dom';
import styles from '@/pages/admin/Admin.module.css';

const AdminLayout: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    navigate('/admin/login');
  };

  return (
    <div className={styles.adminShell}>
      <div className={styles.topBar}>
        <div className={styles.brandGroup}>
          <h1>管理画面 (CMS)</h1>
          <nav aria-label="管理メニュー">
            <ul>
              <li>
                <Link
                  to="/admin"
                  className={location.pathname === '/admin' ? styles.activeNav : ''}
                >
                  ダッシュボード
                </Link>
              </li>
              <li>
                <Link
                  to="/admin/articles"
                  className={location.pathname === '/admin/articles' ? styles.activeNav : ''}
                >
                  記事一覧
                </Link>
              </li>
              <li>
                <Link
                  to="/admin/articles/new"
                  className={location.pathname === '/admin/articles/new' ? styles.activeNav : ''}
                >
                  新規記事作成
                </Link>
              </li>
            </ul>
          </nav>
        </div>
        <button type="button" onClick={handleLogout} className={styles.logoutBtn}>
          ログアウト
        </button>
      </div>

      <Outlet />
    </div>
  );
};

export default AdminLayout;

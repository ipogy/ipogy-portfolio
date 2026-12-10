import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import PageTitle from '@/components/PageTitle';
import ScrollToTopLink from '@/components/ScrollToTopLink';
import styles from './Admin.module.css';

interface Article {
  title: string;
  slug: string;
  created_at: string;
  is_published: boolean;
}

const AdminArticleList: React.FC = () => {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10) || 1);
  const [totalCount, setTotalCount] = useState<number>(0);
  const limit = 10;
  const token = localStorage.getItem('adminToken');

  const apiUrl = `${__API_BASE_URL__}/articles/all?page=${page}&limit=${limit}`;

  useEffect(() => {
    if (!token) return;
    let active = true;
    setLoading(true);
    setError(null);

    fetch(apiUrl, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        const total = parseInt(response.headers.get('X-Total-Count') || '0', 10);
        if (active) setTotalCount(Number.isNaN(total) ? 0 : total);
        return response.json() as Promise<Article[]>;
      })
      .then((data) => {
        if (active) {
          setArticles(Array.isArray(data) ? data : []);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : '記事一覧の取得に失敗しました。');
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [apiUrl, token]);

  const handleDeleteArticle = async (slug: string) => {
    const targetTitle = articles.find((article) => article.slug === slug)?.title ?? slug;
    if (!window.confirm(`記事「${targetTitle}」を削除しますか？`)) {
      return;
    }

    if (!token) {
      setError('認証が必要です。');
      return;
    }

    try {
      const response = await fetch(`${__API_BASE_URL__}/articles/${encodeURIComponent(slug)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.status === 204) {
        setArticles((prev) => prev.filter((article) => article.slug !== slug));
        setTotalCount((prev) => Math.max(0, prev - 1));
      } else {
        const errorData = await response.json().catch(() => ({}));
        setError(errorData.error || '記事の削除に失敗しました。');
      }
    } catch {
      setError('記事の削除中にエラーが発生しました。');
    }
  };

  const handlePageChange = (newPage: number) => {
    setSearchParams({ page: newPage.toString() });
  };

  const totalPages = Math.ceil(totalCount / limit);

  if (loading) {
    return <div>記事一覧を読み込み中...</div>;
  }

  return (
    <div>
      <PageTitle title="記事一覧 | IPOGY 管理画面" />

      <div className={styles.listHeader}>
        <div>
          <h2 style={{ margin: 0 }}>記事一覧</h2>
          <p style={{ margin: '0.2rem 0 0', color: 'var(--text-muted)', fontSize: '0.84rem' }}>
            全 {totalCount} 件
          </p>
        </div>
        <ScrollToTopLink to="/admin/articles/new" className={styles.primaryBtn}>
          + 新規記事作成
        </ScrollToTopLink>
      </div>

      {error && <p className={styles.errorText}>{error}</p>}

      {articles.length === 0 ? (
        <div className={styles.card}>まだ記事がありません。</div>
      ) : (
        <div>
          {articles.map((article) => (
            <div key={article.slug} className={styles.articleRow}>
              <div className={styles.itemMeta}>
                <span className={article.is_published ? styles.published : styles.unpublished}>
                  {article.is_published ? '公開' : '下書き'}
                </span>
                <span className="mono" style={{ color: 'var(--text-muted)' }}>
                  {new Date(article.created_at).toLocaleDateString('ja-JP')}
                </span>
              </div>

              <h3 style={{ margin: 0 }}>{article.title}</h3>

              <div className={styles.actionsRow}>
                <ScrollToTopLink
                  to={`/admin/articles/${article.slug}/edit`}
                  className={styles.secondaryBtn}
                >
                  編集
                </ScrollToTopLink>
                {article.is_published && (
                  <ScrollToTopLink to={`/blog/${article.slug}`} className={styles.secondaryBtn}>
                    公開ページ
                  </ScrollToTopLink>
                )}
                <button
                  type="button"
                  onClick={() => handleDeleteArticle(article.slug)}
                  className={styles.dangerBtn}
                >
                  削除
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className={styles.pagination}>
          {page > 1 && (
            <button
              type="button"
              onClick={() => handlePageChange(page - 1)}
              className={styles.secondaryBtn}
            >
              « 前へ
            </button>
          )}
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <button
              type="button"
              key={p}
              onClick={() => handlePageChange(p)}
              className={p === page ? styles.primaryBtn : styles.secondaryBtn}
            >
              {p}
            </button>
          ))}
          {page < totalPages && (
            <button
              type="button"
              onClick={() => handlePageChange(page + 1)}
              className={styles.secondaryBtn}
            >
              次へ »
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default AdminArticleList;

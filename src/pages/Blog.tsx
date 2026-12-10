import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import PageTitle from '@/components/PageTitle';
import ScrollToTopLink from '@/components/ScrollToTopLink';
import type { ArticleSummary, TagCount } from '@/types/portfolio';
import styles from './Blog.module.css';

const Blog: React.FC = () => {
  const [articles, setArticles] = useState<ArticleSummary[]>([]);
  const [availableTags, setAvailableTags] = useState<TagCount[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [searchParams, setSearchParams] = useSearchParams();

  const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10) || 1);
  const selectedTag = searchParams.get('tag') || '';
  const limit = 10;

  useEffect(() => {
    fetch(`${__API_BASE_URL__}/tags`)
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (Array.isArray(data)) {
          setAvailableTags(data);
        }
      })
      .catch(() => setAvailableTags([]));
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    const params = new URLSearchParams({
      page: String(page),
      limit: String(limit),
    });
    if (selectedTag) {
      params.set('tag', selectedTag);
    }

    fetch(`${__API_BASE_URL__}/articles?${params.toString()}`)
      .then(async (response) => {
        if (!response.ok) {
          const errBody = await response.json().catch(() => null);
          throw new Error(errBody?.error || `HTTP error! status: ${response.status}`);
        }
        const total = parseInt(response.headers.get('X-Total-Count') || '0', 10);
        if (active) {
          setTotalCount(Number.isNaN(total) ? 0 : total);
        }
        return response.json() as Promise<ArticleSummary[]>;
      })
      .then((data) => {
        if (active) {
          setArticles(Array.isArray(data) ? data : []);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : '記事の取得に失敗しました。');
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [page, limit, selectedTag]);

  const handlePageChange = (newPage: number) => {
    const next: Record<string, string> = { page: String(newPage) };
    if (selectedTag) next.tag = selectedTag;
    setSearchParams(next);
  };

  const handleTagSelect = (tag: string) => {
    if (!tag) {
      setSearchParams({ page: '1' });
    } else {
      setSearchParams({ page: '1', tag });
    }
  };

  const renderPagination = () => {
    const totalPages = Math.ceil(totalCount / limit);
    if (totalPages <= 1) return null;
    const pages = Array.from({ length: totalPages }, (_, i) => i + 1);
    return (
      <div className={styles.pagination}>
        {page > 1 && (
          <button
            type="button"
            onClick={() => handlePageChange(page - 1)}
            className={styles.paginationButton}
          >
            « 前へ
          </button>
        )}
        {pages.map((p) => (
          <button
            type="button"
            key={p}
            onClick={() => handlePageChange(p)}
            className={`${styles.paginationButton} ${p === page ? styles.active : ''}`}
          >
            {p}
          </button>
        ))}
        {page < totalPages && (
          <button
            type="button"
            onClick={() => handlePageChange(page + 1)}
            className={styles.paginationButton}
          >
            次へ »
          </button>
        )}
      </div>
    );
  };

  return (
    <div className="page-container">
      <PageTitle title="Blog | IPOGY TERMINAL" />

      <div className={styles.blogContainer}>
        <div className={styles.header}>
          <span className={`${styles.eyebrow} mono`}>TECH &amp; MARKET NOTES</span>
          <h1>Blog</h1>
          <p className={styles.totalCount}>
            {selectedTag ? `タグ「${selectedTag}」の記事: ` : '公開記事: '}全 {totalCount} 件
          </p>
        </div>

        {availableTags.length > 0 && (
          <div className={styles.tagFilterBar}>
            <button
              type="button"
              onClick={() => handleTagSelect('')}
              className={`${styles.filterChip} ${selectedTag === '' ? styles.filterChipActive : ''}`}
            >
              すべて
            </button>
            {availableTags.map((t) => (
              <button
                type="button"
                key={t.name}
                onClick={() => handleTagSelect(t.name)}
                className={`${styles.filterChip} ${
                  selectedTag === t.name ? styles.filterChipActive : ''
                }`}
              >
                #{t.name} ({t.article_count})
              </button>
            ))}
          </div>
        )}

        {loading ? (
          <div className={styles.stateBox}>記事を読み込み中...</div>
        ) : error ? (
          <div className={styles.errorBox}>エラー: {error}</div>
        ) : articles.length === 0 ? (
          <div className={styles.stateBox}>
            <p style={{ margin: 0 }}>公開されている記事はまだありません。</p>
          </div>
        ) : (
          <div className={styles.articleList}>
            {articles.map((article) => (
              <article key={article.slug} className={styles.articleItem}>
                <p className={`${styles.articleDate} mono`}>
                  {new Date(article.created_at).toLocaleDateString('ja-JP')}
                </p>
                <h2>
                  <ScrollToTopLink to={`/blog/${article.slug}`}>{article.title}</ScrollToTopLink>
                </h2>
                {article.tags && article.tags.length > 0 && (
                  <div className={styles.articleTags}>
                    {article.tags.map((tag) => (
                      <button
                        type="button"
                        key={tag}
                        onClick={() => handleTagSelect(tag)}
                        className={styles.tag}
                      >
                        #{tag}
                      </button>
                    ))}
                  </div>
                )}
                <ScrollToTopLink to={`/blog/${article.slug}`} className={styles.readMore}>
                  記事を読む →
                </ScrollToTopLink>
              </article>
            ))}
          </div>
        )}

        {renderPagination()}
      </div>
    </div>
  );
};

export default Blog;

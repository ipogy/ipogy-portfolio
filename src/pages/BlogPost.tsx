import React, { useState, useEffect, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import DOMPurify from 'dompurify';
import PageTitle from '@/components/PageTitle';
import ScrollToTopLink from '@/components/ScrollToTopLink';
import { useTerminal } from '@/context/TerminalContext';
import { UI_TEXT } from '@/i18n/translations';
import type { ArticleDetail } from '@/types/portfolio';
import styles from './BlogPost.module.css';

const decodeHtmlEntities = (html: string): string => {
  if (!html.includes('&lt;') && !html.includes('&gt;') && !html.includes('&amp;')) {
    return html;
  }
  const textarea = document.createElement('textarea');
  textarea.innerHTML = html;
  return textarea.value;
};

const BlogPost: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { locale } = useTerminal();
  const t = UI_TEXT[locale];
  const [post, setPost] = useState<ArticleDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) return;
    let active = true;
    setLoading(true);
    setError(null);

    fetch(`${__API_BASE_URL__}/articles/${encodeURIComponent(slug)}`)
      .then((response) => {
        if (!response.ok) {
          throw new Error(response.status === 404 ? '404' : `HTTP ${response.status}`);
        }
        return response.json() as Promise<ArticleDetail>;
      })
      .then((data) => {
        if (active) {
          setPost(data);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Error');
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [slug]);

  const sanitizedHtml = useMemo(() => {
    if (!post?.content) return '';
    return DOMPurify.sanitize(decodeHtmlEntities(post.content), {
      USE_PROFILES: { html: true },
    });
  }, [post?.content]);

  if (loading) {
    return (
      <div className="page-container">
        <PageTitle title={`${t.blog.loading} | IPOGY`} />
        <div className={styles.stateBox}>{t.blog.loading}</div>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="page-container">
        <PageTitle title="404 | IPOGY" />
        <div className={styles.stateBox}>
          <p>{error || 'Not found'}</p>
          <ScrollToTopLink to="/blog" className={styles.backLink}>
            {t.blog.back}
          </ScrollToTopLink>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <PageTitle title={`${post.title} | IPOGY`} />

      <div className={styles.wrapper}>
        <div className={styles.topNav}>
          <ScrollToTopLink to="/blog" className={styles.backLink}>
            {t.blog.back}
          </ScrollToTopLink>
        </div>

        <article className={styles.blogPostContainer}>
          <header className={styles.postHeader}>
            <h1 className={styles.postTitle}>{post.title}</h1>
            <p className={`${styles.postDate} mono`}>
              {new Date(post.created_at).toLocaleDateString(locale === 'ja' ? 'ja-JP' : 'en-US')}
            </p>
            {post.tags && post.tags.length > 0 && (
              <div className={styles.tagList}>
                {post.tags.map((tag) => (
                  <ScrollToTopLink
                    key={tag}
                    to={`/blog?tag=${encodeURIComponent(tag)}`}
                    className={styles.tag}
                  >
                    #{tag}
                  </ScrollToTopLink>
                ))}
              </div>
            )}
          </header>

          <div
            className={styles.postContent}
            dangerouslySetInnerHTML={{ __html: sanitizedHtml }}
          />
        </article>
      </div>
    </div>
  );
};

export default BlogPost;

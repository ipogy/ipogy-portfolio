import React, { useState, useMemo } from 'react';
import DOMPurify from 'dompurify';
import ImageUploader from './ImageUploader';
import styles from '@/pages/admin/Admin.module.css';

export interface ArticleFormValues {
  title: string;
  slug: string;
  content: string;
  tags: string[];
  is_published: boolean;
}

interface AdminArticleFormProps {
  heading: string;
  initialValues: ArticleFormValues;
  submitLabel: string;
  isSubmitting: boolean;
  saveStatus: { type: 'success' | 'error'; message: string } | null;
  onSubmit: (values: ArticleFormValues) => Promise<void>;
}

const AdminArticleForm: React.FC<AdminArticleFormProps> = ({
  heading,
  initialValues,
  submitLabel,
  isSubmitting,
  saveStatus,
  onSubmit,
}) => {
  const [title, setTitle] = useState(initialValues.title);
  const [slug, setSlug] = useState(initialValues.slug);
  const [content, setContent] = useState(initialValues.content);
  const [tagsInput, setTagsInput] = useState(initialValues.tags.join(', '));
  const [isPublished, setIsPublished] = useState(initialValues.is_published);
  const [isPreviewVisible, setIsPreviewVisible] = useState(false);

  const sanitizedPreview = useMemo(() => {
    return DOMPurify.sanitize(content, { USE_PROFILES: { html: true } });
  }, [content]);

  const handleGenerateSlug = () => {
    const asciiBase = title
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
    const suffix = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    setSlug(asciiBase ? `${asciiBase}-${suffix}` : `post-${Date.now()}`);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTags = tagsInput
      .split(',')
      .map((tag) => tag.trim())
      .filter((tag) => tag.length > 0);

    await onSubmit({
      title: title.trim(),
      slug: slug.trim(),
      content,
      tags: cleanTags,
      is_published: isPublished,
    });
  };

  return (
    <div className={styles.card}>
      <h2>{heading}</h2>

      {saveStatus && (
        <p className={saveStatus.type === 'success' ? styles.successText : styles.errorText}>
          {saveStatus.message}
        </p>
      )}

      <form onSubmit={handleFormSubmit} className={styles.form}>
        <div className={styles.formGroup}>
          <label htmlFor="title">タイトル</label>
          <input
            type="text"
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>

        <div className={styles.formGroup}>
          <div className={styles.labelRow}>
            <label htmlFor="slug">スラッグ（半角英数字・ハイフン・アンダースコア）</label>
            <button type="button" onClick={handleGenerateSlug} className={styles.linkBtn}>
              自動生成
            </button>
          </div>
          <input
            type="text"
            id="slug"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            pattern="[A-Za-z0-9_-]+"
            title="半角英数字・ハイフン・アンダースコアのみ使用できます"
            required
          />
        </div>

        <div className={styles.formGroup}>
          <label htmlFor="content">本文（HTML対応）</label>
          <textarea
            id="content"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={14}
            required
          />
        </div>

        <ImageUploader />

        <div className={styles.formGroup}>
          <label htmlFor="tags">タグ（カンマ区切り）</label>
          <input
            type="text"
            id="tags"
            value={tagsInput}
            onChange={(e) => setTagsInput(e.target.value)}
            placeholder="例: React, PHP, 開発記録"
          />
        </div>

        <label className={styles.checkboxRow}>
          <input
            type="checkbox"
            checked={isPublished}
            onChange={(e) => setIsPublished(e.target.checked)}
          />
          <span>この記事を公開する</span>
        </label>

        <div className={styles.actionsRow}>
          <button type="submit" className={styles.primaryBtn} disabled={isSubmitting}>
            {isSubmitting ? '保存中...' : submitLabel}
          </button>
          <button
            type="button"
            onClick={() => setIsPreviewVisible((prev) => !prev)}
            className={styles.secondaryBtn}
          >
            {isPreviewVisible ? 'プレビューを閉じる' : 'プレビューを表示'}
          </button>
        </div>
      </form>

      {isPreviewVisible && (
        <div className={styles.previewBox}>
          <h3 style={{ marginTop: 0 }}>プレビュー</h3>
          <h1>{title || '（無題）'}</h1>
          <div dangerouslySetInnerHTML={{ __html: sanitizedPreview }} />
        </div>
      )}
    </div>
  );
};

export default AdminArticleForm;

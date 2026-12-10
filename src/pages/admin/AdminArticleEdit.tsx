import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import PageTitle from '@/components/PageTitle';
import AdminArticleForm, { type ArticleFormValues } from '@/components/AdminArticleForm';

const AdminArticleEdit: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const [initialValues, setInitialValues] = useState<ArticleFormValues | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [saveStatus, setSaveStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null
  );

  useEffect(() => {
    if (!slug) return;
    const token = localStorage.getItem('adminToken');
    if (!token) {
      setLoadError('認証が必要です。');
      setLoading(false);
      return;
    }

    let active = true;
    setLoading(true);
    setLoadError(null);

    fetch(`${__API_BASE_URL__}/admin/articles/${encodeURIComponent(slug)}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((response) => {
        if (!response.ok) {
          if (response.status === 404) throw new Error('記事が見つかりませんでした。');
          if (response.status === 401 || response.status === 403) throw new Error('認証が必要です。');
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        return response.json();
      })
      .then((data) => {
        if (active) {
          setInitialValues({
            title: data.title || '',
            slug: data.slug || slug,
            content: data.content || '',
            tags: Array.isArray(data.tags) ? data.tags : [],
            is_published: Boolean(data.is_published),
          });
          setLoading(false);
        }
      })
      .catch((err) => {
        if (active) {
          setLoadError(err instanceof Error ? err.message : '記事データの取得に失敗しました。');
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [slug]);

  const handleSubmit = async (values: ArticleFormValues) => {
    if (!slug) return;
    const token = localStorage.getItem('adminToken');
    if (!token) {
      setSaveStatus({ type: 'error', message: '認証が必要です。' });
      return;
    }

    setIsSubmitting(true);
    setSaveStatus(null);

    try {
      const response = await fetch(`${__API_BASE_URL__}/articles/${encodeURIComponent(slug)}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(values),
      });

      const data = await response.json().catch(() => ({}));
      if (response.ok) {
        setSaveStatus({ type: 'success', message: '記事を更新しました。' });
        if (data.slug && data.slug !== slug) {
          navigate(`/admin/articles/${data.slug}/edit`, { replace: true });
        }
      } else {
        setSaveStatus({ type: 'error', message: data.error || '記事の更新に失敗しました。' });
      }
    } catch {
      setSaveStatus({ type: 'error', message: '記事の保存中にエラーが発生しました。' });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) return <div>記事データを読み込み中...</div>;
  if (loadError || !initialValues) return <div>エラー: {loadError || '記事が見つかりません。'}</div>;

  return (
    <>
      <PageTitle title={`記事編集: ${initialValues.title} | IPOGY 管理画面`} />
      <AdminArticleForm
        key={slug}
        heading="記事編集"
        initialValues={initialValues}
        submitLabel="変更を保存する"
        isSubmitting={isSubmitting}
        saveStatus={saveStatus}
        onSubmit={handleSubmit}
      />
    </>
  );
};

export default AdminArticleEdit;

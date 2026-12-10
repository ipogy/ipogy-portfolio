import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PageTitle from '@/components/PageTitle';
import AdminArticleForm, { type ArticleFormValues } from '@/components/AdminArticleForm';

const AdminArticleCreate: React.FC = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [saveStatus, setSaveStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null
  );
  const navigate = useNavigate();

  const handleSubmit = async (values: ArticleFormValues) => {
    const token = localStorage.getItem('adminToken');
    if (!token) {
      setSaveStatus({ type: 'error', message: '認証が必要です。' });
      return;
    }

    setIsSubmitting(true);
    setSaveStatus(null);

    try {
      const response = await fetch(`${__API_BASE_URL__}/articles`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(values),
      });

      const data = await response.json().catch(() => ({}));
      if (response.status === 201) {
        setSaveStatus({ type: 'success', message: '記事を作成しました。' });
        navigate(`/admin/articles/${data.slug}/edit`);
      } else {
        setSaveStatus({ type: 'error', message: data.error || '記事の作成に失敗しました。' });
      }
    } catch {
      setSaveStatus({ type: 'error', message: '記事の保存中にエラーが発生しました。' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <PageTitle title="新規記事作成 | IPOGY 管理画面" />
      <AdminArticleForm
        heading="新規記事作成"
        initialValues={{ title: '', slug: '', content: '', tags: [], is_published: false }}
        submitLabel="記事を作成する"
        isSubmitting={isSubmitting}
        saveStatus={saveStatus}
        onSubmit={handleSubmit}
      />
    </>
  );
};

export default AdminArticleCreate;

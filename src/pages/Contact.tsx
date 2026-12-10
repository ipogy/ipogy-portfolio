import React, { useState } from 'react';
import PageTitle from '@/components/PageTitle';
import styles from './Contact.module.css';

interface FormData {
  name: string;
  email: string;
  message: string;
}

type StatusType = 'idle' | 'sending' | 'success' | 'error';

const Contact: React.FC = () => {
  const [formData, setFormData] = useState<FormData>({
    name: '',
    email: '',
    message: '',
  });
  const [statusType, setStatusType] = useState<StatusType>('idle');
  const [statusMessage, setStatusMessage] = useState<string>('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusType('sending');
    setStatusMessage('送信中です...');

    try {
      const response = await fetch(`${__API_BASE_URL__}/contact`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json().catch(() => ({}));
      if (response.ok) {
        setStatusType('success');
        setStatusMessage(
          data.message || 'お問い合わせを受け付けました。ご連絡ありがとうございます。'
        );
        setFormData({ name: '', email: '', message: '' });
      } else {
        setStatusType('error');
        setStatusMessage(data.error || 'お問い合わせの送信に失敗しました。');
      }
    } catch {
      setStatusType('error');
      setStatusMessage('ネットワークエラーが発生しました。時間をおいて再度お試しください。');
    }
  };

  return (
    <div className="page-container">
      <PageTitle title="お問い合わせ | IPOGY TERMINAL" />

      <div className={styles.contactWrapper}>
        <div className={styles.contactCard}>
          <div className={styles.header}>
            <span className={`${styles.eyebrow} mono`}>ORDER DESK · INQUIRY</span>
            <h1>お問い合わせ</h1>
            <p>開発のご相談・ツールに関するご用件など、下記フォームよりお送りください。</p>
          </div>

          {statusType !== 'idle' && (
            <div
              role="status"
              className={`${styles.statusBox} ${
                statusType === 'success'
                  ? styles.success
                  : statusType === 'error'
                  ? styles.error
                  : styles.sending
              }`}
            >
              {statusMessage}
            </div>
          )}

          <form onSubmit={handleSubmit} className={styles.form}>
            <div className={styles.formGroup}>
              <label htmlFor="name">お名前</label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                placeholder="例：山田 太郎"
              />
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="email">メールアドレス</label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                placeholder="例：taro.yamada@example.com"
              />
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="message">お問い合わせ内容</label>
              <textarea
                id="message"
                name="message"
                value={formData.message}
                onChange={handleChange}
                rows={7}
                required
                placeholder="お問い合わせ内容をご記入ください"
              />
            </div>

            <button
              type="submit"
              className={styles.submitButton}
              disabled={statusType === 'sending'}
            >
              {statusType === 'sending' ? '送信中...' : '送信する'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Contact;

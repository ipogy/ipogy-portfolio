import React, { useState } from 'react';
import PageTitle from '@/components/PageTitle';
import { useTerminal } from '@/context/TerminalContext';
import { UI_TEXT } from '@/i18n/translations';
import styles from './Contact.module.css';

interface FormData {
  name: string;
  email: string;
  message: string;
}

type StatusType = 'idle' | 'sending' | 'success' | 'error';

const Contact: React.FC = () => {
  const { locale } = useTerminal();
  const t = UI_TEXT[locale];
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
    setStatusMessage(t.contact.sending);

    try {
      const response = await fetch(`${__API_BASE_URL__}/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await response.json().catch(() => ({}));
      if (response.ok) {
        setStatusType('success');
        setStatusMessage(
          data.message ||
            (locale === 'ja'
              ? 'お問い合わせを受け付けました。'
              : 'Message received. Thank you.')
        );
        setFormData({ name: '', email: '', message: '' });
      } else {
        setStatusType('error');
        setStatusMessage(
          data.error || (locale === 'ja' ? '送信に失敗しました。' : 'Failed to send.')
        );
      }
    } catch {
      setStatusType('error');
      setStatusMessage(
        locale === 'ja'
          ? 'ネットワークエラーが発生しました。'
          : 'Network error. Please try again later.'
      );
    }
  };

  return (
    <div className="page-container">
      <PageTitle title={t.contact.pageTitle} />

      <div className={styles.contactWrapper}>
        <div className={styles.contactCard}>
          <div className={styles.header}>
            <h1>{t.contact.title}</h1>
            <p>{t.contact.subtitle}</p>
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
              <label htmlFor="name">{t.contact.name}</label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                autoComplete="name"
                required
              />
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="email">{t.contact.email}</label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                autoComplete="email"
                required
              />
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="message">{t.contact.message}</label>
              <textarea
                id="message"
                name="message"
                value={formData.message}
                onChange={handleChange}
                rows={6}
                required
              />
            </div>

            <button
              type="submit"
              className={styles.submitButton}
              disabled={statusType === 'sending'}
            >
              {statusType === 'sending' ? t.contact.sending : t.contact.submit}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Contact;

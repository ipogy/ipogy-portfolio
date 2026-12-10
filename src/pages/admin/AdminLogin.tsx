import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import PageTitle from '@/components/PageTitle';
import styles from './Admin.module.css';

interface LoginForm {
  email: string;
  password: string;
}

const AdminLogin: React.FC = () => {
  const [formData, setFormData] = useState<LoginForm>({ email: '', password: '' });
  const [otp, setOtp] = useState<string>('');
  const [challengeToken, setChallengeToken] = useState<string>('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [otpSent, setOtpSent] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const navigate = useNavigate();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    if (name === 'otp') {
      setOtp(value);
      return;
    }
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleInitialLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setIsSubmitting(true);

    try {
      const response = await fetch(`${__API_BASE_URL__}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await response.json().catch(() => ({}));
      if (response.ok) {
        setChallengeToken(data.challengeToken || '');
        setOtpSent(true);
        toast.success(data.message || '認証コードを送信しました。メールをご確認ください。');
      } else {
        setLoginError(data.error || 'メールアドレスまたはパスワードが正しくありません。');
      }
    } catch {
      setLoginError('ログイン中にエラーが発生しました。');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResendOtp = async () => {
    if (!challengeToken) {
      setOtpSent(false);
      return;
    }
    setLoginError(null);
    setIsSubmitting(true);

    try {
      const response = await fetch(`${__API_BASE_URL__}/send-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ challengeToken }),
      });

      const data = await response.json().catch(() => ({}));
      if (response.ok) {
        toast.success(data.message || '認証コードを再送信しました。');
      } else {
        setLoginError(data.error || '認証コードの再送信に失敗しました。');
      }
    } catch {
      setLoginError('認証コードの再送信中にエラーが発生しました。');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setIsSubmitting(true);

    try {
      const response = await fetch(`${__API_BASE_URL__}/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: formData.email, otp }),
      });

      const data = await response.json().catch(() => ({}));
      if (response.ok && data.token) {
        localStorage.setItem('adminToken', data.token);
        navigate('/admin');
      } else {
        setLoginError(data.error || '認証コードが正しくありません。');
      }
    } catch {
      setLoginError('認証コードの検証中にエラーが発生しました。');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="page-container">
      <PageTitle title="管理画面ログイン | IPOGY TERMINAL" />

      <div className={styles.loginWrap}>
        <div className={styles.card}>
          <h1>管理画面 ログイン</h1>
          <p className={styles.subtitle}>
            {otpSent
              ? '登録された認証用メールアドレスに送信された 6 桁のコードを入力してください。'
              : '管理者アカウントでサインインします（二段階認証）。'}
          </p>

          {loginError && <p className={styles.errorText}>{loginError}</p>}

          {!otpSent ? (
            <form onSubmit={handleInitialLogin} className={styles.form}>
              <div className={styles.formGroup}>
                <label htmlFor="email">メールアドレス</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  autoComplete="email"
                />
              </div>
              <div className={styles.formGroup}>
                <label htmlFor="password">パスワード</label>
                <input
                  type="password"
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  autoComplete="current-password"
                />
              </div>
              <button type="submit" className={styles.primaryBtn} disabled={isSubmitting}>
                {isSubmitting ? '確認中...' : '認証コードを送信'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className={styles.form}>
              <div className={styles.formGroup}>
                <label htmlFor="otp">認証コード（6桁）</label>
                <input
                  type="text"
                  id="otp"
                  name="otp"
                  value={otp}
                  onChange={handleChange}
                  inputMode="numeric"
                  maxLength={6}
                  required
                  placeholder="123456"
                />
              </div>
              <button type="submit" className={styles.primaryBtn} disabled={isSubmitting}>
                {isSubmitting ? '認証中...' : 'ログインする'}
              </button>
              <div className={styles.otpActions}>
                <button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={isSubmitting}
                  className={styles.linkBtn}
                >
                  認証コードを再送信
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOtpSent(false);
                    setOtp('');
                    setLoginError(null);
                  }}
                  className={styles.linkBtn}
                >
                  メールアドレス入力に戻る
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;

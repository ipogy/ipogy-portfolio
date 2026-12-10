import React, { useState, useCallback, useRef } from 'react';
import styles from '@/pages/admin/Admin.module.css';

const escapeHtml = (value: string): string =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const ImageUploader: React.FC = () => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [uploadedFullUrl, setUploadedFullUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState<boolean>(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [altText, setAltText] = useState('');
  const [figcaption, setFigcaption] = useState('');
  const [copySuccess, setCopySuccess] = useState(false);

  const uploadUrl = `${__API_BASE_URL__}/v1/images`;

  const selectFile = (file: File | undefined) => {
    if (!file) return;
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setUploadedFullUrl(null);
    setUploadError(null);
    setCopySuccess(false);
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    selectFile(event.target.files?.[0]);
  };

  const handleDrop = useCallback((event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    selectFile(event.dataTransfer.files?.[0]);
  }, []);

  const handleDragOver = useCallback((event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
  }, []);

  const handleUpload = async () => {
    if (!selectedFile) {
      setUploadError('ファイルを選択してください。');
      return;
    }

    const token = localStorage.getItem('adminToken');
    if (!token) {
      setUploadError('認証が必要です。再ログインしてください。');
      return;
    }

    setUploading(true);
    setUploadError(null);
    setCopySuccess(false);

    const formData = new FormData();
    formData.append('file', selectedFile);

    try {
      const response = await fetch(uploadUrl, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      const data = await response.json().catch(() => ({}));
      if (response.ok && data.url) {
        const fullUrl = `${__API_BASE_URL__}${data.url}`;
        setUploadedFullUrl(fullUrl);
        setPreviewUrl(fullUrl);
      } else {
        setUploadError(data.error || 'アップロードに失敗しました。');
      }
    } catch {
      setUploadError('ネットワークエラーが発生しました。');
    } finally {
      setUploading(false);
    }
  };

  const generatedCode = uploadedFullUrl
    ? `<figure>\n  <img src="${escapeHtml(uploadedFullUrl)}" alt="${escapeHtml(altText)}">\n  <figcaption>${escapeHtml(figcaption)}</figcaption>\n</figure>`
    : '';

  const handleCopyCode = async () => {
    if (!generatedCode) return;
    await navigator.clipboard.writeText(generatedCode);
    setCopySuccess(true);
    setTimeout(() => setCopySuccess(false), 2000);
  };

  return (
    <div className={styles.uploaderBox}>
      <h3 style={{ margin: 0, fontSize: '0.95rem' }}>画像アップローダー</h3>
      <div className={styles.uploaderGrid}>
        <div
          className={styles.dropZone}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onClick={() => fileInputRef.current?.click()}
        >
          {previewUrl ? (
            <img src={previewUrl} alt="プレビュー" />
          ) : (
            <span>クリック / ドラッグで画像を選択</span>
          )}
        </div>
        <div className={styles.form}>
          <div className={styles.formGroup}>
            <label htmlFor="altText">Alt テキスト</label>
            <input
              type="text"
              id="altText"
              value={altText}
              onChange={(e) => setAltText(e.target.value)}
              placeholder="画像の代替テキスト"
            />
          </div>
          <div className={styles.formGroup}>
            <label htmlFor="figcaption">キャプション (figcaption)</label>
            <input
              type="text"
              id="figcaption"
              value={figcaption}
              onChange={(e) => setFigcaption(e.target.value)}
              placeholder="画像の説明"
            />
          </div>
        </div>
      </div>

      <div className={styles.actionsRow}>
        <input
          type="file"
          accept="image/jpeg,image/png,image/gif,image/webp"
          onChange={handleFileChange}
          style={{ display: 'none' }}
          ref={fileInputRef}
        />
        <button
          type="button"
          className={styles.secondaryBtn}
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
        >
          ファイルを選択
        </button>
        <button
          type="button"
          className={styles.primaryBtn}
          onClick={handleUpload}
          disabled={uploading || !selectedFile}
        >
          {uploading ? 'アップロード中...' : 'アップロード'}
        </button>
      </div>

      {uploadError && <p className={styles.errorText}>{uploadError}</p>}

      {generatedCode && (
        <div className={styles.form}>
          <pre className={styles.codeBlock}>{generatedCode}</pre>
          <div className={styles.actionsRow}>
            <button type="button" onClick={handleCopyCode} className={styles.secondaryBtn}>
              埋め込みHTMLをコピー
            </button>
            {copySuccess && <span style={{ color: 'var(--success)' }}>コピーしました！</span>}
          </div>
        </div>
      )}
    </div>
  );
};

export default ImageUploader;

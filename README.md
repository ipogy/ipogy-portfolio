# IPOGY TERMINAL (`4040.T`) — 4-Monitor Trading Portfolio

「市場取引板・マルチモニター監視室」型のポートフォリオサイトです。
公開先: [https://ipogy.org/portfolio/](https://ipogy.org/portfolio/)

## 構成（4枚モニター監視室）

- **MON-01 (`CHART & INDICES`)**: 自身を銘柄 `IPOGY (4040.T)` に見立てたローソク足成長チャート（SMA 3/6・出来高・イベントピン）と、語学（日本語 / 中国語 HSK5級 / 英語 / Esperanto）＆開発スタックの指標パネル。
- **MON-02 (`HEATMAP`)**: 制作したアプリやスキルを面積比で並べる Squarified Treemap ヒートマップ。カテゴリ別／騰落率別切替、日本式（赤↑/緑↓）・国際式（緑↑/赤↓）カラー切替に対応。
- **MON-03 (`ORDER BOOK & TIME/SALES`)**: 技術需給（受注可能領域 vs R&Dパイプライン）の板情報と、GitHub公開イベント（ライブ取得＋キャッシュ）＋開発経歴マイルストーンの歩み値ストリーム。
- **MON-04 (`INSPECTOR & CMS`)**: 選択銘柄の詳細分析、ツクルバコ（Webツール集）、`ipogy.org` のブログ・お問い合わせ・2FA OTP 管理画面との完全連携。

## データ管理 (`data/`)

ポートフォリオの表示データはすべて `data/*.json` で管理しており、ビルド時に静的アセット（`/portfolio/data/*.json`）としても出力されます。

- `data/profile.json` — `IPOGY` 銘柄概要・プロフィール・連絡先・4モニター構成
- `data/holdings.json` — ヒートマップ＆保有銘柄（開発アプリ・プロジェクト一覧）
- `data/indices.json` — 指標パネル（語学・開発スタック）
- `data/ohlc.json` — 活動履歴ローソク足データ（`1M` / `1W` / `1D`）
- `data/tape_and_book.json` — 板情報・歩み値マイルストーン
- `data/services.json` — `ipogy.org` サービス一覧・ツクルバコ収録ツール

## ローカル開発・検証

```bash
npm install
npm run dev      # http://localhost:5173/portfolio/ (/api は https://ipogy.org へプロキシ)
npm test         # Vitest 単体テスト
npm run lint     # ESLint
npm run build    # TypeScript チェック + dist/ ビルド
```

## デプロイ（Star8）

ビルド成果物 `dist/`（`.htaccess` 含む）を `ipogy.org/public_html/portfolio/` へ配置します。既存の `https://ipogy.org/api/`（PHP 8 + MySQL）と同一オリジンで記事・お問い合わせ・管理画面（JWT + OTP 二段階認証）を共有します。

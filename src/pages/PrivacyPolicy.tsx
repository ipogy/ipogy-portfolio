import React from 'react';
import PageTitle from '@/components/PageTitle';
import ScrollToTopLink from '@/components/ScrollToTopLink';
import styles from './LegalPage.module.css';

const PrivacyPolicy: React.FC = () => {
  return (
    <div className="page-container">
      <PageTitle title="プライバシーポリシー | IPOGY TERMINAL" />
      <div className={styles.wrapper}>
        <div className={styles.card}>
          <h1>プライバシーポリシー</h1>
          <div className={styles.prose}>
            <p>
              Ipogy（以下「当サイト」といいます。）は、ユーザーの皆様の個人情報の保護を重要な責務と考え、以下のとおりプライバシーポリシーを定め、個人情報の適切な取り扱いと保護に努めます。
            </p>

            <h3>1. 収集する個人情報</h3>
            <p>当サイトでは、主に以下の情報を収集する場合があります。</p>
            <ul>
              <li>お問い合わせフォームにご入力いただいた氏名、メールアドレス、問い合わせ内容</li>
              <li>ツールに入力された情報</li>
              <li>アクセスログ（IPアドレス、ブラウザの種類、アクセス日時など）</li>
              <li>Google Analyticsによる利用状況に関する情報（匿名化された情報を含みます）</li>
            </ul>

            <h3>2. 個人情報の利用目的</h3>
            <p>収集した個人情報は、以下の目的で利用いたします。</p>
            <ul>
              <li>お問い合わせへの対応</li>
              <li>当サイトの運営、サービス提供（Webツール、学習支援ツール、ポートフォリオ、ブログ記事の公開）</li>
              <li>当サイトの利用状況分析と改善</li>
              <li>不正アクセス、不正利用の防止</li>
              <li>重要な告知、アップデート情報等のご案内（必要に応じて）</li>
            </ul>

            <h3>3. 個人情報の第三者への提供</h3>
            <p>当サイトは、原則としてユーザーの同意なしに個人情報を第三者に提供することはありません。ただし、以下の場合はこの限りではありません。</p>
            <ul>
              <li>法令に基づく場合</li>
              <li>人の生命、身体または財産の保護のために必要がある場合であって、本人の同意を得ることが困難であるとき</li>
              <li>公衆衛生の向上または児童の健全な育成の推進のために特に必要がある場合であって、本人の同意を得ることが困難であるとき</li>
              <li>国の機関もしくは地方公共団体またはその委託を受けた者が法令の定める事務を遂行することに対して協力する必要がある場合</li>
              <li>サービス改善のため、個人を特定できない統計データとして利用する場合</li>
            </ul>

            <h3>4. 個人情報の管理</h3>
            <p>
              収集した個人情報は、漏洩、滅失または毀損の防止、その他安全管理のために必要かつ適切な措置を講じます。お問い合わせフォームから収集した情報は、対応完了後に適切な期間を経て削除または匿名化処理を行います。
            </p>

            <h3>5. Google Analyticsの利用</h3>
            <p>
              当サイトでは、利用状況の分析と改善のため、Google Analyticsを利用する場合があります。Google Analyticsによる情報収集を無効にしたい場合は、Googleが提供する
              <a
                href="https://chromewebstore.google.com/detail/google-analytics-%E3%82%AA%E3%83%97%E3%83%88%E3%82%A2%E3%82%A6%E3%83%88-%E3%82%A2/fllaojicojecljbmefodhfapmkghcbnh?hl=ja"
                target="_blank"
                rel="noopener noreferrer"
              >
                Google Analyticsオプトアウトアドオン
              </a>
              をご利用ください。
            </p>

            <h3>6. 他のウェブサイトへのリンク</h3>
            <p>当サイトからリンクされている他のウェブサイトにおける個人情報の取り扱いについては、当サイトは責任を負いかねます。各リンク先のプライバシーポリシーをご確認ください。</p>

            <h3>7. プライバシーポリシーの変更</h3>
            <p>本プライバシーポリシーの内容は、必要に応じて変更することがあります。変更後の内容は、当サイト上に更新日を明記して掲載いたします。</p>

            <h3>8. お問い合わせ先</h3>
            <p>
              個人情報の取り扱いに関するお問い合わせは、当サイトの
              <ScrollToTopLink to="/contact">お問い合わせフォーム</ScrollToTopLink>
              よりご連絡ください。
            </p>
            <p className={styles.effectiveDate}>
              <strong>制定日:</strong> 2025年3月30日
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PrivacyPolicy;

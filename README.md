# Tsuki Ritual（ホロスコープ × J-beauty 英語ブログ）

英語圏の女性向けに、星座診断と日本のコスメを紹介する小さなサイトです。
静的サイトなので、無料で公開できます（Cloudflare Pages）。

---

## 手元で見る

```
npm install        （最初の1回だけ）
npm run preview    → http://localhost:4321 を開く（下書き記事も表示）
```

止めるときはターミナルで `Ctrl + C`。

## ファイルの場所（よく触るものだけ）

| 何を変えたい？ | ファイル |
|---|---|
| サイト名・URL・アクセス解析 | `site.config.mjs` |
| **アフィリエイトリンク・商品**（全部ここ1か所） | `data/products.mjs` |
| 12星座の文章・おすすめ習慣 | `data/zodiac.mjs` |
| 商品カテゴリ・肌の悩み・予算 | `data/categories.mjs` |
| Daily ページの文章（月相・月星座ごと） | `data/moon-themes.mjs` |
| 記事 | `posts/*.md` |
| デザイン | `public/style.css` |

### 商品を足す・リンクを差し替える

`data/products.mjs` を開いて、ブロックをコピーして書き換えるだけです。

- `tried: true` … **実際に使ったものだけ**（「✓ Tried it」と表示）
- `tried: false` … 使っていないもの（「Not tried yet」と表示）
- `url: ''` のままなら「Link coming soon」と表示されるので、壊れません
- `priceBand` … `'under25'` / `'25to50'` / `'over50'`（ショップで確認）
- 商品名・価格・成分は**確認できたものだけ**。分からないうちは `TODO` のままで OK
- 画像は**自分で撮った写真だけ**（`public/img/` に入れて `image: '/img/xxx.jpg'`）

リンクを差し替えると、診断結果・星座ページ・記事・Picks ページの全部に反映されます。

### 記事を書く

`posts/` に Markdown ファイルを置きます。先頭はこの形：

```
---
title: 記事タイトル
description: 検索結果に出る説明（140字くらい）
date: 2026-12-20
type: article        # article / weekly / monthly
signs: [aries, leo]  # 関連する星座（全部なら [all]）
draft: true          # true の間は公開されない
---
```

本文の中で使える特別な書き方：

- `{{product:elixir-1}}` … 商品カードを1枚出す（id は products.mjs の id）
- `{{category:sunscreen}}` … カテゴリの説明＋そのカテゴリの商品を出す
- `:::note` 〜 `:::` … 薄紫のメモ枠
- `[TODO: …]` … 黄色で目立つ（書き忘れ防止）。**公開前に全部消す**

サンプル記事3本は `draft: true` です。TODO を自分の言葉で埋めて `draft: false` にすると公開されます。

### 表現チェック

```
npm run check
```

「will cure」「removes wrinkles」などの断定表現や、TODO が残ったまま公開しようとしている記事を教えてくれます。

---

## 自動で動くもの

### Daily Beauty Horoscope（毎日自動）
ビルドのときに「その日の月の星座・月相・テーマ」を約2年分まとめて計算しておき、
ページを開いた人の日付に合わせて自動で切り替わります。**毎日の手作業はゼロ**です。
（記事を公開するたびに再ビルドされるので、2年分の範囲も自動で先に伸びます）

### 週・月の下書き（GitHub Actions）
- **毎週木曜**：翌週の「月の満ち欠けセルフケア」記事の下書き
- **毎月20日**：翌月の「星座別おすすめカテゴリ」記事の下書き

下書きは GitHub の **プルリクエスト（確認待ち）** として届きます。
読んで、TODO を埋めて、OK なら **Merge** → 公開。いらなければ **Close**。
手動で今すぐ作る：GitHub の Actions → Draft posts → Run workflow

必要な設定：GitHub の Settings → Secrets → `ANTHROPIC_API_KEY`
（Claude Console https://console.anthropic.com で作成）

手元でお試し（APIを使わない）：`npm run draft:weekly -- --mock`

### リンク切れチェック

```
npm run check-links
```

products.mjs の全リンクを開いてみて、✗ が付いたものを教えてくれます。
ショップによっては自動チェックを拒否する（403 など）ので、✗ のものはブラウザで実際に開いて確認してください。
目安：月に1回。

---

## 公開する（Cloudflare Pages）

1. GitHub にこのフォルダのリポジトリを作って push
2. Cloudflare → Workers & Pages → Create → Pages → GitHub と接続 → リポジトリを選ぶ
3. 設定
   - Build command: `npm run build`
   - Build output directory: `dist`
   - 環境変数 `NODE_VERSION` = `22`
4. 公開された URL（`https://xxxx.pages.dev`）を `site.config.mjs` の `url` に書いて push
5. Google Search Console にサイトを登録して、`/sitemap.xml` を送信

以後は GitHub に push（またはプルリクエストを Merge）するたびに自動で更新されます。

---

## アクセス解析（あとから）

`site.config.mjs` の `analytics` に1つ設定するだけで、全ページに入ります。
おすすめは **Plausible**（Cookie なし・カスタムイベントがそのまま使える）。

自動で記録されるイベント：

| イベント名 | 意味 |
|---|---|
| `quiz_complete` | 診断を最後まで回答（星座・悩み・予算つき。生年月日は送りません） |
| `result_view` | 結果ページの表示 |
| `daily_view` | Daily ページで日付を見た（今日・過去・未来） |
| `affiliate_click` | 商品リンクのクリック（商品id・ショップ・どのページか） |
| `share_click` | 結果のシェアボタン |

すべての商品リンクに `data-aff`（商品id）・`data-aff-partner`・`data-aff-placement` が付いています。

---

## 約束ごと（サイト全体）

- 生年月日は**ブラウザの中だけで計算**。送信・保存・URLへの記載なし
- 全記事の冒頭・診断結果・フッターにアフィリエイト開示
- 「This is for entertainment and self-reflection, not medical advice.」を表示
- 星座で肌質や病気を決めつけない／効果を断定しない
- 使っていない商品を「使った」と書かない

## 運用メモ

- アフィリエイト候補：Kokoro Japan、SmikieJapan、占星術サービス
  → 申請前に **公式の条件・支払い方法・最低支払額・ブログ掲載OKか** を確認
- 最初の記事は実際に使っている エリクシール／オルビス／マジョリカ マジョルカ から
- 見る数字：診断完了数、結果ページ閲覧数、リンククリック数、購入・登録数
- **30日でリンククリックがほぼ0なら、テーマか入口（診断の見せ方）を変える**

## サイト名の候補

1. **Tsuki Ritual**（いまの仮名）— 「月」。短くて覚えやすい
2. **Star & Sakura** — 星占い × 日本がひと目で伝わる
3. **Washi Moon Beauty** — 和紙と月明かりのやさしい雰囲気

変えるときは `site.config.mjs` の `title` を書き換えるだけです。

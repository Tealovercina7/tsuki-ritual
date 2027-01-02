# 週次運用（2027-01-01〜）

## 流れ
1. **毎週木曜 9:00（日本時間）** GitHub Actions `weekly.yml` が自動で動く
   - 先週のレポートへの返信から感想を取り込む → `data/impressions.json`（商品名が新しいものは `data/inbox.json`）
   - `data/queue.mjs` の「材料がそろった」候補から最大3本の下書き＋ピン3枚ずつを作る（確認待ちが6本以上なら追加しない）
   - 自動チェック（`scripts/qa.mjs`）：リンク切れ／商品名の表記ゆれ／開示漏れ／割引・最安・在庫・アメブロ・Tokyo Found断定／スマホ375pxのはみ出し
   - `preview` ブランチへpush → https://preview.tsuki-ritual.pages.dev （まとめ：/report/）
   - Issue「🌙 今週のプレビュー」を1件だけ作る（GitHubから本人にメールが届く）
2. 本人がメールに返信
   - 1行目が **公開OK** → `publish.yml` が preview を main にマージし、承認された下書きを公開（チェック不合格なら公開しない）
   - 「公開OK 1 3」→ 番号の記事だけ
   - 「商品名：感想」→ 翌週の実行で取り込み
3. 本番公開は「公開OK」のときだけ。それ以外で main を変えない。

## 正直ルール（自動化でも同じ）
- 一人称の体験は本人の感想（products.mjs の note / impressions.json）だけから。生成後に2回目のAIチェックで裏付けのない文を探し、見つかった記事は `review:` が付いて公開されない。
- Tokyo Found はトップページ行きの1リンク。特定商品が買えると書かない（qaで検出）。
- アメブロへのリンク・言及は禁止（qaで検出）。

## Claude側の作業（本人には聞かない）
- `data/inbox.json` の新しい商品：正式名を調べて `data/products.mjs` に `draft: true` で登録し、`data/queue.mjs` に候補を追加
- `review:` が付いた下書きの修正
- 手で動かす：`node scripts/weekly.mjs status`（キュー確認）／`node src/build.mjs --preview && node scripts/qa.mjs`

## 必要な設定
- `ANTHROPIC_API_KEY` は設定しない（本人の判断 2027-01-01）。週次の自動処理はチェックと週次メールだけ。下書き・感想の取り込み（英訳）は Claude Code を開いたときに行う（返信は data/inbox.json に原文のまま保存される）。

## Awinのリンクを受け取ったら（YesStyle / Stylevana）
1. `node scripts/add-link.mjs <商品ID> <yesstyle|stylevana> "<リンク>"` → `data/links.json` に保存（行き先が違うショップ・トップページなら止まる）
2. 表示された商品ページを開き、商品名・色・容量が `data/products.mjs` と同じか確認（違えば載せない）
3. build → qa → preview へpush → 本人の公開OK後に main へ
- Awinリンクは自動アクセスしない（クリックとして記録されるため）。短縮でない長いリンクをもらう。
- 承認されたら規約（Pinterest・画像・禁止事項）をAwinの各プログラムページで確認し、`PARTNERS` の status を更新。

## ピン投稿キット
`node scripts/pin-kit.mjs <開始日> "<出力フォルダ>" <slug=ボード名> …` → 番号つき画像＋コピーボタン付きの投稿ページ

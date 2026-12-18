# ブログ自動公開の仕様

毎日2記事を番号順に公開する定期実行タスク（「Sane Design ブログ自動公開」）が参照する仕様書。

## 記事データ
`blog-queue.tsv` に `NUM|SLUG|TITLE|DESCRIPTION|CATEGORY|TAGS` 形式で全記事を定義。
`#` 始まりはコメント。記事を増やすときはこのファイルに追記する。

## 記事のルール
- 本文 3000〜5000文字、会話調、起承転結構成
- ファイル名は `src/content/blog/{SLUG}.md`
- frontmatter: `title` / `description` / `pubDate`（実行日のJST日付）/ `heroImage` / `tags`
- `tags` は TSV の TAGS をそのまま配列にする
- `heroImage` は `public/assets/blog/` に記事番号 NUM で始まる
  `.webp` が実在する場合のみ `/assets/blog/{filename}`。無ければ空文字列 `''`
- 画像拡張子は `.webp` のみ（`.png` は使わない）

## 公開手順
1. `./next-posts.sh` を実行。未マージの `draft/*` があれば**まずそれを main に取り込む**（下記）。
2. 出力された次の2件を `blog-queue.tsv` から引き、記事を書く。
3. 1記事ずつ commit（`add blog post #{NUM}: {TITLE}`）。
4. `git fetch --depth=50 origin main && git rebase origin/main`
5. `git -c push.negotiate=true push origin main`
   ※ `push.negotiate=true` は必須。浅いクローンからの push が HTTP 413 で弾かれるのを防ぐ。
6. 失敗したら 4→5 をもう一度だけ。それでも駄目なら
   `git checkout -b draft/{SLUG}` → push し、失敗理由を報告する。

## 退避ブランチの回収
前回の実行が push に失敗していると `draft/*` が残る。記事は書けているので捨てずに取り込む:
```
git fetch --depth=5 origin <draft branch>
git checkout -B main origin/main && git merge --ff-only FETCH_HEAD
git -c push.negotiate=true push origin main
# 退避ブランチの削除はセッションのgitポリシーで拒否される（403）。放置してよい。
```

## デプロイ / SNS
`main` への push で Cloudflare Pages が本番（https://sane-design.net）へ自動デプロイ。
`sns-autopost.yml` が X・Instagram へ自動投稿するので、追加のAPI呼び出しは不要。

#!/bin/sh
# 次に公開すべき記事2件と、未回収の退避ブランチを表示する
set -e
cd "$(dirname "$0")"
git fetch --depth=50 -q origin main
last=$(git ls-tree --name-only origin/main src/content/blog/ \
  | sed 's|.*/||; s|-.*||' | grep -E '^[0-9]+$' | sort -n | tail -1)
echo "last published number: $last"
echo "--- next 2 ---"
awk -F'|' -v l="$last" '!/^#/ && $1+0 > l' blog-queue.tsv | sort -t'|' -k1,1n | head -2
echo "--- unmerged draft branches (must be merged first) ---"
git ls-remote --heads origin 'refs/heads/draft/*' | while read sha ref; do
  br=${ref#refs/heads/}
  git fetch --depth=5 -q origin "$br" 2>/dev/null || continue
  git merge-base --is-ancestor "$sha" origin/main 2>/dev/null || echo "$br"
done
echo "(none above = OK)"

// 記事本文の内部リンクを正規URL（末尾スラッシュ付き）にそろえる remark プラグイン。
// 例: /blog/123-foo → /blog/123-foo/ 、/blog/123-foo#h2 → /blog/123-foo/#h2
// サイトは build.format: 'directory' で /blog/{slug}/ が正規URL。
// スラッシュなしURLはリダイレクト経由になり、Search Console に別URLとして出るのを防ぐ。
const PREFIXES = ['/blog/', '/works/', '/services/'];

function fix(url) {
  if (typeof url !== 'string' || !PREFIXES.some((p) => url.startsWith(p))) return url;
  const m = url.match(/^([^?#]*)([?#].*)?$/);
  if (!m) return url;
  let path = m[1];
  const rest = m[2] ?? '';
  const last = path.split('/').pop() ?? '';
  if (path.endsWith('/') || last.includes('.')) return url; // 既に正規 or ファイル
  return `${path}/${rest}`;
}

function walk(node) {
  if ((node.type === 'link' || node.type === 'definition') && node.url) node.url = fix(node.url);
  if (node.children) node.children.forEach(walk);
}

export default function remarkInternalTrailingSlash() {
  return (tree) => walk(tree);
}

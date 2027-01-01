// Publishes the drafts she approved in the weekly issue (run by .github/workflows/publish.yml).
//   node scripts/publish.mjs <issue-body-file> <comment-file>
// Only a comment whose FIRST line starts with "公開OK" counts. "公開OK" = every draft listed in the issue,
// "公開OK 1 3" = only those numbers. Drafts still marked `review:` (unsupported claims) are never published.
import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';

const [bodyFile, commentFile] = process.argv.slice(2);
const body = fs.readFileSync(bodyFile, 'utf8');
const first = fs.readFileSync(commentFile, 'utf8').replace(/\r/g, '').trim().split('\n')[0].normalize('NFKC');
const m = first.match(/^\s*公開\s*OK\b(.*)$/i);
const out = { approved: [], skipped: [], published: [] };
if (m) {
  const listed = (body.match(/<!-- weekly-drafts: ([^>]*) -->/)?.[1] || '').split(',').map((s) => s.trim()).filter(Boolean);
  const nums = [...m[1].matchAll(/\d+/g)].map((x) => Number(x[0]));
  out.approved = nums.length ? nums.map((n) => listed[n - 1]).filter(Boolean) : listed;
  const today = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
  for (const f of fs.readdirSync('posts').filter((x) => x.endsWith('.md'))) {
    const file = path.join('posts', f);
    const { data, content } = matter.read(file);
    const slug = data.slug || f.replace(/\.md$/, '').replace(/^\d{4}-\d{2}-\d{2}-/, '');
    if (!out.approved.includes(slug) || !data.draft) continue;
    if (data.review?.length) { out.skipped.push(`${slug}（要確認の箇所あり）`); continue; }
    data.draft = false;
    data.date = today;
    fs.writeFileSync(file, matter.stringify(content, data));
    out.published.push({ slug, title: data.title });
  }
}
fs.mkdirSync('.weekly', { recursive: true });
fs.writeFileSync('.weekly/publish.json', JSON.stringify(out, null, 2));
console.log(JSON.stringify(out, null, 2));

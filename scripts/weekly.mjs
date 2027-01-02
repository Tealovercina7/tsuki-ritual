// Weekly automation for Tsuki Ritual (run by .github/workflows/weekly.yml, or by hand).
//   node scripts/weekly.mjs ingest   → her replies on last week's issue (.weekly/comments.json) → impressions
//   node scripts/weekly.mjs draft    → up to 3 READY queue items → draft posts + Pinterest pins (needs ANTHROPIC_API_KEY)
//   node scripts/weekly.mjs report   → notes/weekly/<date>.md, notes/weekly/latest.json (/report/ on preview), .weekly/issue.md
//   node scripts/weekly.mjs analytics → last 7 days from Cloudflare Web Analytics (CF_API_TOKEN + CF_ACCOUNT_ID) → .weekly/analytics.json
//   node scripts/weekly.mjs status   → print the queue
// Nothing here publishes. Drafts are draft: true; the public site only changes when she replies "公開OK" (publish.yml).
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import matter from 'gray-matter';
import { QUEUE } from '../data/queue.mjs';
import { PRODUCTS } from '../data/products.mjs';
import { askJson, MOCK, REVIEW_SCHEMA, REVIEW_SYSTEM, VERIFY_SCHEMA } from './claude.mjs';
import { findIssues } from './compliance.mjs';
import { renderPins } from './pins.mjs';

const SITE = 'https://tsuki-ritual.pages.dev';
const PREVIEW = 'https://preview.tsuki-ritual.pages.dev';
const OWNER = 'Tealovercina7';
const MAX_NEW = 3; // drafts per week
const MAX_PENDING = 6; // stop adding drafts while this many are waiting for her OK
const today = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10); // Japan date
const RUN = '.weekly/run.json';
fs.mkdirSync('.weekly', { recursive: true });
const run = fs.existsSync(RUN) ? JSON.parse(fs.readFileSync(RUN, 'utf8')) : {};
const saveRun = () => fs.writeFileSync(RUN, JSON.stringify(run, null, 2));
const readJson = (f, d) => (fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : d);
const impressions = readJson('data/impressions.json', {});

const posts = () => fs.readdirSync('posts').filter((f) => f.endsWith('.md')).map((f) => ({ f, ...matter.read(path.join('posts', f)) }));
const byId = (id) => PRODUCTS.find((p) => p.id === id);
const productName = (p) => `${p.brand} ${p.name}`;

export function queueStatus() {
  const all = posts();
  return QUEUE.map((q) => {
    const post = all.find((p) => p.data.queue === q.id);
    const missingProducts = q.products.filter((id) => !byId(id));
    const noImpression = q.products.map(byId).filter((p) => p && (!p.tried || !p.note));
    const needImpression = q.needs.filter((n) => n.kind === 'impression' && !impressions[`need:${n.ja}`]);
    const needResearch = [...q.needs.filter((n) => n.kind === 'research' || (n.kind === 'impression' && impressions[`need:${n.ja}`])), ...missingProducts.map((id) => ({ en: id }))];
    const status = post ? (post.data.draft ? 'drafted' : 'published') : !q.products.length || noImpression.length || q.needs.length || missingProducts.length ? 'waiting' : 'ready';
    return { ...q, status, post, noImpression, needImpression, needResearch };
  });
}

// ---------------------------------------------------------------- ingest her replies
async function ingest() {
  const comments = readJson('.weekly/comments.json', []);
  const text = comments.map((c) => c.body.split('\n').filter((l) => !/^\s*公開\s*(OK|ＯＫ|ok)/i.test(l) && !/^>/.test(l)).join('\n').trim()).filter(Boolean).join('\n---\n');
  run.ingest = { received: 0, products: [], needs: [], inbox: [] };
  if (!text) return saveRun();
  if (MOCK) {
    const inbox = readJson('data/inbox.json', []);
    inbox.push({ date: today, raw: text });
    fs.writeFileSync('data/inbox.json', JSON.stringify(inbox, null, 2));
    run.ingest.inbox.push('（APIキー未設定のため原文のまま保存）');
    return saveRun();
  }
  const known = PRODUCTS.filter((p) => p.tried).map((p) => `- ${p.id}: ${productName(p)} (current note: ${p.note ? 'yes' : 'EMPTY'})`).join('\n');
  const needs = QUEUE.flatMap((q) => q.needs.filter((n) => n.kind === 'impression')).map((n) => `- ${n.ja} (${n.en})`).join('\n');
  const schema = {
    type: 'object',
    properties: {
      impressions: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            match: { type: 'string', enum: ['product', 'need', 'new'] },
            product_id: { type: 'string', description: 'when match = product' },
            need_ja: { type: 'string', description: 'exact Japanese name from the list, when match = need' },
            name_ja: { type: 'string', description: 'product name as she wrote it' },
            ja: { type: 'string', description: 'her impression, exactly as written' },
            en: { type: 'string', description: 'faithful first-person English translation. Add nothing.' },
          },
          required: ['match', 'product_id', 'need_ja', 'name_ja', 'ja', 'en'],
          additionalProperties: false,
        },
      },
    },
    required: ['impressions'],
    additionalProperties: false,
  };
  const res = await askJson(`The site owner replied in Japanese with impressions of beauty products she has used. Extract each product + impression.
Match to a known product id if it is clearly the same product, else to a "waiting" name, else "new". Ignore text that is not a product impression (greetings, publish approvals, edit requests).
Translate faithfully into short natural first-person English. Do not add any detail she did not write. Use "" for fields that do not apply.

# Known products
${known}

# Waiting for her impression
${needs}

# Her replies
${text}`, schema, { system: 'You extract and faithfully translate product impressions. Never invent details.' });
  const inbox = readJson('data/inbox.json', []);
  for (const i of res.impressions) {
    run.ingest.received++;
    if (i.match === 'product' && byId(i.product_id)) { impressions[i.product_id] = { ja: i.ja, en: i.en, date: today }; run.ingest.products.push(i.name_ja); }
    else if (i.match === 'need' && i.need_ja) { impressions[`need:${i.need_ja}`] = { ja: i.ja, en: i.en, date: today }; run.ingest.needs.push(i.need_ja); }
    else { inbox.push({ date: today, name_ja: i.name_ja, ja: i.ja, en: i.en }); run.ingest.inbox.push(i.name_ja); }
  }
  fs.writeFileSync('data/impressions.json', JSON.stringify(impressions, null, 2) + '\n');
  fs.writeFileSync('data/inbox.json', JSON.stringify(inbox, null, 2) + '\n');
  saveRun();
}

// ---------------------------------------------------------------- pins
export function writePins(slug, title, pins) {
  const dir = path.join('notes/pins', slug);
  fs.mkdirSync(dir, { recursive: true });
  const withLinks = pins.slice(0, 3).map((p, i) => {
    // Disclosure goes before the hashtags
    const desc = /affiliate/i.test(p.description) ? p.description : p.description.replace(/(\s#|$)/, ' This post contains affiliate links.$1');
    return { ...p, description: desc, link: `${SITE}/blog/${slug}/?utm_source=pinterest&utm_medium=social&utm_campaign=${slug}-${i + 1}`, image: `pin-${i + 1}.png` };
  });
  fs.writeFileSync(path.join(dir, 'pins.json'), JSON.stringify({ post: title, slug, pins: withLinks }, null, 2) + '\n');
  fs.writeFileSync(path.join(dir, 'pins.md'), `# Pinterest pins — ${title}\n\n⚠ 記事の公開後に投稿する（公開前はリンク先が404）。画像は文字だけのデザイン（ブランド画像は不使用）。\n\n${withLinks.map((p, i) => `## Pin ${i + 1} — ${p.image}\n- Title: ${p.title}\n- Description: ${p.description}\n- Link: ${p.link}\n`).join('\n')}`);
  renderPins(slug);
}

// ---------------------------------------------------------------- draft
async function draft() {
  run.newDrafts = [];
  const qs = queueStatus();
  const pending = posts().filter((p) => p.data.draft).length;
  const ready = qs.filter((q) => q.status === 'ready');
  if (MOCK) { run.draftNote = '新しい下書きは、Claudeを開いたときにまとめて作成します（自動作成はオフ）'; return saveRun(); }
  if (pending >= MAX_PENDING) { run.draftNote = `確認待ちの下書きが${pending}本あるため、今週は追加なし`; return saveRun(); }
  for (const q of ready.slice(0, Math.min(MAX_NEW, MAX_PENDING - pending))) {
    const prods = q.products.map(byId);
    const facts = prods.map((p) => `- {{product:${p.id}}} ${productName(p)} — category: ${p.category}${p.sample ? ' (free sample only)' : ''}\n  her impression: "${p.note}"`).join('\n');
    const a = await askJson(`Write a product-review post for this idea.
Working title: ${q.title}
Angle: ${q.angle}
Zodiac signs for the fun closing section: ${(q.signs || []).join(', ')}

# Products (use each shortcode once)
${facts}

Also give 3 Pinterest pin ideas for the post (text-only pins).`, REVIEW_SCHEMA, { system: REVIEW_SYSTEM });
    const check = await askJson(`Her impressions (the only allowed source of first-person experience):
${facts}

Article:
${a.body}

List every sentence where the writer claims a personal experience, feeling, habit, result, price or purchase that the impressions above do NOT support. Empty list if none.`, VERIFY_SCHEMA, { system: 'You are a strict fact checker for an honest review blog.' });
    const slug = a.slug.toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 70);
    const body = a.body.replace(/^\{\{product:([\w-]+)\}\}\s*$/gm, (m, id) => (q.products.includes(id) ? m : ''));
    const flagged = [...check.unsupported.map((u) => `unsupported: "${u.sentence}"`), ...findIssues(body).map((i) => `wording: "${i.text}"`)];
    const front = { title: a.title, slug, description: a.description, date: today, type: 'article', signs: q.signs || [], draft: true, queue: q.id };
    if (flagged.length) front.review = flagged;
    fs.writeFileSync(path.join('posts', `${today}-${slug}.md`), matter.stringify(`\n${body.trim()}\n`, front));
    writePins(slug, a.title, a.pins);
    run.newDrafts.push({ slug, title: a.title, flagged });
    console.log(`drafted ${slug}${flagged.length ? ` (${flagged.length} flagged)` : ''}`);
  }
  if (!ready.length) run.draftNote = '材料がそろった記事候補がないため、今週は追加なし';
  saveRun();
}

// ---------------------------------------------------------------- analytics (Cloudflare Web Analytics, GraphQL)
// Page views per path for the public host, last 7 days. Tokyo Found clicks = views of /count/tokyo-found/<placement>/.
async function analytics() {
  const token = process.env.CF_API_TOKEN, account = process.env.CF_ACCOUNT_ID;
  const out = { ok: false, note: '', total: 0, pages: [], tokyoFound: { total: 0, byPlacement: [] }, shop: [] };
  if (!token || !account) { out.note = 'アクセス解析の設定待ち（Cloudflareのトークン未登録）'; fs.writeFileSync('.weekly/analytics.json', JSON.stringify(out, null, 2)); return; }
  const end = new Date(), start = new Date(end.getTime() - 7 * 864e5);
  const query = `query ($account: string!, $start: Time!, $end: Time!) {
  viewer { accounts(filter: { accountTag: $account }) {
    rumPageloadEventsAdaptiveGroups(limit: 5000, filter: { datetime_geq: $start, datetime_lt: $end }) {
      count
      dimensions { requestHost requestPath }
    } } } }`;
  try {
    const res = await fetch('https://api.cloudflare.com/client/v4/graphql', {
      method: 'POST',
      headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
      body: JSON.stringify({ query, variables: { account, start: start.toISOString(), end: end.toISOString() } }),
      signal: AbortSignal.timeout(30000),
    });
    const j = await res.json();
    if (j.errors?.length) throw new Error(j.errors.map((e) => e.message).join('; '));
    const rows = (j.data?.viewer?.accounts?.[0]?.rumPageloadEventsAdaptiveGroups || []).filter((r) => r.dimensions.requestHost === new URL(SITE).host);
    const sum = new Map();
    for (const r of rows) sum.set(r.dimensions.requestPath, (sum.get(r.dimensions.requestPath) || 0) + r.count);
    const pages = [...sum].filter(([p]) => !p.startsWith('/count/')).sort((a, b) => b[1] - a[1]);
    const tf = [...sum].filter(([p]) => p.startsWith('/count/tokyo-found/')).map(([p, n]) => [p.replace('/count/tokyo-found/', '').replace(/\/$/, ''), n]).sort((a, b) => b[1] - a[1]);
    Object.assign(out, { ok: true, total: pages.reduce((a, [, n]) => a + n, 0), pages: pages.slice(0, 10), tokyoFound: { total: tf.reduce((a, [, n]) => a + n, 0), byPlacement: tf }, shop: [...sum].filter(([p]) => p.startsWith('/count/shop/')).map(([p, n]) => [p.replace('/count/shop/', '').replace(/\/$/, ''), n]).sort((a, b) => b[1] - a[1]) });
  } catch (e) {
    out.note = `アクセス数を取得できませんでした（${e.message.slice(0, 120)}）`;
  }
  fs.writeFileSync('.weekly/analytics.json', JSON.stringify(out, null, 2));
  console.log(JSON.stringify(out, null, 2));
}

// ---------------------------------------------------------------- report
function report() {
  const qa = readJson('.weekly/qa.json', { checks: [] });
  const newSlugs = new Set((run.newDrafts || []).map((d) => d.slug).concat(run.extraNew || []));
  const drafts = posts().filter((p) => p.data.draft).sort((a, b) => new Date(b.data.date) - new Date(a.data.date))
    .map((p) => ({ slug: p.data.slug || p.f.replace(/\.md$/, '').replace(/^\d{4}-\d{2}-\d{2}-/, ''), title: p.data.title, isNew: false, note: p.data.review?.length ? '要確認の箇所あり（こちらで直してから再提出します）' : '' }))
    .map((d) => ({ ...d, isNew: newSlugs.has(d.slug) }));
  const qs = queueStatus();
  const missing = [...new Set([
    ...PRODUCTS.filter((p) => p.tried && !p.note).map((p) => (p.ja || productName(p))),
    ...qs.flatMap((q) => q.needImpression.map((n) => n.ja)),
  ])];
  let alsoGoesLive = [];
  try {
    execSync('git fetch -q origin main', { stdio: 'ignore' });
    const mainBuild = execSync('git show origin/main:src/build.mjs', { encoding: 'utf8' });
    if (!mainBuild.includes('tokyofound.com')) alsoGoesLive.push('Tokyo Foundのリンク枠（トップ・記事末尾・フッター）');
    else if (execSync('git diff --stat origin/main HEAD -- src public data/categories.mjs', { encoding: 'utf8' }).trim()) alsoGoesLive.push('サイトの仕組み・見た目の小さな更新');
  } catch { /* offline */ }
  const pins = drafts.filter((d) => fs.existsSync(`notes/pins/${d.slug}/pins.json`)).map((d) => ({ post: d.title, slug: d.slug, count: JSON.parse(fs.readFileSync(`notes/pins/${d.slug}/pins.json`, 'utf8')).pins.length }));
  const checks = qa.checks.map((c) => ({ label: c.label, ok: c.ok, detail: c.ok ? '' : c.detail }));
  const an = readJson('.weekly/analytics.json', { ok: false, note: 'アクセス解析の設定待ち' });
  const place = (p) => (p === 'home' ? 'トップ' : p === 'footer' ? 'フッター' : p.startsWith('post-') ? `記事末尾（${p.slice(5)}）` : p);
  const stats = an.ok
    ? [`見られた回数（7日間）：${an.total}回`, ...an.pages.map(([p, n]) => `  ${p} … ${n}回`), `Tokyo Foundリンクが押された回数：${an.tokyoFound.total}回`, ...an.tokyoFound.byPlacement.map(([p, n]) => `  ${place(p)} … ${n}回`), ...(an.shop?.length ? [`商品ボタンが押された回数：${an.shop.reduce((a, [, n]) => a + n, 0)}回`, ...an.shop.map(([p, n]) => `  ${p} … ${n}回`)] : [])]
    : [an.note];
  const data = { date: today, stats, drafts, missing, checks, pins, alsoGoesLive, draftNote: run.draftNote || '', ingest: run.ingest || null };
  fs.mkdirSync('notes/weekly', { recursive: true });
  fs.writeFileSync('notes/weekly/latest.json', JSON.stringify(data, null, 2) + '\n');

  const issue = `@${OWNER} 今週のプレビューです 🌙

**プレビュー：** ${PREVIEW}/ （まとめ：${PREVIEW}/report/）

### 1. 公開してよいか
${drafts.length ? drafts.map((d, i) => `${i + 1}. [${d.title}](${PREVIEW}/blog/${d.slug}/)${d.isNew ? ' 🆕' : ''}${d.note ? ` — ${d.note}` : ''}`).join('\n') : '今週の下書きはありません。'}
${data.draftNote ? `\n（${data.draftNote}）\n` : ''}${alsoGoesLive.length ? `\n公開OKのとき一緒に本番に出るもの：${alsoGoesLive.join('、')}\n` : ''}
➡ 全部OKなら、このメールに **公開OK** とだけ返信してください。一部だけなら「公開OK 1 3」のように番号を。直したい所はそのまま書いてください（公開はしません）。

### 2. 感想が足りない商品（使った物だけ・ひとことでOK）
${missing.length ? missing.map((m) => `- ${m}`).join('\n') : 'なし'}

➡ 「商品名：感想」の形で返信してください。新しく使ったコスメも同じ形でどうぞ。
${run.ingest?.received ? `\n先週いただいた感想 ${run.ingest.received}件を受け取りました（${[...run.ingest.products, ...run.ingest.needs, ...run.ingest.inbox].join('、')}）。\n` : ''}
### 3. 先週のアクセス
${stats.map((l) => (l.startsWith('  ') ? `  - ${l.trim()}` : `- ${l}`)).join('\n')}

<details><summary>自動チェック</summary>

${checks.map((c) => `- ${c.ok ? '✓' : '⚠'} ${c.label}${c.detail ? `：${c.detail}` : ''}`).join('\n')}
${pins.length ? `\nPinterestピン（記事の公開後に投稿）：${pins.map((p) => `${p.post} ${p.count}枚`).join(' / ')}` : ''}
</details>

<!-- weekly-drafts: ${drafts.map((d) => d.slug).join(',')} -->
`;
  fs.writeFileSync('.weekly/issue.md', issue);
  fs.writeFileSync(`notes/weekly/${today}.md`, issue.replace(/^@\S+ /, ''));
  console.log(issue);
}

const cmd = process.argv[2];
if (cmd === 'ingest') await ingest();
else if (cmd === 'draft') await draft();
else if (cmd === 'report') report();
else if (cmd === 'analytics') await analytics();
else if (cmd === 'status') for (const q of queueStatus()) console.log(`${q.status.padEnd(9)} ${q.id}${q.needImpression.length ? `  感想待ち: ${q.needImpression.map((n) => n.ja).join(', ')}` : ''}${q.noImpression.length ? `  感想なし: ${q.noImpression.map((p) => p.id).join(', ')}` : ''}${q.needResearch.length ? `  調査: ${q.needResearch.map((n) => n.en).join(', ')}` : ''}`);
else if (cmd) { console.error('unknown command'); process.exitCode = 1; }

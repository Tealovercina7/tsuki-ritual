// Automatic checks for the weekly preview and before publishing. Run after a build:
//   node src/build.mjs --preview && node scripts/qa.mjs          (writes .weekly/qa.json)
//   node scripts/qa.mjs --strict   → exit code 1 if any check fails (used by the publish workflow)
//   --offline                      → skip fetching shop links
// Checks: links · product-name spelling · affiliate disclosure · banned claims / Ameblo · mobile overflow (375px)
import fs from 'node:fs';
import path from 'node:path';
import { spawn, execFileSync } from 'node:child_process';
import matter from 'gray-matter';
import { PRODUCTS } from '../data/products.mjs';
import { isAwin, inspectAwin } from './awin.mjs';
import { browserPath, HEADLESS } from './browser.mjs';

const DIST = 'dist';
const OFFLINE = process.argv.includes('--offline');
const TOKYO_FOUND_URL = 'https://www.tokyofound.com/r/UUABZ3JH';
const checks = [];
const add = (id, label, items, warnOnly = false) => checks.push({ id, label, ok: items.length === 0, warnOnly, detail: items.slice(0, 8).join(' / '), items });

// ---------------------------------------------------------------- inputs
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
const pages = walk(DIST).filter((f) => f.endsWith('.html')).map((f) => ({ file: f, url: '/' + path.relative(DIST, f).replace(/\\/g, '/').replace(/index\.html$/, ''), html: fs.readFileSync(f, 'utf8') }));
const posts = fs.readdirSync('posts').filter((f) => f.endsWith('.md')).map((f) => ({ f, ...matter.read(path.join('posts', f)) }));
const pinFiles = fs.existsSync('notes/pins') ? walk('notes/pins').filter((f) => f.endsWith('pins.json')) : [];
const pins = pinFiles.flatMap((f) => JSON.parse(fs.readFileSync(f, 'utf8')).pins.map((p) => ({ ...p, f })));
const texts = [...posts.map((p) => ({ where: p.f, text: `${p.data.title}\n${p.data.description || ''}\n${p.content}` })), ...pins.map((p) => ({ where: `${p.f} "${p.title}"`, text: `${p.title}\n${p.description}\n${p.headline}\n${p.sub}\n${(p.items || []).map((i) => i.t + ' ' + i.s).join('\n')}` }))];

// ---------------------------------------------------------------- 1. links
const broken = [];
for (const pg of pages) {
  for (const [, href] of pg.html.matchAll(/href="(\/[^"#?]*)/g)) {
    const target = path.join(DIST, href);
    const ok = fs.existsSync(target) && (fs.statSync(target).isFile() || fs.existsSync(path.join(target, 'index.html')));
    if (!ok) broken.push(`${pg.url} → ${href}`);
  }
  for (const [, href] of pg.html.matchAll(/href="(https:\/\/www\.tokyofound\.com[^"]*)"/g)) if (href !== TOKYO_FOUND_URL) broken.push(`${pg.url}: Tokyo Found link is not the partner link (${href})`);
}
const external = [['Tokyo Found', TOKYO_FOUND_URL], ...PRODUCTS.flatMap((p) => p.links.filter((l) => !isAwin(l.url)).map((l) => [p.id, l.url]))];
// Awin links are only inspected, never fetched (a fetch would be recorded as a click).
for (const p of PRODUCTS) for (const l of p.links) if (isAwin(l.url)) { const r = inspectAwin(l.partner, l.url); if (!r.ok) broken.push(`${p.id} / ${l.partner}: ${r.error}`); }
const manual = [];
if (!OFFLINE) {
  for (const [id, url] of external) {
    try {
      const res = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(15000), headers: { 'user-agent': 'Mozilla/5.0 (link check)' } });
      if (res.status === 403 || res.status === 429) manual.push(`${id} (${res.status})`);
      else if (!res.ok) broken.push(`${id}: ${res.status} ${url}`);
    } catch (e) {
      broken.push(`${id}: ${e.name === 'TimeoutError' ? 'timed out' : e.message}`);
    }
  }
}
add('links', 'リンク切れ', [...new Set(broken)]);
if (manual.length) add('links-manual', 'ショップが自動チェックを拒否（手で開いて確認）', manual, true);

// ---------------------------------------------------------------- 2. product-name spelling
// Canonical spellings come from data/products.mjs. Any other capitalisation/spacing is flagged.
const canon = new Map();
for (const p of PRODUCTS) for (const w of p.brand.split(/\s+/)) if (w.replace(/[^A-Za-zÀ-ÿ]/g, '').length >= 4) canon.set(w, w);
canon.set('LOVECHROME', 'LOVECHROME'); canon.set('DECORTÉ', 'DECORTÉ'); canon.set('Tokyo Found', 'Tokyo Found');
const loose = (w) => w.split('').map((c) => (c === 'É' ? '[ÉE]' : c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))).join('[\\s-]?');
const variants = [];
for (const { where, text } of texts) {
  const clean = text.normalize('NFC').replace(/\{\{[^}]+\}\}/g, '').replace(/#[\w-]+/g, ''); // hashtags are lowercase on purpose
  for (const w of canon.keys()) {
    const re = new RegExp(`(?<![A-Za-z])${loose(w)}(?![A-Za-z])`, 'gi');
    for (const m of clean.matchAll(re)) if (m[0] !== w) variants.push(`${where}: "${m[0]}" → ${w}`);
  }
}
for (const p of posts) for (const [, id] of p.content.matchAll(/\{\{product:([\w-]+)\}\}/g)) {
  const prod = PRODUCTS.find((x) => x.id === id);
  if (!prod) variants.push(`${p.f}: unknown product id ${id}`);
  else if (!prod.tried) variants.push(`${p.f}: ${id} is "Not tried yet" — make sure the text does not say she uses it`);
}
add('names', '商品名の表記ゆれ', [...new Set(variants)]);

// ---------------------------------------------------------------- 3. disclosure
const missingDisc = [];
for (const pg of pages) {
  const hasAff = /rel="[^"]*sponsored/.test(pg.html) || /data-aff=/.test(pg.html);
  if (hasAff && !/affiliate/i.test(pg.html.replace(/<[^>]+>/g, ' ')) ) missingDisc.push(pg.url);
  for (const box of pg.html.match(/<aside class="tf-box"[\s\S]*?<\/aside>/g) || []) if (!/Affiliate link/.test(box) || !/commission/.test(box)) missingDisc.push(`${pg.url} (Tokyo Found box)`);
  if (/class="tf-foot"/.test(pg.html) && !/class="tf-foot"[\s\S]*?affiliate link/.test(pg.html)) missingDisc.push(`${pg.url} (footer Tokyo Found link)`);
  if (/class="btn btn-shop"[^>]*href=/.test(pg.html) && !/class="disclosure-(box|inline)"/.test(pg.html)) missingDisc.push(`${pg.url} (shop buttons without disclosure box)`);
}
for (const p of pins) if (!/affiliate/i.test(p.description)) missingDisc.push(`${p.f}: pin "${p.title}" description has no affiliate note`);
add('disclosure', 'アフィリエイト開示', missingDisc);

// ---------------------------------------------------------------- 4. banned claims / Ameblo
const BANNED = [
  [/\b(discount(ed)?|cheapest|lowest price|best price|on sale|in stock|% ?off|coupon|promo code|free shipping)\b/i, '割引・最安・在庫の断定'],
  [/\b(available|sold|buy (it|this|them)|get (it|this|them)|find (it|this|them))\b[^.\n]{0,40}\b(at|on|from) Tokyo Found\b/i, 'Tokyo Foundで特定商品が買えるという断定'],
  [/\bTokyo Found (has|sells|carries|stocks)\b/i, 'Tokyo Foundで特定商品が買えるという断定'],
  [/ameblo|アメブロ|ameba/i, 'アメブロへの言及'],
];
const claims = [];
for (const { where, text } of texts) for (const [re, why] of BANNED) { const m = text.match(re); if (m) claims.push(`${where}: "${m[0]}" (${why})`); }
for (const pg of pages) if (pg.url !== '/report/' && /ameblo|アメブロ|ameba\.jp/i.test(pg.html)) claims.push(`${pg.url}: アメブロへの言及`);
add('claims', '割引・最安・在庫・アメブロ', claims);

// ---------------------------------------------------------------- 5. mobile overflow (375px)
const browser = browserPath();
if (!browser) add('mobile', 'スマホ表示のはみ出し（ブラウザが見つからず未チェック）', ['skipped'], true);
else {
  const PORT = 4399;
  const server = spawn(process.execPath, ['scripts/serve.mjs'], { env: { ...process.env, PORT: String(PORT) }, stdio: 'ignore' });
  await new Promise((r) => setTimeout(r, 1200));
  const urls = pages.map((p) => p.url).filter((u) => !u.includes('404') && !u.startsWith('/_') && !u.startsWith('/count/'));
  const harness = `<!doctype html><body style="margin:0"><pre id="out">pending</pre><script>
const urls=${JSON.stringify(urls)};const res={};let done=0;
urls.forEach(u=>{const f=document.createElement('iframe');f.style.cssText='width:375px;height:800px;border:0;display:block';f.src=u;
f.onload=()=>setTimeout(()=>{try{const d=f.contentDocument,e=d.documentElement,w=e.clientWidth;
const bad=e.scrollWidth>w+1?[...d.querySelectorAll('body *')].filter(x=>x.getBoundingClientRect().right>w+1).slice(0,3).map(x=>x.tagName.toLowerCase()+(x.className&&typeof x.className==='string'?'.'+x.className.split(' ')[0]:'')):[];
res[u]=bad.length?bad:(e.scrollWidth>w+1?['(page)']:[]);}catch(err){res[u]=['error '+err.message]}
if(++done===urls.length)document.getElementById('out').textContent=JSON.stringify(res);},300);document.body.appendChild(f);});
</script></body>`;
  fs.writeFileSync(path.join(DIST, '_qa-mobile.html'), harness);
  let out = '';
  try {
    out = execFileSync(browser, [...HEADLESS, '--virtual-time-budget=30000', '--window-size=420,900', '--dump-dom', `http://localhost:${PORT}/_qa-mobile.html`], { encoding: 'utf8', maxBuffer: 50e6, timeout: 120000, stdio: ['ignore', 'pipe', 'ignore'] });
  } finally {
    server.kill();
    fs.rmSync(path.join(DIST, '_qa-mobile.html'), { force: true });
  }
  const m = out.match(/<pre id="out">([\s\S]*?)<\/pre>/);
  let res = null;
  try { res = JSON.parse(m[1].replace(/&quot;/g, '"').replace(/&amp;/g, '&')); } catch { /* not finished */ }
  if (!res) add('mobile', 'スマホ表示のはみ出し（チェック未完了）', ['the check did not finish'], true);
  else add('mobile', `スマホ表示のはみ出し（${Object.keys(res).length}ページ, 幅375px）`, Object.entries(res).filter(([, v]) => v.length).map(([u, v]) => `${u} (${v.join(', ')})`));
}

// ---------------------------------------------------------------- output
fs.mkdirSync('.weekly', { recursive: true });
fs.writeFileSync('.weekly/qa.json', JSON.stringify({ checks }, null, 2));
for (const c of checks) console.log(`${c.ok ? '✓' : c.warnOnly ? '·' : '✗'} ${c.label}${c.ok ? '' : `: ${c.items.length}\n    ${c.items.slice(0, 10).join('\n    ')}`}`);
const failed = checks.filter((c) => !c.ok && !c.warnOnly);
if (process.argv.includes('--strict') && failed.length) process.exitCode = 1;

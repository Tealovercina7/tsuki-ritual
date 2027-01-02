// Builds the whole static site into dist/.  (Cloudflare Pages build command: npm run build)
//   node src/build.mjs            → public build (drafts hidden)
//   node src/build.mjs --preview  → also shows drafts, marked "DRAFT"
import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { marked } from 'marked';
import site from '../site.config.mjs';
import { SIGNS, SIGN_BY_ID } from '../data/zodiac.mjs';
import { CATEGORIES, CONCERNS, BUDGETS } from '../data/categories.mjs';
import { PRODUCTS as ALL_PRODUCTS, PARTNERS, ASTROLOGY_SERVICE } from '../data/products.mjs';
import { sunIngresses, dailyEntry } from './astro.mjs';
import { esc, productCard, categoryBlock, resultFor, moonSVG } from '../public/js/shared.mjs';
import { findIssues, hasTodo } from '../scripts/compliance.mjs';

const OUT = 'dist';
// Drafts are shown with --preview, and on any Cloudflare branch other than main
// (e.g. https://preview.tsuki-ritual.pages.dev — for checking drafts on a phone).
const BRANCH = process.env.CF_PAGES_BRANCH || '';
const PREVIEW = process.argv.includes('--preview') || (BRANCH !== '' && BRANCH !== 'main');
const URL_BASE = site.url.replace(/\/$/, '');

const DISCLOSURE_SHORT =
  'This page contains affiliate links. If you buy through them, I may earn a small commission at no extra cost to you. Prices and stock can change — please check the shop’s page. <a href="/disclosure/">Learn more</a>.';
// Tokyo Found partner link (one link to their home page — no product links exist).
// 10% of order value, purchases within 30 days of the click. Every placement must say it is an affiliate link.
const TOKYO_FOUND_URL = 'https://www.tokyofound.com/r/UUABZ3JH';
const tfAttrs = (placement) =>
  `href="${TOKYO_FOUND_URL}" target="_blank" rel="sponsored nofollow noopener" data-aff="tokyo-found" data-aff-partner="tokyofound" data-aff-placement="${esc(placement)}"`;
// Reusable "Shop at Tokyo Found" box. Never says a specific product is sold there (not confirmed).
const tokyoFoundBox = (placement) => `<aside class="tf-box" aria-labelledby="tf-${esc(placement)}">
  <p class="tf-label"><span class="badge tf-badge">Affiliate link</span></p>
  <h2 id="tf-${esc(placement)}">Shop Japanese beauty at Tokyo Found</h2>
  <p>If you would like to try Japanese skincare and makeup, you can shop through my Tokyo Found link. I may earn a commission if you buy through this link, at no extra cost to you.</p>
  <a class="btn tf-btn" ${tfAttrs(placement)}>Shop at Tokyo Found <span aria-hidden="true">↗</span><span class="visually-hidden"> (affiliate link, opens in a new tab)</span></a>
  <p class="tf-fine">The link opens the Tokyo Found home page, not a specific product. Items, prices and stock are set by Tokyo Found — please check there.</p>
</aside>`;
const tokyoFoundFoot = () =>
  `<p class="tf-foot">Shop Japanese beauty at <a ${tfAttrs('footer')}>Tokyo Found<span class="visually-hidden"> (opens in a new tab)</span></a> <span class="tf-foot-tag">(affiliate link — I may earn a commission, at no extra cost to you)</span></p>`;

const NOT_ADVICE = 'This is for entertainment and self-reflection, not medical advice.';

fs.rmSync(OUT, { recursive: true, force: true });
fs.cpSync('public', OUT, { recursive: true });
const write = (p, html) => {
  const file = path.join(OUT, p);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
};
const sitemap = [];

// ---------------------------------------------------------------- posts
const fmtDate = (d) => (d instanceof Date ? d.toISOString().slice(0, 10) : String(d));
const prettyDate = (s) => new Date(`${s}T12:00:00Z`).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
const warnings = [];
const posts = fs
  .readdirSync('posts')
  .filter((f) => f.endsWith('.md'))
  .map((f) => {
    const { data, content } = matter.read(path.join('posts', f));
    const slug = data.slug || f.replace(/\.md$/, '').replace(/^\d{4}-\d{2}-\d{2}-/, '');
    const p = { type: 'article', signs: [], ...data, date: fmtDate(data.date), slug, content, file: f };
    findIssues(content).forEach((i) => warnings.push(`${f}: "${i.text}" (${i.why})`));
    if (!p.draft && hasTodo(content)) warnings.push(`${f}: has TODO placeholders but draft is not true`);
    return p;
  })
  .filter((p) => PREVIEW || !p.draft)
  .sort((a, b) => b.date.localeCompare(a.date));

// Products marked draft: true stay hidden on the public site until a published post uses them.
const usedByPublished = new Set(posts.filter((p) => !p.draft).flatMap((p) => [...p.content.matchAll(/\{\{product:([\w-]+)\}\}/g)].map((m) => m[1])));
const PRODUCTS = ALL_PRODUCTS.filter((p) => PREVIEW || !p.draft || usedByPublished.has(p.id));
// Shops with at least one live product link (texts on the privacy and disclosure pages follow this).
const LINKED_SHOPS = [...new Set(PRODUCTS.flatMap((p) => p.links.map((l) => PARTNERS[l.partner]?.name)))].filter(Boolean);
const CTX = { categories: CATEGORIES, partners: PARTNERS, products: PRODUCTS, concerns: CONCERNS };

// Markdown with shortcodes:
//   {{product:elixir-1}}   → one product card
//   {{category:sunscreen}} → category blurb + its products
//   :::note … :::          → soft note box
//   [TODO: …]              → highlighted (so you can't miss it)
function renderMarkdown(md, placement) {
  const ctx = { ...CTX, placement };
  // Blocks are swapped for placeholders, then inserted after Markdown conversion
  // (otherwise Markdown would treat the indented card HTML as a code block).
  const blocks = [];
  const hold = (html) => `\n\nBLOCK${blocks.push(html) - 1}X\n\n`;
  let html = md
    .replace(/^:::note\s*\n([\s\S]*?)\n:::\s*$/gm, (_, t) => hold(`<aside class="note">${marked.parse(t)}</aside>`))
    .replace(/^\{\{product:([\w-]+)\}\}\s*$/gm, (_, id) => {
      const p = ALL_PRODUCTS.find((x) => x.id === id);
      if (!p) warnings.push(`unknown product id in post: ${id}`);
      return p ? hold(`<div class="product-grid single">${productCard(p, ctx)}</div>`) : '';
    })
    .replace(/^\{\{category:([\w-]+)\}\}\s*$/gm, (_, id) => hold(categoryBlock(id, ctx, { max: 3 })));
  html = marked.parse(html).replace(/<p>BLOCK(\d+)X<\/p>/g, (_, i) => blocks[i]);
  return html.replace(/\[TODO:?([^\]]*)\]/g, '<mark class="todo">TODO:$1</mark>');
}

// ---------------------------------------------------------------- art
const STAR = (x, y, s = 1, c = '#d8b968') =>
  `<path transform="translate(${x} ${y}) scale(${s})" d="M0-8C1-2 2-1 8 0 2 1 1 2 0 8-1 2-2 1-8 0-2-1-1-2 0-8z" fill="${c}"/>`;
const PETAL = (x, y, r = 0, s = 1, c = '#f2c4cf') =>
  `<path transform="translate(${x} ${y}) rotate(${r}) scale(${s})" d="M0 0C-6-6-6-14 0-18l2 3 2-3c6 4 6 12-4 18z" fill="${c}"/>`;
const SAKURA = (x, y, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})">${[0, 72, 144, 216, 288].map((r) => PETAL(0, 0, r, 1, '#f5cdd6')).join('')}<circle r="3" fill="#e79fb1"/></g>`;

const HERO_ART = `<svg class="hero-art" viewBox="0 0 360 260" aria-hidden="true">
  <circle cx="200" cy="120" r="96" fill="#f3ecfa"/>
  <circle cx="200" cy="120" r="70" fill="#fdf6e7"/>
  <path d="M232 64a62 62 0 1 0 0 112a52 52 0 1 1 0-112z" fill="#f2dca8"/>
  ${STAR(84, 58, 1.4)}${STAR(310, 70, 1)}${STAR(300, 196, 0.8, '#c7b6e2')}${STAR(110, 190, 0.7, '#c7b6e2')}${STAR(150, 36, 0.6)}
  <path d="M40 232c60-26 120-26 180-6s100 12 130-4" fill="none" stroke="#e8d9c4" stroke-width="2" stroke-dasharray="2 7" stroke-linecap="round"/>
  ${SAKURA(70, 132, 1.3)}${SAKURA(312, 132, 0.9)}${SAKURA(250, 222, 0.7)}
  ${PETAL(130, 220, 40, 0.8)}${PETAL(36, 190, -30, 0.7)}${PETAL(340, 236, 70, 0.6)}
</svg>`;

const LOGO = `<svg class="logo-mark" viewBox="0 0 40 40" aria-hidden="true"><path d="M26 6a15 15 0 1 0 0 28a12 12 0 1 1 0-28z" fill="#e8c983"/>${SAKURA(29, 27, 0.42)}</svg>`;

// ---------------------------------------------------------------- layout
function analyticsTag() {
  const a = site.analytics || {};
  switch (a.provider) {
    case 'plausible':
      return `<script defer data-domain="${esc(a.domain)}" src="https://plausible.io/js/script.tagged-events.js"></script><script>window.plausible=window.plausible||function(){(window.plausible.q=window.plausible.q||[]).push(arguments)}</script>`;
    case 'ga4':
      return `<script async src="https://www.googletagmanager.com/gtag/js?id=${esc(a.id)}"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${esc(a.id)}');</script>`;
    case 'umami':
      return `<script defer src="${esc(a.src)}" data-website-id="${esc(a.id)}"></script>`;
    case 'cloudflare':
      return `<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token":"${esc(a.token)}"}'></script>`;
    default:
      return '';
  }
}

const NAV = [
  ['/quiz/', 'Quiz'],
  ['/daily/', 'Daily'],
  ['/zodiac/', 'Signs'],
  ['/blog/', 'Journal'],
  ['/picks/', 'Picks'],
  ['/about/', 'About'],
];

function layout({ title, description, pathname, body, scripts = [], ogType = 'website', noindex = false, jsonData = '' }) {
  const full = title ? `${title} | ${site.title}` : `${site.title} — ${site.tagline}`;
  const canonical = `${URL_BASE}${pathname}`;
  if (!noindex) sitemap.push(pathname);
  return `<!DOCTYPE html>
<html lang="${site.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(full)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${canonical}">
${noindex || PREVIEW ? '<meta name="robots" content="noindex, nofollow">' : ''}
<meta property="og:site_name" content="${esc(site.title)}">
<meta property="og:title" content="${esc(title || site.title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:type" content="${ogType}">
<meta property="og:url" content="${canonical}">
${site.ogImage ? `<meta property="og:image" content="${URL_BASE}${site.ogImage}"><meta name="twitter:card" content="summary_large_image">` : '<meta name="twitter:card" content="summary">'}
<meta name="theme-color" content="#fbf6ee">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600&family=Nunito+Sans:wght@400;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/style.css">
${analyticsTag()}
</head>
<body>
${PREVIEW ? '<div class="preview-bar">PREVIEW — drafts are visible. Not the public build.</div>' : ''}
<header class="site-head">
  <a class="logo" href="/">${LOGO}<span>${esc(site.title)}</span></a>
  <nav aria-label="Main"><ul>${NAV.map(([h, l]) => `<li><a href="${h}"${pathname.startsWith(h) ? ' aria-current="page"' : ''}>${l}</a></li>`).join('')}</ul></nav>
</header>
<main>
${body}
</main>
<footer class="site-foot">
  ${tokyoFoundFoot()}
  <p class="foot-disclosure">${DISCLOSURE_SHORT}</p>
  <p>${NOT_ADVICE}</p>
  <nav aria-label="Footer"><a href="/about/">About</a> · <a href="/privacy/">Privacy</a> · <a href="/disclosure/">Affiliate disclosure</a> · <a href="/weekly/">Weekly</a> · <a href="/monthly/">Monthly</a></nav>
  <p class="small">© ${new Date().getFullYear()} ${esc(site.title)}</p>
</footer>
${jsonData}
<script type="module" src="/js/track.mjs"></script>
${scripts.map((s) => `<script type="module" src="${s}"></script>`).join('\n')}
</body>
</html>`;
}

const jsonScript = (id, obj) => `<script type="application/json" id="${id}">${JSON.stringify(obj).replace(/</g, '\\u003c')}</script>`;
const catData = jsonScript('cat-data', Object.fromEntries(Object.entries(CATEGORIES).map(([k, v]) => [k, { name: v.name, emoji: v.emoji }])));

const postCard = (p) => `<a class="post-card" href="/blog/${p.slug}/">
  <span class="post-type">${p.type === 'weekly' ? 'Weekly moon ritual' : p.type === 'monthly' ? 'Monthly picks' : 'Journal'}${p.draft ? ' · <b class="draft-tag">DRAFT</b>' : ''}</span>
  <h3>${esc(p.title)}</h3>
  <p>${esc(p.description || '')}</p>
  <time datetime="${p.date}">${prettyDate(p.date)}</time>
</a>`;
const postList = (list, empty = 'New posts are on the way.') =>
  list.length ? `<div class="post-list">${list.map(postCard).join('')}</div>` : `<p class="soon">${empty}</p>`;

const signGrid = () => `<ul class="sign-grid">${SIGNS.map((s) => `<li><a href="/zodiac/${s.id}/"><span class="glyph" aria-hidden="true">${s.glyph}</span><span class="sname">${s.name}</span><span class="sdates">${s.dates}</span></a></li>`).join('')}</ul>`;

// ---------------------------------------------------------------- home
write(
  'index.html',
  layout({
    title: '',
    description: `${site.tagline} Take the free zodiac quiz and find a simple Japanese skincare ritual that fits you.`,
    pathname: '/',
    scripts: ['/js/daily.mjs'],
    jsonData: catData,
    body: `
<section class="hero">
  <div class="hero-text">
    <p class="eyebrow">Horoscope × J-beauty</p>
    <h1>Find your J-beauty ritual by zodiac sign</h1>
    <p class="lead">Simple, gentle Japanese self-care — no 10-step routine required.<br>I share the Japanese products I actually use, from my home in Japan.</p>
    <a class="btn btn-big" href="/quiz/">Start the free quiz <span aria-hidden="true">→</span></a>
    <p class="small">Takes about 1 minute · Your birth date stays on your device</p>
  </div>
  ${HERO_ART}
</section>

<div id="daily-mini" class="daily-mini"><a class="mini-moon" href="/daily/">${moonSVG(90, 72)}<span><span class="eyebrow">Today's beauty horoscope</span><br><strong>See today's moon ritual →</strong></span></a></div>

${tokyoFoundBox('home')}

<section class="section">
  <h2 class="section-title">Explore by sign</h2>
  ${signGrid()}
</section>

<section class="section">
  <h2 class="section-title">Latest from the journal</h2>
  ${postList(posts.slice(0, 3))}
  <p class="center"><a href="/blog/">All posts →</a></p>
</section>

<section class="section card soft">
  <h2>How this site works</h2>
  <ul class="ticks">
    <li>Your zodiac sign is a fun lens for your self-care <em>preferences</em> — not your skin type.</li>
    <li>Products marked <span class="badge tried">✓ Tried it</span> are ones I have personally used. Others are clearly marked “Not tried yet”.</li>
    <li>${DISCLOSURE_SHORT}</li>
  </ul>
</section>`,
  }),
);

// ---------------------------------------------------------------- quiz
const radio = (name, entries, required = false) =>
  entries
    .map(([v, l], i) => `<label class="opt"><input type="radio" name="${name}" value="${v}"${required && i === 0 ? ' required' : ''}><span>${esc(l)}</span></label>`)
    .join('');
write(
  'quiz/index.html',
  layout({
    title: 'Zodiac J-Beauty Quiz: Find Your Skincare Ritual',
    description: 'Enter your birth date to find your sun sign and a simple J-beauty ritual that fits your self-care style. Calculated in your browser — nothing is saved.',
    pathname: '/quiz/',
    scripts: ['/js/quiz.mjs'],
    body: `
<section class="narrow">
  <h1>Find your J-beauty ritual</h1>
  <p class="lead">Three quick questions. Everything is calculated in your browser — your birth date is never sent or saved.</p>
  <form id="quiz" class="card quiz" autocomplete="off" novalidate>
    <fieldset>
      <legend><span class="step">1</span> Your birth date</legend>
      <input type="date" name="birthdate" min="1900-01-01" max="2030-12-31" required aria-describedby="quiz-error">
      <details class="opt-time"><summary>I know my birth time (optional)</summary>
        <p class="small">Only matters if you were born on a day when the Sun changed signs. Use the local time where you are now.</p>
        <input type="time" name="birthtime">
      </details>
    </fieldset>
    <fieldset>
      <legend><span class="step">2</span> Your main concern right now</legend>
      <div class="opts">${radio('concern', Object.entries(CONCERNS).map(([k, v]) => [k, v.label]))}</div>
    </fieldset>
    <fieldset>
      <legend><span class="step">3</span> Your budget per item</legend>
      <div class="opts">${radio('budget', Object.entries(BUDGETS).map(([k, v]) => [k, v.label]))}</div>
    </fieldset>
    <p id="quiz-error" class="error" role="alert"></p>
    <button class="btn btn-big" type="submit">See my ritual ✦</button>
    <p class="small">${NOT_ADVICE}</p>
  </form>
</section>`,
  }),
);

// ---------------------------------------------------------------- result
const resultData = jsonScript('site-data', {
  siteUrl: URL_BASE,
  siteTitle: site.title,
  signs: SIGNS,
  concerns: CONCERNS,
  categories: CATEGORIES,
  products: PRODUCTS,
  partners: PARTNERS,
  astro: ASTROLOGY_SERVICE,
  disclosureShort: DISCLOSURE_SHORT,
});
write(
  'result/index.html',
  layout({
    title: 'Your J-Beauty Ritual',
    description: 'Your zodiac-inspired J-beauty ritual: self-care style, three simple habits, and product categories to explore.',
    pathname: '/result/',
    noindex: true,
    scripts: ['/js/result.mjs'],
    jsonData: resultData,
    body: `<div class="narrow" id="result"><p class="card center">Loading your result…</p></div>
<p class="narrow center small not-advice">${NOT_ADVICE}</p>`,
  }),
);

// ---------------------------------------------------------------- daily
write(
  'daily/index.html',
  layout({
    title: 'Daily Beauty Horoscope: Moon Sign, Moon Phase & Self-Care',
    description: "Today's moon sign and moon phase, with one beauty theme and three gentle self-care ideas. Updated automatically every day.",
    pathname: '/daily/',
    scripts: ['/js/daily.mjs'],
    jsonData: catData,
    body: `
<section class="narrow" id="daily">
  <h1>Daily Beauty Horoscope</h1>
  <p class="lead">The moon’s sign and phase, turned into a small self-care theme for the day.</p>
  <div id="daily-strip" class="daily-strip" role="group" aria-label="Choose a day"></div>
  <div id="daily-view"><p class="card center">Reading the moon…</p></div>
  <p class="small center">Moon positions are calculated for midday (UTC). ${NOT_ADVICE}</p>
  <p class="center"><a class="btn" href="/quiz/">Find your own ritual →</a></p>
</section>`,
  }),
);

// ---------------------------------------------------------------- zodiac pages
write(
  'zodiac/index.html',
  layout({
    title: 'J-Beauty Rituals for Every Zodiac Sign',
    description: 'Self-care tendencies and simple Japanese skincare rituals for all 12 zodiac signs. For fun and self-reflection.',
    pathname: '/zodiac/',
    body: `<section class="section"><h1>Rituals for every sign</h1><p class="lead">Pick your sun sign — or your moon and rising signs, if you know them.</p>${signGrid()}</section>`,
  }),
);
for (const s of SIGNS) {
  const { rituals, categories } = resultFor(s, null);
  const related = posts.filter((p) => (p.signs || []).includes(s.id) || (p.signs || []).includes('all'));
  const others = posts.filter((p) => !related.includes(p));
  const idx = SIGNS.indexOf(s);
  const prev = SIGNS[(idx + 11) % 12], next = SIGNS[(idx + 1) % 12];
  write(
    `zodiac/${s.id}/index.html`,
    layout({
      title: s.seo.title,
      description: s.seo.description,
      pathname: `/zodiac/${s.id}/`,
      ogType: 'article',
      body: `
<article class="narrow">
  <header class="card center sign-head">
    <p class="big-glyph" aria-hidden="true">${s.glyph}</p>
    <h1>${s.name} self-care &amp; J-beauty rituals</h1>
    <p class="tagline">${esc(s.tagline)}</p>
    <p class="small">${s.dates} · ${s.element} · ${s.modality} · Ruled by ${s.ruler}</p>
  </header>
  <section class="card">
    <h2>${s.name} self-care tendencies</h2>
    <p>${esc(s.personality)}</p>
    <p>${esc(s.selfCare)}</p>
  </section>
  <section class="card">
    <h2>Beauty habits that may suit ${s.name}</h2>
    <ol class="rituals">${rituals.map((r) => `<li><h3>${esc(r.title)}</h3><p>${esc(r.text)}</p></li>`).join('')}</ol>
  </section>
  <section class="card">
    <h2>J-beauty categories for ${s.name}</h2>
    <p class="disclosure-inline">${DISCLOSURE_SHORT}</p>
    ${categories.map((c) => categoryBlock(c, { ...CTX, placement: `sign-${s.id}` })).join('')}
  </section>
  <section class="section">
    <h2 class="section-title">Related reading</h2>
    ${postList([...related, ...others].slice(0, 3))}
  </section>
  <p class="center"><a class="btn" href="/quiz/">Take the quiz for your full result →</a></p>
  <nav class="prevnext"><a href="/zodiac/${prev.id}/">← ${prev.glyph} ${prev.name}</a><a href="/zodiac/${next.id}/">${next.name} ${next.glyph} →</a></nav>
  <p class="small center not-advice">${NOT_ADVICE}</p>
</article>`,
    }),
  );
}

// ---------------------------------------------------------------- blog
const listPage = (pathname, title, description, list, intro) =>
  write(
    `${pathname.slice(1)}index.html`,
    layout({ title, description, pathname, body: `<section class="section"><h1>${esc(title)}</h1><p class="lead">${intro}</p>${postList(list)}</section>` }),
  );
listPage('/blog/', 'Journal', 'J-beauty notes, simple routines and zodiac self-care ideas from Japan.', posts, 'Simple routines and honest notes on Japanese beauty — from Japan.');
listPage('/weekly/', 'Weekly Moon Rituals', 'A weekly self-care plan that follows the phases of the moon.', posts.filter((p) => p.type === 'weekly'), 'A gentle self-care plan for each week, following the moon.');
listPage('/monthly/', 'Monthly J-Beauty Picks by Sign', 'Each month, J-beauty categories to explore for every zodiac sign.', posts.filter((p) => p.type === 'monthly'), 'Each month: categories to explore for every sign.');

for (const p of posts) {
  const signLinks = (p.signs || []).filter((x) => SIGN_BY_ID[x]).map((x) => `<a class="chip" href="/zodiac/${x}/">${SIGN_BY_ID[x].glyph} ${SIGN_BY_ID[x].name}</a>`).join('');
  write(
    `blog/${p.slug}/index.html`,
    layout({
      title: p.title,
      description: p.description || '',
      pathname: `/blog/${p.slug}/`,
      ogType: 'article',
      noindex: !!p.draft,
      body: `
<article class="narrow post">
  <header>
    ${p.draft ? '<p class="draft-banner">DRAFT — not public yet. Fill in every TODO and set <code>draft: false</code> to publish.</p>' : ''}
    <p class="eyebrow">${p.type === 'weekly' ? 'Weekly moon ritual' : p.type === 'monthly' ? 'Monthly picks' : 'Journal'}</p>
    <h1>${esc(p.title)}</h1>
    <p class="byline">By ${esc(site.author.name)} · <time datetime="${p.date}">${prettyDate(p.date)}</time></p>
    <p class="disclosure-box">${DISCLOSURE_SHORT}</p>
  </header>
  <div class="prose">${renderMarkdown(p.content, `post-${p.slug}`)}</div>
  ${signLinks ? `<p class="chips">${signLinks}</p>` : ''}
  ${!p.draft && p.tokyoFound !== false ? tokyoFoundBox(`post-${p.slug}`) : ''}
  <aside class="card soft center"><p><strong>Which ritual fits you?</strong></p><a class="btn" href="/quiz/">Take the zodiac quiz →</a></aside>
  <p class="small center not-advice">${NOT_ADVICE}</p>
</article>`,
    }),
  );
}

// ---------------------------------------------------------------- picks
write(
  'picks/index.html',
  layout({
    title: 'J-Beauty Picks by Category',
    description: 'Japanese skincare and makeup by category — with price ranges, what each may be good for, and which ones I have actually tried.',
    pathname: '/picks/',
    body: `<section class="narrow"><h1>J-beauty picks</h1>
<p class="disclosure-box">${DISCLOSURE_SHORT}</p>
<p class="lead">Products marked <span class="badge tried">✓ Tried it</span> are ones I have used myself. I will keep adding to this list.</p>
${Object.keys(CATEGORIES).map((c) => categoryBlock(c, { ...CTX, placement: 'picks' }, { max: 6 })).join('')}
</section>`,
  }),
);

// ---------------------------------------------------------------- static pages
const page = (pathname, title, description, html) =>
  write(`${pathname.slice(1)}index.html`, layout({ title, description, pathname, body: `<article class="narrow prose page">${html.replace(/\[TODO:?([^\]]*)\]/g, '<mark class="todo">TODO:$1</mark>')}</article>` }));

page('/about/', 'About', `About ${site.title}: how to use the site, how products are labeled, and affiliate disclosure.`, `
<h1>About ${esc(site.title)}</h1>
<p>${esc(site.title)} is an English site about simple Japanese skincare and makeup, with a little zodiac fun. It is run by me, ${esc(site.author.name)}. Want to know why I made it? <a href="/blog/hello-im-tsuki/">Read my introduction</a>.</p>
<h2>How to use this site</h2>
<ul>
<li><a href="/quiz/">Quiz</a>: find self-care ideas for your sign. Your birth date stays on your device.</li>
<li><a href="/daily/">Daily</a>: today\u2019s beauty horoscope, based on the moon.</li>
<li><a href="/zodiac/">Signs</a>: self-care ideas for each zodiac sign.</li>
<li><a href="/picks/">Picks</a>: products by category.</li>
<li><a href="/blog/">Journal</a>: routines and longer notes.</li>
</ul>
<h2>How products are labeled</h2>
<ul>
<li><span class="badge tried">✓ Tried it</span> I have used it myself.</li>
<li><span class="badge tried">✓ Tried it (free sample)</span> I only tried a free sample or tester.</li>
<li><span class="badge untried">Not tried yet</span> I haven\u2019t used it.</li>
</ul>
<h2>Disclosure</h2>
<ul>
<li><strong>Affiliate links.</strong> Some links on this site earn me a small commission, at no extra cost to you. Pages with affiliate links say so. <a href="/disclosure/">Details here</a>.</li>
<li><strong>Astrology for fun.</strong> The zodiac is a playful way to think about self-care. It doesn\u2019t decide your skin type or your health.</li>
<li><strong>Not medical advice.</strong> I\u2019m not a dermatologist. If you have a skin concern, please see a professional.</li>
</ul>`);

page('/privacy/', 'Privacy Policy', `How ${site.title} handles your data.`, `
<h1>Privacy policy</h1>
<h2>Your birth date</h2>
<p>The zodiac quiz runs entirely in your browser. Your birth date and birth time are <strong>never sent to a server, never saved</strong> (not even in your browser storage), and never included in result links. Only your sun sign, concern and budget appear in the result page address.</p>
<h2>Analytics</h2>
<p>I use <strong>Cloudflare Web Analytics</strong> to count page views, so I can see which pages are useful. According to Cloudflare, it does not collect or use visitors’ personal data, and it does not record the part of a web address after “?”. I only look at totals (for example, how many times a page was viewed).</p>
<p>To count how often the “Shop at Tokyo Found” link${LINKED_SHOPS.length ? ' or a product shop button' : ''} is clicked, the click quietly opens a blank page on this site (under <code>/count/</code>), which is counted as one view. No personal information is sent, and nothing is saved in your browser by this site.</p>
<h2>Affiliate links</h2>
<p>When you click a shop link, the shop and the affiliate network may use cookies to record that the visit came from this site. Please see their privacy policies for details.</p>
`);

page('/disclosure/', 'Affiliate Disclosure', `Affiliate disclosure for ${site.title}.`, `
<h1>Affiliate disclosure</h1>
<p>Some links on this site are affiliate links. If you buy something through them, I may earn a small commission <strong>at no extra cost to you</strong>. This helps keep the site running.</p>
<ul>
<li>I mainly recommend things I have used. Products I haven’t tried are clearly marked “Not tried yet”.</li>
<li>A commission never changes my honest opinion.</li>
<li><strong>Prices, stock and shipping change often.</strong> Please always check the latest details on the shop’s page before buying.</li>
<li>Price ranges shown here are approximate and were checked when the page was written.</li>
</ul>
<h2>Tokyo Found</h2>
<p>I am a Tokyo Found partner. Links that say “Shop at Tokyo Found” are affiliate links: if you order through one, I may earn a commission, at no extra cost to you. These links go to the Tokyo Found home page, not to a specific product, so please check there which items are available.</p>
${LINKED_SHOPS.length ? `<h2>${LINKED_SHOPS.map(esc).join(' and ')}</h2>
<p>“Check price at …” buttons are affiliate links. If you order through one, I may earn a commission, at no extra cost to you. Please check the product name, shade and size on the shop’s page before buying.</p>
` : ''}<p>${NOT_ADVICE}</p>`);

// Weekly report (preview build only): notes/weekly/latest.json, written by scripts/weekly.mjs
if (PREVIEW && fs.existsSync('notes/weekly/latest.json')) {
  const r = JSON.parse(fs.readFileSync('notes/weekly/latest.json', 'utf8'));
  const li = (a) => a.map((x) => `<li>${x}</li>`).join('');
  write('report/index.html', layout({
    title: `Weekly report ${r.date}`, description: 'Weekly preview report (private).', pathname: '/report/', noindex: true,
    body: `<article class="narrow prose page" lang="ja">
<h1>今週のプレビュー（${esc(r.date)}）</h1>
<h2>公開してよいか確認したい記事</h2>
${r.drafts.length ? `<ol>${r.drafts.map((d) => `<li><a href="/blog/${esc(d.slug)}/">${esc(d.title)}</a>${d.isNew ? ' <b class="draft-tag">NEW</b>' : ''}${d.note ? ` — ${esc(d.note)}` : ''}</li>`).join('')}</ol>` : '<p>今週の下書きはありません。</p>'}
${r.alsoGoesLive?.length ? `<p class="small">公開OKのとき一緒に本番に出るもの：${esc(r.alsoGoesLive.join('、'))}</p>` : ''}
<h2>先週のアクセス</h2>
${r.stats?.length ? `<ul>${li(r.stats.map((l) => esc(l.trim())))}</ul>` : '<p>—</p>'}
<h2>感想が足りない商品</h2>
${r.missing.length ? `<ul>${li(r.missing.map(esc))}</ul>` : '<p>なし</p>'}
<h2>自動チェック</h2>
<ul>${li(r.checks.map((c) => `${c.ok ? '✓' : '⚠'} ${esc(c.label)}${c.detail ? `：${esc(c.detail)}` : ''}`))}</ul>
<h2>Pinterest用ピン（公開後に投稿）</h2>
${r.pins.length ? `<ul>${li(r.pins.map((p) => `${esc(p.post)}：${p.count}枚（notes/pins/${esc(p.slug)}/）`))}</ul>` : '<p>なし</p>'}
</article>`,
  }));
}

// Click counter pages for Cloudflare Web Analytics (it has no custom events).
// When a Tokyo Found button is clicked, /js/track.mjs loads /count/tokyo-found/<placement>/ in a hidden iframe,
// so each click shows up as one page view of that path. The shop link itself stays the direct partner link.
const countPage = '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex, nofollow"><title>count</title></head><body></body></html>';
for (const p of PRODUCTS) for (const l of p.links) write(`count/shop/${l.partner}/${p.id}/index.html`, countPage);
const COUNT_PLACEMENTS = ['home', 'footer', ...posts.map((p) => `post-${p.slug}`)];
for (const pl of COUNT_PLACEMENTS)
  write(`count/tokyo-found/${pl}/index.html`, countPage);

write('404.html', layout({ title: 'Page not found', description: 'Page not found.', pathname: '/404', noindex: true, body: `<section class="narrow center"><h1>Lost among the stars ✦</h1><p>This page doesn’t exist.</p><a class="btn" href="/">Back home</a></section>` }));

// ---------------------------------------------------------------- data files
// Sun ingress table for the quiz (1920–2030)
fs.mkdirSync(path.join(OUT, 'data/daily'), { recursive: true });
fs.writeFileSync(path.join(OUT, 'data/sun-ingress.json'), JSON.stringify(sunIngresses(1920, 2030)));

// Daily horoscope: from 2 months ago to 24 months ahead (one JSON per month)
const now = new Date();
const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 2, 1));
const end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 25, 1));
const months = {};
for (let d = new Date(start); d < end; d.setUTCDate(d.getUTCDate() + 1)) {
  const s = d.toISOString().slice(0, 10);
  (months[s.slice(0, 7)] ??= {})[s] = dailyEntry(s);
}
for (const [m, days] of Object.entries(months)) fs.writeFileSync(path.join(OUT, `data/daily/${m}.json`), JSON.stringify(days));

// ---------------------------------------------------------------- SEO files
const today = new Date().toISOString().slice(0, 10);
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemap.map((p) => `  <url><loc>${URL_BASE}${p}</loc><lastmod>${today}</lastmod></url>`).join('\n')}
</urlset>
`);
write('robots.txt', PREVIEW ? 'User-agent: *\nDisallow: /\n' : `User-agent: *\nAllow: /\nDisallow: /result/\nDisallow: /count/\n\nSitemap: ${URL_BASE}/sitemap.xml\n`);

// ---------------------------------------------------------------- report
console.log(`Built ${sitemap.length} indexed pages, ${posts.length} posts, ${Object.keys(months).length} months of daily data → ${OUT}/${PREVIEW ? ' (preview: drafts included)' : ''}`);
if (warnings.length) {
  console.log('\n⚠ Please check:');
  warnings.forEach((w) => console.log('  - ' + w));
}

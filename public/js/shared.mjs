// Shared by the browser AND the build (src/build.mjs imports this file),
// so product cards and moon drawings look identical everywhere.

export const esc = (s = '') =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export const BUDGET_LABEL = { under25: 'Under $25', '25to50': '$25–$50', over50: 'Over $50' };

// Moon drawing. angle: 0 = new, 90 = first quarter, 180 = full, 270 = last quarter.
export function moonSVG(angle, size = 96, cls = 'moon') {
  const r = 40, cx = 50, cy = 50;
  const a = ((angle % 360) + 360) % 360;
  const rad = (a * Math.PI) / 180;
  const waxing = a < 180;
  const crescent = Math.cos(rad) > 0;
  const rx = Math.abs(Math.cos(rad)) * r;
  const s1 = waxing ? 1 : 0;
  const s2 = waxing ? (crescent ? 0 : 1) : crescent ? 1 : 0;
  const lit = a < 2 || a > 358 ? '' : a > 178 && a < 182
    ? `<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#moonlit)"/>`
    : `<path d="M${cx} ${cy - r}A${r} ${r} 0 0 ${s1} ${cx} ${cy + r}A${rx.toFixed(2)} ${r} 0 0 ${s2} ${cx} ${cy - r}z" fill="url(#moonlit)"/>`;
  return `<svg class="${cls}" width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true">
  <defs><radialGradient id="moonlit" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#fffaf0"/><stop offset="1" stop-color="#f1dfb4"/></radialGradient></defs>
  <circle cx="50" cy="50" r="46" fill="#f6eefb" opacity=".7"/>
  <circle cx="${cx}" cy="${cy}" r="${r}" fill="#d9d2e6"/>
  ${lit}
  <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#b9aecd" stroke-width="1.2"/>
</svg>`;
}

// Product card. ctx = { categories, partners, placement }
export function productCard(p, ctx) {
  const cat = ctx.categories[p.category];
  const todo = (v) => !v || /^TODO/i.test(v);
  const name = todo(p.name) ? `${p.brand} — product name coming soon` : `${p.brand} ${p.name}`;
  const price = p.priceBand ? BUDGET_LABEL[p.priceBand] : 'Price: check the shop';
  const concerns = (p.concerns || []).map((c) => (ctx.concerns?.[c]?.label || c)).join(', ');
  const badge = p.tried
    ? `<span class="badge tried">✓ Tried it${p.sample ? ' (free sample)' : ''}</span>`
    : '<span class="badge untried">Not tried yet</span>';
  const btn = p.links?.length
    ? `<div class="shop-btns">${p.links.map((l) => `<a class="btn btn-shop" href="${esc(l.url)}" target="_blank" rel="sponsored nofollow noopener" data-aff="${esc(p.id)}" data-aff-partner="${esc(l.partner)}" data-aff-placement="${esc(ctx.placement || '')}">Check price at ${esc(ctx.partners[l.partner]?.name || 'the shop')} <span aria-hidden="true">→</span><span class="visually-hidden"> (affiliate link, opens in a new tab)</span></a>`).join('')}</div>
    <p class="shop-aff">Affiliate link${p.links.length > 1 ? 's' : ''}</p>`
    : '<span class="btn btn-shop is-disabled" aria-disabled="true">Link coming soon</span>';
  const img = p.image
    ? `<img src="${esc(p.image)}" alt="${esc(name)}" loading="lazy">`
    : `<span class="pc-emoji" aria-hidden="true">${cat?.emoji || '🌸'}</span>`;
  const note = p.note && !todo(p.note) ? `<p class="pc-note">“${esc(p.note)}”</p>` : '';
  return `<article class="product-card">
  <div class="pc-img">${img}</div>
  <div class="pc-body">
    <p class="pc-cat">${esc(cat?.name || p.category)} ${badge}</p>
    <h4 class="pc-name">${esc(name)}</h4>
    <dl class="pc-meta"><div><dt>Price range</dt><dd>${esc(price)}</dd></div>${concerns ? `<div><dt>Good for</dt><dd>${esc(concerns)}</dd></div>` : ''}</dl>
    ${note}
    ${btn}
  </div>
</article>`;
}

// Category block: blurb + matching products (or a "coming soon" note).
export function categoryBlock(catId, ctx, { budget = '', max = 2 } = {}) {
  const cat = ctx.categories[catId];
  if (!cat) return '';
  let items = ctx.products.filter((p) => p.category === catId);
  if (budget) items = items.filter((p) => !p.priceBand || p.priceBand === budget).concat(items.filter((p) => p.priceBand && p.priceBand !== budget));
  items = items.sort((a, b) => Number(b.tried) - Number(a.tried)).slice(0, max);
  return `<section class="cat-block" id="cat-${esc(catId)}">
  <h3><span aria-hidden="true">${cat.emoji}</span> ${esc(cat.name)}</h3>
  <p>${esc(cat.blurb)}</p>
  ${items.length ? `<div class="product-grid">${items.map((p) => productCard(p, ctx)).join('')}</div>` : '<p class="soon">Personal picks for this category are coming soon.</p>'}
</section>`;
}

// Quiz result logic (also used for SEO-friendly sign pages)
export function resultFor(sign, concern) {
  const rituals = concern ? [sign.rituals[0], sign.rituals[1], concern.ritual] : sign.rituals.slice(0, 3);
  const cats = [];
  const a = concern ? concern.categories : [];
  const b = sign.categories;
  for (let i = 0; i < 3; i++) for (const c of [a[i], b[i]]) if (c && !cats.includes(c)) cats.push(c);
  return { rituals, categories: cats.slice(0, 3) };
}

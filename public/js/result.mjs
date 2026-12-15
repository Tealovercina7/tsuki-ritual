// Quiz result page. Data is embedded in the page at build time (no server).
import { esc, categoryBlock, resultFor, BUDGET_LABEL } from './shared.mjs';
import { track } from './track.mjs';

const D = JSON.parse(document.getElementById('site-data').textContent);
const q = new URLSearchParams(location.search);
const sign = D.signs.find((s) => s.id === q.get('sign'));
const concern = D.concerns[q.get('concern')] || null;
const budget = BUDGET_LABEL[q.get('budget')] ? q.get('budget') : '';
const cusp = D.signs.find((s) => s.id === q.get('cusp'));
const root = document.getElementById('result');

if (!sign) {
  root.innerHTML = `<div class="card center"><p>We couldn't find a result to show.</p><a class="btn" href="/quiz/">Take the quiz</a></div>`;
} else {
  const { rituals, categories } = resultFor(sign, concern);
  const ctx = { ...D, placement: 'result' };
  const shareUrl = `${D.siteUrl}/result/?${new URLSearchParams({ sign: sign.id, concern: q.get('concern') || '', budget })}`;
  const shareText = `My J-beauty ritual as a ${sign.name} ${sign.glyph} — find yours:`;
  document.title = `Your ${sign.name} J-Beauty Ritual | ${D.siteTitle}`;

  root.innerHTML = `
  <header class="result-head card">
    <p class="eyebrow">Your sun sign</p>
    <p class="big-glyph" aria-hidden="true">${sign.glyph}</p>
    <h1>${esc(sign.name)}</h1>
    <p class="tagline">${esc(sign.tagline)} · ${esc(sign.element)} sign · ${esc(sign.dates)}</p>
    ${cusp ? `<p class="cusp-note">You were born on the day the Sun changed signs, so you may also relate to <a href="/zodiac/${cusp.id}/">${esc(cusp.name)}</a>. Add your birth time in the quiz for a more precise answer.</p>` : ''}
  </header>

  <section class="card">
    <h2>Your self-care style</h2>
    <p>${esc(sign.personality)}</p>
    <p>${esc(sign.selfCare)}</p>
    ${concern ? `<p class="tip"><strong>For ${esc(concern.label.toLowerCase())}:</strong> ${esc(concern.tip)}</p>` : ''}
  </section>

  <section class="card">
    <h2>3 rituals for you</h2>
    <ol class="rituals">${rituals.map((r) => `<li><h3>${esc(r.title)}</h3><p>${esc(r.text)}</p></li>`).join('')}</ol>
  </section>

  <section class="card">
    <h2>J-beauty categories to explore</h2>
    <p class="disclosure-inline">${D.disclosureShort}</p>
    ${budget ? `<p class="small">Showing your budget (${esc(BUDGET_LABEL[budget])}) first when possible.</p>` : ''}
    ${categories.map((c) => categoryBlock(c, ctx, { budget })).join('')}
  </section>

  ${D.astro.name && !/^TODO/i.test(D.astro.name) ? `
  <section class="card astro-slot">
    <p class="eyebrow">Go deeper ✦</p>
    <h2>${esc(D.astro.name)}</h2>
    <p>${esc(D.astro.text)}</p>
    ${D.astro.url ? `<a class="btn" href="${esc(D.astro.url)}" target="_blank" rel="sponsored noopener" data-aff="astro" data-aff-partner="${esc(D.astro.partner)}" data-aff-placement="result-astro">${esc(D.astro.button)} →</a>` : ''}
  </section>` : `
  <section class="card astro-slot">
    <p class="eyebrow">Go deeper ✦</p>
    <h2>Beyond your Sun sign</h2>
    <p>${esc(D.astro.text)}</p>
    <p class="soon">A recommended birth-chart service is coming soon.</p>
  </section>`}

  <section class="card center share">
    <h2>Share your result</h2>
    <div class="share-row">
      <button class="btn btn-ghost" data-share="native" hidden>Share…</button>
      <a class="btn btn-ghost" data-share="x" target="_blank" rel="noopener" href="https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}">X</a>
      <a class="btn btn-ghost" data-share="pinterest" target="_blank" rel="noopener" href="https://pinterest.com/pin/create/button/?url=${encodeURIComponent(shareUrl)}&description=${encodeURIComponent(shareText)}">Pinterest</a>
      <a class="btn btn-ghost" data-share="facebook" target="_blank" rel="noopener" href="https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}">Facebook</a>
      <button class="btn btn-ghost" data-share="copy">Copy link</button>
    </div>
    <p class="small">Your birth date is not included in the link.</p>
  </section>

  <p class="center"><a href="/zodiac/${sign.id}/">Read the full ${esc(sign.name)} page →</a> · <a href="/quiz/">Retake the quiz</a></p>`;

  const nativeBtn = root.querySelector('[data-share="native"]');
  if (navigator.share) nativeBtn.hidden = false;
  root.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-share]');
    if (!b) return;
    track('share_click', { method: b.dataset.share, sign: sign.id });
    if (b.dataset.share === 'native') {
      e.preventDefault();
      navigator.share({ title: document.title, text: shareText, url: shareUrl }).catch(() => {});
    } else if (b.dataset.share === 'copy') {
      e.preventDefault();
      await navigator.clipboard?.writeText(shareUrl);
      b.textContent = 'Copied!';
    }
  });
  track('result_view', { sign: sign.id, concern: q.get('concern') || '', budget });
}

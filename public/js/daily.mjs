// Daily Beauty Horoscope. Each day's data is pre-calculated at build time
// (public JSON files, one per month), and this script picks "today" in the
// reader's own time zone — so the page changes every day with no manual work.
import { esc, moonSVG } from './shared.mjs';
import { track } from './track.mjs';

const CATS = JSON.parse(document.getElementById('cat-data').textContent);
const pad = (n) => String(n).padStart(2, '0');
const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const addDays = (s, n) => {
  const [y, m, d] = s.split('-').map(Number);
  return ymd(new Date(y, m - 1, d + n));
};
const pretty = (s, opts = { weekday: 'long', month: 'long', day: 'numeric' }) => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-US', opts);
};

const cache = {};
async function getDay(s) {
  const month = s.slice(0, 7);
  cache[month] ??= fetch(`/data/daily/${month}.json`).then((r) => (r.ok ? r.json() : {})).catch(() => ({}));
  return (await cache[month])[s];
}

const catChips = (ids) =>
  ids.map((c) => `<a class="chip" href="/picks/#cat-${esc(c)}">${CATS[c]?.emoji || ''} ${esc(CATS[c]?.name || c)}</a>`).join('');

function dayCard(e, today) {
  const when = e.date === today ? 'Today' : pretty(e.date);
  return `<div class="daily-card">
  <div class="daily-moon">${moonSVG(e.angle, 120)}
    <p class="moon-facts"><strong>${esc(e.phaseName)}</strong><br>Moon in ${esc(e.moonSignName)} ${e.glyph}<br><span class="small">${e.illum}% illuminated</span></p>
  </div>
  <div class="daily-body">
    <p class="eyebrow">${esc(when)} · ${esc(pretty(e.date, { year: 'numeric', month: 'short', day: 'numeric' }))}</p>
    <h2>${esc(e.theme)}</h2>
    <p>${esc(e.line)}</p>
    <h3>Self-care ideas</h3>
    <ul class="ideas">${e.ideas.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>
    <h3>Categories for today</h3>
    <div class="chips">${catChips(e.categories)}</div>
  </div>
</div>`;
}

const today = ymd(new Date());

// Full Daily page
const full = document.getElementById('daily');
if (full) {
  const strip = document.getElementById('daily-strip');
  const view = document.getElementById('daily-view');
  const param = new URLSearchParams(location.search).get('d');
  let current = param && /^\d{4}-\d{2}-\d{2}$/.test(param) ? param : today;

  const days = [];
  for (let i = -7; i <= 7; i++) days.push(addDays(today, i));

  async function show(s) {
    current = s;
    const e = await getDay(s);
    view.innerHTML = e
      ? dayCard(e, today)
      : '<p class="card">The forecast for this date is not available yet. Please check back soon!</p>';
    strip.querySelectorAll('button').forEach((b) => b.setAttribute('aria-current', b.dataset.d === s ? 'date' : 'false'));
    track('daily_view', { date: s, relative: s === today ? 'today' : s < today ? 'past' : 'future' });
  }

  const entries = await Promise.all(days.map(getDay));
  strip.innerHTML = days
    .map((d, i) => {
      const e = entries[i];
      const label = d === today ? 'Today' : pretty(d, { weekday: 'short' });
      return `<button type="button" data-d="${d}"><span class="s-day">${label}</span><span class="s-date">${pretty(d, { month: 'short', day: 'numeric' })}</span><span class="s-moon" aria-hidden="true">${e ? moonSVG(e.angle, 26, 'moon-xs') : '·'}</span></button>`;
    })
    .join('');
  strip.addEventListener('click', (ev) => {
    const b = ev.target.closest('button[data-d]');
    if (!b) return;
    history.replaceState(null, '', b.dataset.d === today ? location.pathname : `?d=${b.dataset.d}`);
    show(b.dataset.d);
  });
  await show(current);
  strip.querySelector('[aria-current="date"]')?.scrollIntoView({ inline: 'center', block: 'nearest' });
}

// Small "today" widget on the home page
const mini = document.getElementById('daily-mini');
if (mini) {
  const e = await getDay(today);
  if (e) {
    mini.innerHTML = `<a class="mini-moon" href="/daily/">${moonSVG(e.angle, 72)}
      <span><span class="eyebrow">Today's beauty horoscope</span><br><strong>${esc(e.phaseName)} in ${esc(e.moonSignName)} ${e.glyph}</strong><br>${esc(e.theme)} →</span></a>`;
  }
}

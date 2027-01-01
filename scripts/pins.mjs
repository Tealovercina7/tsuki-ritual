// Renders Pinterest pins (1000x1500 PNG, text-only design — no brand/shop images) from
// notes/pins/<slug>/pins.json.   node scripts/pins.mjs [slug ...]   (no slug = every folder)
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { browserPath, HEADLESS } from './browser.mjs';

const esc = (s = '') => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const css = `
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600;700&family=Nunito+Sans:wght@400;600;700&display=swap');
*{box-sizing:border-box;margin:0}
html,body{width:1000px;height:1500px;overflow:hidden}
body{font-family:'Nunito Sans',Segoe UI,sans-serif;color:#45404f;background:#fbf6ee;
 background-image:radial-gradient(900px 600px at 95% -5%,#efe6fa 0,transparent 60%),radial-gradient(800px 700px at -10% 105%,#fbe3ea 0,transparent 60%);
 display:flex;flex-direction:column;padding:90px 80px 70px;position:relative}
.moon{position:absolute;top:66px;right:96px;width:100px;height:100px;border-radius:50%;box-shadow:-24px 12px 0 0 #d9cdef}
.eyebrow{font-size:30px;letter-spacing:.18em;text-transform:uppercase;color:#c56f86;font-weight:700;max-width:720px}
h1{font-family:'Cormorant Garamond',Georgia,serif;font-weight:600;font-size:100px;line-height:1.04;color:#3d3747;margin:28px 0 30px}
h1 em{font-style:italic;color:#8a78b0}
.sub{font-size:36px;line-height:1.45;color:#6f6878}
.list{margin-top:48px;display:flex;flex-direction:column;gap:22px}
.item{background:#fffdf9;border:2px solid #eadfce;border-radius:28px;padding:26px 34px;display:flex;gap:28px;align-items:center}
.n{flex:none;width:70px;height:70px;border-radius:50%;background:#f3d3da;color:#a8526b;font:700 36px 'Cormorant Garamond',Georgia,serif;display:flex;align-items:center;justify-content:center}
.item b{display:block;font-size:34px;color:#3d3747}
.item span{font-size:28px;color:#6f6878}
.main{flex:1;display:flex;flex-direction:column;justify-content:center;padding-bottom:60px}
.main.few h1{font-size:124px}
.foot{display:flex;justify-content:space-between;align-items:flex-end;font-size:30px;color:#6f6878}
.brand{font-family:'Cormorant Garamond',Georgia,serif;font-size:52px;font-weight:700;color:#3d3747}
.tag{background:#3d3747;color:#fbf6ee;border-radius:999px;padding:16px 30px;font-weight:700;font-size:28px}`;

export function pinHtml(p) {
  const h = esc(p.headline).replace(/\*([^*]+)\*/g, '<em>$1</em>');
  const items = (p.items || []).slice(0, 4).map((it, i) => `<div class="item"><div class="n">${i + 1}</div><div><b>${esc(it.t)}</b><span>${esc(it.s)}</span></div></div>`).join('');
  return `<!doctype html><html lang="en"><meta charset="utf-8"><style>${css}</style><body><div class="moon"></div>
<p class="eyebrow">${esc(p.eyebrow)}</p><div class="main${(p.items || []).length < 3 ? ' few' : ''}"><h1>${h}</h1><p class="sub">${esc(p.sub)}</p>
${items ? `<div class="list">${items}</div>` : ''}</div>
<div class="foot"><div><div class="brand">Tsuki Ritual</div>tsuki-ritual.pages.dev</div><div class="tag">${esc(p.tag)}</div></div></body></html>`;
}

export function renderPins(slug) {
  const dir = path.join('notes/pins', slug);
  const data = JSON.parse(fs.readFileSync(path.join(dir, 'pins.json'), 'utf8'));
  const browser = browserPath();
  if (!browser) return console.log('No browser found — pin PNGs skipped (pins.json is still there).');
  data.pins.forEach((p, i) => {
    const html = path.resolve(dir, `_pin-${i + 1}.html`);
    fs.writeFileSync(html, pinHtml(p));
    execFileSync(browser, [...HEADLESS, '--virtual-time-budget=5000', `--screenshot=${path.resolve(dir, `pin-${i + 1}.png`)}`, '--window-size=1000,1500', 'file:///' + html.replace(/\\/g, '/').replace(/^\//, '')], { stdio: 'ignore' });
    fs.rmSync(html);
  });
  console.log(`pins: ${slug} (${data.pins.length})`);
}

if (process.argv[1]?.endsWith('pins.mjs')) {
  const slugs = process.argv.slice(2).length ? process.argv.slice(2) : fs.readdirSync('notes/pins').filter((d) => fs.existsSync(path.join('notes/pins', d, 'pins.json')));
  slugs.forEach(renderPins);
}

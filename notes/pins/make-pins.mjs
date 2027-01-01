// Builds 3 Pinterest pins (1000x1500) as HTML, then screenshots them with Edge.
// Text-only design: no brand/shop images. Run: node notes/pins/make-pins.mjs
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const edge = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';

const css = `
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600;700&family=Nunito+Sans:wght@400;600;700&display=swap');
*{box-sizing:border-box;margin:0}
html,body{width:1000px;height:1500px;overflow:hidden}
body{font-family:'Nunito Sans',Segoe UI,sans-serif;color:#45404f;background:#fbf6ee;
 background-image:radial-gradient(900px 600px at 95% -5%,#efe6fa 0,transparent 60%),radial-gradient(800px 700px at -10% 105%,#fbe3ea 0,transparent 60%);
 display:flex;flex-direction:column;padding:90px 80px 70px;position:relative}
.moon{position:absolute;top:66px;right:96px;width:100px;height:100px;border-radius:50%;background:transparent;box-shadow:-24px 12px 0 0 #d9cdef}
.eyebrow{font-size:30px;letter-spacing:.18em;text-transform:uppercase;color:#c56f86;font-weight:700}
h1{font-family:'Cormorant Garamond',Georgia,serif;font-weight:600;font-size:104px;line-height:1.02;color:#3d3747;margin:28px 0 30px}
h1 em{font-style:italic;color:#8a78b0}
.sub{font-size:36px;line-height:1.45;color:#6f6878}
.list.tight{margin-top:40px;gap:18px}.list.tight .item{padding:22px 34px}
.list{margin-top:56px;display:flex;flex-direction:column;gap:26px}
.item{background:#fffdf9;border:2px solid #eadfce;border-radius:28px;padding:30px 36px;display:flex;gap:28px;align-items:center}
.n{flex:none;width:74px;height:74px;border-radius:50%;background:#f3d3da;color:#a8526b;font:700 38px 'Cormorant Garamond',Georgia,serif;display:flex;align-items:center;justify-content:center}
.item b{display:block;font-size:36px;color:#3d3747}
.item span{font-size:29px;color:#6f6878}
.foot{margin-top:auto;display:flex;justify-content:space-between;align-items:flex-end;font-size:30px;color:#6f6878}
.brand{font-family:'Cormorant Garamond',Georgia,serif;font-size:52px;font-weight:700;color:#3d3747}
.tag{background:#3d3747;color:#fbf6ee;border-radius:999px;padding:16px 30px;font-weight:700;font-size:28px}
.big{margin-top:70px;background:#fffdf9;border:2px solid #eadfce;border-radius:36px;padding:60px 58px;font-size:42px;line-height:1.55}
.big p+p{margin-top:24px}
`;

const item = (n, t, s) => `<div class="item"><div class="n">${n}</div><div><b>${t}</b><span>${s}</span></div></div>`;
const foot = (tag) => `<div class="foot"><div><div class="brand">Tsuki Ritual</div>tsuki-ritual.pages.dev</div><div class="tag">${tag}</div></div>`;

const pins = {
  'pin-1-routine': `<div class="moon"></div>
<p class="eyebrow">J-beauty hair care</p>
<h1>My Japanese<br>routine for <em>long,<br>dry hair</em></h1>
<p class="sub">Three simple steps. A few minutes a night.</p>
<div class="list">
${item(1, 'In the shower', 'An in-shower hair mask on dry-ends nights')}
${item(2, 'After towel-drying', 'A little hair milk on the lengths and ends')}
${item(3, 'While blow-drying', 'Comb through as the warm air goes in')}
</div>
${foot('Read my routine →')}`,
  'pin-2-four-items': `<div class="moon"></div>
<p class="eyebrow">Tried it myself</p>
<h1>5 Japanese<br>hair-care items<br><em>I actually use</em></h1>
<p class="sub">Honest notes from a 40-year-old in Japan with long hair.</p>
<div class="list tight">
${item(1, 'ROHTO Gyutto hair mask', 'Rinse-off, no waiting time')}
${item(2, 'ROHTO Gyutto hair milk', 'One of my best buys this year')}
${item(3, 'ORBIS hair milk', 'A brand I keep coming back to')}
${item(4, 'LOVECHROME combs (I have two)', 'My silver one hasn’t broken once')}
</div>
${foot('See all 5 →')}`,
  'pin-3-hair-milk': `<div class="moon"></div>
<p class="eyebrow">J-beauty basics</p>
<h1>What is a<br>Japanese<br><em>“hair milk”?</em></h1>
<div class="big">
<p>A light, milky <b>leave-in</b> you smooth onto towel-dried hair — then blow-dry as usual.</p>
<p>It’s a quiet everyday step in many Japanese bathrooms. Here’s how I use it for my long, dry hair.</p>
</div>
${foot('How I use it →')}`,
};

for (const [name, body] of Object.entries(pins)) {
  const html = path.join(dir, `${name}.html`);
  fs.writeFileSync(html, `<!doctype html><html lang="en"><meta charset="utf-8"><style>${css}</style><body>${body}</body></html>`);
  execFileSync(edge, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--virtual-time-budget=5000',
    `--screenshot=${path.join(dir, `${name}.png`)}`, '--window-size=1000,1500', 'file:///' + html.replace(/\\/g, '/')]);
  fs.rmSync(html);
  console.log('made', name + '.png');
}

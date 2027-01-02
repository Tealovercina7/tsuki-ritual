// Checks every affiliate link in data/products.mjs (and the astrology slot).
//   npm run check-links
// Some shops block automated checks (403/429) — open those by hand to be sure.
import { PRODUCTS, ASTROLOGY_SERVICE } from '../data/products.mjs';
import { isAwin, inspectAwin } from './awin.mjs';

const links = [...PRODUCTS.flatMap((p) => (p.links.length ? p.links.map((l) => [p.id, l.url, l.partner]) : [[p.id, '']])), ['astrology-service', ASTROLOGY_SERVICE.url]];
let bad = 0;
for (const [id, url, partner] of links) {
  if (!url) {
    console.log(`·  ${id}: no link yet`);
    continue;
  }
  if (isAwin(url)) { // not fetched: that would count as a click
    const r = inspectAwin(partner, url);
    if (!r.ok) bad++;
    console.log(`${r.ok ? '✓' : '✗'}  ${id} / ${partner}: ${r.ok ? (r.dest || 'short link') : r.error}`);
    continue;
  }
  try {
    const res = await fetch(url, { method: 'GET', redirect: 'follow', signal: AbortSignal.timeout(15000), headers: { 'user-agent': 'Mozilla/5.0 (link check)' } });
    const ok = res.ok;
    if (!ok) bad++;
    console.log(`${ok ? '✓' : '✗'}  ${id}: ${res.status}${res.redirected ? ` → ${res.url}` : ''}`);
  } catch (e) {
    bad++;
    console.log(`✗  ${id}: ${e.name === 'TimeoutError' ? 'timed out' : e.message}`);
  }
}
console.log(bad ? `\n${bad} link(s) need a look.` : '\nAll links OK ✓');
process.exitCode = bad ? 1 : 0;

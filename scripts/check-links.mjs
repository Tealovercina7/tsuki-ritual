// Checks every affiliate link in data/products.mjs (and the astrology slot).
//   npm run check-links
// Some shops block automated checks (403/429) — open those by hand to be sure.
import { PRODUCTS, ASTROLOGY_SERVICE } from '../data/products.mjs';

const links = [...PRODUCTS.map((p) => [p.id, p.url]), ['astrology-service', ASTROLOGY_SERVICE.url]];
let bad = 0;
for (const [id, url] of links) {
  if (!url) {
    console.log(`·  ${id}: no link yet`);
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

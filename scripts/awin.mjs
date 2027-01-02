// Awin link rules shared by add-link, check-links and qa.
// Never fetch an Awin link automatically: every fetch is recorded as a click on her account.
export const SHOP_HOSTS = { yesstyle: 'yesstyle.com', stylevana: 'stylevana.com' };
const hostIs = (h, d) => h === d || h.endsWith('.' + d);

export const isAwin = (url) => { try { const h = new URL(url).hostname; return hostIs(h, 'awin1.com') || hostIs(h, 'tidd.ly'); } catch { return false; } };

// → { ok, error, dest, short }. dest = the product page the link leads to (safe to open directly).
export function inspectAwin(partner, url) {
  const shop = SHOP_HOSTS[partner];
  if (!shop) return { ok: false, error: `unknown Awin shop: ${partner}` };
  let u;
  try { u = new URL(url); } catch { return { ok: false, error: 'not a URL' }; }
  if (u.protocol !== 'https:') return { ok: false, error: 'must start with https://' };
  if (hostIs(u.hostname, 'tidd.ly')) return { ok: true, short: true, dest: '' };
  if (!hostIs(u.hostname, 'awin1.com')) return { ok: false, error: `not an Awin link (${u.hostname})` };
  if (!/^\d+$/.test(u.searchParams.get('awinmid') || '') || !/^\d+$/.test(u.searchParams.get('awinaffid') || '')) return { ok: false, error: 'awinmid / awinaffid missing' };
  let d;
  try { d = new URL(u.searchParams.get('ued') || u.searchParams.get('p') || ''); } catch { return { ok: false, error: 'no product page in the link (ued missing)' }; }
  if (!hostIs(d.hostname, shop)) return { ok: false, error: `goes to ${d.hostname}, not ${shop}` };
  if (d.pathname.replace(/\/(en|us)?\/?$/, '') === '') return { ok: false, error: 'goes to the shop home page, not a product page' };
  return { ok: true, short: false, dest: d.href };
}

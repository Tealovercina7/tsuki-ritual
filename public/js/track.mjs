// Tiny analytics wrapper. Works with Plausible, GA4 or Umami if one is installed
// (see site.config.mjs). Without one, events are only shown in the browser console.
//
// Events:  quiz_complete · result_view · daily_view · affiliate_click · share_click
export function track(event, props = {}) {
  try {
    if (window.plausible) window.plausible(event, { props });
    if (window.gtag) window.gtag('event', event, props);
    if (window.umami) window.umami.track(event, props);
    if (location.hostname === 'localhost') console.info('[track]', event, props);
  } catch (_) {
    /* analytics must never break the page */
  }
}

// Cloudflare Web Analytics has no custom events, so a Tokyo Found click is counted as one view of
// /count/tokyo-found/<placement>/, and a product button as /count/shop/<shop>/<product id>/ (loaded in a hidden iframe; the link itself opens normally in a new tab).
function countView(path) {
  try {
    const f = document.createElement('iframe');
    f.src = path;
    f.title = 'count';
    f.setAttribute('aria-hidden', 'true');
    f.tabIndex = -1;
    f.style.cssText = 'position:absolute;width:1px;height:1px;border:0;left:-9999px;top:0';
    document.body.appendChild(f);
    setTimeout(() => f.remove(), 15000);
  } catch (_) { /* never break the page */ }
}
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[data-aff-partner="tokyofound"]');
  if (a) countView(`/count/tokyo-found/${(a.dataset.affPlacement || 'other').replace(/[^\w-]/g, '')}/`);
  const b = e.target.closest('a.btn-shop[data-aff]');
  if (b) countView(`/count/shop/${b.dataset.affPartner}/${b.dataset.aff}/`);
});

// Every affiliate link has data-aff="product id" — count clicks automatically.
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[data-aff]');
  if (!a) return;
  track('affiliate_click', {
    id: a.dataset.aff,
    partner: a.dataset.affPartner || '',
    placement: a.dataset.affPlacement || '',
    page: location.pathname,
  });
});

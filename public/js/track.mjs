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

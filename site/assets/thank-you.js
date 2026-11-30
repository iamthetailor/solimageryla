// Sol Imagery — /thank-you/ conversion tracking.
// Only treat this view as a real conversion if we arrived from a form submission:
// the homepage form stashes the chosen service under `sol_pending_lead` right before
// redirecting here, and we consume it once. Direct visits, refreshes, bookmarks and
// crawlers never fire a phantom Lead; a second genuine submission fires its own.
// (PageView is already fired by the base pixel in <head> on this full page load.)
(function () {
  'use strict';
  var service = null;
  try {
    service = sessionStorage.getItem('sol_pending_lead');
    if (service !== null) sessionStorage.removeItem('sol_pending_lead');
  } catch (err) { /* sessionStorage blocked — no pending conversion */ }
  if (service === null || typeof window.fbq !== 'function') return;

  // Attach the chosen package so Ads Manager can attribute conversions (and value)
  // per photobooth tier.
  var PACKAGES = {
    'Luxury Photobooth — Essential': { content_name: 'Essential', value: 400 },
    'Luxury Photobooth — Signature': { content_name: 'Signature', value: 600 },
    'Luxury Photobooth — Premier': { content_name: 'Premier', value: 1100 }
  };
  var pkg = PACKAGES[service];
  var leadParams = pkg
    ? { content_name: pkg.content_name, content_category: 'Luxury Photobooth', value: pkg.value, currency: 'USD' }
    : service
      ? { content_name: service }
      : undefined;
  window.fbq('track', 'Lead', leadParams);
})();

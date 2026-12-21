// Google Analytics (GA4) for every page at /time/: the same property and the same lines as the
// site's _includes/site/analytics.html, so the years are counted with the site. Each page loads
// this file in its <head> (<script src="/time/ga.js">), before its own scripts, which may then send
// an event through window.gtag (the future sends each question as "ask": future/app.js).
// - The one exception to the rule that nothing is loaded from another site (the owner's decision of
//   21 December 2026, after the site's own of 8 November). The ID must be the site's
//   `google_analytics` in _config.yml; change both together.
// - Only on shilingliang.com: a local preview (dev/serve.mjs, dev/check.mjs) counts nothing,
//   loads nothing from Google, and window.gtag stays undefined.
// - Google's script is requested only after the page's load event, so a slow or blocked Google
//   (mainland China, where these visits go uncounted) never delays the page. What is sent before
//   it arrives waits in dataLayer.
// - Google's advertising storage and personalisation are switched off, as on the site.
(function () {
  var ID = "G-EYT2D98Y6Z";
  if (!/(^|\.)shilingliang\.com$/.test(location.hostname)) return;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  gtag("consent", "default", { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
  gtag("js", new Date());
  gtag("config", ID);
  function load() {
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + ID;
    document.head.appendChild(s);
  }
  function later() { setTimeout(load, 0); }   // once the load event has finished
  if (document.readyState === "complete") later(); else addEventListener("load", later);
})();

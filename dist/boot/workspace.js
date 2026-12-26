
/* Workspace loader. A visitor reading the landing page downloads none of the workspace.
   It starts when someone has a session, follows a login/sign-up/e-mail link, or leaves the landing view. */
(function () {
  var doc = document, root = doc.documentElement, body = doc.body, started = false;
  var scripts = ["cpge-catalog.js?v=47", "curriculum-core.js?v=47", "prepa-picker.js?v=1", "app.js?v=60", "inside-kit.js?v=1", "productivity.js?v=1", "subject-organization.js?v=47", "learning-resources.js?v=58", "learning-content.js?v=58", "subject-workspace.js?v=59", "curriculum-workspace.js?v=48", "academy.js?v=56", "redesign.js?v=65", "product.js?v=60", "cnc-documents.js?v=54", "cnc-library.js?v=63", "concept-header.js?v=3", "workspace-refinement.js?v=1", "experience.js?v=55", "focus-core.js?v=38", "focus-workspace.js?v=63", "focus-studio.js?v=3", "tipe-core.js?v=77", "calendar-core.js?v=75", "connections.js?v=65", "tipe-workspace.js?v=79", "calendar-workspace.js?v=79", "plans-config.js?v=3", "upgrade.js?v=1", "colle-core.js?v=1", "colle-workspace.js?v=3", "epreuve-core.js?v=1", "epreuve-workspace.js?v=4", "studio.js?v=3", "mobile-dashboard.js?v=63", "dashboard-reference.js?v=65", "ai-core.js?v=65", "ai-workspace.js?v=62", "support-core.js?v=58", "support.js?v=66", "ai-live.js?v=59", "/vendor/supabase-2.102.0.js", "/auth-core.js?v=45", "/promo-admin.js?v=52", "instagram-admin.js?v=2", "admin-dashboard.js?v=60", "weekly-leaderboard.js?v=60", "home.js?v=8", "course.js?v=7", "inside.js?v=3"];
  var entry = 'auth.js?v=65';
  function start() {
    if (started) return;
    started = true;
    var last;
    scripts.forEach(function (src) { var s = doc.createElement('script'); s.src = src; s.async = false; body.appendChild(s); last = s; });
    function enter() { var m = doc.createElement('script'); m.type = 'module'; m.src = entry; body.appendChild(m); }
    last.addEventListener('load', enter);
    last.addEventListener('error', enter);
    setTimeout(function () { root.classList.remove('app-booting'); }, 10000);
  }
  function warm() {
    if (started) return;
    scripts.concat(entry).forEach(function (src) { var l = doc.createElement('link'); l.rel = 'prefetch'; l.href = src; doc.head.appendChild(l); });
  }
  function hasSession() {
    try { for (var i = 0; i < localStorage.length; i++) if (/^sb-.+-auth-token$/.test(localStorage.key(i))) return true; } catch (e) {}
    return false;
  }
  window.PrepagoBoot = { start: start };
  if (!body.classList.contains('landing-view') || hasSession()) { start(); return; }
  new MutationObserver(function () { if (!body.classList.contains('landing-view')) start(); }).observe(body, { attributes: true, attributeFilter: ['class'] });
  window.addEventListener('hashchange', function () { if (['#connexion', '#inscription', '#dashboard'].indexOf(location.hash) > -1) start(); });
  ['pointerdown', 'touchstart', 'focusin'].forEach(function (type) {
    doc.addEventListener(type, function (e) {
      if (e.target && e.target.closest && e.target.closest('[data-enter],a[href*="#connexion"],a[href*="#inscription"]')) start();
    }, { capture: true, passive: true });
  });
  function idle() { (window.requestIdleCallback || function (f) { setTimeout(f, 1500); })(warm, { timeout: 4000 }); }
  if (doc.readyState === 'complete') idle(); else window.addEventListener('load', idle);
})();



(function () {
  var root = document.documentElement, sheets = [].slice.call(document.querySelectorAll('link[data-app-style]'));
  root.classList.add('app-booting', 'app-styles-pending');
  function settle() { if (sheets.every(function (l) { return l.sheet || l.dataset.failed; })) root.classList.remove('app-styles-pending'); }
  sheets.forEach(function (l) {
    l.addEventListener('load', function () { l.media = 'all'; settle(); });
    l.addEventListener('error', function () { l.dataset.failed = '1'; settle(); });
  });
  settle();
  setTimeout(function () { sheets.forEach(function (l) { l.media = 'all'; }); root.classList.remove('app-styles-pending'); }, 6000);
})();


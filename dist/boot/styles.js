document.documentElement.classList.add('app-booting');
window.PrepagoLoadStyles = function () {
  const root = document.documentElement;
  const sheets = [...document.querySelectorAll('link[data-app-style]')];
  root.classList.add('app-styles-pending');
  let pending = sheets.length;
  const reveal = () => root.classList.remove('app-styles-pending');
  const timeout = setTimeout(reveal, 6000);
  function settled() {
    if (--pending === 0) { clearTimeout(timeout); reveal(); }
  }
  for (const sheet of sheets) {
    sheet.addEventListener('load', settled, {once:true});
    sheet.addEventListener('error', settled, {once:true});
    sheet.media = 'all';
    sheet.href = sheet.dataset.href;
  }
};

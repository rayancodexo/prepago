/* Shared pieces of the inside pages (Matières, Concours, Tâches, Calendrier, Progression, TIPE):
   the page header of the Accueil, one colour and one icon per subject, and small text helpers.
   Loaded early; it only builds strings, so nothing here touches the student's data. */
(() => {
  'use strict';

  /* Lucide outlines, 24 × 24. */
  const PATHS = {
    sigma: '<path d="M18 7V5a1 1 0 0 0-1-1H6.5a.5.5 0 0 0-.4.8l4.5 6a2 2 0 0 1 0 2.4l-4.5 6a.5.5 0 0 0 .4.8H17a1 1 0 0 0 1-1v-2"/>',
    atom: '<circle cx="12" cy="12" r="1"/><path d="M20.2 20.2c2.04-2.03.02-7.36-4.5-11.9-4.54-4.52-9.87-6.54-11.9-4.5-2.04 2.03-.02 7.36 4.5 11.9 4.54 4.52 9.87 6.54 11.9 4.5"/><path d="M15.7 15.7c4.52-4.54 6.54-9.87 4.5-11.9-2.03-2.04-7.36-.02-11.9 4.5-4.52 4.54-6.54 9.87-4.5 11.9 2.03 2.04 7.36.02 11.9-4.5"/>',
    book: '<path d="M12 5v16"/><path d="M20.001 19A2 2 0 0 0 22 17V5a2 2 0 0 0-1.999-2L16 3.002A5 5 0 0 0 12 5a5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 1.999 2H8a5 5 0 0 1 4 2 5 5 0 0 1 4-2z"/>',
    flask: '<path d="M14 2v6a2 2 0 0 0 .245.96l5.51 10.08A2 2 0 0 1 18 22H6a2 2 0 0 1-1.755-2.96l5.51-10.08A2 2 0 0 0 10 8V2"/><path d="M6.453 15h11.094"/><path d="M8.5 2h7"/>',
    cpu: '<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="8" y="8" width="8" height="8" rx="1"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M7 2v2M17 2v2M7 20v2M17 20v2M2 7h2M2 17h2M20 7h2M20 17h2"/>',
    cog: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M11 10.27 7 3.34M11 13.73l-4 6.93M14 12h8M17 20.66l-1-1.73M17 3.34l-1 1.73M20.66 17l-1.73-1M20.66 7l-1.73 1M3.34 17l1.73-1M3.34 7l1.73 1"/>',
    languages: '<path d="m5 8 6 6"/><path d="m4 14 6-6 2-3"/><path d="M2 5h12"/><path d="M7 2h1"/><path d="m22 22-5-10-5 10"/><path d="M14 18h6"/>',
    pen: '<path d="M13 21h8"/><path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/>',
    calendar: '<path d="M8 2v3M16 2v3"/><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    play: '<path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z"/>',
    left: '<path d="m15 18-6-6 6-6"/>',
    right: '<path d="m9 18 6-6-6-6"/>',
    down: '<path d="m6 9 6 6 6-6"/>',
    plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    dots: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
    external: '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
    file: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4M8 13h8M8 17h5"/>',
    timer: '<path d="M10 2h4M12 14l3-3"/><circle cx="12" cy="14" r="8"/>',
    trophy: '<path d="M10 14.66V17a1 1 0 0 1-1 1 2 2 0 0 0-2 2v2"/><path d="M14 14.66V17a1 1 0 0 0 1 1 2 2 0 0 1 2 2v2"/><path d="M17.916 10H19.5A2.5 2.5 0 0 0 22 7.5V5a1 1 0 0 0-1-1h-3"/><path d="M4 22h16"/><path d="M6 9a6 6 0 0 0 12 0V3a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1z"/><path d="M6.084 10H4.5A2.5 2.5 0 0 1 2 7.5V5a1 1 0 0 1 1-1h3"/>'
  };
  const icon = (name, size = 20, fill = false) => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="${fill ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PATHS[name] || PATHS.book}</svg>`;

  /* Same subject, same colour as on the Accueil (home.js). The .tone-* classes live in agenda.css. */
  const TONES = ['blue', 'orange', 'violet', 'green', 'rose', 'teal', 'amber', 'slate'];
  const KNOWN = [
    [/math/i, 'blue', 'sigma'], [/physi/i, 'violet', 'atom'], [/chimi/i, 'teal', 'flask'],
    [/arabe|traduction/i, 'green', 'languages'], [/anglais|english|langue|espagnol|allemand/i, 'orange', 'languages'],
    [/fran[cç]ais|philo|lettres|culture/i, 'rose', 'book'], [/informatique|info\b/i, 'slate', 'cpu'],
    [/ing[ée]nieur|industrielle|\bSI\b|g[ée]nie/i, 'amber', 'cog'], [/tipe/i, 'green', 'flask'],
    [/bio|svt|g[ée]o/i, 'green', 'book'], [/[ée]co|gestion|management/i, 'amber', 'book']
  ];
  function subjectStyle(name) {
    const text = String(name || ''), hit = KNOWN.find(([pattern]) => pattern.test(text));
    if (hit) return { tone: hit[1], icon: hit[2] };
    if (!text) return { tone: 'slate', icon: 'pen' };
    let hash = 0;
    for (const char of text) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
    return { tone: TONES[hash % TONES.length], icon: 'book' };
  }

  const plural = (n, word, many = `${word}s`) => `${n} ${n > 1 ? many : word}`;
  /* 75 -> "1 h 15", 45 -> "45 min" */
  function minutesText(value) {
    const n = Math.floor(Number(value) || 0);
    return n < 60 ? `${n} min` : `${Math.floor(n / 60)} h${n % 60 ? ` ${String(n % 60).padStart(2, '0')}` : ''}`;
  }
  const bar = (value, label) => `<span class="in-bar" role="progressbar" aria-label="${esc(label)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${value}"><i style="width:${value}%"></i></span>`;

  /* Title on the left, quiet facts under it, one main action on the right. */
  function head({ title, meta = [], actions = '', crumbs = '' }) {
    const facts = meta.filter(Boolean).map(item => `<span>${item}</span>`).join(' ');
    return `<header class="in-head"><div class="in-head-copy">${crumbs ? `<nav class="in-crumbs" aria-label="Fil d’Ariane">${crumbs}</nav>` : ''}<h1>${title}</h1>${facts ? `<p class="in-sub">${facts}</p>` : ''}</div>${actions ? `<div class="in-actions" data-in-actions>${actions}</div>` : ''}</header>`;
  }

  /* On tablet and desktop the search and bell icons sit just left of the page's own button. */
  let measured = null;
  const sizes = new ResizeObserver(place); // the button changes width when the stylesheet or the font arrives late
  function place() {
    const actions = document.querySelector('#page [data-in-actions]');
    if (actions !== measured) {
      sizes.disconnect();
      measured = actions;
      if (actions) sizes.observe(actions);
    }
    document.body.style.setProperty('--in-actions', actions && actions.offsetWidth ? `${actions.offsetWidth + 14}px` : '0px');
  }
  const page = document.querySelector('#page');
  if (page) new MutationObserver(place).observe(page, { childList: true });
  window.addEventListener('resize', place);
  document.fonts?.ready.then(place);

  window.PrepagoInside = Object.freeze({ icon, subjectStyle, plural, minutesText, bar, head });
})();

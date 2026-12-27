/* Courses: a chapter of Matières with its own course, summary sheet and corrected exercises.
   Each chapter is one file in /cours/: text, formulas in LaTeX, figures in SVG. This script opens it over the
   chapter list, typesets the formulas, runs the few moving figures and ticks the chapter's four usual steps.
   To publish a chapter: write its file, then add its curriculumId (cpge-catalog.js) to COURSES. */
(() => {
  'use strict';
  const { icon, subjectStyle } = window.PrepagoInside;
  const KATEX = '/vendor/katex-0.16.47/';

  const COURSES = {
    'psi:sup:physics:ce45f3202d': { file: '/cours/physique/regime-transitoire.html?v=2', extra: 'fiche et 8 exos corrigés' },
    'psi:sup:physics:348c760d5c': { file: '/cours/physique/mouvement-point.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:sup:physics:a27440e8b4': { file: '/cours/physique/lois-newton.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:sup:physics:d90f670f1a': { file: '/cours/physique/energie-mecanique.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:sup:physics:c363703b5a': { file: '/cours/physique/particules-chargees.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:sup:physics:92283a004f': { file: '/cours/physique/oscillateur-mecanique.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:sup:physics:474631462b': { file: '/cours/physique/moment-cinetique.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:sup:physics:0984fc0a13': { file: '/cours/physique/forces-centrales.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:sup:physics:fbfe0c69c3': { file: '/cours/physique/referentiel-non-galileen.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:sup:physics:4403f5b3de': { file: '/cours/physique/systeme-points.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:sup:physics:4bd0808e44': { file: '/cours/physique/mecanique-solide.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:sup:physics:3d9ffae4c9': { file: '/cours/physique/descriptions-systeme-equilibre.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:sup:physics:a1f779c308': { file: '/cours/physique/statique-fluides.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:sup:physics:b8d21b7d9f': { file: '/cours/physique/premier-principe.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:sup:physics:6d87721fe5': { file: '/cours/physique/deuxieme-principe.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:sup:physics:15ae2cd438': { file: '/cours/physique/changement-phase.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:sup:physics:78c0a0cd08': { file: '/cours/physique/machines-thermiques.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:spe:physics:d0a98fd288': { file: '/cours/physique/fluides-ecoulement.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:spe:physics:099aa62cdc': { file: '/cours/physique/cinematique-fluides.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:spe:physics:71c12f098a': { file: '/cours/physique/dynamique-fluides.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:spe:physics:55bd7a9b80': { file: '/cours/physique/bilans-fluides.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:spe:physics:13d6b2e813': { file: '/cours/physique/stabilite-systeme-lineaire.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:spe:physics:85f72f7cee': { file: '/cours/physique/oscillateurs.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:spe:physics:dcc8e69cdc': { file: '/cours/physique/electronique-numerique.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:spe:physics:69af114a65': { file: '/cours/physique/modulation-amplitude.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:spe:physics:94027aa729': { file: '/cours/physique/conduction-thermique.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:spe:physics:a3e32fd4fd': { file: '/cours/physique/diffusion-particules.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:spe:physics:609ea0d7cb': { file: '/cours/physique/transport-charge.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:spe:physics:ea34a973ae': { file: '/cours/physique/condensateur.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:spe:physics:cedf432ead': { file: '/cours/physique/equations-maxwell.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:spe:physics:6194442399': { file: '/cours/physique/forces-laplace.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:spe:physics:5964538735': { file: '/cours/physique/induction.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:spe:physics:1c80ab20a4': { file: '/cours/physique/milieux-ferromagnetiques.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:spe:physics:2f37e7d306': { file: '/cours/physique/conversion-statique.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:spe:physics:08391cc37e': { file: '/cours/physique/conversion-electromecanique.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:spe:physics:df06ea3866': { file: '/cours/physique/conversion-electronique.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:spe:physics:b7a0dc3f7a': { file: '/cours/physique/propagation-non-dispersive.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:spe:physics:4f52c91dea': { file: '/cours/physique/ondes-sonores.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:spe:physics:91ad30dcbb': { file: '/cours/physique/ondes-em-vide.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:spe:physics:ef3caae59e': { file: '/cours/physique/propagation-dispersive.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:spe:physics:8a8b9e51e4': { file: '/cours/physique/interferences.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:spe:physics:26366ffaf8': { file: '/cours/physique/reseau-plan.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:spe:physics:831c19c31a': { file: '/cours/physique/mesures-incertitudes.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:sup:physics:935022c8e1': { file: '/cours/physique/lois-generales-arqs.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:sup:physics:997cc38ddd': { file: '/cours/physique/circuits-lineaires.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:sup:physics:e7617ecdcc': { file: '/cours/physique/sinusoidal-force.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:sup:physics:e396a71f99': { file: '/cours/physique/filtrage-lineaire.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:sup:physics:753a575e87': { file: '/cours/physique/amplificateur-lineaire-integre.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:sup:physics:ccb404dfb6': { file: '/cours/physique/optique-geometrique.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:sup:physics:15d2df09b9': { file: '/cours/physique/images-gauss.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:sup:physics:bc30bcbbc4': { file: '/cours/physique/dispositifs-optiques.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:sup:physics:8b6ad36080': { file: '/cours/physique/physique-quantique.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:sup:physics:651391bf5e': { file: '/cours/physique/champ-electrostatique.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:sup:physics:947ae6a8b4': { file: '/cours/physique/dipole-electrostatique.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:sup:physics:11ccc4e6d4': { file: '/cours/physique/champ-magnetostatique.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:sup:physics:20af70ecdf': { file: '/cours/physique/dipole-magnetique.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:sup:physics:831c19c31a': { file: '/cours/physique/mesures-incertitudes.html?v=1', extra: 'fiche et 8 exos corrigés' }
  };
  const PARTS = {
    course: { tab: 'Cours', todo: 'J’ai fini le cours', done: 'Cours terminé', next: 'le résumé' },
    summary: { tab: 'Résumé', todo: 'Je connais la fiche', done: 'Résumé terminé', next: 'les exos faciles' },
    easy: { tab: '<em>Exos </em>faciles', todo: 'J’ai fait les exos faciles', done: 'Exos faciles terminés', next: 'les exos avancés' },
    advanced: { tab: '<em>Exos </em>avancés', todo: 'J’ai fait les exos avancés', done: 'Exos avancés terminés' }
  };

  let view = null; // the open course: { subjectId, chapterId, part, root, ready }
  const courseOf = chapter => COURSES[chapter?.curriculumId] || null;
  const $ = selector => view?.root?.querySelector(selector);
  const $$ = selector => [...(view?.root?.querySelectorAll(selector) || [])];
  function find(subjectId, chapterId) {
    const subject = state.subjects.find(item => item.id === subjectId);
    return { subject, chapter: subject?.chapters.find(item => item.id === chapterId) };
  }

  /* ---- Files and formulas, loaded with the first course ------------------------------------ */
  const files = new Map();
  function file(url) {
    if (!files.has(url)) {
      files.set(url, fetch(url).then(answer => {
        if (!answer.ok) throw new Error(`course ${answer.status}`);
        return answer.text().then(text => text.replace(/^<meta charset="utf-8"><meta http-equiv="Content-Security-Policy"[^>]*>\s*/, ''));
      }).catch(error => { files.delete(url); throw error; }));
    }
    return files.get(url);
  }
  let mathReady = null;
  function math() {
    if (window.renderMathInElement) return Promise.resolve();
    const add = (tag, attributes) => new Promise((resolve, reject) => document.head.append(Object.assign(document.createElement(tag), attributes, { onload: resolve, onerror: reject })));
    mathReady ||= Promise.all([add('link', { rel: 'stylesheet', href: `${KATEX}katex.min.css` }), add('script', { src: `${KATEX}katex.min.js` }).then(() => add('script', { src: `${KATEX}auto-render.min.js` }))])
      .catch(error => { mathReady = null; throw error; });
    return mathReady;
  }
  function typeset(panel) {
    if ('typeset' in panel.dataset) return;
    panel.dataset.typeset = '';
    window.renderMathInElement(panel, { throwOnError: false, delimiters: [{ left: '\\[', right: '\\]', display: true }, { left: '\\(', right: '\\)', display: false }] });
    /* A comma or a bracket never ends up alone on the next line. */
    panel.querySelectorAll('.katex').forEach(node => {
      if (node.closest('.katex-display')) return;
      const box = node.parentNode, after = box.nextSibling, before = box.previousSibling;
      const end = after?.nodeType === 3 && /^\u00a0?[.,;:?)]+/.exec(after.data)?.[0], opens = before?.nodeType === 3 && before.data.endsWith('(');
      if (!end && !opens) return;
      const pieces = node.querySelectorAll('.base');
      if (pieces.length > 2) { // a long formula may wrap: only its last piece keeps the comma
        if (!end) return;
        const mark = document.createElement('span');
        mark.className = 'co-mark';
        mark.textContent = end;
        pieces[pieces.length - 1].append(mark);
        after.data = after.data.slice(end.length);
        return;
      }
      const keep = document.createElement('span');
      keep.className = 'co-nowrap';
      box.before(keep);
      if (opens) { before.data = before.data.slice(0, -1); keep.append('('); }
      keep.append(box);
      if (end) { keep.append(end); after.data = after.data.slice(end.length); }
    });
  }

  /* ---- Moving figures: <div data-lab="name"> in a chapter file -------------------------------- */
  /* Step response of a second-order system: [s, ds/dx], with x = ω0·t and s going from 0 to 1. */
  function secondOrder(x, q) {
    const k = 1 / (2 * q);
    if (Math.abs(q - .5) < 1e-9) return [1 - (1 + x) * Math.exp(-x), x * Math.exp(-x)];
    if (q > .5) {
      const w = Math.sqrt(1 - k * k), fade = Math.exp(-k * x);
      return [1 - fade * (Math.cos(w * x) + k / w * Math.sin(w * x)), fade * Math.sin(w * x) / w];
    }
    const r = Math.sqrt(k * k - 1), a = Math.exp((r - k) * x), b = Math.exp((-r - k) * x);
    return [1 - ((a + b) / 2 + k / r * (a - b) / 2), (a - b) / (2 * r)];
  }
  function curve(points, at) {
    let d = '';
    for (let i = 0; i <= points; i++) { const [x, y] = at(i / points); d += `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`; }
    return d;
  }
  /* A slider, the sentence next to it and the buttons that jump to a value. draw(value) redraws and returns the sentence. */
  function slide(lab, draw) {
    const slider = lab.querySelector('input'), output = lab.querySelector('output');
    const show = () => {
      output.textContent = draw(Number(slider.value));
      slider.setAttribute('aria-valuetext', output.textContent.replace(' · ', ', '));
    };
    slider.addEventListener('input', show);
    lab.addEventListener('click', event => {
      const pick = event.target.closest('[data-q]');
      if (pick) { slider.value = pick.dataset.q; show(); }
    });
    show();
  }
  const fr = number => String(number).replace('.', ',').replace('-', '−');
  const label = (x, y, text, size = 18) => `<text class="it" x="${x}" y="${y}" font-size="${size}">${text}</text>`;
  const word = (x, y, text, more = '') => `<text class="sm" style="font-size:16px" x="${x}" y="${y}" ${more}>${text}</text>`;
  const low = text => `<tspan font-size="70%" dy="5">${text}</tspan>`, up = text => `<tspan font-style="normal" font-family="KaTeX_Main">${text}</tspan>`;
  const point = (x, y) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="7" fill="var(--tone)"/>`;
  const BLUE = '#2451C6';
  const arrow = (x1, y1, x2, y2, colour = 'var(--tone)', width = 3) => {
    const angle = Math.atan2(x2 - x1, y1 - y2) * 180 / Math.PI;
    return `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}" style="fill:none;stroke:${colour};stroke-width:${width}"/><path d="M-6 9L0 0L6 9" transform="translate(${x2.toFixed(1)} ${y2.toFixed(1)}) rotate(${angle.toFixed(1)})" style="fill:none;stroke:${colour};stroke-width:${width}"/>`;
  };

  const LABS = {
    /* Series RLC under a voltage step: u_C(t) and its phase portrait for a chosen Q. */
    rlc(lab) {
      const VALUES = [.1, .2, .3, .4, .5, .6, .7, .8, 1, 1.5, 2, 3, 4, 5, 7, 10], uC = `u${low('C')}`;
      slide(lab, index => {
        const q = VALUES[index], name = q === .5 ? 'Critique' : q > .5 ? 'Pseudo-périodique' : 'Apériodique';
        const tx = t => 40 + t * 12.2, ty = s => 262 - s * 118, px = s => 34 + s * 122, py = d => 150 - d * 118;
        lab.querySelector('[data-plot=time]').innerHTML = `<path class="ax" d="M40 14V262H414"/><path class="dash" d="M40 ${ty(1)}H414"/>${label(18, ty(1) + 6, 'E')}${label(402, 284, 't')}<path class="curve" d="${curve(420, p => [tx(p * 30), ty(secondOrder(p * 30, q)[0])])}"/>`;
        lab.querySelector('[data-plot=phase]').innerHTML = `<path class="ax" d="M34 14V286M34 150H292"/>${label(268, 172, uC)}<path class="curve is-thin" d="${curve(900, p => { const [s, d] = secondOrder(p * Math.max(30, 14 * q, 5 / q), q); return [px(s), py(d)]; })}"/><circle cx="${px(1)}" cy="150" r="5" fill="#121E35"/><path class="dash" d="M${px(1)} 150V278"/>${label(px(1) - 6, 297, 'E', 17)}${label(42, 26, `d${uC}<tspan dy="-5">/dt</tspan>`, 17)}`;
        return `Q = ${fr(q)} · ${name}`;
      });
    },

    /* Inverting amplifier built with a first-order op-amp (gain × bandwidth = 1 MHz): its gain, and a 20 kHz sine at its output. */
    gain(lab) {
      const RATIOS = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000], tx = f => 52 + (Math.log10(f) - 1) * 63, ty = db => 226 - db * 2, db = g => 20 * Math.log10(g);
      const digits = value => fr(value >= 100 ? Math.round(value / 10) * 10 : value >= 10 ? Math.round(value) : value.toFixed(1));
      slide(lab, index => {
        const ratio = RATIOS[index], cut = 1e6 / (1 + ratio), gain = f => ratio / Math.hypot(1, f / cut), at = p => 10 ** (1 + p * 5.6);
        const rows = [0, 40, 80].map(value => `<path class="ax" style="stroke:#D5DCE7" d="M52 ${ty(value)}H405"/>${word(44, ty(value) + 5, `${value} dB`, 'text-anchor="end"')}`).join('');
        const columns = [[10, '10 Hz'], [1e3, '1 kHz'], [1e5, '100 kHz']].map(([f, name]) => word(tx(f), 278, name, `text-anchor="${f === 10 ? 'start' : 'middle'}"`)).join('');
        lab.querySelector('[data-plot=bode]').innerHTML = `${rows}${columns}<path class="ax" d="M52 16V256H408"/>
          <path class="dash" d="${curve(120, p => { const f = at(p); return [tx(f), ty(db(1e5 / Math.hypot(1, f / 10)))]; })}"/>
          <path class="curve" d="${curve(160, p => { const f = at(p); return [tx(f), ty(db(gain(f)))]; })}"/>
          <path class="dash" d="M${tx(cut).toFixed(1)} ${ty(db(gain(cut))).toFixed(1)}V256"/>${point(tx(cut), ty(db(gain(cut))))}${label(tx(cut) + (cut > 2e5 ? -22 : 8), 248, `f${low('c')}`)}`;
        const left = Math.hypot(1, 2e4 / cut), late = Math.atan(2e4 / cut), wave = (height, lag) => curve(160, p => [22 + p * 258, 158 - height * Math.sin(4 * Math.PI * p - lag)]);
        lab.querySelector('[data-plot=time]').innerHTML = `<path class="ax" d="M22 40V276M22 158H290"/><path class="dash" d="${wave(100, 0)}"/><path class="curve" d="${wave(100 / left, late)}"/>${word(150, 24, `amplitude : ${Math.round(100 / left)} % de l’idéal`, 'text-anchor="middle"')}`;
        return `${ratio.toLocaleString('fr-FR')} · coupure ${digits(cut / 1e3)} kHz`;
      });
    },

    /* Hysteresis comparator next to a simple one: only the first remembers where it comes from. */
    hysteresis(lab) {
      const EDGE = 5, tx = v => 210 + v * 18, sx = v => 150 + v * 13, TOP = 62, BOTTOM = 232;
      let high = false;
      const names = (x, axis) => `${label(x, 24, `v${low('s')}`)}${label(axis, 170, `v${low('e')}`)}`;
      slide(lab, value => {
        if (value > EDGE) high = true; else if (value < -EDGE) high = false;
        const sign = value > 0, y = up => up ? TOP : BOTTOM;
        lab.querySelector('[data-plot=cycle]').innerHTML = `<path class="ax" d="M26 147H398M210 280V14"/>${names(218, 380)}
          <path class="v" style="stroke:#B9C3D6;stroke-width:3" d="M${tx(-9.8)} ${BOTTOM}H${tx(EDGE)}V${TOP}M${tx(9.8)} ${TOP}H${tx(-EDGE)}V${BOTTOM}"/>
          <path class="v" style="stroke:#7F8DA6" d="M-6 9L0 0L6 9" transform="translate(${tx(EDGE)} 112)"/><path class="v" style="stroke:#7F8DA6" d="M-6 9L0 0L6 9" transform="translate(${tx(-EDGE)} 182) rotate(180)"/>
          ${label(tx(EDGE) + 8, 168, `+V${low('b')}`)}${label(tx(-EDGE) - 40, 136, `−V${low('b')}`)}${label(150, 50, `+V${low(up('sat'))}`)}${label(216, 254, `−V${low(up('sat'))}`)}
          <path class="curve" d="${high ? `M${tx(-EDGE)} ${TOP}H${tx(9.8)}` : `M${tx(-9.8)} ${BOTTOM}H${tx(EDGE)}`}"/>${point(tx(value), y(high))}`;
        lab.querySelector('[data-plot=simple]').innerHTML = `<path class="ax" d="M14 147H290M150 280V14"/>${names(158, 268)}
          <path class="v" style="stroke:#B9C3D6;stroke-width:3" d="M${sx(-9.8)} ${BOTTOM}H150V${TOP}H${sx(9.8)}"/>
          <path class="curve" d="${sign ? `M150 ${TOP}H${sx(9.8)}` : `M${sx(-9.8)} ${BOTTOM}H150`}"/>${point(sx(value), y(sign))}`;
        return `${fr(value)} V · sortie à ${high ? '+' : '−'}Vsat`;
      });
    },

    /* Wien oscillator whose amplifier clips at ±14 V. Time in units of RC: v is the series capacitor, u the filter's output. */
    wien(lab) {
      const GAINS = [2.6, 2.8, 2.9, 3, 3.05, 3.1, 3.2, 3.3, 3.5, 3.8, 4.2, 4.6], SAT = 14, STEP = .02;
      const output = (gain, u) => Math.max(-SAT, Math.min(SAT, gain * u));
      function run(gain, duration) {
        const slope = (v, u) => { const s = output(gain, u); return [s - u - v, s - 2 * u - v]; }, out = [];
        let v = 0, u = 1 / gain;
        for (let i = 0; i <= duration / STEP; i++) {
          out.push(output(gain, u));
          const a = slope(v, u), b = slope(v + a[0] * STEP / 2, u + a[1] * STEP / 2);
          v += b[0] * STEP; u += b[1] * STEP;
        }
        return out;
      }
      /* One period of the settled signal, its first harmonic and its distortion. */
      function settle(gain) {
        const s = run(gain, 900), ends = [];
        for (let i = s.length - 1; i > 0 && ends.length < 2; i--) if (s[i - 1] < 0 && s[i] >= 0) ends.push(i - s[i] / (s[i] - s[i - 1]));
        const [end, start] = ends, at = p => { const x = start + (p % 1) * (end - start), i = Math.floor(x); return s[i] + (s[i + 1] - s[i]) * (x - i); };
        const part = n => { let a = 0, b = 0; for (let i = 0; i < 720; i++) { const y = at(i / 720), t = 2 * Math.PI * n * i / 720; a += y * Math.cos(t) / 360; b += y * Math.sin(t) / 360; } return [a, b]; };
        const first = part(1), size = n => Math.hypot(...part(n));
        let rest = 0;
        for (let n = 2; n <= 15; n++) rest += size(n) ** 2;
        return { at, pure: p => first[0] * Math.cos(2 * Math.PI * p) + first[1] * Math.sin(2 * Math.PI * p), distortion: 100 * Math.sqrt(rest) / Math.hypot(...first) };
      }
      const ty = s => 150 - s * 8, limits = width => `<path class="dash" d="M30 ${ty(SAT)}H${width}M30 ${ty(-SAT)}H${width}"/>`;
      const memory = new Map();
      slide(lab, index => {
        const gain = GAINS[index], begin = run(gain, 80);
        if (gain > 3 && !memory.has(gain)) memory.set(gain, settle(gain));
        const end = memory.get(gain);
        lab.querySelector('[data-plot=start]').innerHTML = `<path class="ax" d="M30 14V286M30 150H408"/>${limits(400)}${label(36, 28, `+V${low(up('sat'))}`, 17)}${label(396, 172, 't')}<path class="curve is-thin" d="${curve(800, p => [30 + p * 370, ty(begin[Math.round(p * (begin.length - 1))])])}"/>`;
        const shape = f => curve(240, p => [30 + p * 250, ty(f(p * 2))]);
        lab.querySelector('[data-plot=steady]').innerHTML = `<path class="ax" d="M30 14V286M30 150H292"/>${limits(284)}${end ? `<path class="curve" d="${shape(end.at)}"/><path class="dash" style="stroke:#121E35" d="${shape(end.pure)}"/>` : gain === 3 ? `<path class="curve" d="${shape(p => Math.sin(2 * Math.PI * p))}"/>` : '<path class="curve" d="M30 150H280"/>'}`;
        return `A = ${fr(gain)} · ${end ? `TDH ${fr(end.distortion.toFixed(end.distortion < 10 ? 1 : 0))} %` : gain === 3 ? 'cas théorique' : 's’éteint'}`;
      });
    },

    /* Sampling at 10 kHz: the real sine, the samples, and the slower sine that goes through the same points. */
    repliement(lab) {
      const RATE = 10, sx = f => 22 + f * 13;
      slide(lab, f => {
        const seen = Math.abs(f - RATE * Math.round(f / RATE)), right = f === seen, tx = t => 24 + t * 372, ty = y => 150 - y * 104;
        const sine = (freq, points) => curve(points, t => [tx(t), ty(Math.cos(2 * Math.PI * freq * t))]);
        const dots = Array.from({ length: RATE + 1 }, (_, n) => point(tx(n / RATE), ty(Math.cos(2 * Math.PI * f * n / RATE)))).join('');
        lab.querySelector('[data-plot=time]').innerHTML = `<path class="ax" d="M24 26V274M24 150H408"/>${label(396, 172, 't')}${right ? '' : `<path class="v" style="stroke:${BLUE};stroke-width:1.6" d="${sine(f, 700)}"/>`}<path class="curve" d="${sine(seen, 300)}"/>${dots}`;
        const line = (freq, colour) => `<path class="curve" style="stroke:${colour};stroke-width:7;stroke-linecap:butt" d="M${sx(freq)} 232V92"/>`;
        lab.querySelector('[data-plot=lines]').innerHTML = `<rect x="22" y="60" width="${5 * 13}" height="172" style="fill:var(--tone-bg)"/><path class="ax" d="M22 40V232H292"/><path class="dash" d="M${sx(5)} 60V232M${sx(10)} 60V232M${sx(20)} 60V232"/>
          ${right ? '' : line(f, BLUE)}${line(seen, 'var(--tone)')}${label(sx(5) - 16, 256, `f${low('e')}<tspan dy="-5">/</tspan>${up('2')}`)}${label(sx(10) - 6, 256, `f${low('e')}`)}${label(sx(20) - 14, 256, `${up('2')}f${low('e')}`)}${word(24, 52, 'affiché')}`;
        return `${f} kHz · ${right ? (f === 5 ? 'à la limite' : 'bien affiché') : `tu lis ${seen ? `${seen} kHz` : '0 Hz'}`}`;
      });
    },

    /* Amplitude modulation: the signal for a chosen m, and its envelope next to what was sent. */
    am(lab) {
      const sent = (m, p) => 1 + m * Math.cos(4 * Math.PI * p);
      slide(lab, value => {
        const m = value / 10, ty = y => 150 - y * 46, ey = y => 206 - y * 64;
        const edge = sign => curve(200, p => [24 + p * 372, ty(sign * sent(m, p))]);
        lab.querySelector('[data-plot=wave]').innerHTML = `<path class="ax" d="M24 20V280M24 150H408"/>${label(396, 172, 't')}<path class="curve is-thin" style="stroke-width:2" d="${curve(1500, p => [24 + p * 372, ty(sent(m, p) * Math.cos(56 * Math.PI * p))])}"/><path class="dash" style="stroke:#121E35" d="${edge(1)}${edge(-1)}"/>`;
        const shape = f => curve(300, p => [22 + p * 258, ey(f(p))]);
        lab.querySelector('[data-plot=envelope]').innerHTML = `<path class="ax" d="M22 30V270M22 206H292"/><path class="curve" d="${shape(p => Math.abs(sent(m, p)))}"/><path class="dash" style="stroke:#121E35" d="${shape(p => sent(m, p))}"/>`;
        return `m = ${fr(m)} · ${m === 0 ? 'porteuse seule' : m < 1 ? 'enveloppe fidèle' : m === 1 ? 'à la limite' : 'surmodulation'}`;
      });
    },
    /* Density of air in a small cube: 60 measures. The spread is 1/√N for N molecules. */
    meso(lab) {
      const noise = []; // the same 60 normal draws for every size
      for (let i = 0, seed = 10; i < 60; i++) {
        const next = () => { seed = seed * 16807 % 2147483647; return seed / 2147483647; };
        noise.push(Math.sqrt(-2 * Math.log(next())) * Math.cos(2 * Math.PI * next()));
      }
      const spread = side => 1 / Math.sqrt(2.4e25 * (side * 1e-9) ** 3), sx = side => 62 + (Math.log10(side) - 1) * 104, sy = gap => 26 - (Math.log10(gap) + .4) * 56;
      const percent = gap => fr(gap < .001 ? (gap * 100).toFixed(2) : gap < .1 ? (gap * 100).toFixed(1) : Math.round(gap * 100));
      slide(lab, index => {
        const side = 10 ** (1 + index / 4), gap = spread(side), ty = y => 150 - (y - 1) * 200;
        lab.querySelector('[data-plot=density]').innerHTML = `<path class="ax" d="M44 20V280H410"/>${word(36, ty(1) + 5, '1', 'text-anchor="end"')}${word(36, ty(1.5) + 5, '1,5', 'text-anchor="end"')}${word(36, ty(.5) + 5, '0,5', 'text-anchor="end"')}<path class="dash" d="M44 ${ty(1)}H410"/><path class="curve is-thin" d="M${noise.map((g, i) => `${(50 + i * 6).toFixed(1)} ${ty(1 + g * gap).toFixed(1)}`).join('L')}"/>`;
        lab.querySelector('[data-plot=spread]').innerHTML = `<path class="ax" d="M62 16V252H290"/>${[[.1, '10 %'], [.01, '1 %'], [.001, '0,1 %']].map(([g, name]) => `<path class="ax" style="stroke:#D5DCE7" d="M62 ${sy(g).toFixed(1)}H286"/>${word(56, sy(g) + 5, name, 'text-anchor="end"')}`).join('')}${[[10, '10 nm'], [100, '100 nm'], [1000, '1 µm']].map(([s, name]) => word(sx(s), 276, name, `text-anchor="${s === 1000 ? 'end' : 'middle'}"`)).join('')}<path class="curve" d="M${sx(10)} ${sy(spread(10)).toFixed(1)}L${sx(1000)} ${sy(spread(1000)).toFixed(1)}"/>${point(sx(side), sy(gap))}`;
        return `${side < 999 ? `${Math.round(side)} nm` : '1 µm'} · écart ${percent(gap)} %`;
      });
    },

    /* Isothermal atmosphere: pressure up to 20 km, and 300 molecules placed with the same law. */
    atmo(lab) {
      const TOP = 20, dots = Array.from({ length: 300 }, (_, i) => [(i * .618034) % 1, (i + .5) / 300]);
      slide(lab, T => {
        const H = 8.31 * T / (.029 * 9.8) / 1e3, tx = z => 44 + z * 17.8, ty = p => 256 - p * 220;
        lab.querySelector('[data-plot=curve]').innerHTML = `<path class="ax" d="M44 16V256H410"/>${label(12, 42, `P${low(up('0'))}`)}${[5, 10, 15, 20].map(z => word(z === 20 ? 412 : tx(z), 280, z === 20 ? '20 km' : z, `text-anchor="${z === 20 ? 'end' : 'middle'}"`)).join('')}<path class="curve" d="${curve(120, p => [tx(p * TOP), ty(Math.exp(-p * TOP / H))])}"/>${H < TOP ? `<path class="dash" d="M44 ${ty(Math.exp(-1)).toFixed(1)}H${tx(H).toFixed(1)}V256"/>${point(tx(H), ty(Math.exp(-1)))}${label(tx(H) + 10, 248, 'H')}` : ''}`;
        const height = u => -H * Math.log(1 - u * (1 - Math.exp(-TOP / H)));
        lab.querySelector('[data-plot=column]').innerHTML = `<path class="ax" d="M60 12V280H250V12"/>${word(52, 24, '20 km', 'text-anchor="end"')}${word(52, 280, '0', 'text-anchor="end"')}${dots.map(([x, u]) => `<circle cx="${(66 + x * 178).toFixed(1)}" cy="${(277 - height(u) * 13).toFixed(1)}" r="2.6" fill="var(--tone)"/>`).join('')}`;
        return `T = ${T} K · H = ${fr(H.toFixed(1))} km`;
      });
    },

    /* Isothermal compression from P0 to 4 P0 in N steps: each step costs P_ext × ΔV. */
    etapes(lab) {
      const tx = v => 44 + v * 340, ty = p => 262 - p * 56, work = n => n * (4 ** (1 / n) - 1), wx = n => 40 + (n - 1) * 8.4, wy = w => 256 - w * 72;
      slide(lab, n => {
        const r = 4 ** (1 / n), stairs = Array.from({ length: n }, (_, i) => `L${tx(r ** -i).toFixed(1)} ${ty(r ** (i + 1)).toFixed(1)}L${tx(r ** -(i + 1)).toFixed(1)} ${ty(r ** (i + 1)).toFixed(1)}`).join('');
        lab.querySelector('[data-plot=pv]').innerHTML = `<path d="M${tx(1)} ${ty(0)}${stairs}L${tx(.25)} ${ty(0)}Z" style="fill:var(--tone-bg)"/><path class="ax" d="M44 16V262H410"/>${label(52, 24, 'P')}${label(396, 284, 'V')}${label(4, ty(1) + 6, `P${low(up('0'))}`, 17)}${label(2, ty(4) + 6, `${up('4')}P${low(up('0'))}`, 17)}<path class="dash" d="M44 ${ty(1)}H${tx(1)}M44 ${ty(4)}H${tx(.25)}"/><path class="curve" style="stroke:${BLUE}" d="${curve(80, p => { const v = 1 - .75 * p; return [tx(v), ty(1 / v)]; })}"/><path class="v" style="stroke-width:2.4" d="M${tx(1)} ${ty(1)}${stairs}"/><text class="sm" style="font-size:16px;fill:${BLUE}" x="140" y="${n === 1 ? 190 : 60}" ${n === 1 ? '' : 'dx="110"'}>isotherme</text>`;
        lab.querySelector('[data-plot=work]').innerHTML = `<path class="ax" d="M40 16V256H292"/>${label(12, 30, 'W')}<path class="dash" d="M40 ${wy(Math.log(4)).toFixed(1)}H290"/>${label(150, wy(Math.log(4)) + 24, `nRT ${up('ln 4')}`, 17)}${Array.from({ length: 30 }, (_, i) => `<circle cx="${wx(i + 1).toFixed(1)}" cy="${wy(work(i + 1)).toFixed(1)}" r="2.6" fill="#7F8DA6"/>`).join('')}${point(wx(n), wy(work(n)))}${word(288, 280, 'étapes', 'text-anchor="end"')}`;
        return `${n} étape${n > 1 ? 's' : ''} · W = ${fr(work(n).toFixed(2))} nRT`;
      });
    },

    /* Two blocks of 1 kJ/K at 360 K and 280 K: entropy created once the heat Q has moved from hot to cold. */
    contact(lab) {
      const created = q => 1e3 * (Math.log((360 - q) / 360) + Math.log((280 + q) / 280)), tx = q => 44 + q * 4.4, ty = s => 250 - s * 13;
      slide(lab, q => {
        const s = created(q), part = (a, b, style) => `<path class="curve" style="${style}" d="${curve(60, p => { const x = a + (b - a) * p; return [tx(x), ty(created(x))]; })}"/>`;
        lab.querySelector('[data-plot=entropy]').innerHTML = `<path class="ax" d="M44 16V250H410"/>${label(10, 32, `S${low('c')}`)}${word(tx(40), 274, '40 kJ', 'text-anchor="middle"')}${word(412, 274, '80 kJ', 'text-anchor="end"')}<path class="dash" d="M${tx(40)} 250V${ty(created(40)).toFixed(1)}"/>${part(0, 40, '')}${part(40, 80, 'stroke:#B9C3D6;stroke-dasharray:3 8')}${word(tx(70), 74, 'interdit', 'text-anchor="middle"')}${point(tx(q), ty(s))}`;
        const block = (x, T, colour) => `<rect x="${x}" y="${(250 - (T - 240) * 1.6).toFixed(1)}" width="84" height="${((T - 240) * 1.6).toFixed(1)}" rx="8" fill="${colour}"/>${word(x + 42, 274, `${T} K`, 'text-anchor="middle"')}`;
        lab.querySelector('[data-plot=blocks]').innerHTML = `<path class="ax" d="M30 250H280"/>${block(52, 360 - q, '#E3A27E')}${block(166, 280 + q, '#8FABEA')}`;
        return `Q = ${q} kJ · S créée = ${fr(s.toFixed(1)).replace('−0,0', '0,0')} J/K`;
      });
    },

    /* Van der Waals isotherms in reduced units, with the level of the plateau found by the equal-area rule. */
    andrews(lab) {
      const pressure = (t, v) => 8 * t / (3 * v - 1) - 3 / v ** 2;
      const solve = (f, a, b) => { const rising = f(b) > f(a); for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (f(m) > 0 === rising) b = m; else a = m; } return (a + b) / 2; };
      function plateau(t) {
        const turn = v => (3 * v - 1) ** 2 / (4 * v ** 3) - t, low1 = solve(turn, .334, 1), high1 = solve(turn, 1, 60);
        const ends = p => [solve(v => pressure(t, v) - p, .3334, low1), solve(v => pressure(t, v) - p, high1, 400)];
        const area = p => { const [l, g] = ends(p); return 8 * t / 3 * Math.log((3 * g - 1) / (3 * l - 1)) + 3 / g - 3 / l - p * (g - l); };
        const p = solve(area, Math.max(.01, pressure(t, low1) + 1e-6), pressure(t, high1) - 1e-6);
        return [p, ...ends(p)];
      }
      const table = [];
      for (let t = 80; t < 100; t++) table.push([t / 100, ...plateau(t / 100)]);
      const tx = v => 40 + (v - .4) * 78, ty = p => 262 - p * 108, inside = ([x, y]) => x < 408 && y > 16;
      const path = list => `M${list.filter(inside).map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}`;
      const dome = path([...table.map(([, p, l]) => [tx(l), ty(p)]), [tx(1), ty(1)], ...table.slice().reverse().map(([, p, , g]) => [tx(g), ty(p)])]);
      slide(lab, value => {
        const t = value / 100, flat = table.find(row => row[0] === t), points = [];
        for (let v = .42; v < 5.2; v += v < 1 ? .006 : .03) if (!flat || v < flat[2] || v > flat[3]) points.push([tx(v), ty(pressure(t, v))]); else if (points.length && !points.done) { points.push([tx(flat[2]), ty(flat[1])], [tx(flat[3]), ty(flat[1])]); points.done = true; }
        lab.querySelector('[data-plot=pv]').innerHTML = `<path class="ax" d="M40 14V262H412"/>${label(14, 30, 'P')}${label(398, 284, 'v')}<path class="dash" d="${dome}"/>${label(tx(1) - 5, ty(1) - 12, 'C')}<circle cx="${tx(1)}" cy="${ty(1)}" r="4.5" fill="#121E35"/><path class="curve" d="${path(points)}"/>`;
        const px = T => 40 + (T - .78) * 560, line = curve(table.length - 1, p => { const row = table[Math.round(p * (table.length - 1))]; return [px(row[0]), ty(row[1])]; });
        lab.querySelector('[data-plot=pt]').innerHTML = `<path class="ax" d="M40 14V262H292"/>${label(14, 30, 'P')}${label(278, 284, 'T')}<path class="curve" style="stroke:#7F8DA6" d="${line}L${px(1)} ${ty(1)}"/>${label(px(1) + 8, ty(1) - 6, 'C')}<circle cx="${px(1)}" cy="${ty(1)}" r="4.5" fill="#121E35"/><path class="dash" style="stroke:var(--tone)" d="M${px(t).toFixed(1)} 262V20"/>${flat ? point(px(t), ty(flat[1])) : ''}${word(70, 60, 'liquide')}${word(196, 236, 'gaz')}`;
        return `${fr(t)} · ${flat ? `palier à ${fr(flat[1].toFixed(2))} Pc` : t === 1 ? 'isotherme critique' : 'plus de palier'}`;
      });
    },

    /* Air-standard Otto cycle: 1 bar and 300 K at the start, heated by 1200 K at constant volume. */
    otto(lab) {
      const G = 1.4, ratio = a => 1 - a ** (1 - G), rx = a => 40 + (a - 1) * 13, ry = r => 256 - r * 300;
      slide(lab, a => {
        const p2 = a ** G, p3 = a * (300 * a ** (G - 1) + 1200) / 300, p4 = p3 / a ** G, tx = v => 70 + v * 310, ty = p => 256 - p / p3 * 216;
        const adiabat = (from, start, stop) => curve(70, p => { const v = start + (stop - start) * p; return [tx(v), ty(from * (start / v) ** G)]; });
        const loop = `${adiabat(1, 1, 1 / a)}L${tx(1 / a).toFixed(1)} ${ty(p3).toFixed(1)}${adiabat(p3, 1 / a, 1).replace('M', 'L')}L${tx(1)} ${ty(1).toFixed(1)}Z`;
        lab.querySelector('[data-plot=cycle]').innerHTML = `<path d="${loop}" style="fill:var(--tone-bg)"/><path class="ax" d="M52 16V256H412"/>${label(28, 26, 'P')}${label(398, 280, 'V')}${word(tx(1 / a) + 14, 44, `${Math.round(p3)} bar`)}<path class="curve" d="${loop}"/>${[[1, 1, '1', 10, 8], [1 / a, p2, '2', -20, 6], [1 / a, p3, '3', -20, 6], [1, p4, '4', 10, -6]].map(([v, p, n, dx, dy]) => `<circle cx="${tx(v).toFixed(1)}" cy="${ty(p).toFixed(1)}" r="4.5" fill="#121E35"/>${label(tx(v) + dx, ty(p) + dy, up(n))}`).join('')}`;
        lab.querySelector('[data-plot=yield]').innerHTML = `<path class="ax" d="M40 16V256H292"/>${label(12, 30, 'r')}${label(280, 280, 'a')}${[.2, .4, .6].map(r => `<path class="ax" style="stroke:#D5DCE7" d="M40 ${ry(r)}H290"/>${word(290, ry(r) - 5, `${r * 100} %`, 'text-anchor="end"')}`).join('')}<path class="curve" d="${curve(80, p => { const x = 1 + 19 * p; return [rx(x), ry(ratio(x))]; })}"/>${point(rx(a), ry(ratio(a)))}`;
        return `a = ${a} · r = ${Math.round(100 * ratio(a))} %`;
      });
    },

    /* Iron bar of 1 m at 20 °C whose left end is suddenly held at 100 °C: temperature and flux by Fourier series. */
    barre(lab) {
      const TIMES = [[0, 't = 0'], [60, '1 min'], [300, '5 min'], [900, '15 min'], [1800, '30 min'], [3600, '1 h'], [5400, '1 h 30'], [7200, '2 h'], [10800, '3 h'], [16200, '4 h 30'], [21600, '6 h'], [32400, '9 h'], [43200, '12 h']];
      const fade = (n, t) => Math.exp(-((n * Math.PI) ** 2) * 2.3e-5 * t);
      const heat = (x, t) => { if (!t) return x ? 20 : 100; let sum = 100 - 80 * x; for (let n = 1; n <= 160; n++) sum -= 160 / (n * Math.PI) * Math.sin(n * Math.PI * x) * fade(n, t); return sum; };
      const flux = (x, t) => { let sum = 1; for (let n = 1; n <= 160; n++) sum += 2 * Math.cos(n * Math.PI * x) * fade(n, t); return sum; };
      slide(lab, index => {
        const [t, name] = TIMES[index], tx = x => 52 + x * 344, ty = T => 256 - (T - 10) * 2.4, fx = x => 36 + x * 246, fy = j => 256 - Math.min(j, 9) * 46;
        lab.querySelector('[data-plot=profile]').innerHTML = `<path class="ax" d="M52 16V256H410"/>${word(44, ty(100) + 5, '100 °C', 'text-anchor="end" textLength="42"')}${word(44, ty(20) + 5, '20 °C', 'text-anchor="end"')}${word(tx(1), 280, '1 m', 'text-anchor="middle"')}<path class="dash" d="M${tx(0)} ${ty(100)}L${tx(1)} ${ty(20)}"/><path class="curve" d="${curve(120, p => [tx(p), ty(heat(p, t))])}"/>`;
        lab.querySelector('[data-plot=flux]').innerHTML = `<path class="ax" d="M36 16V256H292"/>${label(8, 34, `j${low('Q')}`)}<path class="dash" d="M36 ${fy(1)}H284"/>${t ? `<path class="curve" d="${curve(120, p => [fx(p), fy(flux(p, t))])}"/>` : ''}${word(282, 280, '1 m', 'text-anchor="end"')}`;
        const end = t ? flux(1, t) : 0;
        return `${name} · ${!t ? 'on commence' : end < .01 ? 'le bout droit ne sent rien' : end < .95 ? 'la chaleur arrive' : 'régime stationnaire'}`;
      });
    },

    /* A drop of ink in still water (D = 1e-9 m²/s): the bell widens like the square root of time. */
    tache(lab) {
      const HOURS = [.5, 1, 4, 9, 16, 25, 36, 49, 64, 81, 100], width = h => Math.sqrt(2e-9 * 3600 * h) * 1e3, tx = x => 214 + x * 3.6, ty = c => 250 - c * 218, wx = h => 40 + h * 2.4, wy = w => 256 - w * 8;
      slide(lab, index => {
        const hours = HOURS[index], w = width(hours), peak = width(.5) / w;
        lab.querySelector('[data-plot=profile]').innerHTML = `<path class="ax" d="M18 250H410M214 250V16"/>${label(222, 28, 'C')}${[-40, 40].map(x => word(tx(x), 274, `${fr(x)} mm`, 'text-anchor="middle"')).join('')}<path class="curve" d="${curve(300, p => { const x = -53 + 106 * p; return [tx(x), ty(peak * Math.exp(-x * x / (2 * w * w)))]; })}"/><path class="dash" d="M${tx(-w).toFixed(1)} 250V${ty(peak * .607).toFixed(1)}H${tx(w).toFixed(1)}V250"/>`;
        lab.querySelector('[data-plot=width]').innerHTML = `<path class="ax" d="M40 16V256H292"/>${[10, 20].map(v => `<path class="ax" style="stroke:#D5DCE7" d="M40 ${wy(v)}H290"/>${word(290, wy(v) - 5, `${v} mm`, 'text-anchor="end"')}`).join('')}${word(280, 280, '100 h', 'text-anchor="end"')}<path class="curve" d="${curve(80, p => [wx(100 * p), wy(width(100 * p))])}"/>${point(wx(hours), wy(w))}`;
        return `${hours === .5 ? '30 min' : `${hours} h`} · largeur ${fr(w < 10 ? w.toFixed(1) : Math.round(w))} mm`;
      });
    },

    /* A point on an ellipse: velocity along the track, acceleration towards the inside. */
    frenet(lab) {
      const A = 150, B = 92, speed = f => Math.hypot(A * Math.sin(f), B * Math.cos(f)) / A;
      slide(lab, index => {
        const degrees = index * 15, f = degrees * Math.PI / 180, x = 210 + A * Math.cos(f), y = 150 - B * Math.sin(f), sx = d => 34 + d * .7, sy = v => 262 - v * 200;
        lab.querySelector('[data-plot=track]').innerHTML = `<ellipse class="ax" style="fill:none" cx="210" cy="150" rx="${A}" ry="${B}"/>${arrow(x, y, x - A * .55 * Math.sin(f), y - B * .55 * Math.cos(f), BLUE)}${arrow(x, y, x - A * .5 * Math.cos(f), y + B * .5 * Math.sin(f))}<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="7" fill="#121E35"/>`;
        lab.querySelector('[data-plot=speed]').innerHTML = `<path class="ax" d="M34 16V262H292"/>${label(8, 32, 'v')}${[0, 180, 360].map(d => word(sx(d), 284, `${d}°`, `text-anchor="${d === 360 ? 'end' : 'middle'}"`)).join('')}<path class="curve" style="stroke:${BLUE}" d="${curve(90, p => [sx(p * 360), sy(speed(p * 2 * Math.PI))])}"/>${point(sx(degrees), sy(speed(f)))}`;
        const turn = degrees % 180;
        return `${degrees}° · ${turn === 0 ? 'vitesse minimale' : turn === 90 ? 'vitesse maximale' : turn < 90 ? 'il accélère' : 'il freine'}`;
      });
    },

    /* A 1 kg block on a tilted board with f = 0.5: friction adapts, then the block slides. */
    pente(lab) {
      const G = 9.8, F = .5, rad = d => d * Math.PI / 180, slips = d => Math.tan(rad(d)) > F, friction = d => slips(d) ? F * G * Math.cos(rad(d)) : G * Math.sin(rad(d));
      slide(lab, d => {
        const a = rad(d), along = [Math.cos(a), -Math.sin(a)], up = [-Math.sin(a), -Math.cos(a)], foot = [54 + 190 * along[0], 262 + 190 * along[1]], c = [foot[0] + 24 * up[0], foot[1] + 24 * up[1]], N = 7 * G * Math.cos(a), T = 7 * friction(d);
        lab.querySelector('[data-plot=board]').innerHTML = `<path class="ax" d="M54 262H410"/><path class="w" style="stroke-width:4" d="M54 262L${(54 + 330 * along[0]).toFixed(1)} ${(262 + 330 * along[1]).toFixed(1)}"/><rect x="-32" y="-48" width="64" height="48" rx="4" fill="#E9EDF5" stroke="#121E35" stroke-width="2" transform="translate(${foot[0].toFixed(1)} ${foot[1].toFixed(1)}) rotate(${-d})"/>
          ${arrow(c[0], c[1], c[0], c[1] + 7 * G, BLUE)}${arrow(foot[0], foot[1], foot[0] + N * up[0], foot[1] + N * up[1])}${T > 4 ? arrow(foot[0], foot[1], foot[0] + T * along[0], foot[1] + T * along[1]) : ''}${d ? label(112 + d * .6, 256, 'α') : ''}`;
        const sx = x => 40 + x * 5.4, sy = t => 256 - t * 46;
        lab.querySelector('[data-plot=friction]').innerHTML = `<path class="ax" d="M40 16V256H292"/>${label(48, 30, `R${low('T')}`)}${[0, 45].map(x => word(sx(x), 278, `${x}°`, 'text-anchor="middle"')).join('')}<path class="dash" d="M${sx(26.57).toFixed(1)} 256V${sy(4.38).toFixed(1)}"/>${word(sx(26.57), 278, '26,6°', 'text-anchor="middle"')}<path class="curve" d="${curve(90, p => [sx(45 * p), sy(friction(45 * p))])}"/>${point(sx(d), sy(friction(d)))}`;
        return `α = ${d}° · ${slips(d) ? `il glisse, a = ${fr((G * (Math.sin(a) - F * Math.cos(a))).toFixed(2))} m/s²` : 'immobile'}`;
      });
    },

    /* A roller coaster without friction, released at height h: where it can go, and how fast. */
    bosse(lab) {
      const STOPS = [[0, 8], [2.5, 0], [5, 4], [7.5, 1], [10, 8]];
      const height = x => { const i = Math.min(3, Math.floor(x / 2.5)), [a, p] = STOPS[i], q = STOPS[i + 1][1]; return p + (q - p) * (1 - Math.cos(Math.PI * (x - a) / 2.5)) / 2; };
      slide(lab, h => {
        const tx = x => 24 + x * 37.6, ty = z => 270 - z * 30, sx = x => 26 + x * 26, sy = v => 150 - v * 11, inside = [];
        for (let x = 0; x <= 10.0001; x += .02) if (height(Math.min(x, 10)) <= h + 1e-9 && (h > 4 || x <= 5.001)) inside.push(Math.min(x, 10));
        const line = list => `M${list.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}`, v = x => Math.sqrt(Math.max(0, 19.6 * (h - height(x)))), from = inside[0], to = inside[inside.length - 1];
        lab.querySelector('[data-plot=track]').innerHTML = `<path d="${line([[tx(from), ty(h)], ...inside.map(x => [tx(x), ty(height(x))]), [tx(to), ty(h)]])}Z" style="fill:var(--tone-bg)"/><path class="ax" d="M24 14V270H410"/>${label(30, 26, 'z')}<path class="dash" d="M24 ${ty(h)}H404"/><path class="w" style="fill:none;stroke-width:3" d="${curve(200, p => [tx(10 * p), ty(height(10 * p))])}"/>${point(tx(from), ty(h) - 7)}`;
        lab.querySelector('[data-plot=phase]').innerHTML = `<path class="ax" d="M26 14V286M26 150H292"/>${label(34, 28, 'v')}${label(280, 172, 'x')}<path class="curve" d="${line([...inside.map(x => [sx(x), sy(v(x))]), ...inside.slice().reverse().map(x => [sx(x), sy(-v(x))])])}Z"/>`;
        return `h = ${fr(h)} m · ${h < 4 ? 'bloqué à gauche' : h === 4 ? 'il s’arrête au sommet' : `il passe à ${fr(v(5).toFixed(1))} m/s`}`;
      });
    },

    /* Electrons accelerated by U, then bent by 1 mT coming out of the screen. */
    cercle(lab) {
      const radius = U => Math.sqrt(2 * 9.11e-31 * U / 1.6e-19) / 1e-3 * 100;
      const field = Array.from({ length: 28 }, (_, i) => { const x = 36 + (i % 7) * 58, y = 36 + Math.floor(i / 7) * 76; return `<circle cx="${x}" cy="${y}" r="6" class="ax" style="fill:none;stroke:#B9C3D6"/><circle cx="${x}" cy="${y}" r="1.7" fill="#B9C3D6"/>`; }).join('');
      slide(lab, U => {
        const R = radius(U), r = R * 17, sx = u => 40 + u * .48, sy = c => 256 - c * 28;
        lab.querySelector('[data-plot=path]').innerHTML = `${field}<circle class="curve" style="fill:none" cx="${(360 - r).toFixed(1)}" cy="150" r="${r.toFixed(1)}"/><path class="dash" d="M${(360 - r).toFixed(1)} 150H360"/>${label(360 - r / 2 - 6, 142, 'R')}${arrow(360, 150, 360, 92, BLUE)}${label(370, 106, 'v')}<circle cx="360" cy="150" r="7" fill="#121E35"/>`;
        lab.querySelector('[data-plot=radius]').innerHTML = `<path class="ax" d="M40 16V256H292"/>${label(12, 30, 'R')}${[4, 8].map(c => `<path class="ax" style="stroke:#D5DCE7" d="M40 ${sy(c)}H290"/>${word(48, sy(c) - 5, `${c} cm`)}`).join('')}${word(288, 278, '500 V', 'text-anchor="end"')}<path class="curve" d="${curve(80, p => [sx(500 * p), sy(radius(500 * p))])}"/>${point(sx(U), sy(R))}`;
        return `U = ${U} V · R = ${fr(R.toFixed(1))} cm`;
      });
    },

    /* Forced oscillator: position (its peak needs Q > 0.71) and speed (its peak never moves). */
    resonance(lab) {
      const VALUES = [.5, .7, 1, 1.5, 2, 3, 5, 7, 10], gain = (u, q) => 1 / Math.hypot(1 - u * u, u / q), speed = (u, q) => u ? 1 / Math.hypot(1, q * (u - 1 / u)) : 0;
      slide(lab, index => {
        const q = VALUES[index], sharp = q > Math.SQRT1_2, at = sharp ? Math.sqrt(1 - 1 / (2 * q * q)) : 0, peak = sharp ? gain(at, q) : 1, top = Math.max(2, peak * 1.12), tx = u => 46 + u * 142, ty = g => 256 - g / top * 230, sx = u => 34 + u * 100, sy = s => 256 - s * 210;
        const digits = value => fr(value >= 9.95 ? Math.round(value) : value.toFixed(1));
        lab.querySelector('[data-plot=position]').innerHTML = `<path class="ax" d="M46 14V256H412"/><path class="dash" d="M46 ${ty(1).toFixed(1)}H404"/>${word(38, ty(1) + 5, '1', 'text-anchor="end"')}${label(tx(1) - 7, 280, `ω${low(up('0'))}`)}${label(398, 280, 'ω')}<path class="dash" d="M${tx(1)} 256V20"/><path class="curve" d="${curve(500, p => [tx(2.5 * p), ty(gain(2.5 * p, q))])}"/>${sharp ? point(tx(at), ty(peak)) + word(tx(at) + 14, ty(peak) + 4, `× ${digits(peak)}`) : ''}`;
        lab.querySelector('[data-plot=speed]').innerHTML = `<path class="ax" d="M34 14V256H292"/><path class="dash" d="M34 ${sy(Math.SQRT1_2).toFixed(1)}H288M${sx(1)} 256V${sy(1)}"/>${label(sx(1) - 7, 280, `ω${low(up('0'))}`)}${label(280, 280, 'ω')}<path class="curve" style="stroke:${BLUE}" d="${curve(400, p => [sx(2.5 * p), sy(speed(2.5 * p, q))])}"/>`;
        return `Q = ${fr(q)} · ${sharp ? `pic à ${fr(at.toFixed(2))} ω0` : 'pas de pic'}`;
      });
    },

    /* A 25 cm spanner pushed with 100 N: the lever arm is the distance to the line of the force. */
    levier(lab) {
      slide(lab, d => {
        const a = d * Math.PI / 180, s = Math.abs(Math.sin(a)) < 1e-9 ? 0 : Math.sin(a), O = [84, 150], P = [294, 150], u = [Math.cos(a), -Math.sin(a)], along = (O[0] - P[0]) * u[0], H = [P[0] + along * u[0], P[1] + along * u[1]];
        const arm = 25 * s, digits = value => fr(Number(value.toFixed(1))), sx = x => 40 + x * 1.36, sy = m => 256 - m * 8.6;
        lab.querySelector('[data-plot=key]').innerHTML = `<path d="M${O[0]} ${O[1]}H${P[0]}" stroke="#7F8DA6" stroke-width="16" stroke-linecap="round"/><circle cx="${O[0]}" cy="${O[1]}" r="21" fill="#7F8DA6"/><circle cx="${O[0]}" cy="${O[1]}" r="9" fill="#fff"/><path class="dash" d="M${(P[0] - 260 * u[0]).toFixed(1)} ${(P[1] - 260 * u[1]).toFixed(1)}L${(P[0] + 260 * u[0]).toFixed(1)} ${(P[1] + 260 * u[1]).toFixed(1)}"/>
          ${s ? `<path class="dash" style="stroke:var(--tone);stroke-width:3" d="M${O[0]} ${O[1]}L${H[0].toFixed(1)} ${H[1].toFixed(1)}"/>` : ''}${arrow(P[0], P[1], P[0] + 90 * u[0], P[1] + 90 * u[1], BLUE, 3.4)}${label(P[0] + 90 * u[0] + (d > 90 ? -26 : 12), P[1] + 90 * u[1] + (d < 20 || d > 160 ? -14 : 6), 'F')}<circle cx="${P[0]}" cy="${P[1]}" r="6" fill="#121E35"/>`;
        lab.querySelector('[data-plot=moment]').innerHTML = `<path class="ax" d="M40 16V256H292"/>${[10, 20].map(m => `<path class="ax" style="stroke:#D5DCE7" d="M40 ${sy(m)}H290"/>${word(sx(90), sy(m) - 6, `${m} N·m`, 'text-anchor="middle"')}`).join('')}${[0, 90, 180].map(x => word(sx(x), 278, `${x}°`, 'text-anchor="middle"')).join('')}<path class="curve" d="${curve(90, p => [sx(180 * p), sy(25 * Math.sin(Math.PI * p))])}"/>${point(sx(d), sy(arm))}`;
        return `${d}° · bras ${digits(arm)} cm · ${digits(arm)} N·m`;
      });
    },

    /* A satellite launched at right angles, with a chosen fraction of the circular speed. */
    orbite(lab) {
      const VALUES = [.7, .8, .9, .95, 1, 1.1, 1.2, 1.3, Math.SQRT2, 1.5, 1.6];
      slide(lab, index => {
        const u = VALUES[index], u2 = index === 8 ? 2 : u * u, r = angle => u2 / (1 + (u2 - 1) * Math.cos(angle)), total = u2 / 2 - 1, well = x => u2 / (2 * x * x) - 1 / x, last = u2 < 2 ? 2 * Math.PI : Math.acos((u2 / 9 - 1) / (u2 - 1));
        lab.querySelector('[data-plot=orbit]').innerHTML = `<circle class="dash" style="fill:none" cx="320" cy="150" r="40"/><path class="curve" d="${curve(400, p => { const a = last * p, d = 40 * r(a); return [320 + d * Math.cos(a), 150 - d * Math.sin(a)]; })}"/><circle cx="320" cy="150" r="13" fill="#E9A23B"/>${arrow(360, 150, 360, 150 - 46 * u, BLUE)}<circle cx="360" cy="150" r="6" fill="#121E35"/>`;
        const sx = x => 34 + x * 42, sy = e => 128 - e * 104, reach = [];
        for (let x = .3; x < 6.1; x += .01) if (well(x) <= total + 1e-3) reach.push(x);
        lab.querySelector('[data-plot=energy]').innerHTML = `<path class="ax" d="M34 14V286M34 128H292"/>${label(42, 28, 'E')}${label(280, 118, 'r')}<path class="curve is-thin" style="stroke:#7F8DA6;stroke-width:3" d="${curve(300, p => { const x = .42 + 5.6 * p; return [sx(x), Math.max(8, sy(well(x)))]; })}"/><path class="dash" d="M34 ${sy(total).toFixed(1)}H288"/><path class="curve" d="M${sx(reach[0]).toFixed(1)} ${sy(total).toFixed(1)}H${Math.min(290, sx(reach[reach.length - 1])).toFixed(1)}"/>${index === 4 ? point(sx(1), sy(total)) : ''}`;
        const period = (2 - u2) ** -1.5;
        return `v = ${index === 4 ? '' : `${fr(Number(u.toFixed(2)))} `}v0 · ${index === 4 ? 'cercle' : index === 8 ? 'parabole' : u2 > 2 ? 'hyperbole' : `ellipse, T = ${fr(period.toFixed(1))} T0`}`;
      });
    },

    /* A puck thrown from the centre of a merry-go-round (1 rad/s, 2 m/s), seen from it and from the ground. */
    manege(lab) {
      slide(lab, t => {
        const place = (cx, scale, time, turn) => { const a = Math.PI / 2 - turn * time, d = 2 * time * scale; return [cx + d * Math.cos(a), 150 - d * Math.sin(a)]; };
        const disc = (cx, r, turn) => `<circle cx="${cx}" cy="150" r="${r}" style="fill:var(--tone-bg);stroke:#B9C3D6;stroke-width:2"/>${[0, 1, 2, 3].map(i => { const a = turn + i * Math.PI / 2; return `<path class="ax" style="stroke:${i ? '#D5DCE7' : '#7F8DA6'};stroke-width:${i ? 1.5 : 3}" d="M${cx} 150L${(cx + r * Math.cos(a)).toFixed(1)} ${(150 - r * Math.sin(a)).toFixed(1)}"/>`; }).join('')}`;
        const view = (cx, r, scale, turn, face) => { const [x, y] = place(cx, scale, t, turn); return `${disc(cx, r, face)}<path class="dash" d="M${cx} 150V${150 - r}"/><path class="curve" d="${curve(120, p => place(cx, scale, p * t, turn))}"/><circle cx="${cx}" cy="150" r="4" fill="#121E35"/>${point(x, y)}`; };
        lab.querySelector('[data-plot=turning]').innerHTML = view(210, 132, 21, 1, Math.PI / 2);
        lab.querySelector('[data-plot=ground]').innerHTML = view(150, 126, 20, 0, Math.PI / 2 + t);
        return `t = ${fr(t)} s · ${t ? `dévié de ${Math.round(t * 180 / Math.PI)}°` : 'au départ'}`;
      });
    },

    /* A rocket that bursts in two at the top of its flight: the centre of mass keeps to its parabola. */
    eclat(lab) {
      const tx = x => 24 + x * 7.4, ty = z => 268 - z * 11.4, high = t => 19.6 * t - 4.9 * t * t;
      slide(lab, t => {
        const later = Math.max(0, t - 2), left = 10 * t - 5 * later, right = 10 * t + 5 * later, z = high(t);
        const piece = (x, y) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="8" fill="var(--tone)"/>`, mass = (x, y) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5" fill="#121E35"/>`;
        const branch = side => later ? `<path class="curve" d="${curve(60, p => { const s = later * p; return [tx(20 + (10 + side * 5) * s), ty(high(2 + s))]; })}"/>` : '';
        lab.querySelector('[data-plot=flight]').innerHTML = `<path class="ax" d="M24 14V268H412"/>${word(tx(20), 290, '20 m', 'text-anchor="middle"')}${word(tx(40), 290, '40 m', 'text-anchor="middle"')}<path class="dash" d="${curve(90, p => [tx(40 * p), ty(high(4 * p))])}"/>${branch(-1)}${branch(1)}${piece(tx(left), ty(z))}${piece(tx(right), ty(z))}${mass(tx(10 * t), ty(z))}${label(tx(10 * t) - 7, ty(z) - 14, 'G')}`;
        lab.querySelector('[data-plot=own]').innerHTML = `<path class="ax" d="M20 150H284"/>${later ? `<path class="curve" d="M${150 - 55 * later} 150H${150 + 55 * later}"/>` : ''}${piece(150 - 55 * later, 150)}${piece(150 + 55 * later, 150)}${mass(150, 150)}${label(143, 132, 'G')}`;
        return `t = ${fr(t)} s · ${t < 2 ? 'un seul morceau' : t === 2 ? 'elle éclate' : `à ${fr(Number(left.toFixed(1)))} m et ${fr(Number(right.toFixed(1)))} m`}`;
      });
    },

    /* Heavy pendulum: phase portrait, and its period from the arithmetic-geometric mean. */
    pendule(lab) {
      const period = d => { let a = 1, b = Math.cos(d * Math.PI / 360); for (let i = 0; i < 20; i++) [a, b] = [(a + b) / 2, Math.sqrt(a * b)]; return 1 / a; };
      const tx = q => 210 + q * 40, ty = w => 148 - w * 52, sx = d => 40 + d * 1.4, sy = r => 256 - (r - 1) * 144;
      const closed = d => { const c = Math.cos(d * Math.PI / 180), top = d * Math.PI / 180; return curve(240, p => { const s = Math.cos(2 * Math.PI * p), q = top * s, w = Math.sqrt(Math.max(0, 2 * (Math.cos(q) - c))) * (p < .5 ? -1 : 1); return [tx(q), ty(w)]; }); };
      const open = (w0, sign) => curve(200, p => { const q = -4.9 + 9.8 * p; return [tx(q), ty(sign * Math.sqrt(Math.max(0, w0 * w0 - 2 * (1 - Math.cos(q)))))]; });
      slide(lab, d => {
        const grey = path => `<path class="v" style="fill:none;stroke:#C9D1DF;stroke-width:1.8" d="${path}"/>`;
        lab.querySelector('[data-plot=phase]').innerHTML = `<path class="ax" d="M12 148H410M210 14V268"/>${label(398, 140, 'θ')}<text class="it" x="220" y="36" font-size="18">θ</text><circle cx="226.5" cy="18" r="1.8" fill="#121E35"/>${[-180, 180].map(a => word(tx(a * Math.PI / 180), 288, `${fr(a)}°`, 'text-anchor="middle"')).join('')}${grey(closed(50))}${grey(closed(100))}${grey(closed(140))}${grey(open(2.35, 1))}${grey(open(2.35, -1))}<path class="dash" d="${open(2, 1)}${open(2, -1)}"/><path class="curve" d="${d < 180 ? closed(d) : d === 180 ? `${open(2, 1)}${open(2, -1)}` : open(2.35, 1)}"/>`;
        lab.querySelector('[data-plot=period]').innerHTML = `<path class="ax" d="M40 16V256H292"/>${[1, 1.5, 2].map(r => `${r > 1 ? `<path class="ax" style="stroke:#D5DCE7" d="M40 ${sy(r)}H290"/>` : ''}${word(33, sy(r) + 5, fr(r), 'text-anchor="end"')}`).join('')}${word(sx(90), 278, '90°', 'text-anchor="middle"')}${word(296, 278, '180°', 'text-anchor="end"')}<path class="curve" d="${curve(120, p => [sx(172 * p), sy(period(172 * p))])}"/>${d < 180 ? point(sx(d), sy(period(d))) : ''}`;
        return d < 180 ? `${d}° · T = ${fr(period(d).toFixed(2))} T0` : d === 180 ? '180° · équilibre instable' : 'Il fait des tours';
      });
    },

    /* 1 cm of water between two plates; the lower one starts to move at t = 0. */
    couette(lab) {
      const TIMES = [0, .5, 1, 2, 5, 10, 20, 50, 100, 120], fade = (n, t) => Math.exp(-((n * Math.PI) ** 2) * t / 100);
      const speed = (y, t) => { if (!t) return y ? 0 : 1; let sum = 1 - y; for (let n = 1; n <= 120; n++) sum -= 2 / (n * Math.PI) * Math.sin(n * Math.PI * y) * fade(n, t); return Math.max(0, sum); };
      const force = t => { if (t < .3) return 0; let sum = 1; for (let n = 1; n <= 120; n++) sum += 2 * (n % 2 ? -1 : 1) * fade(n, t); return Math.max(0, sum); };
      slide(lab, index => {
        const t = TIMES[index], tx = v => 70 + v * 270, ty = y => 256 - y * 206, sx = s => 40 + s * 2.05, sy = f => 256 - f * 206;
        const rows = Array.from({ length: 9 }, (_, i) => (i + 1) / 10).filter(y => speed(y, t) > .05).map(y => arrow(70, ty(y), tx(speed(y, t)), ty(y), BLUE, 2)).join('');
        lab.querySelector('[data-plot=profile]').innerHTML = `<rect x="30" y="${ty(1)}" width="370" height="206" fill="#EAF0FC"/><rect x="30" y="${ty(1) - 14}" width="370" height="14" fill="#7F8DA6"/><rect x="30" y="256" width="370" height="14" fill="#7F8DA6"/>${arrow(330, 286, 392, 286, '#121E35')}${word(320, 291, 'la plaque avance', 'text-anchor="end"')}<path class="dash" d="M70 256V${ty(1)}L70 ${ty(1)}L${tx(1)} 256"/>${rows}<path class="curve" d="${curve(120, p => [tx(speed(p, t)), ty(p)])}"/>`;
        lab.querySelector('[data-plot=force]').innerHTML = `<path class="ax" d="M40 16V256H292"/>${label(12, 30, 'F')}<path class="dash" d="M40 ${sy(1)}H288"/>${word(sx(60), 278, '60 s', 'text-anchor="middle"')}${word(292, 278, '120 s', 'text-anchor="end"')}<path class="curve" d="${curve(120, p => [sx(120 * p), sy(force(120 * p))])}"/>${point(sx(t), sy(force(t)))}`;
        return `${t === 120 ? '2 min' : `${fr(t)} s`} · ${!t ? 'on commence' : force(t) < .01 ? 'le haut ne sent rien' : force(t) < .95 ? 'le mouvement monte' : 'régime établi'}`;
      });
    },

    /* Steady flow in a narrowing pipe: v = 1 + 3x, so the particle speeds up while nothing changes in time. */
    convergent(lab) {
      slide(lab, percent => {
        const at = percent / 100, v = 1 + 3 * at, tx = x => 26 + x * 300, half = x => 104 / (1 + 3 * x), sx = x => 40 + x * 246, sy = s => 256 - s * 54, edge = sign => curve(60, p => [tx(p * 1.0), 150 + sign * half(p)]);
        const lines = [.35, .7].flatMap(k => [k, -k]).map(k => `<path class="v" style="fill:none;stroke:#A9BCE8;stroke-width:1.6" d="${curve(60, p => [tx(p), 150 + k * half(p)])}H410"/>`).join('');
        lab.querySelector('[data-plot=pipe]').innerHTML = `<path d="${edge(-1)}H410V${150 + half(1)}${curve(60, p => [tx(1 - p), 150 + half(1 - p)]).replace('M', 'L')}Z" fill="#EAF0FC"/>${lines}<path class="w" style="fill:none" d="${edge(-1)}H410"/><path class="w" style="fill:none" d="${edge(1)}H410"/>${arrow(tx(at), 150, tx(at) + 21 * v, 150, BLUE, 3.4)}${point(tx(at), 150)}`;
        lab.querySelector('[data-plot=curves]').innerHTML = `<path class="ax" d="M40 16V256H292"/>${label(48, 28, 'v')}${[1, 2, 3, 4].map(s => word(32, sy(s) + 5, s, 'text-anchor="end"')).join('')}${word(sx(1), 278, '1 m', 'text-anchor="middle"')}<path class="curve" style="stroke:${BLUE}" d="M${sx(0)} ${sy(1)}L${sx(1)} ${sy(4)}"/>${point(sx(at), sy(v))}`;
        return `v = ${fr(Number(v.toFixed(1)))} m/s · a = ${fr(Number((3 * v).toFixed(1)))} m/s²`;
      });
    },

    /* Poiseuille flow with the same pressure drop in a narrower pipe: the flow goes like the fourth power. */
    tuyau(lab) {
      slide(lab, percent => {
        const k = percent / 100, half = 112 * k, sx = x => 40 + x * 240, sy = d => 256 - d * 216, shape = r => curve(60, p => { const y = -1 + 2 * p; return [90 + 270 * r * r * (1 - y * y), 150 + 112 * r * y]; });
        const rows = [-.75, -.5, -.25, 0, .25, .5, .75].map(y => arrow(90, 150 + half * y, 90 + 270 * k * k * (1 - y * y), 150 + half * y, BLUE, 2)).join('');
        lab.querySelector('[data-plot=profile]').innerHTML = `<rect x="20" y="${150 - half}" width="386" height="${2 * half}" fill="#EAF0FC"/><path class="dash" d="M20 38H406M20 262H406${shape(1)}"/><path class="w" style="stroke-width:4" d="M20 ${150 - half}H406M20 ${150 + half}H406"/>${rows}<path class="curve" d="${shape(k)}"/>`;
        lab.querySelector('[data-plot=flow]').innerHTML = `<path class="ax" d="M40 16V256H292"/>${[.5, 1].map(d => `<path class="ax" style="stroke:#D5DCE7" d="M40 ${sy(d)}H290"/>${word(48, sy(d) - 5, `${d * 100} %`)}`).join('')}${word(sx(.5), 278, '50 %', 'text-anchor="middle"')}${word(292, 278, '100 %', 'text-anchor="end"')}<path class="curve" d="${curve(80, p => [sx(p), sy(p ** 4)])}"/>${point(sx(k), sy(k ** 4))}`;
        return `R = ${percent} % · débit ${Math.round(100 * k ** 4)} %`;
      });
    },

    /* Wind turbine: share of the wind's power taken for a chosen v2/v1. */
    betz(lab) {
      const VALUES = [0, .1, .2, 1 / 3, .4, .5, .6, .7, .8, .9, 1], share = x => (1 + x) * (1 - x * x) / 2;
      slide(lab, index => {
        const x = VALUES[index], before = 64 * Math.sqrt((1 + x) / 2), after = Math.min(134, x ? 64 * Math.sqrt((1 + x) / (2 * x)) : 134), sx = r => 40 + r * 240, sy = p => 256 - p * 340;
        const side = s => `M14 ${(150 + s * before).toFixed(1)}C90 ${(150 + s * before).toFixed(1)} 140 ${150 + s * 60} 200 ${150 + s * 64}S330 ${(150 + s * after).toFixed(1)} 408 ${(150 + s * after).toFixed(1)}`;
        lab.querySelector('[data-plot=stream]').innerHTML = `<path d="${side(-1)}V${(150 + after).toFixed(1)}C330 ${(150 + after).toFixed(1)} 260 ${150 + 68} 200 214C140 210 90 ${(150 + before).toFixed(1)} 14 ${(150 + before).toFixed(1)}Z" fill="#EAF0FC"/><path class="w" style="fill:none" d="${side(-1)}"/><path class="w" style="fill:none" d="${side(1)}"/><path d="M200 150Q191 116 200 88Q209 116 200 150Q191 184 200 212Q209 184 200 150Z" fill="var(--tone)"/><circle cx="200" cy="150" r="6" fill="#121E35"/>${arrow(24, 150, 104, 150, BLUE, 3.4)}${arrow(222, 150, 222 + 40 * (1 + x), 150, BLUE, 3.4)}${x > .05 ? arrow(322, 150, 322 + 80 * x, 150, BLUE, 3.4) : ''}${label(48, 138, `v${low(up('1'))}`)}${label(236, 138, 'v')}${label(326, 138, `v${low(up('2'))}`)}`;
        lab.querySelector('[data-plot=power]').innerHTML = `<path class="ax" d="M40 16V256H292"/>${[.2, .4, .6].map(p => `<path class="ax" style="stroke:#D5DCE7" d="M40 ${sy(p)}H290"/>${word(290, sy(p) - 5, `${Math.round(p * 100)} %`, 'text-anchor="end"')}`).join('')}${word(sx(1 / 3), 278, '1/3', 'text-anchor="middle"')}${word(sx(1), 278, '1', 'text-anchor="middle"')}<path class="dash" d="M${sx(1 / 3)} 256V${sy(16 / 27).toFixed(1)}"/><path class="curve" d="${curve(80, p => [sx(p), sy(share(p))])}"/>${point(sx(x), sy(share(x)))}`;
        return `v2/v1 = ${fr(Number(x.toFixed(2)))} · ${Math.round(100 * share(x))} % du vent`;
      });
    },

    /* Drude model: drift speed after the field (0.10 V/m, copper) is switched on, and one electron followed for 200 fs with and without the field. The drift of the path is hugely exaggerated. */
    drudeDerive(lab) {
      const SEED = 1032408, SPAN = 200, SPEED = 1.05, PUSH = .011, draws = [];
      for (let i = 0, seed = SEED; i < 120; i++) {
        const next = () => { seed = seed * 16807 % 2147483647; return seed / 2147483647; };
        draws.push([-Math.log(next()), 2 * Math.PI * next()]);
      }
      const walk = (tau, push) => {
        const at = [[START[0], START[1]]], hits = [];
        for (let i = 0, t = 0, [x, y] = START; t < SPAN && i < draws.length; i++) {
          const flight = Math.min(draws[i][0] * tau, SPAN - t), vx = SPEED * Math.cos(draws[i][1]), vy = SPEED * Math.sin(draws[i][1]);
          for (let k = 1; k <= 6; k++) { const s = flight * k / 6; at.push([x + vx * s - push * s * s / 2, y + vy * s]); }
          [x, y] = at[at.length - 1]; t += flight;
          if (t < SPAN) hits.push([x, y]);
        }
        return { at, hits, end: at[at.length - 1] };
      };
      const START = [205, 170], line = at => `M${at.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}`;
      slide(lab, tau => {
        const limit = .01759 * tau, tx = t => 52 + t * 1.4, ty = v => 256 - v * 232, speed = t => limit * (1 - Math.exp(-t / tau));
        lab.querySelector('[data-plot=speed]').innerHTML = `<path class="ax" style="stroke:#D5DCE7" d="M52 ${ty(.5)}H402"/><path class="ax" d="M52 14V256H410"/>${word(44, ty(.5) + 5, '0,5', 'text-anchor="end"')}${word(44, 262, '0', 'text-anchor="end"')}${word(60, 24, 'v en mm/s')}${word(402, 280, '250 fs', 'text-anchor="end"')}<path class="dash" d="M52 ${ty(limit).toFixed(1)}H402M${tx(tau).toFixed(1)} ${ty(speed(tau)).toFixed(1)}V256"/><path class="curve" d="${curve(200, p => [tx(p * 250), ty(speed(p * 250))])}"/>${point(tx(tau), ty(speed(tau)))}${label(tx(tau) - 5, 280, 'τ', 20)}`;
        const free = walk(tau, 0), pushed = walk(tau, PUSH), dot = ([x, y]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3" fill="#121E35"/>`;
        lab.querySelector('[data-plot=path]').innerHTML = `${arrow(200, 24, 268, 24, BLUE)}${label(276, 31, 'E', 20)}<path class="dash" d="${line(free.at)}"/><path class="curve is-thin" d="${line(pushed.at)}"/>${pushed.hits.map(dot).join('')}<circle cx="${START[0]}" cy="${START[1]}" r="6" fill="#fff" stroke="#121E35" stroke-width="2"/><circle cx="${free.end[0].toFixed(1)}" cy="${free.end[1].toFixed(1)}" r="6" fill="#7F8DA6"/>${point(...pushed.end)}`;
        return `τ = ${tau} fs · v = ${fr(limit.toFixed(2))} mm/s`;
      });
    },

    /* Plane capacitor (200 cm2, 500 V at 2 mm): the gap changes, with the charge kept (left) or the voltage kept (right). One arrow per drawn charge. */
    condoPlaques(lab) {
      const GAPS = [1, 1.5, 2, 3, 4, 6], sx = e => 40 + e * 40, sy = w => 256 - w * 72, times = r => r > 1 ? `× ${fr(+r.toFixed(2))}` : `÷ ${fr(+(1 / r).toFixed(2))}`;
      slide(lab, index => {
        const e = GAPS[index], top = 246 - 29 * e, C = 177 / e;
        const plates = (left, count, colour, title, under) => {
          const xs = Array.from({ length: count }, (_, i) => left + (i + .5) * 168 / count), sign = (x, y, plus) => `<path d="M${(x - 4).toFixed(1)} ${y}h8${plus ? `M${x.toFixed(1)} ${y - 4}v8` : ''}" style="fill:none;stroke:${colour};stroke-width:2"/>`;
          return `${word(left + 84, 20, title, 'text-anchor="middle" font-weight="700"')}<path class="w" style="stroke-width:5" d="M${left} ${top}H${left + 168}M${left} 246H${left + 168}"/>${xs.map(x => sign(x, top - 11, true) + sign(x, 258, false) + arrow(x, top + 5, x, 240, colour, 2)).join('')}${word(left + 84, 288, under, 'text-anchor="middle"')}`;
        };
        lab.querySelector('[data-plot=plates]').innerHTML = plates(22, 6, 'var(--tone)', 'Q fixée', `U = ${250 * e} V`) + plates(230, 12 / e, BLUE, 'U fixée', 'U = 500 V');
        lab.querySelector('[data-plot=energy]').innerHTML = `<path class="ax" d="M40 16V256H292"/>${[1, 2, 3].map(w => `<path class="ax" style="stroke:#D5DCE7" d="M40 ${sy(w)}H290"/>${word(32, sy(w) + 5, `× ${w}`, 'text-anchor="end"')}`).join('')}${[2, 4, 6].map(v => word(sx(v), 278, `${v} mm`, 'text-anchor="middle"')).join('')}<path class="curve" d="${curve(40, p => [sx(1 + 5 * p), sy((1 + 5 * p) / 2)])}"/><path class="curve" style="stroke:${BLUE}" d="${curve(80, p => [sx(1 + 5 * p), sy(2 / (1 + 5 * p))])}"/>${word(204, 92, 'Q fixée', 'text-anchor="end"')}${word(286, 208, 'U fixée', 'text-anchor="end"')}${point(sx(e), sy(e / 2))}${point(sx(e), sy(2 / e)).replace('var(--tone)', BLUE)}`;
        return `e = ${fr(e)} mm, C = ${Math.round(C)} pF · énergie ${e === 2 ? 'de départ' : `${times(e / 2)} (Q) ou ${times(2 / e)} (U)`}`;
      });
    },

    /* Skin effect in copper: current density against depth for a chosen frequency, and the skin depth against frequency. */
maxwellPeau(lab) {
  const STEPS = [[50, '50 Hz'], [100, '100 Hz'], [200, '200 Hz'], [500, '500 Hz'], [1e3, '1 kHz'], [2e3, '2 kHz'], [5e3, '5 kHz'], [1e4, '10 kHz'], [2e4, '20 kHz'], [5e4, '50 kHz'], [1e5, '100 kHz']];
  const depth = f => 1e3 * Math.sqrt(2 / (4e-7 * Math.PI * 5.9e7 * 2 * Math.PI * f));
  slide(lab, index => {
    const [f, name] = STEPS[index], d = depth(f), tx = x => 52 + x * 34.4, ty = y => 224 - y * 180, fx = v => 58 + (Math.log10(v) - 1.5) * 60, fy = v => 156 - Math.log10(v) * 92;
    const wave = curve(600, p => [tx(10 * p), ty(Math.exp(-10 * p / d) * Math.cos(10 * p / d))]), top = curve(600, p => [tx(10 * p), ty(Math.exp(-10 * p / d))]);
    lab.querySelector('[data-plot=profile]').innerHTML = `<rect x="52" y="16" width="344" height="246" fill="#F6E3B8" opacity=".45"/><path d="${top}V224H52Z" fill="var(--tone)" opacity=".14"/><path class="ax" d="M52 16V262M52 224H410"/>${word(44, ty(1) + 5, '100 %', 'text-anchor="end" textLength="40"')}${word(44, ty(1 / Math.E) + 5, '37 %', 'text-anchor="end"')}${word(44, 229, '0', 'text-anchor="end"')}<path class="dash" d="M52 ${ty(1 / Math.E).toFixed(1)}H${tx(d).toFixed(1)}V224"/><path d="${wave}" style="fill:none;stroke:${BLUE};stroke-width:2.4"/><path class="curve" d="${top}"/>${point(tx(d), ty(1 / Math.E))}${label(tx(d) + 12, ty(1 / Math.E) - 8, 'δ', 20)}${word(52, 284, '0')}${word(396, 284, '10 mm', 'text-anchor="end"')}${word(224, 284, '5 mm', 'text-anchor="middle"')}`;
    lab.querySelector('[data-plot=depth]').innerHTML = `${[[10, '10 mm'], [1, '1 mm'], [.1, '0,1 mm']].map(([v, t]) => `<path class="ax" style="stroke:#D5DCE7" d="M58 ${fy(v)}H290"/>${word(64, fy(v) - 5, t)}`).join('')}<path class="ax" d="M58 16V262H292"/>${[[100, '100 Hz'], [1e4, '10 kHz']].map(([v, t]) => word(fx(v), 284, t, 'text-anchor="middle"')).join('')}${label(30, 32, 'δ', 20)}<path class="curve" d="${curve(20, p => { const v = 50 * 2000 ** p; return [fx(v), fy(depth(v))]; })}"/>${point(fx(f), fy(d))}`;
    return `${name} · δ = ${fr(d.toFixed(d < 1 ? 2 : 1))} mm`;
  });
},

    /* Rectangular loop seen along its axis in a uniform field: forces, torque and potential energy for a chosen angle. */
    laplaceSpire(lab) {
      slide(lab, angle => {
        const rad = angle * Math.PI / 180, c = Math.cos(rad), s = Math.sin(rad), torque = Math.abs(angle) === 180 ? 0 : -s, ink = '#121E35';
        const ox = 220, oy = 150, half = 72, px = ox - half * s, py = oy - half * c, qx = ox + half * s, qy = oy + half * c;
        const wire = (x, y, d) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="9" style="fill:#fff;stroke:${ink};stroke-width:2"/>${d ? `<path d="M${(x - 5.5).toFixed(1)} ${(y - 5.5).toFixed(1)}l11 11m0 -11l-11 11" style="fill:none;stroke:${ink};stroke-width:2"/>` : `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3" fill="${ink}"/>`}`;
        const turn = Math.abs(torque) < .01 ? '' : (() => {
          const way = Math.sign(torque), r = 128, from = rad + way * .12, to = rad + way * (.12 + .5 * Math.abs(torque)), at = a => [ox + r * Math.cos(a), oy - r * Math.sin(a)], [x, y] = at(to), tilt = Math.atan2(-way * Math.sin(to), way * Math.cos(to)) * 180 / Math.PI;
          return `<path d="${curve(30, p => at(from + (to - from) * p))}" style="fill:none;stroke:var(--tone);stroke-width:3"/><path d="M-6 9L0 0L6 9" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${tilt.toFixed(1)})" style="fill:none;stroke:var(--tone);stroke-width:3"/>`;
        })();
        lab.querySelector('[data-plot=loop]').innerHTML = `${[50, 150, 250].map(y => arrow(14, y, 60, y, BLUE, 2.4)).join('')}<text class="it" x="26" y="38" font-size="20" style="fill:${BLUE}">B</text><path class="dash" d="M${ox} ${oy}H400"/><path class="w" style="stroke-width:4" d="M${px.toFixed(1)} ${py.toFixed(1)}L${qx.toFixed(1)} ${qy.toFixed(1)}"/>${arrow(ox, oy, ox + 88 * c, oy - 88 * s, ink, 2.8)}${label(ox + 104 * c - 7, oy - 104 * s + 6, 'm', 20)}${arrow(px, py, px, py - 54)}${arrow(qx, qy, qx, qy + 54)}${wire(px, py, false)}${wire(qx, qy, true)}<circle cx="${ox}" cy="${oy}" r="4" fill="${ink}"/>${turn}`;
        const gx = a => 150 + a * .72, gy = e => 146 - e * 98;
        lab.querySelector('[data-plot=curves]').innerHTML = `<path class="ax" d="M20 146H290M150 262V24"/>${word(gx(-180), 284, '−180°', 'text-anchor="middle"')}${word(150, 284, '0', 'text-anchor="middle"')}${word(gx(180) - 4, 284, '180°', 'text-anchor="middle"')}<path class="dash" style="stroke:${BLUE};stroke-width:2.4" d="${curve(90, p => [gx(-180 + 360 * p), gy(-Math.sin((2 * p - 1) * Math.PI))])}"/><path class="curve" d="${curve(90, p => [gx(-180 + 360 * p), gy(-Math.cos((2 * p - 1) * Math.PI))])}"/><path class="dash" d="M${gx(angle).toFixed(1)} ${gy(-c).toFixed(1)}V${gy(torque).toFixed(1)}"/><circle cx="${gx(angle).toFixed(1)}" cy="${gy(torque).toFixed(1)}" r="5.5" fill="${BLUE}"/>${point(gx(angle), gy(-c))}`;
        const state = !angle ? 'équilibre stable' : Math.abs(angle) === 180 ? 'équilibre instable' : `Γ = ${fr(torque.toFixed(2)).replace(/^(?=\d)/, '+')} mB, retour vers 0°`;
        return `θ = ${fr(angle)}° · ${state}`;
      });
    },

    /* Laplace rails, bar pulled by a constant force (F = 0.10 N, a = 0.20 m, m = 50 g, R = 0.50 ohm): speed and induced current for a chosen B. */
inductionRails(lab) {
  const F = .1, a = .2, m = .05, R = .5, T = 5, tx = t => 52 + t * 68, ty = v => 256 - v * 22, sx = t => 46 + t * 46, sy = i => 44 - i * 180;
  slide(lab, tenths => {
    const B = tenths / 10, k = B * a, top = B ? F * R / (k * k) : Infinity, tau = B ? m * R / (k * k) : Infinity;
    const speed = t => B ? top * (1 - Math.exp(-t / tau)) : F * t / m, current = t => -k * speed(t) / R, last = B ? -F / k : 0;
    lab.querySelector('[data-plot=speed]').innerHTML = `<path class="ax" d="M52 16V256H412"/>${label(60, 26, 'v')}${label(398, 246, 't')}${[5, 10].map(v => `<path class="ax" style="stroke:#D5DCE7" d="M52 ${ty(v)}H392"/>${word(46, ty(v) + 5, v, 'text-anchor="end"')}`).join('')}${word(76, 26, 'en m/s')}${word(tx(5), 280, '5 s', 'text-anchor="middle"')}${top <= 10 ? `<path class="dash" d="M52 ${ty(top).toFixed(1)}H392"/>` : ''}<path class="curve" d="${curve(100, p => [tx(p * T), ty(speed(p * T))])}"/>`;
    lab.querySelector('[data-plot=current]').innerHTML = `<path class="ax" d="M46 16V270M46 44H292"/>${label(54, 264, 'i')}${word(sx(5), 32, '5 s', 'text-anchor="middle"')}${word(38, 49, '0', 'text-anchor="end"')}<path class="ax" style="stroke:#D5DCE7" d="M46 ${sy(-1)}H280"/>${word(42, sy(-1) + 5, '−1 A', 'text-anchor="end"')}${B && last >= -1.2 ? `<path class="dash" d="M46 ${sy(last).toFixed(1)}H280"/>` : ''}<path class="curve" d="${curve(100, p => [sx(p * T), sy(current(p * T))])}"/>`;
    return B ? `B = ${fr(B.toFixed(1))} T · vitesse limite ${fr(top < 10 ? (top + 1e-9).toFixed(1) : Math.round(top))} m/s` : 'B = 0 · pas de courant, pas de frein';
  });
},

    /* Magnetic circuit with an air gap: N = 100, I = 1 A, l = 50 cm, µr = 5000, S = 10 cm². Field lines, and L against the gap e. */
    ferroEntrefer(lab) {
      const field = e => .04 * Math.PI / (e + .1), henry = e => 100 * field(e); // e in mm, B in T, L in mH
      slide(lab, tenths => {
        const e = tenths / 10, B = field(e), L = henry(e), half = e * 32, n = Math.max(1, Math.round(8 * B / field(0))), sx = x => 44 + x * 236, sy = y => 256 - y * 1.7;
        const top = 150 - half, bottom = 150 + half, iron = 'fill:#D5DCE7;stroke:#121E35;stroke-width:2';
        let lines = '';
        for (let i = 0; i < n; i++) {
          const d = 52 * (i + 1) / (n + 1);
          lines += `<path d="M${90 + d} ${30 + d}H${370 - d}V${270 - d}H${90 + d}Z" style="fill:none;stroke:${BLUE};stroke-width:2"/>`;
        }
        const mid = 52 * (Math.floor((n - 1) / 2) + 1) / (n + 1), coil = [96, 120, 144, 168, 192].map(y => `<path class="v" style="stroke-width:4" d="M84 ${y + 6}L148 ${y - 6}"/>`).join('');
        lab.querySelector('[data-plot=circuit]').innerHTML = `<path style="${iron}" d="M90 30H370V${top}H318V82H142V218H318V${bottom}H370V270H90Z"/>${e ? '' : '<path d="M319 150H369" style="stroke:#D5DCE7;stroke-width:4"/>'}
          ${lines}${coil}${arrow(236, 30 + mid, 244, 30 + mid, BLUE, 3)}${arrow(244, 270 - mid, 236, 270 - mid, BLUE, 3)}
          <path class="v" d="M30 102H84M84 198H30"/>${arrow(40, 102, 60, 102, 'var(--tone)', 2.4)}${label(38, 88, 'I')}${label(38, 156, 'N')}
          ${e ? `${arrow(388, half < 12 ? top - 26 : 150, 388, top, '#55637A', 1.6)}${arrow(388, half < 12 ? bottom + 26 : 150, 388, bottom, '#55637A', 1.6)}${label(400, 155, 'e')}` : ''}`;
        lab.querySelector('[data-plot=inductance]').innerHTML = `<path class="ax" d="M44 16V256H292"/>${[50, 100].map(y => `<path class="ax" style="stroke:#D5DCE7" d="M44 ${sy(y)}H290"/>${word(38, sy(y) + 5, y, 'text-anchor="end"')}`).join('')}${label(52, 28, 'L')}${word(68, 28, '(mH)')}${word(44, 278, '0', 'text-anchor="middle"')}${word(sx(.5), 278, '0,5', 'text-anchor="middle"')}${word(292, 278, '1 mm', 'text-anchor="end"')}<path class="curve" d="${curve(100, p => [sx(p), sy(henry(p))])}"/>${point(sx(e), sy(L))}`;
        return `e = ${fr(e)} mm · B = ${fr(B.toFixed(2))} T · L = ${Math.round(L)} mH`;
      });
    },

    /* Power line: 20 MW delivered through 10 ohms. Losses against the voltage at the end of the line. */
convStatLigne(lab) {
      const VOLTS = [20, 30, 40, 60, 90, 120, 150, 225], P = 20, r = 10, amps = U => P * 1e3 / U, lost = U => r * amps(U) ** 2 / 1e6;
      const sx = U => 48 + U * 1.52, sy = p => 256 - p * 22, h = p => p * 6.8;
      slide(lab, index => {
        const U = VOLTS[index], I = amps(U), J = lost(U), sent = 256 - h(P + J);
        lab.querySelector('[data-plot=loss]').innerHTML = `<path class="ax" d="M48 16V256H410"/>${[5, 10].map(p => `<path class="ax" style="stroke:#D5DCE7" d="M48 ${sy(p)}H404"/>${word(40, sy(p) + 5, p, 'text-anchor="end"')}`).join('')}${word(58, 26, 'pertes (MW)')}${[60, 150, 225].map(u => word(sx(u), 280, u === 225 ? '225 kV' : u, 'text-anchor="middle"')).join('')}${label(330, 238, 'U')}<path class="curve" d="${curve(200, p => { const u = 20 + 205 * p; return [sx(u), sy(lost(u))]; })}"/><path class="dash" d="M${sx(U).toFixed(1)} 256V${sy(J).toFixed(1)}"/>${point(sx(U), sy(J))}`;
        lab.querySelector('[data-plot=power]').innerHTML = `<rect x="50" y="${(256 - h(P)).toFixed(1)}" width="80" height="${h(P)}" fill="#C9D8F8"/><rect x="50" y="${sent.toFixed(1)}" width="80" height="${h(J).toFixed(1)}" fill="var(--tone)"/><rect x="180" y="${(256 - h(P)).toFixed(1)}" width="80" height="${h(P)}" fill="#C9D8F8"/><path class="ax" d="M20 256H290"/>${word(90, 280, 'envoyée', 'text-anchor="middle"')}${word(220, 280, 'reçue', 'text-anchor="middle"')}${word(90, (sent - 9).toFixed(1), `${fr((P + J).toFixed(1))} MW`, 'text-anchor="middle"')}${word(220, (247 - h(P)).toFixed(1), '20 MW', 'text-anchor="middle"')}`;
        return `U = ${U} kV · ${Math.round(I)} A · pertes ${J < .995 ? `${Math.round(J * 1e3)} kW` : `${fr(J.toFixed(1))} MW`}`;
      });
    },

    /* Synchronous machine: torque against the angle between the two fields, with the load line. Past the maximum torque, no equilibrium. */
    electromecaAngle(lab) {
      const tx = a => 210 + a * 1.02, ty = g => 146 - g * 92, G = `<tspan font-style="normal" font-family="KaTeX_Main">Γ</tspan>`;
      slide(lab, percent => {
        const g = percent / 100, held = Math.abs(g) <= 1, a = held ? Math.asin(g) * 180 / Math.PI : 0, twin = (g < 0 ? -180 : 180) - a;
        const spots = !held ? '' : `${percent && Math.abs(g) < 1 ? `<circle cx="${tx(twin).toFixed(1)}" cy="${ty(g).toFixed(1)}" r="6.5" style="fill:#fff;stroke:#121E35;stroke-width:2.4"/>` : ''}${point(tx(a), ty(g))}`;
        lab.querySelector('[data-plot=torque]').innerHTML = `<rect x="${tx(-90)}" y="30" width="${tx(90) - tx(-90)}" height="232" style="fill:var(--tone-bg)"/><path class="ax" d="M14 146H408M210 262V18"/><path class="curve" d="${curve(160, p => { const x = -180 + 360 * p; return [tx(x), ty(Math.sin(x * Math.PI / 180))]; })}"/><path d="M20 ${ty(g).toFixed(1)}H400" style="fill:none;stroke:${BLUE};stroke-width:2.4;stroke-dasharray:8 6"/>${spots}${label(218, 24, G)}${label(396, 170, 'α')}${word(tx(-90), 284, '−90°', 'text-anchor="middle"')}${word(tx(90), 284, '90°', 'text-anchor="middle"')}${word(210, 284, 'zone stable', 'text-anchor="middle"')}`;
        const turn = d => [150 + 88 * Math.cos((90 - d) * Math.PI / 180), 156 - 88 * Math.sin((90 - d) * Math.PI / 180)], [x, y] = turn(a), [mx, my] = [150 + 46 * Math.sin(a / 2 * Math.PI / 180), 156 - 46 * Math.cos(a / 2 * Math.PI / 180)];
        const arc = held && Math.abs(a) > 8 ? `<path class="v" style="stroke:#121E35" d="${curve(24, p => [150 + 34 * Math.sin(a * p * Math.PI / 180), 156 - 34 * Math.cos(a * p * Math.PI / 180)])}"/>${Math.abs(a) > 20 ? label(mx + (a > 0 ? 0 : -12), my + 2, 'α') : ''}` : '';
        const rotor = held ? `${arrow(150, 156, x, y)}${arc}` : [60, 15, -30, -75].map((d, i) => { const [u, v] = turn(d + percent); return `<g opacity="${1 - i * .25}">${arrow(150, 156, u, v)}</g>`; }).join('');
        const name = held ? label(142 + 72 * Math.sin((a + (a < 0 ? -24 : 24)) * Math.PI / 180), 162 - 72 * Math.cos((a + (a < 0 ? -24 : 24)) * Math.PI / 180), `B${low('r')}`).replace('class="it"', 'class="it vt"') : '';
        lab.querySelector('[data-plot=fields]').innerHTML = `<circle cx="150" cy="156" r="118" style="fill:#EEF1F6;stroke:#121E35;stroke-width:2"/><circle cx="150" cy="156" r="102" style="fill:#fff;stroke:#121E35;stroke-width:2"/>${arrow(150, 156, 150, 62, BLUE, 3.4)}<text class="it" style="fill:${BLUE}" x="${a >= 0 && held ? 116 : 158}" y="88" font-size="18">B${low('s')}</text>${rotor}${name}<circle cx="150" cy="156" r="5" fill="#121E35"/>`;
        return `Couple demandé : ${fr(percent)} % · ${!held ? 'décrochage' : `α = ${fr(Math.round(a))}°, ${!percent ? 'à vide' : Math.abs(g) === 1 ? 'à la limite' : g > 0 ? 'moteur' : 'alternateur'}`}`;
      });
    },

    /* Series chopper (E = 48 V, L = 0.50 mH, 20 kHz, mean current 5 A): voltage and current in time, and the current ripple against the duty cycle. */
convElecHacheur(lab) {
  const E = 48, RIPPLE = 48 / (5e-4 * 2e4), MEAN = 5, LONG = 3, tx = t => 50 + t * 116, ty = u => 124 - u * 1.8, iy = i => 218 - (i - MEAN) * 44, ax = a => 40 + a * 240, ay = r => 250 - r * 160;
  slide(lab, value => {
    const a = value / 20, ripple = RIPPLE * a * (1 - a), turns = Array.from({ length: LONG }, (_, n) => n);
    const volts = turns.map(n => `${n ? 'V' : `M${tx(0)} `}${ty(E).toFixed(1)}H${tx(n + a).toFixed(1)}V${ty(0)}H${tx(n + 1)}`).join('');
    const amps = turns.map(n => `${n ? '' : `M${tx(0)} ${iy(MEAN - ripple / 2).toFixed(1)}`}L${tx(n + a).toFixed(1)} ${iy(MEAN + ripple / 2).toFixed(1)}L${tx(n + 1)} ${iy(MEAN - ripple / 2).toFixed(1)}`).join('');
    lab.querySelector('[data-plot=time]').innerHTML = `<path class="ax" d="M50 14V${ty(0)}H410M50 158V276H410"/>${label(58, 24, 'u')}${label(58, 172, 'i')}${word(44, ty(E) + 5, '48 V', 'text-anchor="end"')}${word(44, ty(0) + 5, '0', 'text-anchor="end"')}${word(44, iy(MEAN) + 5, '5 A', 'text-anchor="end"')}${label(398, 296, 't')}
      <path class="dash" d="M50 ${iy(MEAN)}H398"/><path class="curve" d="${volts}"/><path class="dash" style="stroke:${BLUE};stroke-width:2.4" d="M50 ${ty(a * E).toFixed(1)}H398"/><path class="curve" style="stroke:${BLUE}" d="${amps}"/>`;
    lab.querySelector('[data-plot=ripple]').innerHTML = `<path class="ax" d="M40 30V250H292"/>${label(48, 36, 'Δi')}${word(34, 256, '0', 'text-anchor="end"')}${word(ax(.5), 274, '0,5', 'text-anchor="middle"')}${word(ax(1), 274, '1', 'text-anchor="middle"')}${label(262, 296, 'α')}<path class="dash" d="M${ax(.5)} 250V${ay(1.2)}"/>
      <path class="curve is-thin" style="stroke:#B9C3D6" d="${curve(80, p => [ax(p), ay(RIPPLE * p * (1 - p))])}"/>${point(ax(a), ay(ripple))}`;
    return `α = ${fr(a.toFixed(2))} · ⟨u⟩ = ${fr((a * E).toFixed(1))} V · Δi = ${fr(ripple.toFixed(2))} A`;
  });
},

    /* Melde's string (1 m, 20 m/s, vibrator 2 mm, light damping): shape and largest amplitude for a driving frequency. */
    melde(lab) {
      const N = .08, sq = u => Math.sinh(u) ** 2, top = f => 2 / Math.sqrt(Math.sin(Math.PI * f / 10) ** 2 + sq(N));
      const sx = x => 34 + x * 352, fx = f => 40 + (f - 5) * 6, fy = A => 256 - A * 8.6;
      slide(lab, f => {
        const K = Math.PI * f / 10, A = top(f), n = Math.round(f / 10), at = (x, phase) => { const s = K * (1 - x), d = N * (1 - x); return A * (Math.sin(s) * Math.cosh(d) * Math.cos(phase) + Math.cos(s) * Math.sinh(d) * Math.sin(phase)); };
        const string = (phase, style) => `<path ${style} d="${curve(200, p => [sx(p), 150 - 4.4 * at(p, phase)])}"/>`;
        lab.querySelector('[data-plot=string]').innerHTML = `<path class="dash" d="M20 150H400"/>${[.25, .5, .75, 1].map(p => string(p * Math.PI, 'class="v" style="stroke-width:1.6;opacity:.35"')).join('')}${string(0, 'class="curve"')}<rect x="22" y="136" width="12" height="28" rx="3" fill="#121E35"/><path class="w" style="stroke-width:4" d="M388 122V178"/>${word(14, 290, 'vibreur')}${word(406, 290, 'bout fixe', 'text-anchor="end"')}`;
        lab.querySelector('[data-plot=peak]').innerHTML = `<path class="ax" d="M40 16V256H292"/>${[10, 20].map(v => `<path class="ax" style="stroke:#D5DCE7" d="M40 ${fy(v)}H290"/>${word(34, fy(v) + 5, v, 'text-anchor="end"')}`).join('')}${word(48, 22, 'mm')}${[10, 20, 30, 40].map(v => word(fx(v), 278, v, 'text-anchor="middle"')).join('')}${word(294, 296, 'Hz', 'text-anchor="end"')}<path class="curve is-thin" d="${curve(400, p => [fx(5 + 40 * p), fy(top(5 + 40 * p))])}"/>${point(fx(f), fy(A))}`;
        return `${f} Hz · ${f % 10 ? 'hors résonance' : `résonance, ${n} fuseau${n > 1 ? 'x' : ''}`} · ventre ${f % 10 ? fr(A.toFixed(1)) : Math.round(A)} mm`;
      });
    },

    /* Sound pulse on a plane interface: reflected and transmitted overpressures, and the share of power, for a chosen Z2/Z1. */
    sonoresInterface(lab) {
      const RATIOS = [.01, .03, .1, .2, .5, 1, 2, 5, 10, 30, 100], power = z => 4 * z / (1 + z) ** 2;
      slide(lab, index => {
        const z = RATIOS[index], r = (z - 1) / (z + 1), t = 2 * z / (z + 1), sx = d => 40 + (d + 2) * 60, sy = p => 256 - p * 214;
        const pulse = (centre, height, from, to) => curve(100, p => { const x = from + p * (to - from); return [x, 180 - 58 * height * Math.exp(-(((x - centre) / 20) ** 2))]; });
        lab.querySelector('[data-plot=pulses]').innerHTML = `<rect x="10" y="10" width="200" height="280" fill="#EAF0FC"/><rect x="210" y="10" width="200" height="280" fill="#F6E3B8"/><path class="ax" d="M10 180H410"/><path class="w" d="M210 10V290"/>${label(24, 38, `Z${low(up('1'))}`)}${label(376, 38, `Z${low(up('2'))}`)}<path class="dash" d="${pulse(110, 1, 30, 190)}"/><path class="curve" style="stroke:${BLUE}" d="${pulse(110, r, 14, 206)}"/><path class="curve" d="${pulse(310, t, 214, 406)}"/>${Math.abs(r) > .01 ? arrow(140, 266, 80, 266, BLUE) : ''}${arrow(280, 266, 340, 266)}`;
        lab.querySelector('[data-plot=share]').innerHTML = `<path class="ax" d="M40 16V256H292"/>${label(50, 26, 'T')}${[.5, 1].map(p => `<path class="ax" style="stroke:#D5DCE7" d="M40 ${sy(p)}H290"/>${word(288, sy(p) - 5, `${p * 100} %`, 'text-anchor="end"')}`).join('')}${word(sx(-2), 278, '0,01', 'text-anchor="middle"')}${word(sx(0), 278, '1', 'text-anchor="middle"')}${word(sx(2), 278, '100', 'text-anchor="middle"')}<path class="curve" d="${curve(100, p => [sx(-2 + 4 * p), sy(power(10 ** (-2 + 4 * p)))])}"/>${point(sx(Math.log10(z)), sy(power(z)))}`;
        return `Z2/Z1 = ${fr(z)} · ${Math.round(100 * power(z))} % de la puissance passe`;
      });
    },

    /* Standing wave in front of a perfect conductor: E and cB at a chosen time, and how the energy goes from one to the other. */
emVideMiroir(lab) {
  const NAMES = ['0', 'T/16', 'T/8', '3T/16', 'T/4', '5T/16', '3T/8', '7T/16', 'T/2', '9T/16', '5T/8', '11T/16', '3T/4', '13T/16', '7T/8', '15T/16', 'T'];
  slide(lab, index => {
    const w = index * Math.PI / 8, tx = x => 360 + x * 224, ty = v => 152 - v * 100, sx = t => 40 + t * 236, sy = p => 250 - p * 196;
    const wave = shape => curve(180, p => { const x = -1.5 + 1.5 * p; return [tx(x), ty(shape(2 * Math.PI * x))]; });
    const nodes = [0, -.5, -1, -1.5].map(x => `<circle cx="${tx(x)}" cy="152" r="5" fill="#121E35"/>`).join('');
    lab.querySelector('[data-plot=field]').innerHTML = `<rect x="360" y="36" width="50" height="232" fill="#D5DCE7"/><path class="ax" d="M18 152H360"/><path class="w" d="M360 36V268"/><path class="dash" d="${wave(a => Math.sin(a))}${wave(a => -Math.sin(a))}"/>
      <path class="curve" style="stroke:${BLUE}" d="${wave(a => Math.cos(a) * Math.cos(w))}"/><path class="curve" d="${wave(a => Math.sin(a) * Math.sin(w))}"/>${nodes}
      <text class="it vt" x="24" y="24" font-size="20">E</text><text class="it" style="fill:${BLUE}" x="56" y="24" font-size="20">cB</text>${word(385, 26, 'métal', 'text-anchor="middle"')}${[[-1, '−λ'], [-.5, '−λ/2'], [0, '0']].map(([x, name]) => word(tx(x), 290, name, 'text-anchor="middle"')).join('')}`;
    const electric = Math.sin(w) ** 2, t = index / 16;
    lab.querySelector('[data-plot=energy]').innerHTML = `<path class="ax" d="M40 36V250H292"/>${[.5, 1].map(p => `<path class="ax" style="stroke:#D5DCE7" d="M40 ${sy(p)}H290"/>`).join('')}${word(40, 22, '100 %')}${[[0, '0'], [.5, 'T/2'], [1, 'T']].map(([x, name]) => word(sx(x), 276, name, 'text-anchor="middle"')).join('')}
      <path class="curve is-thin" style="stroke:${BLUE}" d="${curve(120, p => [sx(p), sy(Math.cos(2 * Math.PI * p) ** 2)])}"/><path class="curve is-thin" d="${curve(120, p => [sx(p), sy(Math.sin(2 * Math.PI * p) ** 2)])}"/>
      <path class="dash" d="M${sx(t).toFixed(1)} 250V40"/><circle cx="${sx(t).toFixed(1)}" cy="${sy(1 - electric).toFixed(1)}" r="7" fill="${BLUE}"/>${point(sx(t), sy(electric))}`;
    const share = Math.round(100 * electric);
    return `t = ${NAMES[index]} · ${share === 0 ? 'E est nul partout' : share === 100 ? 'B est nul partout' : `énergie électrique ${share} %`}`;
  });
},

    /* Plane wave in a plasma for a chosen ω/ωp: E(x) at two instants, then vφ and vg against ω. Lengths in c/ωp, speeds in c. */
dispPlasma(lab) {
  const VALUES = [.3, .5, .6, .8, .95, 1.05, 1.25, 1.5, 2, 2.5, 3];
  slide(lab, index => {
    const u = VALUES[index], open = u > 1, k = Math.sqrt(Math.abs(u * u - 1)), tx = x => 40 + x * 18, ty = e => 150 - e * 84, sx = w => 36 + w * 80, sy = v => 256 - v * 66;
    const field = (x, f) => open ? Math.cos(f - k * x) : Math.exp(-k * x) * Math.cos(f), wave = f => curve(400, p => [tx(20 * p), ty(field(20 * p, f))]), edge = s => curve(200, p => [tx(20 * p), ty(s * (open ? 1 : Math.exp(-k * 20 * p)))]);
    const phase = w => 1 / Math.sqrt(1 - 1 / (w * w)), group = w => Math.sqrt(1 - 1 / (w * w)), from = 1 / Math.sqrt(1 - 1 / 12.25);
    lab.querySelector('[data-plot=wave]').innerHTML = `<rect x="40" y="46" width="366" height="208" fill="#EEF1F6"/><path class="ax" d="M40 30V270M40 150H410"/>${label(12, 40, 'E')}${label(398, 174, 'x')}${word(400, 38, open ? 'l’onde avance' : 'l’onde reste au bord', 'text-anchor="end"')}<path class="dash" d="${edge(1)}${edge(-1)}"/><path class="curve" style="stroke:${BLUE};stroke-width:2.4" d="${wave(Math.PI / 3)}"/><path class="curve" d="${wave(0)}"/>${word(44, 288, 'instant t')}<path class="curve" d="M112 283H136"/>${word(150, 288, 'un sixième de période après')}<path class="curve" style="stroke:${BLUE};stroke-width:2.4" d="M380 283H404"/>`;
    lab.querySelector('[data-plot=speed]').innerHTML = `<rect x="36" y="20" width="80" height="236" fill="#EEF1F6"/><path class="ax" d="M36 16V256H292"/><path class="dash" d="M36 ${sy(1)}H288M${sx(1)} 256V20"/>${label(16, sy(1) + 6, 'c')}${label(sx(1) - 8, 280, `ω${low('p')}`)}${label(280, 280, 'ω')}<path class="curve" style="stroke:${BLUE}" d="${curve(300, p => { const w = from + (3.1 - from) * p; return [sx(w), sy(phase(w))]; })}"/><path class="curve" d="${curve(300, p => { const w = 1 + 2.1 * p * p; return [sx(w), sy(group(w))]; })}"/>${label(200, 160, `v${low('φ')}`)}${label(200, 224, `v${low('g')}`)}${open ? `<circle cx="${sx(u).toFixed(1)}" cy="${sy(phase(u)).toFixed(1)}" r="7" fill="${BLUE}"/>${point(sx(u), sy(group(u)))}` : `<circle cx="${sx(u).toFixed(1)}" cy="256" r="7" fill="#121E35"/>`}`;
    return `ω = ${fr(u)} ωp · ${open ? `vφ = ${fr(phase(u).toFixed(2))} c · vg = ${fr(group(u).toFixed(2))} c` : `δ = ${fr((1 / k).toFixed(2))} c/ωp · pas de propagation`}`;
  });
},

    /* Young's holes with a wide source (600 nm, a = 0.5 mm, source 1 m away, screen 2 m away): the fringes blur as the source grows. */
interfBrouillage(lab) {
  const contrast = b => b ? Math.sin(Math.PI * b / 1.2) / (Math.PI * b / 1.2) : 1;
  slide(lab, tenths => {
    const b = tenths / 10, c = contrast(b), light = x => 1 + c * Math.cos(2 * Math.PI * x / 2.4), seen = Math.round(100 * Math.abs(c)), dp = b / 2.4;
    const tx = x => 216 + x * 31, ty = i => 186 - i * 78, sx = v => 44 + v * 132, sy = v => 246 - v * 200;
    const strip = Array.from({ length: 124 }, (_, k) => { const x = -6 + (k + .5) * 12 / 124, v = (light(x) / 2) ** (1 / 2.2); return `<rect x="${(tx(x) - 1.5).toFixed(1)}" y="200" width="3.6" height="52" shape-rendering="crispEdges" fill="rgb(${Math.round(255 * v)},${Math.round(150 * v)},${Math.round(40 * v)})"/>`; }).join('');
    lab.querySelector('[data-plot=screen]').innerHTML = `<path class="ax" d="M30 186H410M30 186V14"/>${label(10, 28, 'I')}<path class="dash" d="M30 ${ty(1)}H408"/><path class="curve" d="${curve(200, p => [tx(-6 + 12 * p), ty(light(-6 + 12 * p))])}"/>${strip}${[-4.8, -2.4, 0, 2.4, 4.8].map(x => word(tx(x), 276, fr(x), 'text-anchor="middle"')).join('')}${word(408, 296, 'x en mm', 'text-anchor="end"')}`;
    lab.querySelector('[data-plot=contrast]').innerHTML = `<path class="ax" d="M44 16V246H292"/>${label(20, 30, 'C')}${word(36, sy(1) + 5, '1', 'text-anchor="end"')}${word(36, 251, '0', 'text-anchor="end"')}<path class="dash" d="M${sx(1.2).toFixed(1)} 246V60"/>${word(sx(1.2), 50, 'Δp = 1/2', 'text-anchor="middle"')}${[.6, 1.2, 1.8].map(v => word(sx(v), 268, fr(v), 'text-anchor="middle"')).join('')}${word(288, 292, 'b en mm', 'text-anchor="end"')}<path class="curve" d="${curve(120, p => [sx(1.8 * p), sy(Math.abs(contrast(1.8 * p)))])}"/>${point(sx(b), sy(Math.abs(c)))}`;
    return `b = ${fr(b)} mm · Δp = ${fr(Number(dp.toFixed(2)))} · ${seen > 75 ? 'franges nettes' : seen > 25 ? 'franges pâles' : seen > 0 ? 'presque rien' : 'brouillage total'}`;
  });
},

    /* Grating with N slits: the principal peaks against the phase step, and the Fresnel diagram of the first zero (N arrows that close). */
    reseauPics(lab) {
      const COUNTS = [2, 3, 4, 5, 6, 8, 10, 12, 20, 40], tx = f => 96 + f * 36, ty = i => 250 - i * 190;
      const light = (n, f) => { const s = Math.sin(f / 2); return Math.abs(s) < 1e-6 ? 1 : (Math.sin(n * f / 2) / (n * s)) ** 2; };
      slide(lab, index => {
        const n = COUNTS[index], turn = 2 * Math.PI / n, from = -2, to = 8.5, deg = Math.round(360 / n), end = tx(turn);
        lab.querySelector('[data-plot=peaks]').innerHTML = `<path class="ax" d="M18 250H410M96 262V30"/>${label(104, 30, 'I')}${label(394, 280, 'φ')}${word(96, 280, '0', 'text-anchor="middle"')}${label(tx(2 * Math.PI) - 10, 280, `${up('2')}π`)}<path class="dash" d="M${tx(2 * Math.PI).toFixed(1)} 250V60"/><path class="curve is-thin" d="${curve(1400, p => { const f = from + (to - from) * p; return [tx(f), ty(light(n, f))]; })}"/><path class="v" style="stroke:${BLUE};stroke-width:4;stroke-linecap:butt" d="M96 250H${end.toFixed(1)}"/><circle cx="${end.toFixed(1)}" cy="250" r="5" fill="${BLUE}"/>${word(166, 46, `demi-largeur 2π/${n}`)}`;        const side = Math.min(104, 2 * 104 * Math.sin(Math.PI / n)), radius = side / (2 * Math.sin(Math.PI / n));
        const corner = k => { const angle = k * turn - Math.PI / 2 - turn / 2; return [150 + radius * Math.cos(angle), 146 - radius * Math.sin(angle)]; };
        const arrows = Array.from({ length: n }, (_, k) => { const [a, b] = corner(k), [c, d] = corner(k + 1), shift = n === 2 ? (k ? -7 : 7) : 0, colour = k ? 'var(--tone)' : BLUE; return n > 12 ? `<path d="M${a.toFixed(1)} ${b.toFixed(1)}L${c.toFixed(1)} ${d.toFixed(1)}" style="fill:none;stroke:${colour};stroke-width:4"/>` : arrow(a, b + shift, c, d + shift, colour, 3); }).join('');
        lab.querySelector('[data-plot=fresnel]').innerHTML = `${arrows}${word(150, 288, `chaque flèche tourne de ${deg}°`, 'text-anchor="middle"')}`;
        return `${n} fentes · premier zéro à ${deg}°`;
      });
    },

    /* n timings of ten swings, drawn from the same law (20.04 s, spread 0.085 s): the histogram settles, the type A uncertainty shrinks like 1/sqrt(n). */
mesuresNombre(lab) {
  const SIZES = [5, 10, 20, 50, 100, 200, 500, 1000, 2000], MEAN = 20.04, SPREAD = .085, draws = [];
  for (let i = 0, seed = 33; i < 2000; i++) {
    const next = () => { seed = seed * 16807 % 2147483647; return seed / 2147483647; };
    draws.push(MEAN + SPREAD * Math.sqrt(-2 * Math.log(next())) * Math.cos(2 * Math.PI * next()));
  }
  const tx = v => 214 + (v - MEAN) * 560, nx = n => 58 + Math.log10(n) * 68, uy = u => 256 - u * 3400;
  const digits = value => fr(value >= .01 ? value.toFixed(3) : value.toFixed(4));
  slide(lab, index => {
    const n = SIZES[index], some = draws.slice(0, n), mean = some.reduce((a, b) => a + b, 0) / n, s = Math.sqrt(some.reduce((a, b) => a + (b - mean) ** 2, 0) / (n - 1)), u = s / Math.sqrt(n);
    const STEP = .04, counts = Array.from({ length: 16 }, (_, k) => some.filter(v => Math.floor((v - MEAN) / STEP + 8) === k).length), top = Math.max(...counts);
    const bars = counts.map((c, k) => c ? `<rect x="${(tx(MEAN + (k - 8) * STEP) + 1).toFixed(1)}" y="${(250 - c / top * 190).toFixed(1)}" width="20.4" height="${(c / top * 190).toFixed(1)}" style="fill:var(--tone);opacity:.35"/>` : '').join('');
    lab.querySelector('[data-plot=histogram]').innerHTML = `${bars}<path class="ax" d="M20 250H408"/>${[19.8, 20, 20.2].map(v => `<path class="ax" d="M${tx(v).toFixed(1)} 250V256"/>${word(tx(v).toFixed(1), 276, `${fr(v.toFixed(1))} s`, 'text-anchor="middle"')}`).join('')}<path class="w" d="M${tx(mean).toFixed(1)} 250V42"/><path class="v" style="stroke-width:5" d="M${tx(mean - u).toFixed(1)} 42H${tx(mean + u).toFixed(1)}"/>${word(tx(mean).toFixed(1), 26, 'moyenne ± u', 'text-anchor="middle"')}`;
    lab.querySelector('[data-plot=uncertainty]').innerHTML = `<path class="ax" d="M58 16V256H292"/>${label(68, 28, 'u')}${[.02, .04, .06].map(v => `<path class="ax" style="stroke:#D5DCE7" d="M58 ${uy(v)}H290"/>${word(52, uy(v) + 5, fr(v), 'text-anchor="end"')}`).join('')}${[1, 10, 100, 1000].map(v => word(nx(v), 278, v === 1000 ? '1 000' : v, 'text-anchor="middle"')).join('')}<path class="dash" d="${curve(80, p => { const m = 10 ** (.25 + 3.1 * p); return [nx(m), uy(SPREAD / Math.sqrt(m))]; })}"/>${point(nx(n), uy(u))}`;
    return `n = ${n.toLocaleString('fr-FR')} · s = ${digits(s)} s · u = ${digits(u)} s`;
  });
},

    /* Two ammeters 1 m apart on the same wire: their currents in time, and the point (frequency, size) in the ARQS domain. */
arqsTaille(lab) {
  const FREQ = [[1e3, '1 kHz'], [1e5, '100 kHz'], [1e6, '1 MHz'], [3e6, '3 MHz'], [1e7, '10 MHz'], [2e7, '20 MHz'], [3e7, '30 MHz'], [6e7, '60 MHz'], [1e8, '100 MHz'], [1.5e8, '150 MHz']];
  slide(lab, index => {
    const [f, name] = FREQ[index], wave = 3e8 / f, late = 1 / wave;
    const tx = t => 30 + t * 180, ty = i => 148 - i * 88, fx = v => 50 + (Math.log10(v) - 1) * 26, fy = l => 258 - (Math.log10(l) + 3) * 24;
    const beat = (shift, style) => `<path ${style} d="${curve(240, p => [tx(2 * p), ty(Math.cos(2 * Math.PI * (2 * p - shift)))])}"/>`;
    lab.querySelector('[data-plot=time]').innerHTML = `<path class="ax" d="M30 40V256M30 148H408"/>${label(14, 36, 'i', 20)}${label(402, 170, 't', 20)}${beat(0, 'class="curve" style="stroke-width:6;opacity:.45"')}${beat(late, `style="fill:none;stroke:${BLUE};stroke-width:2.6"`)}<path class="ax" d="M30 272H210M30 266v12M210 266v12"/>${word(120, 292, 'une période', 'text-anchor="middle"')}<path d="M112 20h26" style="fill:none;stroke:var(--tone);stroke-width:6;opacity:.45"/>${word(144, 26, 'en A')}<path d="M232 20h26" style="fill:none;stroke:${BLUE};stroke-width:2.6"/>${word(264, 26, 'en B, 1 m plus loin')}`;
    lab.querySelector('[data-plot=domain]').innerHTML = `<path d="M50 258V${fy(3e6).toFixed(1)}L${fx(1e10).toFixed(1)} ${fy(3e-3).toFixed(1)}V258Z" style="fill:var(--tone)" opacity=".13"/>${[1, 1e3].map(l => `<path class="ax" style="stroke:#D5DCE7" d="M50 ${fy(l)}H288"/>`).join('')}<path class="ax" d="M50 14V258H290"/>${[[1e-3, '1 mm'], [1, '1 m'], [1e3, '1 km']].map(([l, t]) => word(44, fy(l) + 5, t, 'text-anchor="end"')).join('')}${[[1e3, '1 kHz'], [1e6, '1 MHz'], [1e9, '1 GHz']].map(([v, t]) => word(fx(v), 280, t, 'text-anchor="middle"')).join('')}<path class="dash" d="M${fx(30).toFixed(1)} ${fy(1e7).toFixed(1)}L${fx(1e10).toFixed(1)} ${fy(3e-2).toFixed(1)}"/><path class="curve is-thin" d="M50 ${fy(3e6).toFixed(1)}L${fx(1e10).toFixed(1)} ${fy(3e-3).toFixed(1)}"/>${word(62, 226, 'ARQS valable', 'font-weight="700"')}${label(178, 78, 'ℓ = λ', 19)}${point(fx(f), fy(1))}`;
    return `${name} · λ = ${fr(wave >= 1e3 ? wave / 1e3 : wave)} ${wave >= 1e3 ? 'km' : 'm'} · ${wave > 10 ? 'ARQS valable' : wave === 10 ? 'à la limite' : 'ARQS fausse'}`;
  });
},

    /* A 50 ohm generator feeding an instrument of input resistance Re: the signal that arrives, and u/e against Re. */
circuitsEntree(lab) {
  const LOADS = [5, 10, 25, 50, 100, 200, 500, 1e3, 5e3, 1e4, 1e5, 1e6], RS = 50, ratio = r => r / (r + RS), ty = v => 150 - v * 112, rx = r => 44 + (Math.log10(r) - .5) * 42, ry = v => 250 - v * 200;
  const name = r => r >= 1e6 ? `${fr(r / 1e6)} MΩ` : r >= 1e3 ? `${fr(r / 1e3)} kΩ` : `${r} Ω`;
  slide(lab, index => {
    const load = LOADS[index], k = ratio(load), wave = height => curve(200, p => [40 + p * 340, ty(height * Math.sin(4 * Math.PI * p))]);
    lab.querySelector('[data-plot=time]').innerHTML = `<path class="ax" d="M40 20V280M40 150H408"/>${label(398, 172, 't')}<path class="curve" d="${wave(k)}"/><path class="dash" style="stroke:${BLUE};stroke-width:2.2" d="${wave(1)}"/>${label(94, 32, 'e')}${word(210, 296, `amplitude : ${fr((100 * k).toFixed(k > .9995 ? 0 : 1))} % de e`, 'text-anchor="middle"')}`;
    const ticks = [[1, 1], [.5, '0,5'], [0, 0]].map(([v, t]) => word(36, ry(v) + 5, t, 'text-anchor="end"')).join('') + [[50, '50 Ω'], [5e3, '5 kΩ'], [5e5, '500 kΩ']].map(([r, t]) => word(rx(r).toFixed(1), 270, t, 'text-anchor="middle"')).join('');
    lab.querySelector('[data-plot=ratio]').innerHTML = `<path class="ax" d="M44 26V250H292"/><path class="dash" d="M44 ${ry(1)}H290M44 ${ry(.5)}H${rx(50).toFixed(1)}V250"/>${label(52, 34, 'u/e')}${label(268, 296, `R${low('e')}`)}${ticks}<path class="curve is-thin" d="${curve(160, p => { const r = 10 ** (.5 + p * 5.8); return [rx(r), ry(ratio(r))]; })}"/>${point(rx(load), ry(k))}`;
    return `Re = ${name(load)} · perte : ${fr((100 * (1 - k)).toPrecision(2))} %`;
  });
},

    /* Series RLC with Q = 2 driven at a chosen frequency: current amplitude with its bandwidth, and the Fresnel diagram for a fixed source amplitude. */
sinusFresnel(lab) {
  const Q = 2, AMBER = '#9A4F06', current = x => x ? 1 / Math.hypot(1, Q * (x - 1 / x)) : 0, mid = Math.sqrt(1 + 1 / (4 * Q * Q)), low1 = mid - 1 / (2 * Q), high = mid + 1 / (2 * Q);
  slide(lab, value => {
    const x = value / 100, I = current(x), phase = Math.atan(Q * (x - 1 / x)), tx = u => 58 + u * 138, ty = s => 256 - s * 212;
    const inside = curve(80, p => { const u = low1 + (high - low1) * p; return [tx(u), ty(current(u))]; });
    lab.querySelector('[data-plot=current]').innerHTML = `<path d="${inside}V256H${tx(low1).toFixed(1)}Z" fill="var(--tone)" opacity=".16"/><path class="ax" d="M58 14V256H410"/><path class="dash" d="M58 ${ty(1)}H404M58 ${ty(Math.SQRT1_2).toFixed(1)}H404"/>${word(50, ty(1) + 5, '100 %', 'text-anchor="end" textLength="42"')}${word(50, ty(Math.SQRT1_2) + 5, '71 %', 'text-anchor="end"')}<path class="ax" d="M${tx(1)} 251V261"/>${label(tx(1) - 9, 282, `ω${low(up('0'))}`)}${label(396, 282, 'ω')}<path class="curve" d="${curve(400, p => [tx(2.5 * p), ty(current(2.5 * p))])}"/><path class="dash" d="M${tx(x).toFixed(1)} ${ty(I).toFixed(1)}V256"/>${point(tx(x), ty(I))}`;
    const s = 74, ox = 82, oy = 188, tip = ox + s * I, L = s * Q * x * I, C = s * Q / x * I, topL = oy - L, end = topL + C, side = tip + 15;
    lab.querySelector('[data-plot=fresnel]').innerHTML = `<path class="ax" d="M${ox} ${oy}H292"/>${word(294, oy + 22, 'courant', 'text-anchor="end"')}<path class="dash" d="M${tip.toFixed(1)} ${topL.toFixed(1)}H${side.toFixed(1)}M${tip.toFixed(1)} ${end.toFixed(1)}H${side.toFixed(1)}"/>${arrow(ox, oy, tip, oy, '#121E35')}${arrow(tip, oy, tip, topL, BLUE)}${arrow(side, topL, side, end, AMBER)}${arrow(ox, oy, tip, end, 'var(--tone)', 3.6)}${label(ox - 40, oy + 6, `U${low('R')}`)}<text class="it" x="${(tip - 10).toFixed(1)}" y="${(topL - 10).toFixed(1)}" font-size="18" style="fill:${BLUE}">U${low('L')}</text><text class="it" x="${(side + 9).toFixed(1)}" y="${((topL + end) / 2).toFixed(1)}" font-size="18" style="fill:${AMBER}">U${low('C')}</text><text class="it vt" x="${(ox + (tip - ox) * .5 - 22).toFixed(1)}" y="${((oy + end) / 2 + (phase > .05 ? -12 : 26)).toFixed(1)}" font-size="18">E</text>`;
    const lag = Math.round(Math.abs(phase) * 180 / Math.PI);
    return `ω = ${fr(x.toFixed(2))} ω0 · i ${lag ? `en ${x < 1 ? 'avance' : 'retard'} de ${lag}°` : 'en phase avec e'} · I = ${Math.round(100 * I)} % du maximum`;
  });
},

    /* A 0–4 V square wave of frequency f through a first-order low-pass whose cut-off slides from 100 f down to f/100. */
    filtrageCreneau(lab) {
      const STEPS = [[100, '100 f'], [30, '30 f'], [10, '10 f'], [3, '3 f'], [1, 'f'], [1 / 3, 'f/3'], [.1, 'f/10'], [1 / 30, 'f/30'], [.01, 'f/100']];
      const tx = p => 40 + p * 176, ty = v => 240 - v * 48, sx = n => 34 + n * 32, sy = v => 246 - v * 72;
      const ranks = [0, 1, 3, 5, 7], size = n => n ? 8 / (Math.PI * n) : 2;
      slide(lab, index => {
        const [ratio, name] = STEPS[index], half = Math.PI * ratio, high = 4 / (1 + Math.exp(-half)), wave = 2 * high - 4;
        const seen = p => { const t = p % 1; return t < .5 ? 4 - high * Math.exp(-2 * half * t) : high * Math.exp(-2 * half * (t - .5)); };
        lab.querySelector('[data-plot=time]').innerHTML = `<path class="ax" d="M40 16V240H410"/>${word(32, ty(4) + 5, '4 V', 'text-anchor="end"')}${word(32, ty(2) + 5, '2 V', 'text-anchor="end"')}${word(32, ty(0) + 5, '0', 'text-anchor="end"')}${label(404, 230, 't')}
          <path class="v" style="stroke:${BLUE};stroke-width:1.6" d="M${tx(0)} ${ty(4)}H${tx(.5)}V${ty(0)}H${tx(1)}V${ty(4)}H${tx(1.5)}V${ty(0)}H${tx(2)}V${ty(4)}"/><path class="dash" d="M40 ${ty(2)}H400"/>
          <path class="curve" d="${curve(1200, p => [tx(2 * p), ty(seen(2 * p))])}"/>${label(tx(1) - 6, 264, 'T')}${label(tx(2) - 12, 264, `${up('2')}T`)}`;
        lab.querySelector('[data-plot=spectrum]').innerHTML = `<path class="ax" d="M34 16V246H292"/>
          ${ranks.map(n => `<path d="M${sx(n)} 246V${sy(size(n)).toFixed(1)}" style="fill:none;stroke:#B9C7EA;stroke-width:12"/><path d="M${sx(n)} 246V${sy(size(n) / Math.hypot(1, n / ratio)).toFixed(1)}" style="fill:none;stroke:var(--tone);stroke-width:5"/>`).join('')}
          <path class="dash" style="stroke:${BLUE}" d="${curve(300, p => [sx(7.8 * p), sy(2.9 / Math.hypot(1, 7.8 * p / ratio))])}"/>
          ${word(34, 270, '0', 'text-anchor="middle"')}${label(sx(1) - 4, 270, 'f')}${[3, 5, 7].map(n => label(sx(n) - 8, 270, `${up(n)}f`)).join('')}`;
        const says = ratio > 20 ? 'créneau intact' : ratio > 2 ? 'bords arrondis' : ratio > .2 ? 'créneau déformé' : ratio > .02 ? `triangle de ${fr(wave.toFixed(2))} V` : `moyenne, à ${fr(wave.toFixed(2))} V près`;
        return `fc = ${name} · ${says}`;
      });
    },

    /* Astable built with one ideal op-amp, for a chosen R1/R2. Voltages in units of Vsat, time in units of RC, capacitor empty at the start.
       Left: output (blue) and capacitor voltage. Right: the loop followed on the hysteresis characteristic. */
    aliAstable(lab) {
      const RATIOS = [.2, .3, .5, .7, 1, 1.5, 2, 3, 5], END = 8, tx = t => 40 + t * 45, ty = v => 148 - v * 104, sx = v => 150 + v * 112;
      const sat = low(up('sat')), sign = up('+'), minus = up('−'), tip = (x, y, turn) => `<path style="fill:none;stroke:${BLUE};stroke-width:3" d="M-6 9L0 0L6 9" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${turn})"/>`;
      slide(lab, index => {
        const ratio = RATIOS[index], edge = ratio / (1 + ratio), half = Math.log(1 + 2 * ratio), first = -Math.log(1 - edge);
        const state = t => {
          if (t < first) return 1 - Math.exp(-t);
          const n = Math.floor((t - first) / half), side = n % 2 ? 1 : -1;
          return side * (1 - (1 + edge) * Math.exp(-(t - first - n * half)));
        };
        let square = `M${tx(0)} ${ty(1)}`, side = 1;
        for (let t = first; t < END; t += half) { side = -side; square += `H${tx(t).toFixed(1)}V${ty(side)}`; }
        square += `H${tx(END)}`;
        lab.querySelector('[data-plot=time]').innerHTML = `<path class="ax" d="M40 14V276M40 148H414"/><path class="dash" d="M40 ${ty(edge).toFixed(1)}H${tx(END)}M40 ${ty(-edge).toFixed(1)}H${tx(END)}"/>
          ${[2, 4, 6].map(t => `<path class="ax" d="M${tx(t)} 270V278"/>${word(tx(t), 295, `${t} RC`, 'text-anchor="middle"')}`).join('')}<path class="ax" d="M40 274H400"/>${label(404, 268, 't')}
          <path style="fill:none;stroke:${BLUE};stroke-width:2.4" d="${square}"/><path class="curve is-thin" d="${curve(900, p => [tx(p * END), ty(state(p * END))])}"/>
          <text class="it" x="46" y="28" font-size="18" style="fill:${BLUE}">v${low('s')}</text><text class="it vt" x="74" y="28" font-size="18">u</text>`;
        const l = sx(-edge), r = sx(edge), a = ty(1), b = ty(-1);
        lab.querySelector('[data-plot=loop]').innerHTML = `<path class="ax" d="M20 148H288M150 280V14"/>${label(274, 170, 'u')}<text class="it" x="158" y="26" font-size="18" style="fill:${BLUE}">v${low('s')}</text>
          <path style="fill:none;stroke:#B9C3D6;stroke-width:3" d="M22 ${a}H${l.toFixed(1)}M${r.toFixed(1)} ${b}H280"/>
          <path style="fill:none;stroke:${BLUE};stroke-width:3" d="M${l.toFixed(1)} ${a}H${r.toFixed(1)}V${b}H${l.toFixed(1)}Z"/>${tip(r, 104, 180)}${tip(l, 196, 0)}
          ${label(24, a - 10, `${sign}V${sat}`, 17)}${label(222, b + 24, `${minus}V${sat}`, 17)}`;
        return `R₁/R₂ = ${fr(ratio)} · seuils ±${fr(edge.toFixed(2))} Vsat, T = ${fr((2 * half).toFixed(2))} RC`;
      });
    },

    /* Snell-Descartes at a flat surface, light going up from glass (n = 1.5) into air: the three rays, and i2 as a function of i1 with the total reflection beyond 41.8 degrees. */
    optiqueSnell(lab) {
      const N = 1.5, RAD = Math.PI / 180, LIMIT = Math.asin(1 / N) / RAD, out = i => Math.asin(Math.min(1, N * Math.sin(i * RAD))) / RAD;
      const sx = i => 44 + i * 2.6, sy = i => 256 - i * 2.4;
      slide(lab, i => {
        const total = i > LIMIT, j = out(i), s = Math.sin(i * RAD), c = Math.cos(i * RAD), t = j * RAD;
        const chevron = (x, y, turn, colour) => `<path d="M-6 9L0 0L6 9" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${turn.toFixed(1)})" style="fill:none;stroke:${colour};stroke-width:3"/>`;
        const ray = (x, y, colour, width) => `<path d="M210 150L${x.toFixed(1)} ${y.toFixed(1)}" style="fill:none;stroke:${colour};stroke-width:${width}"/>`;
        lab.querySelector('[data-plot=rays]').innerHTML = `<rect x="6" y="150" width="408" height="144" fill="#E6EDFA"/><path class="w" d="M6 150H414"/><path class="dash" d="M210 10V290"/>
          ${ray(210 - 138 * s, 150 + 138 * c, 'var(--tone)', 3.5)}${chevron(210 - 62 * s, 150 + 62 * c, i, 'var(--tone)')}
          ${ray(210 + 138 * s, 150 + 138 * c, BLUE, total ? 3.5 : 1.8)}${chevron(210 + 96 * s, 150 + 96 * c, 180 - i, BLUE)}
          ${total ? word(222, 74, 'aucun rayon ne sort', 'font-weight="700"') : ray(210 + 134 * Math.sin(t), 150 - 134 * Math.cos(t), 'var(--tone)', 3) + chevron(210 + 84 * Math.sin(t), 150 - 84 * Math.cos(t), j, 'var(--tone)')}
          ${word(14, 30, 'air, n = 1,0')}${word(14, 176, 'verre, n = 1,5')}`;
        lab.querySelector('[data-plot=graph]').innerHTML = `<rect x="${sx(LIMIT).toFixed(1)}" y="16" width="${(sx(90) - sx(LIMIT)).toFixed(1)}" height="240" fill="#EEF1F6"/><path class="ax" d="M44 12V256H290"/><path class="dash" d="M${sx(LIMIT).toFixed(1)} 16V256M44 ${sy(90)}H278"/>
          <path class="curve" d="${curve(200, p => { const a = LIMIT * (1 - (1 - p) ** 2); return [sx(a), sy(out(a))]; })}"/>${label(52, 26, `i${low('2')}`)}${label(270, 248, `i${low('1')}`)}
          ${[30, 60, 90].map(v => word(sx(v), 276, `${v}°`, 'text-anchor="middle"')).join('')}${[30, 60, 90].map(v => word(38, sy(v) + 5, `${v}°`, 'text-anchor="end"')).join('')}
          ${word(215, 130, 'réflexion', 'text-anchor="middle"')}${word(215, 150, 'totale', 'text-anchor="middle"')}${total ? `<path d="M${sx(i).toFixed(1)} 160V256" style="fill:none;stroke:${BLUE};stroke-width:3.5"/>` : point(sx(i), sy(j))}`;
        return `i₁ = ${i}° · ${total ? 'réflexion totale' : `i₂ = ${fr(+j.toFixed(1))}°`}`;
      });
    },

    /* Converging thin lens (f' = 10 cm): the three construction rays and the image for a real or virtual object. */
gaussLentille(lab) {
  const F = 10, tall = 42, ORANGE = 'var(--co-amber)';
  slide(lab, a => {
    const far = a === -F, i = far ? Infinity : a * F / (a + F), g = far ? Infinity : F / (a + F), tx = x => 210 + x * 4.7, ty = y => 150 - y;
    const seg = (x1, y1, x2, y2, more = 'class="v" style="stroke-width:1.8"') => `<path ${more} d="M${tx(x1).toFixed(1)} ${ty(y1).toFixed(1)}L${tx(x2).toFixed(1)} ${ty(y2).toFixed(1)}"/>`;
    /* One ray, by its height h on the lens; before it aims at the object point, after it goes with the image point. */
    const ray = h => {
      const before = a ? (h - tall) / -a : 0, after = before - h / F, from = a < 0 ? a : -44;
      return seg(from, h + before * from, 0, h) + seg(0, h, 44, h + after * 44)
        + (a > 0 ? seg(0, h, a, tall, 'class="dash"') : '') + (i < 0 ? seg(0, h, i, g * tall, 'class="dash"') : '');
    };
    const heights = a ? [tall, 0, ...(Math.abs(g * tall) < 130 ? [g * tall] : [])] : [tall];
    const spot = (x, name, dx = -5, y = 172) => `<circle cx="${tx(x)}" cy="150" r="4" fill="#121E35"/>${label(tx(x) + dx, y, name, 17)}`;
    lab.querySelector('[data-plot=rays]').innerHTML = `<path class="dash" d="M4 150H416"/>${heights.map(ray).join('')}<path class="w" d="M210 16V284M204 25L210 16L216 25M204 275L210 284L216 275"/>${spot(-F, 'F')}${spot(F, 'F ′')}${label(215, 172, 'O', 17)}${far ? '' : arrow(tx(i), 150, tx(i), ty(g * tall), ORANGE, 4)}${arrow(tx(a), 150, tx(a), ty(tall), BLUE, 4)}`;
    const sx = v => 170 + v * 3.6, sy = v => 150 - v * 3.2, branch = (from, to) => curve(120, p => { const x = from + (to - from) * p; return [sx(x), sy(x * F / (x + F))]; });
    lab.querySelector('[data-plot=place]').innerHTML = `<path class="ax" d="M14 150H290M170 286V14"/><path class="dash" d="M${sx(-F)} 14V286M14 ${sy(F)}H290"/><path class="curve" d="${branch(-43, -13.1)}"/><path class="curve" d="${branch(-8, 33)}"/>${label(178, 28, 'OA′')}${label(262, 174, 'OA')}${word(sx(-F) - 6, 280, '−10', 'text-anchor="end"')}${word(286, sy(F) - 7, '10', 'text-anchor="end"')}${word(18, 24, 'en cm')}${Math.abs(i) < 43 ? point(sx(a), sy(i)) : ''}`;
    const round = v => fr(Number(v.toFixed(Math.abs(v) < 1 ? 2 : 1)));
    return `OA = ${fr(a)} cm · ${far ? 'image à l’infini' : a ? `image ${i > 0 ? 'réelle' : 'virtuelle'}, OA′ = ${round(i)} cm · γ = ${round(g)}` : 'objet et image sur la lentille · γ = 1'}`;
  });
},

    /* A 50 mm lens focused at 3 m: the aperture sets the blur discs of a near and a far lamp, the sharp zone and the exposure time. */
photoNettete(lab) {
  const STOPS = [2, 2.8, 4, 5.6, 8, 11, 16, 22], TIMES = ['1/1000', '1/500', '1/250', '1/125', '1/60', '1/30', '1/15', '1/8'], AMBER = '#9A4F06';
  slide(lab, index => {
    const stop = STOPS[index], half = 112 / stop, shift = .03 * stop / 2.5, near = 1 / (1 / 3 + shift), far = 1 / (1 / 3 - shift);
    const spread = half * 40 / 140, tx = metres => 26 + metres * 24.4, side = sign => `M150 ${100 + sign * 80}V${(100 + sign * half).toFixed(1)}`;
    const beam = (d, colour) => `<path d="${d}" style="fill:${colour};fill-opacity:.12;stroke:${colour};stroke-width:1.8"/>`, h = half.toFixed(1);
    const lamp = (metres, colour) => `<circle cx="${tx(metres).toFixed(1)}" cy="246" r="6" fill="${colour}"/>`;
    lab.querySelector('[data-plot=rays]').innerHTML = `<path class="dash" d="M10 100H410"/>${beam(`M10 ${100 - h}H150L290 100L330 ${(100 + spread).toFixed(1)}V${(100 - spread).toFixed(1)}L290 100L150 ${100 + +h}H10`, BLUE)}${beam(`M18 100L150 ${100 - h}L330 100L150 ${100 + +h}Z`, 'var(--tone)')}<path class="w" style="stroke-width:6" d="${side(-1)}${side(1)}"/><path class="w" d="M330 30V170"/>${word(150, 200, 'diaphragme', 'text-anchor="middle"')}${word(330, 200, 'capteur', 'text-anchor="middle"')}<path d="M${tx(near).toFixed(1)} 246H${tx(far).toFixed(1)}" style="fill:none;stroke:#C9B3F2;stroke-width:18"/><path class="ax" d="M26 246H410"/>${lamp(2, AMBER)}${lamp(3, 'var(--tone)')}${lamp(10, BLUE)}${[0, 5, 10, 15].map(m => `<path class="ax" d="M${tx(m)} 258v6"/>${word(tx(m), 282, m === 15 ? '15 m' : m, 'text-anchor="middle"')}`).join('')}`;
    const spot = (y, metres, colour) => { const size = Math.max(.03, 2500 / stop * Math.abs(1 / metres - 1 / 3) / 1000), blurred = size > .0301; return `<circle cx="180" cy="${y}" r="${(size * 150).toFixed(1)}" style="fill:${colour};fill-opacity:${blurred ? .4 : 1};stroke:${colour};stroke-width:1"/>${word(24, y - 3, `${metres} m`, 'font-weight="700"')}${word(24, y + 17, blurred ? 'flou' : 'net')}`; };
    lab.querySelector('[data-plot=photo]').innerHTML = `<rect x="6" y="6" width="288" height="246" rx="10" fill="#F7F8FA"/>${spot(48, 2, AMBER)}${spot(118, 3, 'var(--tone)')}${spot(196, 10, BLUE)}${word(150, 282, `pose : ${TIMES[index]} s`, 'text-anchor="middle"')}`;
    const say = metres => fr(metres.toFixed(1));
    return `f/${fr(stop)} · net de ${say(near)} m à ${say(far)} m`;
  });
},

    /* Particles sent one by one through two slits: random impacts drawn with the density |Ψ|², and their histogram. */
quantiqueImpacts(lab) {
  const COUNTS = [1, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000], BINS = 42, FRINGES = 7;
  const density = x => { const u = FRINGES * x, w = 2 * x; return Math.cos(Math.PI * u) ** 2 * (w ? (Math.sin(Math.PI * w) / (Math.PI * w)) ** 2 : 1); }; // x from -0.5 to 0.5
  const hits = []; // the same draws every time: a larger number only adds points
  for (let seed = 77; hits.length < 5000;) {
    const next = () => { seed = seed * 16807 % 2147483647; return seed / 2147483647; };
    const x = next() - .5, y = next();
    if (next() < density(x)) hits.push([x, y]);
  }
  let mean = 0;
  for (let i = 0; i < 1000; i++) mean += density((i + .5) / 1000 - .5) / 1000;
  slide(lab, index => {
    const n = COUNTS[index], seen = hits.slice(0, n), bins = Array(BINS).fill(0);
    seen.forEach(([x]) => { bins[Math.min(BINS - 1, Math.floor((x + .5) * BINS))]++; });
    const size = n < 100 ? 6 : n < 1000 ? 4 : n < 3000 ? 2.6 : 1.9, tx = x => 210 + x * 380, sx = x => 152 + x * 256, sy = v => 256 - v * 200;
    lab.querySelector('[data-plot=screen]').innerHTML = `<rect x="12" y="12" width="396" height="252" rx="6" fill="#121E35"/><path style="fill:none;stroke:#C9B4F5;stroke-width:${size};stroke-linecap:round" d="${seen.map(([x, y]) => `M${tx(x).toFixed(1)} ${(22 + y * 232).toFixed(1)}h.01`).join('')}"/>${label(396, 290, 'x')}`;
    const bars = bins.map((k, i) => { const h = Math.min(1.16, k / n * BINS * mean); return `<rect x="${(sx(i / BINS - .5) + .5).toFixed(1)}" y="${sy(h).toFixed(1)}" width="${(256 / BINS - 1).toFixed(1)}" height="${(256 - sy(h)).toFixed(1)}" fill="var(--tone)" opacity=".45"/>`; }).join('');
    lab.querySelector('[data-plot=count]').innerHTML = `${bars}<path class="ax" d="M24 16V256H292"/>${label(278, 280, 'x')}<path class="dash" style="stroke:#121E35;stroke-width:2" d="${curve(260, p => [sx(p - .5), sy(density(p - .5))])}"/>`;
    return `${n.toLocaleString('fr-FR').replace(/\s/g, ' ')} particule${n > 1 ? 's' : ''} · ${n === 1 ? 'un point, au hasard' : n < 50 ? 'aucun ordre visible' : n < 200 ? 'on devine des bandes' : 'les bandes sont là'}`;
  });
},

    /* Two point charges, q on the left and k·q on the right: field lines with equipotentials, and the potential along their axis. */
champElecCarte(lab) {
  slide(lab, quarters => {
    const k = quarters / 4, S = 78, px = x => 210 + S * x, py = y => 150 - S * y;
    const field = (x, y) => { const a = Math.hypot(x + 1, y) ** 3, b = Math.hypot(x - 1, y) ** 3; return [(x + 1) / a + k * (x - 1) / b, y / a + k * y / b]; };
    const volt = x => 1 / Math.abs(x + 1) + k / Math.abs(x - 1);
    /* Follows the field (turn = false) or an equipotential (turn = true), with unit steps and a midpoint rule. */
    const follow = (x, y, step, turn, stop) => {
      const way = (u, v) => { const [a, b] = field(u, v), n = Math.hypot(a, b) || 1; return turn ? [-b / n, a / n] : [a / n, b / n]; }, at = [[x, y]];
      for (let i = 0; i < 2600; i++) {
        const [a, b] = way(x, y), [c, d] = way(x + a * step / 2, y + b * step / 2);
        x += c * step; y += d * step;
        if (i % 4 === 3) at.push([x, y]);
        if (stop(x, y)) break;
      }
      at.push([x, y]);
      return at;
    };
    const path = (at, side = 1) => `M${at.map(([x, y]) => `${px(x).toFixed(1)} ${py(side * y).toFixed(1)}`).join('L')}`;
    let lines = '', heads = '', levels = '';
    const send = (cx, count, first) => {
      for (let i = 0; i < count; i++) {
        const a = first + (i + (count % 2 ? 0 : .5)) * 2 * Math.PI / count, at = follow(cx + .06 * Math.cos(a), .06 * Math.sin(a), .02, false, (x, y) => Math.abs(x) > 3 || Math.abs(y) > 2.2 || (k < 0 && Math.hypot(x - 1, y) < .06));
        lines += path(at);
        const m = Math.min(8, at.length - 2), [x, y] = at[m], [u, v] = at[m + 1];
        heads += `<path d="M-5 7L0 0L5 7" transform="translate(${px(x).toFixed(1)} ${py(y).toFixed(1)}) rotate(${(Math.atan2(u - x, v - y) * 180 / Math.PI).toFixed(1)})" style="fill:none;stroke:var(--tone);stroke-width:2"/>`;
      }
    };
    send(-1, 12, Math.PI);
    if (k > 0) send(1, 12 * k, 0);
    [-2.6, -1.6, -1, -.65, -.4, -.25, 0, .25, .4, .65, 1, 1.6, 2.6].forEach(level => {
      const seen = [];
      for (let x = -9, was = volt(x) - level; x < 9; x += .0137) {
        const now = volt(x + .0137) - level;
        if (was * now < 0 && Math.abs(now - was) < 3) {
          const s = x + .0137 * was / (was - now);
          if (!seen.some(v => Math.abs(v - s) < .04)) {
            const up = field(s, 0)[0] > 0 ? 1 : -1, at = follow(s, 0, .03 * up, true, (u, v) => v < 0 || Math.hypot(u, v) > 10), end = at[at.length - 1];
            if (end[1] < 0) seen.push(end[0]);
            levels += path(at) + path(at, -1);
          }
        }
        was = now;
      }
    });
    const charge = (x, value) => `<circle cx="${px(x)}" cy="150" r="13" style="fill:${value ? value > 0 ? '#C43D3D' : BLUE : '#C9D1DE'}"/><path d="M${px(x) - 6} 150h12${value > 0 ? `M${px(x)} 144v12` : ''}" style="fill:none;stroke:#fff;stroke-width:${value ? 2.6 : 0}"/>`;
    lab.querySelector('[data-plot=map]').innerHTML = `<path d="${levels}" style="fill:none;stroke:${BLUE};stroke-width:1.5;stroke-dasharray:5 4"/><path class="v" d="${lines}"/>${heads}${charge(-1, 1)}${charge(1, k)}`;
    const sx = x => 150 + 47 * x, sy = v => 150 - 27 * Math.max(-7, Math.min(7, v));
    lab.querySelector('[data-plot=axis]').innerHTML = `<path class="ax" d="M8 150H292M150 292V10"/><path class="dash" d="M${sx(-1)} 10V290M${sx(1)} 10V290"/>${label(158, 26, 'V')}${label(280, 142, 'x')}${label(sx(-1) - 16, 284, 'q')}${label(sx(1) + 8, 284, 'q’')}<path class="curve" style="stroke:${BLUE}" d="${curve(600, p => { const x = -3 + 6 * p; return [sx(x), sy(volt(x + 1e-6))]; })}"/>${Math.abs(k) === 1 ? point(150, sy(1 + k)) : ''}`;
    const name = k === 1 ? '+q' : k === -1 ? '−q' : k ? `${fr(k)} q` : '0';
    return `q’ = ${name} · ${k === 1 ? 'symétrie, E = 0 au milieu' : k === -1 ? 'antisymétrie, V = 0 au milieu' : k ? 'le plan du milieu n’a plus rien de spécial' : 'une seule charge, équipotentielles sphériques'}`;
  });
},

    /* Electric dipole: a point M turns around it at a fixed distance. Field vector and field line through M (left), V and E against the angle (right). */
    dipElecPoint(lab) {
      slide(lab, angle => {
        const rad = angle * Math.PI / 180, c = Math.cos(rad), s = angle % 180 ? Math.sin(rad) : 0, size = Math.sqrt(1 + 3 * c * c), ox = 210, oy = 176, R = 100, ink = '#121E35';
        const mx = ox + R * c, my = oy - R * s, ez = 3 * c * c - 1, ey = 3 * c * s, k = 31, nx = ey / size, ny = ez / size;
        const inside = ([x, y]) => x > 8 && x < 412 && y > 8 && y < 292;
        const line = K => {
          let d = '', pen = false;
          for (let i = 1; i < 720; i++) {
            const t = i * Math.PI / 720, r = K * Math.sin(t) ** 2, at = [ox + r * Math.cos(t), oy - r * Math.sin(t)];
            pen = inside(at) ? (d += `${pen ? 'L' : 'M'}${at[0].toFixed(1)} ${at[1].toFixed(1)}`, true) : false;
          }
          return d;
        };
        lab.querySelector('[data-plot=map]').innerHTML = `<path class="ax" d="M12 ${oy}H408"/><circle class="dash" cx="${ox}" cy="${oy}" r="${R}"/><path style="fill:none;stroke:var(--tone);stroke-width:1.8;opacity:.55" d="${s ? line(R / (s * s)) : `M12 ${oy}H408`}"/>${s ? `<path class="ax" d="M${ox} ${oy}L${mx.toFixed(1)} ${my.toFixed(1)}"/>` : ''}${arrow(ox - 24, oy, ox + 26, oy, ink, 4)}${label(ox - 6, oy + 28, 'p', 20)}${label(398, oy + 24, 'z', 18)}${arrow(mx, my, mx + k * ez, my - k * ey)}<text class="it vt" x="${(s ? mx + k * ez + 16 * nx - 6 : mx + 26).toFixed(1)}" y="${(s ? my - k * ey + 16 * ny + 6 : my - 12).toFixed(1)}" font-size="20">E</text><circle cx="${mx.toFixed(1)}" cy="${my.toFixed(1)}" r="5" fill="${ink}"/>${label((mx + 19 * nx - 8).toFixed(1), (my + 19 * ny + 7).toFixed(1), 'M', 19)}`;
        const gx = a => 44 + a * 1.3, gy = v => 176 - v * 70;
        lab.querySelector('[data-plot=values]').innerHTML = `<path class="ax" d="M44 ${gy(0)}H290M44 262V22"/>${[1, 2].map(v => word(34, gy(v) + 5, v, 'text-anchor="end"')).join('')}${word(34, gy(-1) + 5, '−1', 'text-anchor="end"')}${word(34, gy(0) + 5, '0', 'text-anchor="end"')}${[90, 180].map(a => word(gx(a) - (a > 90 ? 6 : 0), 286, `${a}°`, 'text-anchor="middle"')).join('')}<path class="dash" d="M44 ${gy(1)}H278M${gx(90)} 262V${gy(1)}"/><path class="curve" d="${curve(90, p => [gx(180 * p), gy(Math.sqrt(1 + 3 * Math.cos(Math.PI * p) ** 2))])}"/><path class="curve" style="stroke:${BLUE}" d="${curve(90, p => [gx(180 * p), gy(Math.cos(Math.PI * p))])}"/><text class="it vt" x="86" y="46" font-size="20">E</text><text class="it" x="104" y="166" font-size="20" style="fill:${BLUE}">V</text>${point(gx(angle), gy(size))}${point(gx(angle), gy(c)).replace('var(--tone)', BLUE)}`;
        return `θ = ${angle}° · V = ${fr((Math.abs(c) < 1e-9 ? 0 : c).toFixed(2))} V₀, E = ${fr(size.toFixed(2))} E₀`;
      });
    },

    /* Thick straight wire (current out of the page): Ampère's circle of radius r, the current it encloses, and B(r). Lengths in units of the wire's radius a. */
    magnetoFil(lab) {
      slide(lab, value => {
        const r = value / 10, inside = r < 1, share = Math.min(1, r * r), field = inside ? r : 1 / r, ink = '#121E35', a = 48, ox = 190, oy = 150, R = r * a;
        const dots = Array.from({ length: 37 }, (_, i) => { const d = Math.sqrt((i + .5) / 37), t = i * 2.39996; return `<circle cx="${(ox + a * d * Math.cos(t)).toFixed(1)}" cy="${(oy - a * d * Math.sin(t)).toFixed(1)}" r="2.1" style="fill:${d < r ? ink : '#A9B4C5'}"/>`; }).join('');
        const at = t => [ox + R * Math.cos(t), oy - R * Math.sin(t)], long = 18 + 52 * field;
        const fields = [20, 140, 260].map(deg => { const t = deg * Math.PI / 180, [x, y] = at(t); return arrow(x, y, x - long * Math.sin(t), y - long * Math.cos(t), BLUE, 2.8); }).join('');
        const [mx, my] = at(20 * Math.PI / 180);
        lab.querySelector('[data-plot=wire]').innerHTML = `<circle cx="${ox}" cy="${oy}" r="${a}" style="fill:#EEF1F6;stroke:${ink};stroke-width:2"/><circle cx="${ox}" cy="${oy}" r="${Math.min(R, a).toFixed(1)}" style="fill:var(--tone);fill-opacity:.2"/>${dots}<circle cx="${ox}" cy="${oy}" r="${R.toFixed(1)}" style="fill:none;stroke:var(--tone);stroke-width:3"/>${fields}<circle cx="${mx.toFixed(1)}" cy="${my.toFixed(1)}" r="4" fill="${ink}"/>${label(mx + 11, my + 15, 'M', 19)}<text class="it" x="${(mx + 8).toFixed(1)}" y="${(my - long).toFixed(1)}" font-size="20" style="fill:${BLUE}">B</text>`;
        const gx = x => 44 + x * 86, gy = y => 252 - y * 190, law = x => x < 1 ? x : 1 / x;
        lab.querySelector('[data-plot=field]').innerHTML = `<path class="ax" d="M44 22V252H288"/><path class="dash" d="M${gx(1)} 252V${gy(1)}H44"/>${label(12, 30, 'B')}${label(274, 278, 'r')}${label(gx(1) - 5, 278, 'a')}${word(40, 278, '0', 'text-anchor="middle"')}<path class="curve" d="${curve(140, p => [gx(2.75 * p), gy(law(2.75 * p))])}"/><path class="dash" d="M${gx(r).toFixed(1)} 252V${gy(field).toFixed(1)}"/>${point(gx(r), gy(field))}`;
        return `r = ${fr(r.toFixed(1))} a · courant enlacé : ${Math.round(share * 100)} % de I · B = ${Math.round(field * 100)} % du maximum`;
      });
    },

    /* Magnetic dipole seen from far away: B at a point that turns around it at a fixed distance, and its two components (unit B0 = µ0·M/4πr³). */
dipMagChamp(lab) {
  slide(lab, degrees => {
    const t = degrees * Math.PI / 180, c = Math.cos(t), s = Math.sin(t), ox = 210, oy = 150, r = 82, k = 27, ink = '#121E35';
    const px = ox + r * s, py = oy - r * c, bx = 3 * c * s, bz = 3 * c * c - 1, size = Math.sqrt(1 + 3 * c * c);
    const line = (reach, side) => `<path class="ax" style="stroke:#C3CDDC;stroke-width:1.8" d="${curve(80, p => { const a = p * Math.PI, d = reach * Math.sin(a) ** 2; return [ox + side * d * Math.sin(a), oy - d * Math.cos(a)]; })}"/><path d="M-5 8L0 0L5 8" transform="translate(${ox + side * reach} ${oy}) rotate(180)" style="fill:none;stroke:#9AA7BC;stroke-width:1.8"/>`;
    lab.querySelector('[data-plot=map]').innerHTML = `${[62, 122, 188].map(d => line(d, 1) + line(d, -1)).join('')}<circle class="dash" cx="${ox}" cy="${oy}" r="${r}"/><path class="ax" d="M${ox} ${oy}L${px.toFixed(1)} ${py.toFixed(1)}"/>${arrow(ox, oy + 24, ox, oy - 26, 'var(--tone)', 4)}<text x="${ox - 22}" y="${oy + 8}" font-size="22" text-anchor="middle" style="fill:var(--tone);font-family:KaTeX_Caligraphic,serif">M</text>${arrow(px, py, px + k * bx, py - k * bz, BLUE, 3.4)}<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="6" fill="${ink}"/><text class="it" x="${(px + k * bx + 16).toFixed(1)}" y="${(py - k * bz + 7).toFixed(1)}" font-size="21" style="fill:${BLUE}">B</text>`;
    const gx = d => 38 + d * 1.24, gy = b => 150 - b * 56;
    lab.querySelector('[data-plot=parts]').innerHTML = `<path class="ax" d="M38 24V276M38 150H294"/>${[2, 1, -1, -2].map(b => word(30, gy(b) + 5, fr(b), 'text-anchor="end"')).join('')}${word(gx(90), 294, '90°', 'text-anchor="middle"')}${word(gx(180) - 6, 294, '180°', 'text-anchor="middle"')}${label(280, 142, 'θ')}<path class="dash" d="M${gx(degrees).toFixed(1)} 30V276"/><path class="curve" d="${curve(90, p => [gx(180 * p), gy(2 * Math.cos(p * Math.PI))])}"/><path class="dash" style="stroke:${BLUE};stroke-width:2.6" d="${curve(90, p => [gx(180 * p), gy(Math.sin(p * Math.PI))])}"/>${point(gx(degrees), gy(2 * c))}<circle cx="${gx(degrees).toFixed(1)}" cy="${gy(s).toFixed(1)}" r="5.5" fill="${BLUE}"/>`;
    return `θ = ${degrees}° · B = ${fr(size.toFixed(2))} B₀${degrees === 90 ? ', opposé au moment' : degrees % 180 ? '' : ', dans le sens du moment'}`;
  });
}
  };
  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- The page ----------------------------------------------------------------------------- */
  function mount(subject, chapter) {
    const page = document.querySelector('#page');
    page.innerHTML = `<div class="in-page co tone-${subjectStyle(subject.name).tone}">
      <div class="co-top"><div>
        <button type="button" class="co-back" data-course-close aria-label="Retour à ${esc(subject.name)}">${icon('left', 18)}<span>${esc(subject.name)}</span></button>
        <div class="co-steps" role="group" aria-label="Étapes du chapitre">${LEARNING_STEPS.map(step => `<button type="button" class="co-step" data-course-part="${step.key}"></button>`).join('')}</div>
      </div></div>
      <div class="co-wrap"><div class="co-main"><header><h1>${esc(chapter.name)}</h1></header><div class="co-body"></div></div></div>
    </div>`;
    view.root = page.firstElementChild;
    $('h1').tabIndex = -1;
    void load();
  }

  async function load() {
    const opened = view, body = $('.co-body'), { chapter } = find(view.subjectId, view.chapterId);
    body.innerHTML = '<p class="in-muted" role="status">Chargement du cours…</p>';
    try {
      const [html] = await Promise.all([file(courseOf(chapter).file), math()]);
      if (view !== opened) return;
      body.innerHTML = html;
    } catch {
      if (view === opened) body.innerHTML = '<div class="in-empty"><strong>Le cours ne s’est pas chargé</strong><p>Vérifie ta connexion, puis réessaie.</p><button type="button" class="in-button" data-course-retry>Réessayer</button></div>';
      return;
    }
    const plan = $$('section[data-title]');
    $('.co-toc')?.remove();
    $('.co-main').insertAdjacentHTML('beforebegin', `<nav class="co-toc" aria-label="Plan du cours"><strong>Dans ce cours</strong>${plan.map((section, i) => `<button type="button" data-course-jump="${i}">${section.dataset.title}</button>`).join('')}</nav>`);
    $('.co-main>header').append($('[data-course-lead]'));
    /* The one-page PDF of the chapter, made by tools/fiches.py. */
    const slug = /([\w-]+)\.html/.exec(courseOf(chapter).file)[1];
    $('.co-main>header').insertAdjacentHTML('beforeend', `<a class="in-button co-print" href="/cours/fiches/Prepago-fiche-${slug}.pdf" target="_blank" rel="noopener">${icon('file', 18)}Imprimer la fiche</a>`);
    const ids = `data-subject-id="${esc(view.subjectId)}" data-chapter-id="${esc(view.chapterId)}"`;
    LEARNING_STEPS.forEach((step, i) => {
      const next = LEARNING_STEPS[i + 1];
      $(`[data-course-panel="${step.key}"]`).insertAdjacentHTML('beforeend', `<footer class="co-end">
        <button type="button" class="in-primary" data-learning-step="${step.key}" ${ids}></button>
        ${next ? `<button type="button" class="co-link" data-course-part="${next.key}">Étape suivante : ${PARTS[step.key].next}${icon('right', 18)}</button>` : `<button type="button" class="in-primary" data-chapter-finish ${ids}></button>`}
        <button type="button" class="co-link is-quiet" data-course-report>Signaler une erreur</button></footer>`);
    });
    opened.ready = true;
    showPart(opened.part);
    $$('[data-lab]').forEach(lab => LABS[lab.dataset.lab]?.(lab));
  }

  /* Where the window must scroll for a block to start just under the top bar, which stays on screen. */
  function under(block) {
    return Math.round(block.getBoundingClientRect().top + window.scrollY - $('.co-top').offsetHeight - 24);
  }

  /* The plan shows the part being read. */
  function mark() {
    if (!view?.ready || view.part !== 'course') return;
    const line = $('.co-top').offsetHeight + 120, plan = $$('section[data-title]');
    const atEnd = window.scrollY > 0 && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    const now = atEnd ? plan.length - 1 : Math.max(0, plan.findLastIndex ? plan.findLastIndex(section => section.getBoundingClientRect().top <= line) : 0);
    $$('.co-toc button').forEach((item, i) => { if (i === now) item.setAttribute('aria-current', 'true'); else item.removeAttribute('aria-current'); });
  }
  window.addEventListener('scroll', () => { if (view?.root?.isConnected) mark(); }, { passive: true });

  function showPart(part, move = false) {
    view.part = part;
    if (!view.ready) { refresh(); return; }
    $$('[data-course-panel]').forEach(panel => { panel.hidden = panel.dataset.coursePanel !== part; });
    $('.co-toc').hidden = $('[data-course-lead]').hidden = part !== 'course';
    typeset($(`[data-course-panel="${part}"]`));
    mark();
    refresh();
    if (history.state?.prepagoCourse) history.replaceState({ ...history.state, prepagoCourse: { ...history.state.prepagoCourse, part } }, '');
    if (move) window.scrollTo({ top: 0, behavior: 'instant' });
  }

  /* The ticks and buttons follow the chapter's saved steps. */
  function refresh() {
    const { chapter } = find(view.subjectId, view.chapterId);
    if (!chapter) return;
    LEARNING_STEPS.forEach(step => {
      const done = Boolean(chapter.steps?.[step.key]), tab = $(`.co-step[data-course-part="${step.key}"]`), finish = $(`.co-end [data-learning-step="${step.key}"]`);
      tab.className = `co-step${done ? ' is-done' : ''}`;
      tab.setAttribute('aria-pressed', String(view.part === step.key));
      tab.innerHTML = `${done ? icon('check', 15) : ''}<span>${PARTS[step.key].tab}</span>${done ? '<span class="in-sr">, terminé</span>' : ''}`;
      if (!finish) return;
      finish.setAttribute('aria-pressed', String(done));
      finish.innerHTML = done ? `${icon('check', 18)}${PARTS[step.key].done}` : `${PARTS[step.key].todo} · ${step.xp} XP`;
    });
    const last = $('[data-chapter-finish]');
    if (last) {
      last.hidden = !LEARNING_STEPS.every(step => chapter.steps?.[step.key]);
      last.setAttribute('aria-pressed', String(Boolean(chapter.done)));
      last.innerHTML = chapter.done ? `${icon('check', 18)}Chapitre maîtrisé` : 'Terminer le chapitre · 25 XP';
    }
  }

  /* ---- Opening and closing -------------------------------------------------------------------- */
  function open(subjectId, chapterId, { part = 'course', push = true } = {}) {
    const { subject, chapter } = find(subjectId, chapterId);
    if (!courseOf(chapter)) return;
    if (currentPage !== 'subjects') navigate('subjects');
    if (learningSubjectId !== subjectId) openLearningChapter(subjectId, chapterId);
    view = { subjectId, chapterId, part: PARTS[part] ? part : 'course', root: null, ready: false };
    if (push) { // opened by the student, not brought back by the browser
      state.lastStudy = { subject: subject.id, chapter: chapter.id };
      save();
      /* The address stays the same; this entry lets the Back button of a phone return to the chapters. */
      history.pushState({ ...history.state, prepagoCourse: { subjectId, chapterId, part: view.part } }, '');
    }
    render();
    window.scrollTo({ top: 0, behavior: 'instant' });
    $('h1')?.focus({ preventScroll: true });
  }
  function close() {
    if (!view) return;
    const { chapterId } = view;
    view = null;
    render();
    const row = document.querySelector(`#page [data-chapter-card="${CSS.escape(chapterId)}"]`);
    row?.scrollIntoView({ block: 'center', behavior: 'instant' });
    row?.querySelector('[data-course-open]')?.focus({ preventScroll: true });
  }
  /* Called by renderSubjects (inside.js): true while a course is on screen, so the list is not drawn over it. */
  function show(subject) {
    if (!view) return false;
    const chapter = subject?.id === view.subjectId && subject.chapters.find(item => item.id === view.chapterId);
    if (!chapter || (view.root && !view.root.isConnected)) { view = null; return false; }
    if (!view.root) mount(subject, chapter);
    refresh();
    return true;
  }
  /* Choosing another subject or chapter (menu, search) leaves the course. */
  const resetSelection = resetLearningSelection;
  resetLearningSelection = function (...args) { view = null; return resetSelection(...args); };

  window.addEventListener('popstate', event => {
    const wanted = event.state?.prepagoCourse;
    if (wanted) { if (view?.chapterId !== wanted.chapterId) open(wanted.subjectId, wanted.chapterId, { part: wanted.part, push: false }); }
    else if (view?.root?.isConnected) close();
  });
  /* Phones reload a tab left in the background: the course that was open comes back, until the student does something else. */
  let reopen = history.state?.prepagoCourse || null;
  const forget = () => { reopen = null; };
  window.addEventListener('pointerdown', forget, { once: true, capture: true });
  window.addEventListener('keydown', forget, { once: true, capture: true });
  window.addEventListener('prepago:state-replaced', () => setTimeout(() => {
    if (reopen && !view) open(reopen.subjectId, reopen.chapterId, { part: reopen.part, push: false });
  }));

  document.addEventListener('click', event => {
    const at = selector => event.target.closest(selector);
    const entry = at('[data-course-open]');
    if (entry) { open(entry.dataset.subjectId, entry.dataset.courseOpen); return; }
    if (!view?.root?.contains(event.target)) return;
    if (at('[data-course-close]')) { if (history.state?.prepagoCourse) history.back(); else close(); return; }
    const part = at('[data-course-part]');
    if (part) { showPart(part.dataset.coursePart, true); return; }
    const jump = at('[data-course-jump]');
    if (jump) { window.scrollTo({ top: under($$('section[data-title]')[jump.dataset.courseJump]), behavior: still() ? 'instant' : 'smooth' }); return; }
    if (at('[data-course-retry]')) { void load(); return; }
    if (at('[data-course-report]')) {
      const { subject, chapter } = find(view.subjectId, view.chapterId);
      void window.PrepagoSupport?.open({ kind: 'content', title: `${PARTS[view.part].tab.replace(/<\/?em>/g, '')} · ${chapter.name}`.slice(0, 100), context: { filiere: state.curriculum?.activeTrack, subject: subject.name } });
      return;
    }
    const formula = at('.co-formula'), all = at('[data-course-hide]');
    if (!formula && !all) return;
    const formulas = $$('.co-formula'), hidden = item => item.getAttribute('aria-pressed') === 'true', some = formulas.some(hidden);
    if (formula) formula.setAttribute('aria-pressed', String(!hidden(formula)));
    else formulas.forEach(item => item.setAttribute('aria-pressed', String(!some)));
    $('[data-course-hide]').textContent = formulas.some(hidden) ? 'Tout montrer' : 'Tout cacher';
  });

  window.PrepagoCourse = Object.freeze({ has: chapter => Boolean(courseOf(chapter)), extra: chapter => courseOf(chapter)?.extra || '', open, show });
})();

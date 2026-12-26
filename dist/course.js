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
    'psi:sup:physics:3d9ffae4c9': { file: '/cours/physique/descriptions-systeme-equilibre.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:sup:physics:a1f779c308': { file: '/cours/physique/statique-fluides.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:sup:physics:b8d21b7d9f': { file: '/cours/physique/premier-principe.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:sup:physics:6d87721fe5': { file: '/cours/physique/deuxieme-principe.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:sup:physics:15ae2cd438': { file: '/cours/physique/changement-phase.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:sup:physics:78c0a0cd08': { file: '/cours/physique/machines-thermiques.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:spe:physics:13d6b2e813': { file: '/cours/physique/stabilite-systeme-lineaire.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:spe:physics:85f72f7cee': { file: '/cours/physique/oscillateurs.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:spe:physics:dcc8e69cdc': { file: '/cours/physique/electronique-numerique.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:spe:physics:69af114a65': { file: '/cours/physique/modulation-amplitude.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:spe:physics:94027aa729': { file: '/cours/physique/conduction-thermique.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:spe:physics:a3e32fd4fd': { file: '/cours/physique/diffusion-particules.html?v=1', extra: 'fiche et 8 exos corrigés' }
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
        return answer.text();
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

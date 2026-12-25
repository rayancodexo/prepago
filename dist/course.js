/* Courses: a chapter of Matières with its own course, summary sheet and corrected exercises.
   Each chapter is one file in /cours/: text, formulas in LaTeX, figures in SVG. This script opens it over the
   chapter list, typesets the formulas, runs the few moving figures and ticks the chapter's four usual steps.
   To publish a chapter: write its file, then add its curriculumId (cpge-catalog.js) to COURSES. */
(() => {
  'use strict';
  const { icon, subjectStyle } = window.PrepagoInside;
  const KATEX = '/vendor/katex-0.16.47/';

  const COURSES = {
    'psi:sup:physics:ce45f3202d': { file: '/cours/physique/regime-transitoire.html?v=2', extra: 'fiche et 8 exos corrigés' }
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
  const LABS = {
    /* Series RLC under a voltage step: u_C(t) and its phase portrait for a chosen Q. */
    rlc(lab) {
      const VALUES = [.1, .2, .3, .4, .5, .6, .7, .8, 1, 1.5, 2, 3, 4, 5, 7, 10];
      const slider = lab.querySelector('input'), output = lab.querySelector('output');
      const label = (x, y, text, size = 18) => `<text class="it" x="${x}" y="${y}" font-size="${size}">${text}</text>`, uC = 'u<tspan font-size="70%" dy="5">C</tspan>';
      const draw = () => {
        const q = VALUES[slider.value], name = q === .5 ? 'Critique' : q > .5 ? 'Pseudo-périodique' : 'Apériodique', value = String(q).replace('.', ',');
        const tx = t => 40 + t * 12.2, ty = s => 262 - s * 118, px = s => 34 + s * 122, py = d => 150 - d * 118;
        lab.querySelector('[data-plot=time]').innerHTML = `<path class="ax" d="M40 14V262H414"/><path class="dash" d="M40 ${ty(1)}H414"/>${label(18, ty(1) + 6, 'E')}${label(402, 284, 't')}<path class="curve" d="${curve(420, p => [tx(p * 30), ty(secondOrder(p * 30, q)[0])])}"/>`;
        lab.querySelector('[data-plot=phase]').innerHTML = `<path class="ax" d="M34 14V286M34 150H292"/>${label(268, 172, uC)}<path class="curve is-thin" d="${curve(900, p => { const [s, d] = secondOrder(p * Math.max(30, 14 * q, 5 / q), q); return [px(s), py(d)]; })}"/><circle cx="${px(1)}" cy="150" r="5" fill="#121E35"/><path class="dash" d="M${px(1)} 150V278"/>${label(px(1) - 6, 297, 'E', 17)}${label(42, 26, `d${uC}<tspan dy="-5">/dt</tspan>`, 17)}`;
        output.textContent = `Q = ${value} · ${name}`;
        slider.setAttribute('aria-valuetext', `Q = ${value}, ${name}`);
      };
      slider.addEventListener('input', draw);
      lab.addEventListener('click', event => {
        const pick = event.target.closest('[data-q]');
        if (pick) { slider.value = pick.dataset.q; draw(); }
      });
      draw();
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

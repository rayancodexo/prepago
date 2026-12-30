/* Matières, Tâches and Progression.
   Loaded last: these are the final versions of renderSubjects, filterChapters, taskWorkspaceRow,
   renderTaskWorkspaceResults, renderTasks and renderProgress. They read the same workspace data and
   keep the existing data-* actions (steps, notes, menus, filters), so only the pages change. */
(() => {
  'use strict';
  const { icon, subjectStyle, plural, minutesText, bar, head } = window.PrepagoInside;
  const $ = selector => document.querySelector(selector);
  const spell = value => String(value || '').toLocaleLowerCase('fr').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const menu = (label, items) => `<details class="in-menu"><summary aria-label="${esc(label)}">${icon('dots', 20)}</summary><div>${items}</div></details>`;

  /* TIPE has its own page, so it is not listed or counted with the subjects. */
  const listedSubjects = () => state.subjects.filter(item => !/^\s*tipe\b/i.test(item.name || ''));

  /* ---- Matières: every subject ------------------------------------------------------- */
  const stepLeft = chapter => LEARNING_STEPS.find(step => !chapter.steps?.[step.key])?.label || 'Valider le chapitre';
  function chapterToContinue(subject) {
    const open = subject.chapters.filter(chapter => !chapter.done);
    return open.find(chapter => state.lastStudy?.chapter === chapter.id) || open.find(chapter => chapterUnits(chapter) > 0) || open[0];
  }

  function subjectCard(subject) {
    const { tone, icon: symbol } = subjectStyle(subject.name), value = subjectMastery(subject);
    const total = subject.chapters.length, done = subject.chapters.filter(chapter => chapter.done).length, next = chapterToContinue(subject);
    const follow = next
      ? `<button type="button" class="in-next" data-in-study="${esc(subject.id)}|${esc(next.id)}" aria-label="Démarrer une session : ${esc(next.name)}"><span><small>À suivre</small><b>${esc(next.name)}</b></span><i>${icon('play', 16, true)}</i></button>`
      : `<p class="in-next is-quiet">${total ? 'Tous les chapitres sont maîtrisés.' : 'Ajoute un premier chapitre pour commencer.'}</p>`;
    return `<article class="in-subject tone-${tone}">
      <button type="button" class="in-subject-open" data-open-learning-subject="${esc(subject.id)}" aria-label="Ouvrir ${esc(subject.name)}">
        <span class="in-subject-icon">${icon(symbol, 28)}</span>
        <span class="in-subject-name"><strong>${esc(subject.name)}</strong><small>${total ? `${done} sur ${plural(total, 'chapitre')}` : 'Aucun chapitre'}</small></span>
        <span class="in-subject-progress">${bar(value, `Progression en ${subject.name}`)}<b>${value} %</b></span>
      </button>
      ${follow}
      ${menu(`Actions pour ${subject.name}`, `<button type="button" data-rename-subject="${esc(subject.id)}">Renommer</button><button type="button" class="is-danger" data-delete-subject="${esc(subject.id)}">Supprimer</button>`)}
    </article>`;
  }

  function subjectsPage() {
    const programme = activeCurriculum(), track = programme && window.PrepagoCurriculum.tracks.find(item => item.id === programme.id);
    const listed = listedSubjects();
    const chapters = listed.flatMap(item => item.chapters || []), done = chapters.filter(chapter => chapter.done).length;
    const matches = item => subjectOverviewFilter === 'all' || (subjectOverviewFilter === 'mastered'
      ? item.chapters.length > 0 && item.chapters.every(chapter => chapter.done)
      : item.chapters.some(chapter => chapterUnits(chapter) > 0) && item.chapters.some(chapter => !chapter.done));
    const byName = (a, b) => a.name.localeCompare(b.name, 'fr');
    const visible = listed.filter(matches).sort((a, b) => subjectOverviewSort === 'progress' ? subjectMastery(b) - subjectMastery(a) || byName(a, b)
      : subjectOverviewSort === 'chapters' ? b.chapters.length - a.chapters.length || byName(a, b) : byName(a, b));
    const tab = (id, label) => `<button type="button" data-subject-filter="${id}" aria-pressed="${subjectOverviewFilter === id}">${label}</button>`;
    const sort = (id, label) => `<option value="${id}" ${subjectOverviewSort === id ? 'selected' : ''}>${label}</option>`;
    const view = (id, label, symbol) => `<button type="button" data-subject-view="${id}" aria-label="${label}" title="${label}" aria-pressed="${subjectOverviewView === id}">${icon(symbol, 18)}</button>`;
    const none = { all: 'Aucune matière pour le moment. Ajoute ta première matière.', mastered: 'Aucune matière maîtrisée pour le moment.', 'in-progress': 'Aucune matière en cours.' }[subjectOverviewFilter];
    const official = programme
      ? `<p class="in-foot">Programme officiel <a href="${esc(programme.sources.sup.url)}" target="_blank" rel="noopener">Sup · ${esc(programme.supName)}</a><a href="${esc(programme.sources.spe.url)}" target="_blank" rel="noopener">Spé · ${esc(programme.speName)}</a><button type="button" data-go="account">Changer de filière</button></p>`
      : window.PrepagoAccount ? `<div class="in-notice"><div><strong>Choisis ta filière</strong><p>Retrouve les matières et les chapitres de tes deux années de prépa.</p></div><button type="button" class="in-button" data-go="account">Mon compte</button></div>` : '';
    return `<div class="in-page">
      ${head({ title: 'Mes matières', meta: [track && esc(track.label), chapters.length && `${done} sur ${plural(chapters.length, 'chapitre maîtrisé', 'chapitres maîtrisés')}`], actions: `<button type="button" class="in-primary" id="addSubject">${icon('plus', 18)}Ajouter une matière</button>` })}
      ${programme ? '' : official}
      <div class="in-bar-row">
        <div class="in-tabs" role="group" aria-label="Filtrer les matières">${tab('all', 'Toutes')}${tab('in-progress', 'En cours')}${tab('mastered', 'Maîtrisées')}</div>
        <div class="in-tools"><select data-subject-sort aria-label="Trier les matières">${sort('name', 'Par nom')}${sort('progress', 'Par progression')}${sort('chapters', 'Par nombre de chapitres')}</select>
          <div class="in-view" role="group" aria-label="Affichage des matières">${view('grid', 'Vue en grille', 'grid')}${view('list', 'Vue en liste', 'list')}</div></div>
      </div>
      <div class="in-subjects ${subjectOverviewView === 'list' ? 'is-list' : ''}">${visible.map(subjectCard).join('') || `<p class="in-empty">${none}</p>`}</div>
      ${programme ? official : ''}
    </div>`;
  }

  /* ---- Matières: one subject, its two years and its chapters --------------------------- */
  let openChapter = null, chapterQuery = '', justDone = null;
  const foldedThemes = new Map();
  const SHORT_STEPS = { easy: ['Exos ', 'faciles'], advanced: ['Exos ', 'avancés'] };

  function stepButtons(subject, chapter) {
    const ready = LEARNING_STEPS.every(step => chapter.steps?.[step.key]), next = LEARNING_STEPS.find(step => !chapter.steps?.[step.key]);
    const ids = `data-subject-id="${esc(subject.id)}" data-chapter-id="${esc(chapter.id)}"`;
    const fresh = key => justDone?.chapter === chapter.id && justDone.step === key ? ' is-fresh' : '';
    /* Only a chapter the student is working on shows its next step; the others stay quiet. */
    const working = chapterUnits(chapter) > 0 || chapter === chapterToContinue(subject);
    const steps = LEARNING_STEPS.map(step => {
      const done = Boolean(chapter.steps?.[step.key]), short = SHORT_STEPS[step.key];
      return `<button type="button" class="in-step${done ? ' is-done' : step === next && working ? ' is-next' : ''}${fresh(step.key)}" data-learning-step="${step.key}" ${ids} aria-pressed="${done}" aria-label="${step.label}" title="${step.label} · ${step.xp} XP">${done ? icon('check', 14) : ''}<span>${short ? `<em>${short[0]}</em>${short[1]}` : step.label}</span></button>`;
    }).join('');
    return `<div class="in-steps${chapter.done ? ' is-mastered' : ''}" role="group" aria-label="Étapes · ${esc(chapter.name)}">${steps}<button type="button" class="in-step is-last${chapter.done ? ' is-done' : ready ? ' is-next' : ''}${fresh('done')}" data-chapter-finish ${ids} aria-pressed="${Boolean(chapter.done)}" title="${ready || chapter.done ? 'Chapitre maîtrisé · 25 XP' : 'Valide d’abord les quatre étapes'}" ${!ready && !chapter.done ? 'disabled' : ''}>${chapter.done ? icon('check', 14) : ''}<span>${chapter.done ? 'Maîtrisé' : 'Terminer'}</span></button></div>`;
  }

  function chapterDetails(subject, chapter) {
    const links = window.PrepagoLearningContent?.resources(subject, chapter, window.PrepagoLearningResources) || [];
    const syllabus = /^https:\/\/www\.cpge\.ac\.ma\//.test(chapter.syllabusUrl || '') ? `<li><a href="${esc(chapter.syllabusUrl)}" target="_blank" rel="noopener"><b>Programme officiel</b><small>cpge.ac.ma</small></a></li>` : '';
    const own = /^https?:\/\//i.test(chapter.resource || '') ? `<a class="in-button" target="_blank" rel="noopener" href="${esc(chapter.resource)}">${icon('external', 16)}Ouvrir mon cours</a>` : '';
    const ids = `data-subject-id="${esc(subject.id)}"`;
    return `<div class="in-chapter-more" id="more-${esc(chapter.id)}">
      <section><h3>Où tu en es</h3>
        <div class="in-pages"><label>Page <input type="number" min="0" max="${Number(chapter.pdfPages) || 9999}" value="${Number(chapter.pdfPage) || 0}" data-checkpoint="pdfPage" data-chapter="${esc(chapter.id)}" aria-label="Page lue · ${esc(chapter.name)}"></label><label>sur <input type="number" min="1" max="9999" value="${Number(chapter.pdfPages) || ''}" data-checkpoint="pdfPages" data-chapter="${esc(chapter.id)}" aria-label="Nombre de pages · ${esc(chapter.name)}" placeholder="—"></label></div>
        <label class="in-field">À reprendre la prochaine fois<input type="text" maxlength="180" value="${esc(chapter.nextExercise || '')}" data-checkpoint="nextExercise" data-chapter="${esc(chapter.id)}" placeholder="Ex. Exercice 4, question 2"></label></section>
      <section><h3>Mes notes</h3>
        <textarea data-chapter-notes="${esc(chapter.id)}" data-sid="${esc(subject.id)}" rows="4" aria-label="Mes notes · ${esc(chapter.name)}" placeholder="Formules à retenir, erreurs, questions…">${esc(chapter.notes || '')}</textarea>
        <label class="in-field">Lien de mon cours (PDF, Drive…)<input type="url" data-chapter-resource="${esc(chapter.id)}" data-sid="${esc(subject.id)}" value="${esc(chapter.resource || '')}" placeholder="https://…"></label>${own}</section>
      <section><h3>Pour t’aider</h3>
        ${links.length || syllabus ? `<ul class="in-links">${links.map(item => `<li><a href="${esc(item.url)}" target="_blank" rel="noopener noreferrer"><b>${esc(item.label)}</b><small>${esc(item.kind)} · ${esc(item.source)}</small></a></li>`).join('')}${syllabus}</ul>` : '<p class="in-muted">Aucune ressource pour ce chapitre pour l’instant.</p>'}
        <div class="in-chapter-tools"><button type="button" data-rename-chapter="${esc(chapter.id)}">Renommer</button><button type="button" data-organize-chapter="${esc(chapter.id)}" ${ids}>Changer de classement</button><button type="button" class="is-danger" data-remove-learning-chapter="${esc(chapter.id)}" ${ids}>Supprimer</button></div></section>
    </div>`;
  }

  /* Chapters with their own course (course.js) open it from the list. */
  function courseLink(subject, chapter) {
    const courses = window.PrepagoCourse;
    if (!courses?.has(chapter)) return '';
    return `<span class="in-course"><button type="button" data-course-open="${esc(chapter.id)}" data-subject-id="${esc(subject.id)}" aria-label="Ouvrir le cours : ${esc(chapter.name)}">${icon('book', 16)}Ouvrir le cours</button><small>${courses.locked(chapter) ? 'inclus dans l’offre Prépa' : `avec ${courses.extra(chapter)}`}</small>${courses.hasTutor?.(chapter) ? `<button type="button" data-it-revision="${esc(chapter.id)}" data-subject-id="${esc(subject.id)}">Fiche et exercices</button>` : ""}</span>`;
  }

  function chapterRow(subject, chapter) {
    const open = openChapter === chapter.id, level = subjectOrganization.isLevel(chapter.studyLevel);
    const unsorted = !level || (subjectOrganization.isPhysics(subject) && !subjectOrganization.isTheme(chapter.physicsTheme));
    const started = chapterUnits(chapter) > 0;
    const line = [chapter.done ? `Maîtrisé${chapter.completedAt ? ` le ${formatShort(chapter.completedAt)}` : ''}` : started ? `Prochaine étape : <b>${stepLeft(chapter)}</b>` : '', chapter.notes ? 'Notes enregistrées' : ''].filter(Boolean).join(' · ');
    return `<article class="in-chapter${open ? ' is-open' : ''}${chapter.done ? ' is-done' : ''}" data-chapter-card="${esc(chapter.id)}">
      <div class="in-chapter-main">
        <div class="in-chapter-name"><button type="button" class="in-chapter-title" data-in-chapter="${esc(chapter.id)}" aria-expanded="${open}"><strong>${esc(chapter.name)}</strong>${line ? `<small>${line}</small>` : ''}</button>${courseLink(subject, chapter)}</div>
        ${stepButtons(subject, chapter)}
        <button type="button" class="in-study" data-connected-chapter="${esc(chapter.id)}">${icon('play', 14, true)}${chapter.done ? 'Réviser' : started ? 'Continuer' : 'Commencer'}</button>
        <button type="button" class="in-more" data-in-chapter="${esc(chapter.id)}" aria-expanded="${open}" aria-label="Notes et détails : ${esc(chapter.name)}">${icon('down', 20)}</button>
      </div>
      ${unsorted ? `<p class="in-unsorted">Ce chapitre n’est pas encore classé. <button type="button" data-organize-chapter="${esc(chapter.id)}" data-subject-id="${esc(subject.id)}">${level ? 'Choisir un grand chapitre' : 'Choisir Sup ou Spé'}</button></p>` : ''}
      ${open ? chapterDetails(subject, chapter) : ''}
    </article>`;
  }

  /* Opens on the year the student is working on, so the chapters are there straight away. */
  function currentLevel(subject) {
    if (learningSubjectLevel) return learningSubjectLevel;
    const next = chapterToContinue(subject) || subject.chapters[0];
    const level = next && subjectOrganization.isLevel(next.studyLevel) ? next.studyLevel : null;
    return level || (subject.chapters.length && !subject.chapters.some(chapter => subjectOrganization.isLevel(chapter.studyLevel)) ? 'unclassified' : 'sup');
  }

  function englishWorksheets(subject) {
    if (subject.curriculumKey !== 'english' && !/^(anglais|english)$/.test(spell(subject.name).trim())) return '';
    const sheets = [
      ['01-Opinion-Essay.pdf', 'The opinion essay'],
      ['02-Discussion-Essay.pdf', 'The discussion essay'],
      ['03-Problem-Solution-Essay.pdf', 'The problem-solution essay'],
      ['04-Given-Thesis-Essay.pdf', 'Supporting a given thesis'],
      ['05-Synthesis.pdf', 'Writing a synthesis'],
      ['06-Comment.pdf', 'Commenting on a statement'],
      ['07-Summary.pdf', 'Summarising a passage'],
      ['08-Rhetorical-Strategies.pdf', 'Rhetorical strategies'],
      ['09-Assumptions.pdf', 'Hidden assumptions'],
      ['10-Paraphrasing.pdf', 'Paraphrasing'],
      ['11-Translation.pdf', 'Translation']
    ];
    return `<details class="in-english">
      <summary>${icon('book', 21)}<strong>Fiches CNC · Anglais</strong><small>${sheets.length} PDF</small>${icon('down', 18)}</summary>
      <p>Méthode, exemple et exercice à compléter · 2 pages par fiche. Chaque PDF s’ouvre dans un nouvel onglet.</p>
      <ul lang="en">${sheets.map(([file, title]) => `<li><a href="/cours/anglais/${file}" target="_blank" rel="noopener noreferrer"><small>${file.slice(0, 2)}</small><span>${title}</span>${icon('external', 15)}</a></li>`).join('')}</ul>
    </details>`;
  }

  function subjectPage(subject) {
    learningSubjectLevel = currentLevel(subject);
    const { tone, icon: symbol } = subjectStyle(subject.name), physics = subjectOrganization.isPhysics(subject);
    const done = subject.chapters.filter(chapter => chapter.done).length, xp = subject.chapters.reduce((sum, chapter) => sum + chapterEarnedXp(chapter), 0);
    const year = item => {
      const rows = subjectOrganization.chaptersIn(subject, item.id), finished = rows.filter(chapter => chapter.done).length, name = programmeYearName(item.id);
      return `<button type="button" class="in-year" data-learning-level="${item.id}" aria-pressed="${learningSubjectLevel === item.id}"><span><strong>${item.name}</strong>${name ? `<small>${esc(name)}</small>` : ''}<b>${finished}/${rows.length}</b></span>${bar(subjectMastery({ chapters: rows }), `Progression en ${item.name}`)}</button>`;
    };
    const unsorted = subjectOrganization.chaptersIn(subject, 'unclassified');
    const rows = subjectOrganization.chaptersIn(subject, learningSubjectLevel);
    let groups = [[null, rows]], chips = '';
    if (physics && learningSubjectLevel !== 'unclassified') {
      const themes = [...subjectOrganization.themes, { id: 'unclassified', name: 'À classer' }]
        .map(theme => [theme, subjectOrganization.chaptersIn(subject, learningSubjectLevel, theme.id)]).filter(([, list]) => list.length);
      const chip = (attrs, label, pressed) => `<button type="button" ${attrs} aria-pressed="${pressed}">${label}</button>`;
      if (themes.length > 1) chips = `<div class="in-chips" role="group" aria-label="Grands chapitres">${chip(`data-learning-level="${learningSubjectLevel}"`, 'Tous', !learningPhysicsTheme)}${themes.map(([theme]) => chip(`data-learning-theme="${theme.id}"`, esc(theme.name), learningPhysicsTheme === theme.id)).join('')}</div>`;
      groups = themes.filter(([theme]) => !learningPhysicsTheme || theme.id === learningPhysicsTheme).map(([theme, list]) => [theme, list]);
    }
    const add = `<button type="button" class="in-primary" data-add-chapter="${esc(subject.id)}">${icon('plus', 18)}Ajouter un chapitre</button>`;
    const list = groups.map(([theme, items]) => {
      const body = items.map(chapter => chapterRow(subject, chapter)).join('');
      if (!theme) return `<section class="in-group">${body}</section>`;
      /* A finished theme starts folded, so the page opens on what is left to do. */
      const finished = items.filter(chapter => chapter.done).length, key = `${subject.id}:${learningSubjectLevel}:${theme.id}`;
      const open = learningPhysicsTheme || chapterQuery || (foldedThemes.has(key) ? !foldedThemes.get(key) : finished < items.length);
      return `<details class="in-group" data-in-theme="${esc(key)}" ${open ? 'open' : ''}><summary><h2>${esc(theme.name)}</h2><small>${finished}/${items.length}</small>${icon('down', 20)}</summary>${body}</details>`;
    }).join('');
    const option = (id, label) => `<option value="${id}" ${chapterFilter === id ? 'selected' : ''}>${label}</option>`;
    return `<div class="in-page in-learn tone-${tone}">
      ${head({
        crumbs: `<button type="button" data-back-to-subjects>${icon('left', 16)}Matières</button>`,
        title: `<span class="in-title-icon">${icon(symbol, 28)}</span>${esc(subject.name)}`,
        meta: [`${done} sur ${plural(subject.chapters.length, 'chapitre maîtrisé', 'chapitres maîtrisés')}`, `${xp.toLocaleString('fr-FR')} XP gagnés`],
        actions: `${menu(`Actions pour ${subject.name}`, `<button type="button" data-rename-subject="${esc(subject.id)}">Renommer la matière</button>`)}${add}`
      })}
      <div class="in-years" role="group" aria-label="Année">${subjectOrganization.levels.map(year).join('')}${unsorted.length ? `<button type="button" class="in-year is-unsorted" data-learning-level="unclassified" aria-pressed="${learningSubjectLevel === 'unclassified'}"><span><strong>À classer</strong><b>${unsorted.length}</b></span><small>Choisis Sup ou Spé pour chaque chapitre.</small></button>` : ''}</div>
      ${programmeSubjectNote(subject)}
      ${englishWorksheets(subject)}
      ${subject.chapters.some(c => Number.isInteger(window.PrepagoIT?.[c.curriculumId])) ? `<div class="it-banner"><div><strong>Préparation CNC · Informatique</strong><small>3 sujets blancs chronométrés avec indices, corrigés et barème sur 20</small></div><div class="it-actions"><button type="button" class="it-btn" data-it-archive="${esc(state.curriculum.activeTrack)}">Annales CNC</button><button type="button" class="it-btn" data-it-exams>Sujets blancs</button></div></div>` : ''}
      <div class="in-bar-row">${chips}<div class="in-tools"><label class="in-search">${icon('search', 18)}<input type="search" id="chapterQuery" value="${esc(chapterQuery)}" placeholder="Rechercher un chapitre" aria-label="Rechercher un chapitre"></label><select id="chapterFilter" aria-label="Filtrer les chapitres">${option('all', 'Tous les chapitres')}${option('open', 'À travailler')}${option('done', 'Maîtrisés')}</select></div></div>
      <p class="in-sr" id="chapterCount" role="status"></p>
      <div class="in-chapters">${rows.length ? list : `<div class="in-empty"><strong>Aucun chapitre ici pour le moment</strong><p>Ajoute ton premier chapitre pour suivre ton cours et tes exercices.</p>${add}</div>`}<p id="chapterNoResults" class="in-empty" hidden>Aucun chapitre dans cette vue. Essaie un autre nom ou un autre filtre.</p></div>
    </div>`;
  }

  filterChapters = function () {
    const subject = state.subjects.find(item => item.id === learningSubjectId), rows = [...document.querySelectorAll('#page .in-chapter')];
    if (!subject || !rows.length) return;
    const query = spell($('#chapterQuery')?.value);
    let count = 0;
    rows.forEach(row => {
      const chapter = subject.chapters.find(item => item.id === row.dataset.chapterCard);
      row.hidden = !chapter || !spell(chapter.name).includes(query) || (chapterFilter === 'done' && !chapter.done) || (chapterFilter === 'open' && chapter.done);
      if (!row.hidden) count += 1;
    });
    document.querySelectorAll('#page .in-group').forEach(group => {
      group.hidden = !group.querySelector('.in-chapter:not([hidden])');
      if (query && group.matches('details')) group.open = true;
    });
    $('#chapterCount').textContent = plural(count, 'chapitre');
    $('#chapterNoResults').hidden = count > 0;
  };

  renderSubjects = function () {
    ensureLearningModel();
    const subject = state.subjects.find(item => item.id === learningSubjectId);
    if (learningSubjectId && !subject) resetLearningSelection();
    if (window.PrepagoCourse?.show(subject)) return;
    $('#page').innerHTML = subject ? subjectPage(subject) : subjectsPage();
    if (!subject) { openChapter = null; chapterQuery = ''; return; }
    filterChapters();
    /* The page is redrawn after each step: keep the keyboard on the same button. */
    if (justDone) {
      const row = document.querySelector(`#page [data-chapter-card="${CSS.escape(justDone.chapter)}"]`);
      row?.querySelector(justDone.step === 'done' ? '[data-chapter-finish]' : `[data-learning-step="${justDone.step}"]`)?.focus({ preventScroll: true });
      justDone = null;
    }
  };

  document.addEventListener('click', event => {
    const archive = event.target.closest('[data-it-archive]');
    if (archive && ['MP','PSI','TSI'].includes(archive.dataset.itArchive)) {
      cncView = {screen:'years', filiere:archive.dataset.itArchive, subject:'Informatique', year:null};
      navigate('cnc');
      window.scrollTo(0,0);
      return;
    }
    const step = event.target.closest('#page .in-step');
    if (step && !step.disabled) justDone = { chapter: step.dataset.chapterId, step: step.dataset.learningStep || 'done' };
  }, true);
  document.addEventListener('input', event => { if (event.target.id === 'chapterQuery') chapterQuery = event.target.value; });
  document.addEventListener('click', event => {
    const toggle = event.target.closest('[data-in-chapter]');
    if (toggle) {
      openChapter = openChapter === toggle.dataset.inChapter ? null : toggle.dataset.inChapter;
      const again = `#page ${toggle.classList.contains('in-more') ? '.in-more' : '.in-chapter-title'}[data-in-chapter="${CSS.escape(toggle.dataset.inChapter)}"]`;
      render();
      $(again)?.focus({ preventScroll: true });
    }
    const study = event.target.closest('[data-in-study]');
    if (study) {
      const [subjectId, chapterId] = study.dataset.inStudy.split('|'), subject = state.subjects.find(item => item.id === subjectId), chapter = subject?.chapters.find(item => item.id === chapterId);
      if (!chapter) return;
      state.lastStudy = { subject: subject.id, chapter: chapter.id };
      save();
      prepareFocus({ subject: subject.name, chapterId: chapter.id, title: chapter.nextExercise || stepLeft(chapter) });
    }
    /* One open menu at a time; a click elsewhere closes it. */
    document.querySelectorAll('.in-menu[open]').forEach(item => { if (!item.contains(event.target) || event.target.closest('.in-menu button')) item.open = false; });
  });
  document.addEventListener('keydown', event => {
    const open = event.key === 'Escape' && document.querySelector('.in-menu[open]');
    if (open) { open.open = false; open.querySelector('summary').focus(); }
  });

  /* ---- Tâches ------------------------------------------------------------------------- */
  const PRIORITY = { high: 'Prioritaire', low: 'Flexible' };
  const isTipe = task => Boolean(task.projectId && (state.projects || []).some(project => project.id === task.projectId));
  function taskDay(task) {
    if (!task.date) return 'Sans date';
    const gap = Math.round((new Date(`${task.date}T12:00:00`) - new Date(`${todayISO()}T12:00:00`)) / 86400000);
    if (gap === 0) return 'Aujourd’hui';
    if (gap === 1) return 'Demain';
    if (gap === -1) return 'Hier';
    return new Intl.DateTimeFormat('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' }).format(new Date(`${task.date}T12:00:00`));
  }

  taskWorkspaceRow = function (task) {
    const { tone } = subjectStyle(task.subject), late = !task.done && task.date && task.date < todayISO();
    const facts = [`<span class="in-when${late ? ' is-late' : ''}${task.time ? '' : ' is-day'}"><span>${esc(taskDay(task))}${task.time ? ' à ' : ''}</span>${esc(task.time || '')}</span>`, Number(task.minutes) ? `<span>${minutesText(task.minutes)}</span>` : ''].filter(Boolean).join('');
    const id = esc(task.id), title = esc(task.title);
    return `<article class="in-task tone-${tone}${task.done ? ' is-done' : ''}">
      <input type="checkbox" class="in-check" data-task="${id}" ${task.done ? 'checked' : ''} aria-label="${task.done ? 'Rouvrir' : 'Terminer'} : ${title}">
      <button type="button" class="in-task-copy" data-task-edit="${id}"><strong>${title}</strong><small><span class="in-tag">${esc(task.subject || 'Personnel')}</span>${isTipe(task) ? '<span class="in-tag is-tipe">TIPE</span>' : ''}${facts}</small></button>
      ${PRIORITY[task.priority] && !task.done ? `<span class="in-priority is-${task.priority}">${PRIORITY[task.priority]}</span>` : ''}
      ${task.done ? '' : `<button type="button" class="in-round" data-task-focus="${id}" aria-label="Démarrer une session : ${title}" title="Démarrer une session">${icon('play', 16, true)}</button>`}
      ${menu(`Actions pour ${task.title}`, `<button type="button" data-task-edit="${id}">Modifier</button><button type="button" data-task-duplicate="${id}">Dupliquer</button><button type="button" data-task-tomorrow="${id}">Reporter à demain</button><button type="button" class="is-danger" data-task-remove="${id}">Supprimer</button>`)}
    </article>`;
  };

  renderTaskWorkspaceResults = function () {
    const target = $('#taskWorkspaceResults');
    if (!target) return;
    const today = todayISO(), sunday = weekDates(today)[6], weight = { high: 0, medium: 1, low: 2 }, query = spell(taskQuery);
    const tasks = state.tasks.filter(task => taskMatchesView(task) && (!query || spell(`${task.title} ${task.subject || ''}`).includes(query))
      && (!taskSubjectFilter || task.subject === taskSubjectFilter) && (!taskPriorityFilter || (task.priority || 'medium') === taskPriorityFilter));
    const byDate = (a, b) => String(a.date || '9999').localeCompare(String(b.date || '9999')) || String(a.time || '99').localeCompare(String(b.time || '99'));
    tasks.sort((a, b) => taskSortOrder === 'priority' ? (weight[a.priority] ?? 1) - (weight[b.priority] ?? 1) || byDate(a, b) : taskSortOrder === 'duration' ? (Number(a.minutes) || 0) - (Number(b.minutes) || 0) : byDate(a, b));
    if (!tasks.length) {
      const any = state.tasks.length;
      target.innerHTML = `<div class="in-empty"><strong>${any ? 'Aucune tâche dans cette vue' : 'Une journée bien organisée commence ici.'}</strong><p>${any ? 'Essaie un autre filtre ou ajoute une nouvelle tâche.' : 'Ajoute ton premier cours à revoir, exercice ou objectif.'}</p><button type="button" class="in-button" ${any ? 'data-task-clear' : 'data-task-new'}>${any ? 'Réinitialiser les filtres' : 'Nouvelle tâche'}</button></div>`;
      return;
    }
    const groups = [['En retard', task => !task.done && task.date && task.date < today], ['Aujourd’hui', task => !task.done && task.date === today],
      ['Cette semaine', task => !task.done && task.date > today && task.date <= sunday], ['Plus tard', task => !task.done && task.date > sunday],
      ['Sans date', task => !task.done && !task.date], ['Terminées', task => task.done]];
    target.innerHTML = groups.map(([label, match]) => {
      const rows = tasks.filter(match);
      return rows.length ? `<section class="in-task-group${label === 'En retard' ? ' is-late' : label === 'Aujourd’hui' ? ' is-today' : ''}"><h2>${label}<small>${rows.length}</small></h2>${rows.map(taskWorkspaceRow).join('')}</section>` : '';
    }).join('');
  };

  const DAY_RING = 2 * Math.PI * 34;
  renderTasks = function () {
    const today = todayISO(), due = state.tasks.filter(task => task.date === today), done = due.filter(task => task.done).length;
    const late = state.tasks.filter(task => !task.done && task.date && task.date < today).length;
    const left = due.filter(task => !task.done).reduce((sum, task) => sum + (Number(task.minutes) || 0), 0);
    const subjects = [...new Set([...state.subjects.map(subject => subject.name), ...state.tasks.map(task => task.subject).filter(Boolean)])];
    const next = state.tasks.filter(task => !task.done).sort((a, b) => String(a.date || '9999').localeCompare(String(b.date || '9999')) || String(a.time || '99').localeCompare(String(b.time || '99'))).slice(0, 3);
    const tab = (id, label) => { const count = state.tasks.filter(task => taskMatchesView(task, id)).length; return `<button type="button" data-task-view="${id}" aria-pressed="${taskView === id}">${label}${count ? `<small>${count}</small>` : ''}</button>`; };
    const option = (value, label, current, short = '') => `<option value="${esc(value)}" ${short ? `data-short="${short}"` : ''} ${current === value ? 'selected' : ''}>${esc(label)}</option>`;
    const open = due.length - done;
    $('#page').innerHTML = `<div class="in-page">
      ${head({ title: 'Mes tâches', meta: [formatDate(), open ? `${plural(open, 'tâche')} à faire` : due.length ? 'Tout est fait pour aujourd’hui' : 'Rien de prévu aujourd’hui'], actions: `<button type="button" class="in-primary" data-task-new>${icon('plus', 18)}Nouvelle tâche</button>` })}
      <div class="in-cols">
        <section class="in-card in-tasks">
          <form id="taskQuickAdd" class="in-quick"><span aria-hidden="true">${icon('plus', 20)}</span><input name="title" aria-label="Ajouter une tâche pour aujourd’hui" placeholder="À faire aujourd’hui…" maxlength="180" autocomplete="off" required><button type="submit">Ajouter</button></form>
          ${state.tasks.length ? `<div class="in-tabs" role="group" aria-label="Vue des tâches">${tab('all', 'Toutes')}${tab('today', 'Aujourd’hui')}${tab('upcoming', 'À venir')}${tab('overdue', 'En retard')}${tab('done', 'Terminées')}</div>
          <div class="in-filters"><label class="in-search">${icon('search', 18)}<input type="search" id="taskQuery" value="${esc(taskQuery)}" placeholder="Rechercher" aria-label="Rechercher une tâche"></label>
            <select id="taskSubjectFilter" aria-label="Filtrer par matière">${option('', 'Toutes les matières', taskSubjectFilter, 'Matières')}${subjects.map(name => option(name, name, taskSubjectFilter)).join('')}</select>
            <select id="taskPriorityFilter" aria-label="Filtrer par priorité">${option('', 'Toutes les priorités', taskPriorityFilter, 'Priorités')}${Object.entries(taskPriorityNames).map(([id, label]) => option(id, label, taskPriorityFilter)).join('')}</select>
            <select id="taskSortOrder" aria-label="Trier les tâches">${option('date', 'Par échéance', taskSortOrder)}${option('priority', 'Par priorité', taskSortOrder)}${option('duration', 'Par durée', taskSortOrder)}</select></div>` : ''}
          <div id="taskWorkspaceResults"></div>
        </section>
        <aside class="in-side">
          <section class="in-card in-today" aria-label="Aujourd’hui">
            <div class="in-day-ring" role="img" aria-label="${done} sur ${plural(due.length, 'tâche terminée', 'tâches terminées')} aujourd’hui"><svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="34"/><circle class="is-value" cx="40" cy="40" r="34" stroke-dasharray="${DAY_RING.toFixed(1)}" stroke-dashoffset="${(DAY_RING * (1 - (due.length ? done / due.length : 0))).toFixed(1)}"/></svg><strong>${done}${due.length ? `<small>/${due.length}</small>` : ''}</strong></div>
            <div><h2>Aujourd’hui</h2><p>${left ? `${minutesText(left)} de travail restant` : open ? plural(open, 'tâche') + ' à faire' : due.length ? 'Tout est fait, bravo.' : 'Rien de prévu.'}</p>${late ? `<button type="button" class="in-late" data-task-view="overdue">${late} en retard</button>` : ''}</div>
          </section>
          <section class="in-card in-upnext"><h2>À traiter ensuite</h2>${next.map(task => `<button type="button" class="tone-${subjectStyle(task.subject).tone}" data-task-focus="${esc(task.id)}" aria-label="Démarrer une session : ${esc(task.title)}"><span><strong>${esc(task.title)}</strong><small>${[esc(taskDay(task)), Number(task.minutes) && minutesText(task.minutes)].filter(Boolean).join(' · ')}</small></span><i>${icon('play', 16, true)}</i></button>`).join('') || `<p class="in-muted">${state.tasks.length ? 'Tout est à jour. Profites-en pour souffler.' : 'Tes prochaines tâches apparaîtront ici, prêtes à démarrer.'}</p>`}
            <button type="button" class="in-button" data-go="calendar">${icon('calendar', 18)}Ouvrir le calendrier</button></section>
        </aside>
      </div>
    </div>`;
    renderTaskWorkspaceResults();
    $('#taskQuickAdd').onsubmit = event => {
      event.preventDefault();
      const title = event.target.elements.title.value.trim();
      if (!title) return;
      state.tasks.push({ id: uid('t'), title, date: todayISO(), time: '', subject: taskSubjectFilter, priority: taskPriorityFilter || 'medium', minutes: 0, done: false });
      taskView = 'today'; taskQuery = '';
      save(); render();
      $('#taskQuickAdd input').focus();
      showToast('Tâche ajoutée pour aujourd’hui');
    };
  };

  /* ---- Progression -------------------------------------------------------------------- */
  let historyOpen = false;
  function weekNumber() {
    const day = new Date(`${todayISO()}T12:00:00`); day.setDate(day.getDate() + 3 - (day.getDay() + 6) % 7);
    const first = new Date(day.getFullYear(), 0, 4, 12);
    return 1 + Math.round(((day - first) / 86400000 - 3 + (first.getDay() + 6) % 7) / 7);
  }
  const DAY_NAMES = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

  function studyChart() {
    const dates = dashboardPeriodDates(progressRange), minutes = dates.map(focusMinutesOn), today = todayISO(), week = progressRange === 'week';
    const goal = Math.round((Number(window.PrepagoFocus?.snapshot().settings.dailyHours) || 4) * 60), top = Math.max(goal, ...minutes, 60), total = minutes.reduce((sum, n) => sum + n, 0);
    const best = Math.max(...minutes);
    const days = dates.map((date, index) => {
      const day = Number(date.slice(-2)), value = minutes[index], strong = date === today || (value > 0 && value === best);
      const label = week ? `${DAY_NAMES[index]} ${day}` : day === 1 || day % 5 === 0 ? day : '';
      return `<div class="in-day${date === today ? ' is-today' : ''}" tabindex="0" data-tip="${esc(formatDate(new Date(`${date}T12:00:00`)))} · ${minutesText(value)}"><div class="in-day-track">${week && strong && value ? `<span style="bottom:${value / top * 100}%">${minutesText(value)}</span>` : ''}<i style="height:${value ? Math.max(1.5, value / top * 100) : 0}%"></i></div><small>${label}</small></div>`;
    }).join('');
    let before = '';
    if (week) {
      /* Same days of last week only, so Tuesday is not compared with a full week. */
      const shift = date => { const d = new Date(`${date}T12:00:00`); d.setDate(d.getDate() - 7); return localISO(d); };
      const last = dates.filter(date => date <= today).reduce((sum, date) => sum + focusMinutesOn(shift(date)), 0);
      before = last ? `Semaine dernière à la même date : ${minutesText(last)}` : '';
    }
    const range = (id, label) => `<button type="button" data-progress-range="${id}" aria-pressed="${progressRange === id}">${label}</button>`;
    return `<section class="in-card in-study-time"><header class="in-card-head"><div><h2>Temps d’étude</h2><p><strong>${minutesText(total)}</strong> ${week ? 'cette semaine' : 'ce mois-ci'}</p></div><div class="in-tabs" role="group" aria-label="Période">${range('week', 'Semaine')}${range('month', 'Mois')}</div></header>
      <div class="in-chart${week ? '' : ' is-month'}" role="group" aria-label="Temps d’étude par jour"><div class="in-goal" aria-hidden="true"><span style="bottom:${goal / top * 100}%">Objectif ${minutesText(goal)}</span></div>${days}${state.focusSessions.length ? '' : `<div class="in-chart-start"><p>Ta première session de concentration ouvrira ce graphique.</p><button type="button" class="in-button" data-go="focus">${icon('play', 15, true)}Démarrer une session</button></div>`}</div>
      <footer class="in-card-foot"><span>${before}</span><button type="button" data-fc-action="goal">Modifier mon objectif</button></footer></section>`;
  }

  function subjectRows() {
    const week = new Set(dashboardPeriodDates('week')), spent = {};
    state.focusSessions.forEach(session => { if (week.has(session.date)) spent[session.subject] = (spent[session.subject] || 0) + Number(session.minutes || 0); });
    const rows = listedSubjects().map(subject => {
      const { tone, icon: symbol } = subjectStyle(subject.name), value = subjectMastery(subject), done = subject.chapters.filter(chapter => chapter.done).length;
      return `<button type="button" class="in-mastery tone-${tone}" data-progress-subject="${esc(subject.id)}" aria-label="${esc(subject.name)} : ${value} %, ${done} sur ${plural(subject.chapters.length, 'chapitre')}. Voir les chapitres"><i>${icon(symbol, 20)}</i><strong>${esc(subject.name)}</strong>${bar(value, `Progression en ${subject.name}`)}<b>${value} %</b><small>${done}/${subject.chapters.length} chapitres</small><small class="in-spent">${spent[subject.name] ? `${minutesText(spent[subject.name])} cette semaine` : ''}</small></button>`;
    }).join('');
    return `<section class="in-card in-masteries"><header class="in-card-head"><h2>Par matière</h2></header>${rows || '<p class="in-muted">Ajoute une matière pour voir sa progression.</p>'}</section>`;
  }

  function rhythm() {
    const start = new Date(`${weekDates(todayISO())[0]}T12:00:00`), today = todayISO(), months = [];
    start.setDate(start.getDate() - 25 * 7);
    let worked = 0;
    const cells = Array.from({ length: 182 }, (_, index) => {
      const day = new Date(start); day.setDate(day.getDate() + index);
      const date = localISO(day), minutes = focusMinutesOn(date);
      if (minutes > 0) worked += 1;
      if (index % 7 === 0) { const name = new Intl.DateTimeFormat('fr-FR', { month: 'short' }).format(day); if (months.at(-1)?.name !== name) months.push({ name, column: index / 7 + 1 }); }
      return `<span data-level="${minutes >= 120 ? 4 : minutes >= 60 ? 3 : minutes >= 30 ? 2 : minutes > 0 ? 1 : 0}"${date > today ? ' class="is-future"' : ` title="${esc(formatDate(day))} · ${minutesText(minutes)}"`}></span>`;
    }).join('');
    /* A month that starts in the last column of the previous label would overlap it. */
    const labels = months.filter((month, index) => !months[index + 1] || months[index + 1].column - month.column > 2);
    return `<section class="in-card in-rhythm"><header class="in-card-head"><div><h2>Ta régularité</h2><p>${worked ? `${plural(worked, 'jour travaillé', 'jours travaillés')} sur les six derniers mois` : 'Chaque jour travaillé s’allume ici.'}</p></div></header>
      <div class="in-heat" role="img" aria-label="${plural(worked, 'jour travaillé', 'jours travaillés')} sur les six derniers mois"><div class="in-heat-months">${labels.map(month => `<small style="grid-column:${month.column}">${month.name}</small>`).join('')}</div><div class="in-heat-days">${cells}</div></div>
      <p class="in-heat-key">Moins ${[0, 1, 2, 3, 4].map(level => `<span data-level="${level}"></span>`).join('')} Plus</p></section>`;
  }

  function activity() {
    const recent = [...state.focusSessions.map(session => ({ date: session.date, name: session.subject, title: session.subject || 'Étude libre', meta: `${minutesText(session.minutes)} de concentration`, symbol: 'timer' })),
      ...state.tasks.filter(task => task.done && task.completedAt).map(task => ({ date: task.completedAt, name: task.subject, title: task.title, meta: 'Tâche terminée', symbol: 'check' })),
      ...state.subjects.flatMap(subject => subject.chapters.filter(chapter => chapter.completedAt).map(chapter => ({ date: chapter.completedAt, name: subject.name, title: chapter.name, meta: 'Chapitre maîtrisé', symbol: 'trophy' })))]
      .sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);
    return `<section class="in-card in-activity"><header class="in-card-head"><h2>Activité récente</h2></header>${recent.length ? `<ul>${recent.map(item => `<li class="tone-${subjectStyle(item.name).tone}"><i>${icon(item.symbol, 18)}</i><div><strong>${esc(item.title)}</strong><small>${esc(item.meta)}</small></div><time>${item.date === todayISO() ? 'Aujourd’hui' : formatShort(item.date)}</time></li>`).join('')}</ul>` : '<p class="in-muted">Tes sessions, tes tâches et tes chapitres terminés apparaîtront ici.</p>'}</section>`;
  }

  renderProgress = function () {
    const xp = Number(state.xp) || 0, chapters = listedSubjects().flatMap(subject => subject.chapters), total = state.focusSessions.reduce((sum, session) => sum + Number(session.minutes || 0), 0), streak = currentStreak();
    const fact = (value, label) => `<div><strong>${value}</strong><small>${label}</small></div>`;
    const history = window.PrepagoFocus?.history?.() || '', month = new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric' }).format(new Date()).replace(/^./, letter => letter.toUpperCase());
    $('#page').innerHTML = `<div class="in-page in-progress">
      ${head({ title: 'Progression', meta: [month, `Semaine ${weekNumber()}`] })}
      <section class="in-level" aria-label="Ton niveau"><div class="in-level-main"><span class="in-level-badge" aria-hidden="true">${level()}</span><div><h2>Niveau ${level()}</h2><p>${xp.toLocaleString('fr-FR')} XP · encore ${500 - xp % 500} avant le niveau ${level() + 1}</p>${bar(Math.round(xp % 500 / 5), 'XP vers le niveau suivant')}</div></div>
        <div class="in-level-facts">${fact(streak, streak > 1 ? 'jours de suite' : 'jour de suite')}${fact(minutesText(total), 'étudiées au total')}${fact(`${chapters.filter(chapter => chapter.done).length}<em>/${chapters.length}</em>`, 'chapitres maîtrisés')}${fact(completedTasks(), completedTasks() > 1 ? 'tâches terminées' : 'tâche terminée')}</div></section>
      <div class="in-cols"><div class="in-main">${studyChart()}${subjectRows()}${rhythm()}</div><aside class="in-side"><div data-ranking-slot></div>${activity()}</aside></div>
      ${history ? `<details class="in-card in-history" ${historyOpen ? 'open' : ''}><summary><span><strong>Historique des sessions</strong><small>Filtre par période, matière ou chapitre</small></span>${icon('down', 20)}</summary>${history}</details>` : ''}
    </div>`;
  };
  /* Read on click, not on "toggle": that event also fires when a page is drawn with an open block. */
  document.addEventListener('click', event => {
    const block = event.target.closest('#page summary')?.parentElement;
    if (block?.matches('.in-history')) historyOpen = !block.open;
    if (block?.matches('[data-in-theme]') && !chapterQuery && !learningPhysicsTheme) foldedThemes.set(block.dataset.inTheme, block.open);
  });

  window.addEventListener('prepago:state-replaced', () => { openChapter = null; chapterQuery = ''; justDone = null; historyOpen = false; });
  if (['subjects', 'tasks', 'progress'].includes(currentPage)) render();
})();

/* Accueil — the home dashboard.
   Replaces the earlier overview layouts. It only reads the workspace data and reuses the
   existing actions (tasks, events, focus sessions, navigation); nothing here saves on its own
   except the concours the student follows and their dates. */
(() => {
  'use strict';

  const RING = 2 * Math.PI * 58;
  /* The written exams usually start in mid-May. Used until the student sets their own date. */
  const CNC_ESTIMATE = { month: 5, day: 14 };

  // Retry and errors change only the card. Preserve any open planning form.
  function refreshHero() {
    const card = document.querySelector('.home-hero');
    if (currentPage === 'overview' && card) card.outerHTML = hero();
  }
  window.addEventListener('prepago:focus-startup', refreshHero);
  window.addEventListener('prepago:study-changed', () => {
    // connections.js already refreshes the dashboard when there is no modal.
    if (!document.querySelector('#modalBackdrop')?.hidden) refreshHero();
  });

  const plural = (n, word) => `${n} ${word}${n > 1 ? 's' : ''}`;
  const clock = seconds => {
    const s = Math.max(0, Math.ceil(seconds));
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  };
  const dateFromISO = iso => new Date(`${iso}T12:00:00`);

  function workMinutes() {
    const minutes = Number(state.focusSettings?.work) || Math.round((Number(focusRun?.duration) || 0) / 60);
    return Math.min(180, Math.max(1, minutes || 25));
  }

  /* ---- Hero: what to work on now ------------------------------------------------------ */
  function heroModel() {
    const active = window.PrepagoFocus?.snapshot?.().active;
    if (active) {
      const duration = active.kind === 'break' ? active.break_duration : active.focus_duration;
      const paused = active.status === 'paused';
      const place = [active.subject_name, active.chapter_name].filter(Boolean).join(' · ');
      return {
        label: active.kind === 'break' ? 'Pause en cours' : paused ? 'Session en pause' : 'Session en cours',
        title: active.subject_name || 'Étude libre',
        line: [active.chapter_name, active.session_goal].filter(Boolean).join(' · ') || `${Math.round(duration / 60)} min`,
        button: 'Reprendre la session',
        start: 'resume',
        live: true,
        duration
      };
    }
    const minutes = workMinutes();
    const next = nextStudy();
    if (next) {
      const step = next.c.nextExercise || LEARNING_STEPS.find(item => !next.c.steps?.[item.key])?.label || 'Valider le chapitre';
      return {
        label: 'À faire maintenant',
        title: next.s.name,
        line: `${next.c.name} · ${step}`,
        button: 'Démarrer la session',
        start: 'chapter',
        subject: next.s.id,
        chapter: next.c.id,
        goal: step,
        duration: minutes * 60
      };
    }
    const task = state.tasks.filter(item => !item.done && item.date <= todayISO())
      .sort((a, b) => a.date.localeCompare(b.date) || (a.time || '99').localeCompare(b.time || '99'))[0];
    if (task) {
      const length = Math.min(180, Math.max(1, Number(task.minutes) || minutes));
      return {
        label: 'À faire maintenant',
        title: task.subject || 'Étude libre',
        line: task.title,
        button: 'Démarrer la session',
        start: 'task',
        task: task.id,
        duration: length * 60
      };
    }
    return {
      label: 'À faire maintenant',
      title: 'Session libre',
      line: 'Choisis ta matière et ton objectif',
      button: 'Préparer une session',
      start: 'free',
      duration: minutes * 60
    };
  }

  function liveSecondsLeft() {
    // Use the same timestamp projection as the room, without subtracting elapsed time twice.
    return window.PrepagoFocus.remaining();
  }

  /* ---- Icons (Lucide, outline) -------------------------------------------------------- */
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
    arrow: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    left: '<path d="m15 18-6-6 6-6"/>',
    right: '<path d="m9 18 6-6-6-6"/>',
    plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
    trophy: '<path d="M10 14.66V17a1 1 0 0 1-1 1 2 2 0 0 0-2 2v2"/><path d="M14 14.66V17a1 1 0 0 0 1 1 2 2 0 0 1 2 2v2"/><path d="M17.916 10H19.5A2.5 2.5 0 0 0 22 7.5V5a1 1 0 0 0-1-1h-3"/><path d="M4 22h16"/><path d="M6 9a6 6 0 0 0 12 0V3a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1z"/><path d="M6.084 10H4.5A2.5 2.5 0 0 1 2 7.5V5a1 1 0 0 1 1-1h3"/>'
  };
  const svg = (name, size = 20, fill = false) => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="${fill ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PATHS[name]}</svg>`;

  /* ---- Subject colours: one pastel family per subject, same everywhere on the page ---- */
  const TONES = ['blue', 'orange', 'violet', 'green', 'rose', 'teal', 'amber', 'slate'];
  const KNOWN = [
    [/math/i, 'blue', 'sigma'], [/physi/i, 'violet', 'atom'], [/chimi/i, 'teal', 'flask'],
    [/arabe|traduction/i, 'green', 'book'], [/anglais|english|langue|espagnol|allemand/i, 'orange', 'book'], [/fran[cç]ais|philo|lettres|culture/i, 'rose', 'book'],
    [/informatique|info\b/i, 'slate', 'cpu'], [/ing[ée]nieur|industrielle|\bSI\b/i, 'amber', 'cog'], [/tipe/i, 'green', 'flask'],
    [/bio|svt|g[ée]o/i, 'green', 'book'], [/[ée]co|gestion/i, 'amber', 'book']
  ];
  function subjectStyle(name) {
    const text = String(name || '');
    const hit = KNOWN.find(([pattern]) => pattern.test(text));
    if (hit) return { tone: hit[1], icon: hit[2] };
    if (!text) return { tone: 'slate', icon: 'pen' };
    let hash = 0;
    for (const char of text) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
    return { tone: TONES[hash % TONES.length], icon: 'book' };
  }

  function hero() {
    const status = window.PrepagoFocus?.sessionState() || 'error';
    if (status === 'loading' || status === 'error') {
      const pending = status === 'loading';
      return `<section class="home-hero" data-focus-state="${status}" aria-labelledby="homeHeroTitle">
        <div class="home-hero-copy" role="status">
          <p class="home-hero-label">Concentration</p>
          <h2 id="homeHeroTitle">${pending ? 'Chargement de ta session…' : 'Session indisponible'}</h2>
          <p class="home-hero-line">${pending ? 'Synchronisation en cours' : 'Vérifie ta connexion puis réessaie.'}</p>
        </div>
        <div class="home-ring" aria-hidden="true"><svg viewBox="0 0 120 120"><circle class="home-ring-track" cx="60" cy="60" r="58"/></svg><strong>…</strong></div>
        <button type="button" class="home-hero-button" data-home-start="retry" ${pending ? 'disabled' : ''}>${pending ? 'Chargement…' : 'Réessayer'}</button>
      </section>`;
    }
    const model = heroModel();
    const left = model.live ? Math.max(0, liveSecondsLeft()) : model.duration;
    const fraction = model.duration ? Math.min(1, left / model.duration) : 1;
    const attrs = [`data-home-start="${model.start}"`];
    if (model.subject) attrs.push(`data-subject="${esc(model.subject)}"`, `data-chapter="${esc(model.chapter)}"`, `data-goal="${esc(model.goal)}"`);
    if (model.task) attrs.push(`data-task-id="${esc(model.task)}"`);
    return `<section class="home-hero" data-focus-state="${status}" aria-labelledby="homeHeroTitle">
      <div class="home-hero-copy">
        <p class="home-hero-label">${esc(model.label)}</p>
        <h2 id="homeHeroTitle">${esc(model.title)}</h2>
        <p class="home-hero-line">${esc(model.line)}</p>
      </div>
      <div class="home-ring" ${model.live ? `data-home-live="${model.duration}"` : ''} role="img" aria-label="${model.live ? 'Temps restant' : 'Durée prévue'} : ${clock(left)}">
        <svg viewBox="0 0 120 120" aria-hidden="true"><circle class="home-ring-track" cx="60" cy="60" r="58"/><circle class="home-ring-value" cx="60" cy="60" r="58" stroke-dasharray="${RING.toFixed(2)}" stroke-dashoffset="${(RING * (1 - fraction)).toFixed(2)}"/></svg>
        <strong>${clock(left)}</strong>
      </div>
      <button type="button" class="home-hero-button" ${attrs.join(' ')}>${svg('play', 16, true)}<span>${esc(model.button)}</span></button>
    </section>`;
  }

  /* ---- Planning: week strip + timeline of the selected day ---------------------------- */
  const WEEKDAYS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
  let selectedDay = null;
  const isoOf = date => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  const shiftISO = (iso, days) => { const d = dateFromISO(iso); d.setDate(d.getDate() + days); return isoOf(d); };
  const mondayOf = iso => { const d = dateFromISO(iso); return shiftISO(iso, -((d.getDay() + 6) % 7)); };
  function weekNumber(iso) {
    const d = dateFromISO(iso); d.setDate(d.getDate() + 3 - ((d.getDay() + 6) % 7));
    const first = new Date(d.getFullYear(), 0, 4);
    return 1 + Math.round(((d - first) / 86400000 - 3 + ((first.getDay() + 6) % 7)) / 7);
  }
  const toMinutes = time => /^\d{1,2}:\d{2}/.test(time || '') ? Number(time.split(':')[0]) * 60 + Number(time.split(':')[1].slice(0, 2)) : null;
  const eventsOn = day => (state.events || []).filter(event => event.date && event.date <= day && day <= (event.endDate || event.date));
  function itemsOn(day) {
    const tasks = (state.tasks || []).filter(task => task.date === day).map(task => ({
      kind: 'task', id: task.id, title: task.title || 'Tâche', subject: task.subject || '', time: task.time || '',
      minutes: Number(task.minutes) || 0, done: !!task.done
    }));
    const events = eventsOn(day).map(event => {
      const start = toMinutes(event.time), end = toMinutes(event.end);
      return {
        kind: 'event', id: event.id, title: event.title || 'Événement', subject: event.subject || '', time: event.allDay ? '' : event.time || '',
        minutes: start != null && end != null && end > start ? end - start : 0, location: event.location || '', allDay: !!event.allDay
      };
    });
    return [...tasks, ...events].sort((x, y) => (x.time || '99:99').localeCompare(y.time || '99:99') || x.title.localeCompare(y.title));
  }
  const lengthText = minutes => !minutes ? '' : minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)} h${minutes % 60 ? ` ${String(minutes % 60).padStart(2, '0')}` : ''}`;

  function weekStrip(day) {
    const monday = mondayOf(day), today = todayISO();
    const days = WEEKDAYS.map((name, index) => {
      const iso = shiftISO(monday, index), count = itemsOn(iso).length;
      const label = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }).format(dateFromISO(iso));
      return `<button type="button" class="plan-day${iso === day ? ' is-selected' : ''}${iso === today ? ' is-today' : ''}" data-plan-day="${iso}" aria-pressed="${iso === day}" aria-label="${esc(label)}${count ? ` · ${plural(count, 'séance')}` : ''}"><span>${name}</span><strong>${dateFromISO(iso).getDate()}</strong><i class="${count ? 'has-items' : ''}" aria-hidden="true"></i></button>`;
    }).join('');
    return `<section class="plan-card plan-week" aria-label="Semaine">
      <button type="button" class="plan-shift" data-plan-shift="-7" aria-label="Semaine précédente">${svg('left', 18)}</button>
      <div class="plan-days">${days}</div>
      <button type="button" class="plan-shift" data-plan-shift="7" aria-label="Semaine suivante">${svg('right', 18)}</button>
    </section>`;
  }

  function entry(item, day) {
    const style = subjectStyle(item.kind === 'event' && !item.subject ? '' : item.subject);
    const icon = item.kind === 'event' && !item.subject ? 'calendar' : style.icon;
    const tone = item.kind === 'event' && !item.subject ? 'slate' : style.tone;
    const meta = [item.subject || (item.kind === 'event' ? 'Rendez-vous' : 'Étude libre'), lengthText(item.minutes) || (item.allDay ? 'Toute la journée' : '')].filter(Boolean);
    const open = item.kind === 'task' ? `data-task-edit="${esc(item.id)}"` : `data-edit-event="${esc(item.id)}"`;
    let actions = '';
    if (item.kind === 'task') {
      const done = `<label class="plan-action plan-done" title="${item.done ? 'Rouvrir la tâche' : 'Marquer comme terminée'}"><input type="checkbox" data-task="${esc(item.id)}" ${item.done ? 'checked' : ''} aria-label="${item.done ? 'Rouvrir' : 'Terminer'} : ${esc(item.title)}">${svg('check', 20)}</label>`;
      const start = item.done ? '' : `<button type="button" class="plan-action plan-start" data-home-start="task" data-task-id="${esc(item.id)}" aria-label="Démarrer une session : ${esc(item.title)}" title="Démarrer la session">${svg('play', 18, true)}</button>`;
      actions = start + done;
    } else {
      actions = `<button type="button" class="plan-action plan-open" ${open} aria-label="Ouvrir : ${esc(item.title)}" title="Ouvrir">${svg('arrow', 20)}</button>`;
    }
    return `<li class="plan-item tone-${tone}${item.done ? ' is-done' : ''}">
      <span class="plan-time">${esc(item.time || '—')}</span>
      <span class="plan-dot" aria-hidden="true"></span>
      <div class="plan-entry">
        <button type="button" class="plan-body" ${open} aria-label="Modifier : ${esc(item.title)}">
          <span class="plan-icon">${svg(icon, 26)}</span>
          <span class="plan-copy"><span class="plan-meta">${meta.map(esc).join(' <i>/</i> ')}${item.location ? ` <i>·</i> ${esc(item.location)}` : ''}</span><strong>${esc(item.title)}</strong></span>
        </button>
        <div class="plan-actions">${actions}</div>
      </div>
    </li>`;
  }

  function timeLabel(minutes) {
    return [Math.floor(minutes / 60) % 24, minutes % 60].map(n => String(n).padStart(2,'0')).join(':');
  }

  function quickPlan(day) {
    const now = new Date();
    const start = day === todayISO() ? Math.min(1439, Math.ceil((now.getHours()*60 + now.getMinutes()) / 15)*15) : 9*60;
    const choices = state.subjects.map(({id, name}, index) => {
      const {tone, icon} = subjectStyle(name);
      return `<label class="qp-choice tone-${tone}">
        <input type="radio" name="qpSubject" value="${esc(id)}" ${index === 0 ? 'checked' : ''} required>
        <span class="qp-symbol">${svg(icon,20)}</span><span>${esc(name)}</span>
      </label>`;
    });
    return `<form class="plan-empty qp" data-quick-day="${esc(day)}">
      <div class="qp-title"><h3>Planifie ta première séance</h3><button type="button" data-new-event>+ Rendez-vous</button></div>
      <p>Choisis une matière et un créneau pour ${day === todayISO() ? 'aujourd’hui' : 'cette journée'}.</p>
      <fieldset class="qp-list" aria-label="Matière">${choices.join('')}</fieldset>
      ${choices.length > 4 ? `<button type="button" class="qp-more" aria-expanded="false" data-total="${choices.length}">Voir les ${choices.length} matières ↓</button>` : ''}
      <div class="qp-settings">
        <label>Heure de début<input type="time" name="qpTime" value="${timeLabel(start)}" required></label>
        <fieldset><legend>Durée</legend><div class="qp-options">
          ${[25,45,60,0].map(n => `<label><input type="radio" name="qpLength" value="${n}" ${n === 25 ? 'checked' : ''}>${n ? n+' min' : 'Autre'}</label>`).join('')}
        </div>
        <input type="number" aria-label="Durée en minutes" name="qpCustom" min="1" max="180" value="30" required disabled hidden></fieldset>
      </div>
      <div class="qp-submit"><button type="submit" class="plan-primary">${svg('plus',18)}Ajouter au planning</button>
        <output aria-live="polite">${endLabel(start,25)}</output>
        <button type="button" data-task-new data-task-date="${esc(day)}">Plus d’options</button>
      </div>
    </form>`;
  }

  function endLabel(start, duration) {
    return 'Fin prévue à ' + timeLabel(start + duration) + (start + duration >= 1440 ? ' demain' : '');
  }
  function values(form) {
    const f = form.elements;
    return {time:f.qpTime.value, minutes:Number(f.qpLength.value || 0) || Number(f.qpCustom.value),
      subject:state.subjects.find(s => String(s.id) === f.qpSubject.value)};
  }
  document.addEventListener('input', event => {
    const form = event.target.closest('form[data-quick-day]');
    if (!form) return;
    const f = form.elements, custom = f.qpLength.value === '0';
    f.qpCustom.hidden = f.qpCustom.disabled = !custom;
    const {time, minutes} = values(form);
    form.querySelector('output').textContent = form.checkValidity() ? endLabel(toMinutes(time),minutes) : '';
  });
  document.addEventListener('click', event => {
    const more = event.target.closest('.qp-more');
    if (more) {
      const list = more.form.querySelector('.qp-list');
      const expanded = list.classList.toggle('expanded');
      more.setAttribute('aria-expanded', String(expanded));
      more.textContent = expanded ? 'Réduire ↑' : 'Voir les ' + more.dataset.total + ' matières ↓';
      if (!expanded) {
        const picked = list.querySelector(':checked').closest('label');
        if (picked.matches(':nth-child(n+5)')) list.prepend(picked);
      }
    }
    const open = event.target.closest('[data-qp-open]');
    if (open) {
      const id = open.dataset.qpOpen;
      navigate('subjects');
      const tile = Array.from(document.querySelectorAll('#page [data-open-learning-subject]')).find(b => b.dataset.openLearningSubject === id);
      tile?.click();
    }
  });
  document.addEventListener('submit', event => {
    const form = event.target;
    if (!form.matches('form[data-quick-day]')) return;
    event.preventDefault();
    if (!form.isConnected || currentPage !== 'overview' || !form.reportValidity()) return;
    const day = form.dataset.quickDay, {time,minutes,subject} = values(form);
    if (day !== selectedDay || day < todayISO() || !subject || itemsOn(day).length) {
      render(); showToast('Planning actualisé. Vérifie le jour et la matière.'); return;
    }
    state.tasks.push({id:uid('t'),title:'Révision · '+subject.name,subject:subject.name,
      date:day,time,minutes,priority:'medium',done:false});
    save();
    render();
    showToast('Séance ajoutée à ton planning.');
    document.querySelector('.plan-entry .plan-body')?.focus({preventScroll:true});
  });

  function dayCard(day) {
    const items = itemsOn(day);
    const title = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }).format(dateFromISO(day)).replace(/^./, c => c.toUpperCase());
    const past = day < todayISO();
    const body = items.length
      ? `<ol class="plan-timeline">${items.map(item => entry(item, day)).join('')}</ol>`
      : !past && state.subjects?.length ? quickPlan(day) : `<div class="plan-empty">
          <span class="plan-empty-icon">${svg('calendar', 26)}</span>
          <h3>${past ? 'Rien n’était prévu ce jour-là.' : day === todayISO() ? 'Quelle matière veux-tu réviser ?' : 'Rien de prévu pour l’instant.'}</h3>
          <p>${past ? 'Choisis un autre jour de la semaine.' : 'Choisis un créneau pour ta première séance. Elle apparaîtra ici dans ton planning.'}</p>
          ${past ? '' : `<div class="plan-empty-actions"><button type="button" class="plan-primary" data-task-new data-task-date="${day}">${svg('plus', 18)}Planifier une séance</button><button type="button" class="plan-secondary" data-new-event>Ajouter un rendez-vous</button></div>`}
        </div>`;
    return `<section class="plan-card plan-day-card" aria-labelledby="planDayTitle">
      <div class="plan-day-head"><h2 id="planDayTitle">${esc(title)}</h2><span>${items.length ? plural(items.length, 'séance') : ''}</span>${items.length && !past ? `<button type="button" class="plan-add" data-task-new data-task-date="${day}" aria-label="Planifier une séance ce jour" title="Planifier une séance">${svg('plus', 18)}</button>` : ''}</div>
      ${body}
    </section>`;
  }

  /* ---- Progress by subject ------------------------------------------------------------ */
  function progressCard() {
    const subjects = state.subjects || [];
    const rows = subjects.slice(0, 3).map(subject => {
      const value = subjectMastery(subject);
      const {icon, tone} = subjectStyle(subject.name);
      if (!value) return `<button type="button" class="home-progress-row qp-first tone-${tone}" data-qp-open="${esc(subject.id)}">
        <span class="qp-symbol">${svg(icon,17)}</span><span>${esc(subject.name)}</span><span>Commencer ${svg('arrow',14)}</span></button>`;
      return `<div class="home-progress-row tone-${subjectStyle(subject.name).tone}"><span class="home-progress-name" title="${esc(subject.name)}">${esc(subject.name)}</span><span class="home-bar" role="progressbar" aria-label="Progression en ${esc(subject.name)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${value}"><i style="width:${value}%"></i></span><span class="home-progress-value">${value} %</span></div>`;
    }).join('');
    const body = subjects.length
      ? `<div class="home-progress-list">${rows}</div>`
      : `<p class="home-empty">Ajoute une matière pour suivre ta progression.</p><button type="button" class="home-link" data-go="subjects">+ Ajouter une matière</button>`;
    return `<section class="plan-card home-progress" aria-labelledby="homeProgressTitle">
      <div class="home-card-head"><h2 id="homeProgressTitle"><button type="button" class="home-card-title" data-go="progress">Progression</button></h2>${subjects.length ? `<button type="button" class="home-link home-muted-link" data-go="subjects">${plural(subjects.length, 'matière')}</button>` : ''}</div>
      ${body}
    </section>`;
  }

  /* ---- Days left before the concours the student follows ------------------------------ */
  /* Estimates are the first day of the 2026 written exams, reused each year until the student
     sets the official date. The card shows up to MAX_SHOWN concours: names and days left only. */
  const MAX_SHOWN = 4;
  const EXAMS = [
    { id: 'CNC', name: 'CNC', month: CNC_ESTIMATE.month, day: CNC_ESTIMATE.day },
    { id: 'CNAEM', name: 'CNAEM', month: 5, day: 11 },
    { id: 'X', name: 'X-ENS', label: 'X-ENS (Polytechnique)', month: 4, day: 13 },
    { id: 'MINES', name: 'Mines-Ponts', month: 4, day: 27 },
    { id: 'CENTRALE', name: 'Centrale-Supélec', month: 5, day: 4 },
    { id: 'CCINP', name: 'CCINP', label: 'CCINP (ex-CCP)', month: 4, day: 20 },
    { id: 'E3A', name: 'e3a-Polytech', month: 4, day: 21 }
  ];
  const examById = id => EXAMS.find(exam => exam.id === id);
  const ISO = /^\d{4}-\d{2}-\d{2}$/;

  function examSettings() {
    const saved = state.examCountdown && typeof state.examCountdown === 'object' ? state.examCountdown : {};
    let follow = Array.isArray(saved.follow) ? saved.follow.filter(examById).slice(0, MAX_SHOWN) : [];
    if (!follow.length) {
      const track = window.PrepagoCurriculum?.normalizeTrack?.(window.PrepagoAccount?.profile?.filiere);
      follow = [track === 'ECS' || track === 'ECT' ? 'CNAEM' : 'CNC'];
    }
    const dates = { ...(saved.dates && typeof saved.dates === 'object' ? saved.dates : {}) };
    if (!dates.CNC && ISO.test(String(state.cncExamDate || ''))) dates.CNC = state.cncExamDate;
    return { follow, dates };
  }

  function examDate(exam, dates) {
    const today = dateFromISO(todayISO());
    const saved = String(dates[exam.id] || '');
    if (ISO.test(saved) && (dateFromISO(saved) - today) / 86400000 >= -7) return saved;
    let year = today.getFullYear();
    const pad = value => String(value).padStart(2, '0');
    const estimate = () => `${year}-${pad(exam.month)}-${pad(exam.day)}`;
    if ((dateFromISO(estimate()) - today) / 86400000 < -7) year += 1;
    return estimate();
  }

  function cncCard() {
    const { follow, dates } = examSettings();
    const items = follow.map(id => ({ exam: examById(id), iso: examDate(examById(id), dates) }))
      .sort((x, y) => x.iso.localeCompare(y.iso));
    const tiles = items.map(({ exam, iso }) => {
      const days = Math.round((dateFromISO(iso) - dateFromISO(todayISO())) / 86400000);
      const count = days > 0 ? `J-${days}` : days === 0 ? 'Jour J' : `J+${-days}`;
      const spoken = days > 0 ? `${exam.name} : ${plural(days, 'jour')} avant les écrits` : days === 0 ? `${exam.name} : les écrits commencent aujourd’hui` : `${exam.name} : écrits commencés depuis ${plural(-days, 'jour')}`;
      return `<div class="home-exam" aria-label="${esc(spoken)}"><span class="home-exam-name" aria-hidden="true" title="${esc(exam.name)}">${esc(/^centrale[-– ]sup[eé]lec$/i.test(exam.name) ? 'Centrale' : exam.name)}</span><strong class="home-exam-count" aria-hidden="true">${count}</strong></div>`;
    }).join('');
    return `<section class="plan-card home-cnc" aria-labelledby="homeCncTitle">
      <div class="home-card-head"><h2 id="homeCncTitle">Compte à rebours</h2><button type="button" class="home-exam-settings" data-home-cnc-date aria-label="Gérer mes concours" title="Gérer mes concours">${svg('trophy', 20)}</button></div>
      <div class="home-exams" data-count="${items.length}">${tiles}</div>
    </section>`;
  }

  function editCncDate() {
    const { follow, dates } = examSettings();
    const rows = EXAMS.map(exam => {
      const followed = follow.includes(exam.id);
      const saved = ISO.test(String(dates[exam.id] || '')) ? dates[exam.id] : '';
      return `<div class="home-exam-row">
        <label><input type="checkbox" name="follow_${exam.id}" data-home-exam-follow ${followed ? 'checked' : ''}> ${esc(exam.label || exam.name)}</label>
        <input type="date" name="date_${exam.id}" value="${esc(saved)}" aria-label="Premier jour des écrits · ${esc(exam.name)}">
      </div>`;
    }).join('');
    openModal('Mes concours',
      `<p class="helper">Choisis jusqu’à ${MAX_SHOWN} concours à afficher. Sans date, le compte à rebours vise une date estimée.</p><div class="home-exam-list">${rows}</div>`,
      data => {
        const picked = EXAMS.filter(exam => data[`follow_${exam.id}`]).map(exam => exam.id).slice(0, MAX_SHOWN);
        const next = {};
        EXAMS.forEach(exam => { const value = String(data[`date_${exam.id}`] || ''); if (ISO.test(value)) next[exam.id] = value; });
        state.examCountdown = { follow: picked.length ? picked : follow, dates: next };
        if (next.CNC) state.cncExamDate = next.CNC; else delete state.cncExamDate;
      });
    limitFollowed();
  }

  /* Once MAX_SHOWN concours are ticked, the others are disabled until one is unticked. */
  function limitFollowed() {
    const boxes = [...document.querySelectorAll('#modalForm [data-home-exam-follow]')];
    const full = boxes.filter(box => box.checked).length >= MAX_SHOWN;
    boxes.forEach(box => { box.disabled = full && !box.checked; });
  }
  document.addEventListener('change', event => { if (event.target.matches?.('[data-home-exam-follow]')) limitFollowed(); });

  /* ---- Page --------------------------------------------------------------------------- */
  renderOverview = function () {
    const today = todayISO();
    if (!selectedDay) selectedDay = today;
    const month = new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric' }).format(dateFromISO(selectedDay)).replace(/^./, c => c.toUpperCase());
    document.querySelector('#page').innerHTML = `<div class="home plan">
      <div class="home-screen">
        <header class="plan-header">
          <div><h1 class="home-title">Mon planning</h1><p class="plan-sub"><span>${esc(month)}</span><i aria-hidden="true">/</i><span>Semaine ${weekNumber(selectedDay)}</span>${selectedDay !== today ? `<button type="button" class="plan-today" data-plan-day="${today}">Aujourd’hui</button>` : ''}</p></div>
        </header>
        <div class="plan-grid">
          <div class="plan-main">${weekStrip(selectedDay)}${dayCard(selectedDay)}</div>
          <aside class="plan-side" aria-label="Widgets">${hero()}${progressCard()}${cncCard()}</aside>
        </div>
      </div>
      <div class="home-extra"></div>
    </div>`;
    shell();
  };

  /* ---- Compact sidebar: icon order, Lucide icons, AI features shown as "Bientôt" ------- */
  const ORDER = ['overview', 'subjects', 'cnc', 'tasks', 'calendar', 'focus', 'progress', 'projects', 'epreuve', 'ai', 'colle'];
  const SOON = ['ai', 'colle'];
  function shell() {
    document.querySelectorAll('#mainNav .nav-item').forEach(item => {
      const page = item.dataset.page;
      item.style.order = String(ORDER.indexOf(page) + 1 || ORDER.length + 1);
      if (SOON.includes(page)) { item.setAttribute('aria-disabled', 'true'); item.classList.add('is-soon'); if (!/bientôt/i.test(item.title)) item.title = `${item.title || page} · bientôt disponible`; }
    });
    document.querySelectorAll('.studio-profile-menu [data-go="ai"], .studio-more [data-go="ai"], .studio-more [data-go="colle"]').forEach(item => { item.setAttribute('aria-disabled', 'true'); item.classList.add('is-soon'); });
  }
  /* AI features are not open yet: their entries stay visible but do nothing. */
  document.addEventListener('click', event => {
    const soon = event.target.closest?.('[aria-disabled="true"].is-soon');
    if (!soon) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    showToast('Bientôt disponible');
  }, true);
  setTimeout(shell, 0);

  document.addEventListener('click', event => {
    const day = event.target.closest('[data-plan-day]');
    const shift = event.target.closest('[data-plan-shift]');
    if (!day && !shift) return;
    selectedDay = day ? day.dataset.planDay : shiftISO(selectedDay || todayISO(), Number(shift.dataset.planShift));
    if (currentPage === 'overview') {
      renderOverview();
      const target = document.querySelector(day ? `[data-plan-day="${selectedDay}"]` : `[data-plan-shift="${shift.dataset.planShift}"]`);
      target?.focus({ preventScroll: true });
    }
  });

  /* The account name can arrive after the first paint; keep the level line in step. */
  const baseSidebar = updateSidebar;
  updateSidebar = function (...args) {
    const result = baseSidebar(...args);
    const xp = document.querySelector('#sideXp');
    if (xp) xp.textContent = `${Number(state.xp) || 0} XP`;
    return result;
  };

  document.addEventListener('click', event => {
    if (event.target.closest('[data-home-cnc-date]')) { editCncDate(); return; }
    const button = event.target.closest('[data-home-start]');
    if (!button) return;
    const kind = button.dataset.homeStart;
    if (kind === 'retry') {
      if (window.PrepagoFocus) window.PrepagoFocus.retry();
      else location.reload();
      return;
    }
    if (kind === 'resume' || kind === 'free') { navigate('focus'); return; }
    if (kind === 'chapter') {
      const subject = state.subjects.find(item => item.id === button.dataset.subject);
      const chapter = subject?.chapters.find(item => item.id === button.dataset.chapter);
      if (!chapter) { navigate('focus'); return; }
      state.lastStudy = { subject: subject.id, chapter: chapter.id };
      save();
      prepareFocus({ subject: subject.name, chapterId: chapter.id, title: button.dataset.goal || chapter.name, minutes: workMinutes() });
    } else if (kind === 'task') {
      const task = state.tasks.find(item => item.id === button.dataset.taskId);
      if (!task) { navigate('focus'); return; }
      prepareFocus(task);
    }
    /* The focus page is now open with this objective filled in: start the timer. */
    if (currentPage === 'focus') document.querySelector('[data-fc-action="start"]')?.click();
  });

  /* Remaining time of a running session, once a second, without redrawing the page. */
  setInterval(() => {
    if (currentPage !== 'overview' || document.hidden) return;
    const ring = document.querySelector('.home-ring[data-home-live]');
    if (!ring) return;
    const duration = Number(ring.dataset.homeLive) || 1;
    const left = Math.max(0, liveSecondsLeft());
    ring.querySelector('strong').textContent = clock(left);
    ring.setAttribute('aria-label', `Temps restant : ${clock(left)}`);
    ring.querySelector('.home-ring-value').setAttribute('stroke-dashoffset', (RING * (1 - Math.min(1, left / duration))).toFixed(2));
  }, 1000);

  if (currentPage === 'overview' && document.querySelector('#page')?.children.length) render();
})();


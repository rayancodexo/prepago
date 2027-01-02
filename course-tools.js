(() => {
  'use strict';

  function node(parent, tag, text = '', cls = '') {
    const el = document.createElement(tag);
    el.className = cls;
    el.textContent = text;
    parent.append(el);
    return el;
  }
  function button(parent, label, action, cls) {
    const b = node(parent, 'button', label, cls);
    b.type = 'button';
    b.onclick = action;
    return b;
  }
  function plain(el) {
    if (!el) return '';
    const copy = el.cloneNode(true);
    copy.querySelectorAll('.katex').forEach(eq => eq.replaceWith('\\(' + (eq.querySelector('annotation')?.textContent || eq.textContent) + '\\)'));
    copy.querySelectorAll('button, .volt-exercise, details, svg, textarea').forEach(n => n.remove());
    copy.querySelectorAll('p,li,h2,h3').forEach(n => n.after('\n'));
    return copy.textContent.trim();
  }

  window.PrepagoCourseTools = ({root, slug, chapter, typeset, user}) => {
    const main = root.querySelector('.co-main');
    const sections = [...main.querySelectorAll('section[data-title]')];
    const names = {volt:'Volt', notes:'Notes', favorites:'Favoris', quiz:'Quiz', tips:'Astuces'};
    const paths = {
      volt:'M14 2 4 14h7l-1 8 10-12h-7z',
      notes:'M12 5H4v16h16v-8M17 3l4 4-10 10H7v-4z',
      favorites:'M5 3h14v18l-7-5-7 5z',
      quiz:'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M9 9a3 3 0 1 1 4 3q-1 0-1 2m0 3v.1',
      tips:'M9 17q0-2-2-4a7 7 0 1 1 10 0q-2 2-2 4zM10 21h4'
    };
    const panel = node(root.querySelector('.co-wrap'), 'aside', '', 'ct-panel');
    panel.setAttribute('aria-label', 'Mes outils');
    const head = node(panel,'div','','ct-head');
    node(head,'strong','Mes outils');
    let sorting = false;
    const sort = button(head,'⚙', () => { sorting = !sorting; render(); }, 'ct-sort');
    sort.title = 'Réorganiser les outils';
    sort.setAttribute('aria-label',sort.title);
    const toggle = button(head,'›', () => { state.closed = !state.closed; render(); }, 'ct-toggle');
    const tabs = node(panel,'div','','ct-tabs');
    const selection = node(panel,'div','','ct-selection');
    selection.hidden = true;
    const content = node(panel,'div','','ct-content');
    const status = node(panel,'small','','ct-status');
    status.setAttribute('role','status');
    const key = 'prepago.tools.v1:' + JSON.stringify([user,chapter,slug]);
    const state = {tab:'tips',order:Object.keys(names),notes:[],favorites:[],threads:[],quiz:0};
    try {
      const saved = JSON.parse(localStorage.getItem(key));
      if (saved && Object.hasOwn(names,saved.tab) && saved.order.slice().sort().join() === Object.keys(names).sort().join()
          && ['favorites','threads','notes'].every(k => Array.isArray(saved[k]))) Object.assign(state,saved);
    } catch {}
    function save() {
      try {
        localStorage.setItem(key,JSON.stringify(state));
        status.textContent = ['notes','favorites','volt'].includes(state.tab) ? 'Enregistré sur cet appareil' : '';
      } catch { status.textContent = 'Sauvegarde locale indisponible.'; }
    }
    function open(tab) {
      state.tab = tab;
      state.closed = sorting = false;
      render();
    }
    const row = parent => node(parent,'div','','ct-row');
    function math(parent, text, cls) {
      const p = node(parent,'p',text,cls);
      typeset(p);
      return p;
    }
    function active() {
      return Number(root.querySelector('.co-toc [aria-current=true]')?.dataset.courseJump || 0);
    }
    function jump(i) {
      root.querySelector('.co-step[data-course-part="course"]')?.click();
      root.querySelector('.co-toc [data-course-jump="'+i+'"]')?.click();
    }
    function editor(parent, item, field, label, rows) {
      const input = node(parent,'textarea');
      input.value = item[field] || '';
      input.placeholder = label;
      input.setAttribute('aria-label',label);
      input.rows = rows;
      input.oninput = () => { item[field] = input.value; save(); };
      return input;
    }
    function controls(parent, list, item) {
      const actions = row(parent);
      button(actions,item.pin ? 'Désépingler' : 'Épingler',() => {
        item.pin = !item.pin;
        list.sort((a,b) => Number(!!b.pin) - Number(!!a.pin));
        render();
      });
      button(actions,'Supprimer', () => {
        if (!confirm('Supprimer définitivement cet élément ?')) return;
        list.splice(list.indexOf(item),1);
        render();
      });
    }
    function add(tab, text = '', index = active()) {
      const item = {text,index};
      if (tab === 'volt') {
        Object.assign(item,{id:crypto.randomUUID(),messages:[]});
        state.thread = item.id;

      }
      const list = tab === 'volt' ? state.threads : state[tab];
      const pos = list.findIndex(entry => !entry.pin);
      list.splice(pos < 0 ? list.length : pos,0,item);
      open(tab);
      const inputs = content.querySelectorAll('textarea');
      inputs[tab === 'notes' ? list.indexOf(item) : 0]?.focus();
    }
    function savedItems() {
      const notes = state.tab === 'notes', list = state[state.tab];
      node(content,'h3',notes ? 'Mes notes' : 'Mes favoris');
      if (notes) button(content,'＋ Ajouter une note',() => add('notes'),'ct-primary');
      else if (sections.length) button(content,'＋ Section actuelle',() => add('favorites',sections[active()].dataset.title),'ct-primary');
      if (!list.length) node(content,'p','Sélectionne un passage du cours pour le garder ici.','ct-muted');
      list.forEach(item => {
        const card = node(content,'div','','ct-card');
        if (sections[item.index]) button(card,sections[item.index].dataset.title,() => jump(item.index));
        if (notes) editor(card,item,'text','Écris ta note…',5);
        else if (item.text !== sections[item.index]?.dataset.title) math(card,item.text);
        controls(card,list,item);
      });
    }
    function tips() {
      const intro = node(content,'div','','ct-card');
      node(intro,'div','','ct-volt');
      node(intro,'h3','Un indice ?');
      node(intro,'p','Sélectionne un passage du cours pour en parler avec Volt.');
      button(intro,'Demander à Volt →',() => open('volt'),'ct-primary');
      const tip = window.PrepagoMathsTips?.[slug]?.[0];
      const trap = sections[active()]?.querySelector('b.is-trap')?.parentElement;
      if (tip) { node(content,'h3','À retenir'); math(content,tip); }
      if (trap) { node(content,'h3','Piège à éviter'); math(content,plain(trap).replace(/^Piège\s*/,'')); }
      if (!tip && !trap) math(content,plain(main.querySelector('[data-course-lead]')));
      button(content,'＋ Ajouter une note',() => add('notes'));
    }
    function quiz() {
      const cards = [...main.querySelectorAll('[data-course-panel="summary"] .co-formula')]
        .filter(b => b.previousElementSibling?.querySelector('b'));
      if (cards.length) {
        const i = state.quiz % cards.length;
        const card = cards[i];
        node(content,'h3','Mini-quiz');
        node(content,'small','Rappel de cours · '+(i+1)+' / '+cards.length);
        node(content,'p','Retrouve la formule de mémoire, puis vérifie ta réponse.');
        const box = node(content,'div','','ct-card ct-flash');
        math(box,plain(card.previousElementSibling.querySelector('b')));
        const clue = card.previousElementSibling.querySelector('small');
        if (clue) math(box,plain(clue),'ct-muted');
        const reveal = button(box,'Voir la réponse',()=>{
          reveal.hidden = true;
          math(box,plain(card));
          button(content,'Question suivante →',()=>{state.quiz=(i+1)%cards.length;render();},'ct-primary');
        });
        return;
      }
      const pool = sections.filter(s => s.querySelector('p'));
      node(content,'h3','Mini-quiz');
      if (!pool.length) return node(content,'p','Aucun extrait disponible pour ce cours.');
      const i = state.quiz % pool.length, correct = pool[i];
      node(content,'small',(i + 1)+' / '+pool.length);
      node(content,'p','À quelle section appartient cet extrait ?');
      math(content,plain(correct.querySelector('p')),'ct-card');
      const options = [correct, ...pool.filter(s=>s!==correct).sort(()=>Math.random()-.5).slice(0,2)];
      const choices = node(content,'div');
      const result = node(content,'p');
      result.setAttribute('role','status');
      options.sort(()=>Math.random()-.5).forEach(section => button(choices,section.dataset.title,() => {
        if (section !== correct) { result.textContent = 'Essaie encore.'; return; }
        result.textContent = 'Exact !';
        choices.querySelectorAll('button').forEach(b=>b.disabled=true);
        button(content,'Revoir la section',()=>jump(sections.indexOf(correct)));
        button(content,'Question suivante →',()=>{ state.quiz = (i+1)%pool.length; render(); },'ct-primary');
      }));
    }

    const pending = new Set();
    async function ask(thread) {
      const q = thread.draft?.trim();
      if (!q || pending.has(thread)) return;
      const tutor = window.PrepagoAILive;
      const info = tutor?.info();
      if (!window.PrepagoAICore?.hasWorkspaceAccess(window.PrepagoAccount)) {
        status.textContent = 'Les questions personnalisées sont réservées à Prépa + IA.';
        return;
      }
      if (!info?.enabled || info.remaining === 0) {
        status.textContent = info?.remaining === 0 ? 'Limite quotidienne atteinte.' : 'Volt est indisponible pour le moment.';
        return;
      }
      const [,level,subject] = chapter.split(':');
      const context = thread.text || plain(sections[thread.index]);
      const history = thread.messages.slice(-4).map(m => (m.bot ? 'Volt : ' : 'Élève : ') + m.text).join('\n');
      const question = ['Aide par un court indice sans donner la solution. Utilise \\( et \\) pour les formules.',
        'Extrait : '+context.slice(0,1800),history.slice(-1400),'Question : '+q].join('\n');
      pending.add(thread);
      render();
      let error;
      try {
        const result = await tutor.ask({mode:'hint', level, subject, chapter, question});
        thread.messages.push({text:q},{bot:true,text:result.answer});
        thread.draft = '';
      } catch (e) { error = e.message; }
      pending.delete(thread);
      if (!panel.isConnected || !state.threads.includes(thread)) return;
      if (state.tab === 'volt' && thread.id === state.thread) {
        render();
        if (error) status.textContent = error;
      } else save();
    }
    function volt() {
      node(content,'h3','Conversations');
      button(content,'＋ Nouvelle conversation',()=>add('volt'));
      const thread = state.threads.find(t=>t.id===state.thread) || state.threads[0];
      if (!thread) return node(content,'p','Sélectionne un extrait ou commence une conversation sur ce cours.','ct-muted');
      state.thread = thread.id;
      const select = node(content,'select');
      select.setAttribute('aria-label','Conversations du chapitre');
      state.threads.forEach((t,i) => {
        const label = t.messages[0]?.text || t.text || t.draft || 'Conversation '+(state.threads.length-i);
        node(select,'option',(t.pin?'★ ':'')+label.slice(0,42)).value = t.id;
      });
      select.value = thread.id;
      select.onchange = () => { state.thread = select.value; render(); };
      controls(content,state.threads,thread);
      const feed = node(content,'div','','ct-feed');
      if (thread.text) math(feed,thread.text,'ct-card');
      else node(feed,'small',sections[thread.index]?.dataset.title || main.querySelector('h1').textContent);
      thread.messages.forEach(m=>math(feed,m.text,m.bot?'ct-bot':'ct-me'));
      feed.scrollTop = feed.scrollHeight;
      const draft = editor(content,thread,'draft','Ta question à Volt…',3);
      draft.maxLength = 1200;
      draft.disabled = pending.has(thread);
      button(content,draft.disabled?'Volt réfléchit…':'Envoyer à Volt',()=>ask(thread),'ct-primary').disabled = draft.disabled;
    }
    function render() {
      root.classList.toggle('ct-closed',!!state.closed);
      toggle.textContent = state.closed?'‹':'›';
      toggle.title = state.closed?'Afficher mes outils':'Réduire mes outils';
      toggle.setAttribute('aria-label',toggle.title);
      toggle.setAttribute('aria-expanded',String(!state.closed));
      sort.setAttribute('aria-pressed',String(sorting));
      tabs.replaceChildren();
      content.replaceChildren();
      if (sorting) node(content,'h3','Ordre des outils');
      state.order.forEach((tab,i) => {
        const b = button(tabs,'',()=>open(tab));
        b.dataset.tab = tab;
        b.setAttribute('aria-pressed',String(!sorting && state.tab===tab));
        b.title = names[tab];
        b.innerHTML = '<svg width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[tab]+'"/></svg>';
        node(b,'span',names[tab]);
        if (!sorting) return;
        const controls = row(content);
        node(controls,'strong',names[tab]);
        for (const dir of [-1,1]) {
          const arrow = button(controls,dir===1?'↓':'↑',()=>{
            state.order.splice(i,1);
            state.order.splice(i+dir,0,tab);
            render();
          });
          arrow.disabled = !state.order[i+dir];
          arrow.setAttribute('aria-label',(dir===1?'Descendre ':'Monter ')+names[tab]);
        }
      });
      if (sorting) button(content,'Terminé',()=>{sorting=false;render();},'ct-primary');
      else ({tips,notes:savedItems,favorites:savedItems,quiz,volt})[state.tab]();
      save();
    }

    function selected() {
      const range = getSelection();
      const text = range && main.contains(range.anchorNode) && main.contains(range.focusNode) && range.toString().trim();
      selection.hidden = !text;
      selection.replaceChildren();
      if (!text) return;
      const section = range.anchorNode.parentElement?.closest('section[data-title]');
      const index = section ? sections.indexOf(section) : active();
      for (const tab of ['notes','favorites','volt']) {
        button(selection,names[tab],()=>{
          selection.hidden = true;
          add(tab,text,index);
        });
      }
    }
    // Replace handlers when navigating between pieces of the same course.
    root.oncoursemark = () => {
      if (state.tab === 'tips' && !sorting && !state.closed) {
        content.replaceChildren();
        tips();
      }
    };
    main.onmouseup = selected;
    main.onkeyup = selected;
    root.classList.add('ct-ready');
    render();
  };
})();

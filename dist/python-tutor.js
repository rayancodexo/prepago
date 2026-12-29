import { run, dispose } from './python-runner.js?v=1';

const escape = s => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const prose = s => escape(s).replace(/`([^`]+)`/g, '<code>$1</code>');
const paragraphs = lines => lines.map(line => `<p>${prose(line)}</p>`).join('');

export async function mount(root, url) {
  const data = await (await fetch(url)).json();
  if (!root.isConnected) return;
  const observer = new MutationObserver(() => {
    if (root.isConnected) return;
    observer.disconnect();
    dispose();
  });
  observer.observe(root.parentNode, { childList: true });
  const groups = [data.parts, data.easy, data.medium, data.hard, data.cnc].filter(items => items?.length);
  const labels = ['Cours', 'Facile', 'Moyen', 'Difficile', 'CNC'];
  const key = activeStorageKey + ':python:' + url.split('?')[0];
  let memory = {}, started = false;
  try { memory = JSON.parse(localStorage.getItem(key)) || {}; } catch {}
  const bar = root.querySelector('.co-steps');
  const wrap = root.querySelector('.co-wrap');
  bar.innerHTML = groups.map((_, i) => `<button class="co-step">${labels[i]}</button>`).join('');
  wrap.innerHTML = `<link rel="stylesheet" href="/python-tutor.css?v=1">
    <div class="py-picker"><select class="py-select" aria-label="Choisir une partie"></select></div><nav class="co-toc" aria-label="Plan du chapitre"></nav>
    <main class="co-main py-main"><header><h1 tabindex="-1">${escape(data.title)}</h1>
    <p data-course-lead>${prose(data.lead)}</p><p class="py-warning" hidden>Ce navigateur ne peut pas enregistrer ton travail.</p></header>
    <div class="co-body"></div></main>`;
  const picker = wrap.querySelector('select'), nav = wrap.querySelector('nav'), body = wrap.querySelector('.co-body');
  function save() {
    try { localStorage.setItem(key, JSON.stringify(memory)); }
    catch { wrap.querySelector('.py-warning').hidden = false; }
  }
  function show(group, index) {
    const items = groups[group], item = items[index], id = `${group}-${index}`;
    const state = memory[id] ||= { answers: [] };
    memory.current = [group, index];
    save();
    Array.from(bar.children).forEach((button, i) => {
      button.setAttribute('aria-pressed', i === group);
      button.onclick = () => show(i, 0);
    });
    wrap.querySelector('[data-course-lead]').hidden = group !== 0 || index !== 0;
    picker.onchange = () => show(group, Number(picker.value));
    function plan() {
      picker.replaceChildren();
      nav.innerHTML = `<strong>${group ? labels[group] : 'Dans ce cours'}</strong>`;
      items.forEach((entry, i) => {
        const button = document.createElement('button');
        const saved = memory[`${group}-${i}`];
        const done = saved?.passed && (!entry.quiz || entry.quiz.every((q,j) => saved.answers[j] === q.correct));
        button.textContent = `${done ? '✓' : i+1 + '.'} ${entry.title}`;
        button.onclick = () => show(group, i);
        if (index === i) button.setAttribute('aria-current', 'step');
        nav.append(button);
        picker.add(new Option(button.textContent, i, false, i === index));
      });
    }
    plan();
    body.replaceChildren();
    function add(html) { body.insertAdjacentHTML('beforeend', html); return body.lastElementChild; }
    add(`<small class="py-label">${labels[group]} · ${index+1} / ${items.length}</small><h2>${escape(item.title)}</h2>`);
    function editor(initial, task) {
      const slot = task ? 'code' : 'example';
      const box = add(`<div class="py-box"><textarea aria-label="${task ? 'Ton code' : 'Exemple Python'}" spellcheck="false" autocorrect="off" autocapitalize="off" rows="${Math.min(14, initial.split('\n').length+1)}"></textarea>
        <div class="py-actions"><button class="in-primary">Exécuter</button>
        ${task ? '<button>Vérifier</button><button>Indice</button><button>Voir la correction</button>' : ''}
        <button>Réinitialiser</button></div><pre role="status"></pre><div class="py-help"></div></div>`);
      const code = box.querySelector('textarea'), output = box.querySelector('pre'), help = box.lastElementChild;
      const buttons = box.querySelectorAll('button');
      code.value = state[slot] ?? initial;
      if (task && state.passed) output.textContent = 'Tests réussis ✓';
      code.oninput = () => {
        state[slot] = code.value;
        output.textContent = '';
        if (task && state.passed) { state.passed = false; plan(); }
        save();
      };
      code.onkeydown = e => {
        if (e.key !== 'Enter' || e.isComposing) return;
        const line = code.value.slice(0, code.selectionStart).split('\n').pop();
        const indent = line.match(/^ */)[0] + (line.trimEnd().endsWith(':') ? '    ' : '');
        if (!indent) return;
        e.preventDefault();
        code.setRangeText('\n' + indent, code.selectionStart, code.selectionEnd, 'end');
        code.oninput();
      };
      async function execute(check) {
        if (check && !started) {
          output.textContent = 'Clique sur « Exécuter » pour charger Python. Ensuite, clique sur « Vérifier ».';
          return;
        }
        started = true;
        const source = code.value;
        buttons[0].disabled = true;
        if (task) buttons[1].disabled = true;
        output.className = '';
        const result = await run(source, check ? task : null, text => output.textContent = text);
        buttons[0].disabled = false;
        if (task) buttons[1].disabled = false;
        if (code.value !== source || !box.isConnected) return;
        output.textContent = result.text;
        output.className = result.ok ? 'py-good' : 'py-bad';
        if (check) { state.passed = result.ok; save(); plan(); }
      }
      buttons[0].onclick = () => execute(false);
      let hint = 0;
      if (task) {
        buttons[1].onclick = () => execute(true);
        buttons[2].onclick = () => {
          help.insertAdjacentHTML('beforeend', `<p><b>Indice ${hint+1}</b> · ${prose(task.hints[hint++])}</p>`);
          buttons[2].disabled = hint === task.hints.length;
        };
        buttons[3].onclick = () => {
          const visible = help.querySelector('details');
          if (visible) { visible.open = true; return; }
          help.insertAdjacentHTML('beforeend', `<details open><summary>Correction</summary>
            ${paragraphs(task.steps || [])}<pre>${escape(task.solution)}</pre></details>`);
        };
      }
      buttons[buttons.length-1].onclick = () => {
        code.value = initial;
        code.oninput();
        help.replaceChildren();
        hint = 0;
        if (task) buttons[2].disabled = false;
      };
    }
    if (item.quiz) {
      add(paragraphs(item.lesson));
      editor(item.example);
      add(`<p class="py-trap"><b>Erreur fréquente</b> · ${prose(item.mistake)}</p><h3>Teste tes connaissances</h3>`);
      item.quiz.forEach((q, j) => {
        const block = add(`<fieldset><legend>${j+1}. ${prose(q.question)}</legend>
          ${q.options.map(o => `<button>${prose(o.label)}</button>`).join('')}<p aria-live="polite"></p></fieldset>`);
        const choices = block.querySelectorAll('button');
        function select(i) {
          choices.forEach((btn,k) => btn.setAttribute('aria-pressed', i === k));
          const right = i === q.correct;
          block.lastElementChild.className = right ? 'py-good' : 'py-bad';
          block.lastElementChild.innerHTML = (right ? 'Bravo ! ' : 'Essaie encore. ') + prose(q.options[i].why);
        }
        choices.forEach((btn,i) => btn.onclick = () => { state.answers[j] = i; select(i); save(); plan(); });
        if (q.options[state.answers[j]]) select(state.answers[j]);
      });
      add(`<h3>À toi de coder · ${escape(item.practice.title)}</h3>`);
    }
    const task = item.practice || item;
    if (task.source) add(`<p><a href="${escape(task.url)}" target="_blank" rel="noopener">${escape(task.source)}</a></p>`);
    add(`<p>${prose(task.prompt)}</p>`);
    editor(task.starter, task);
    const next = index+1 < items.length ? [group,index+1] : [group+1,0];
    if (groups[next[0]]) add(`<button class="co-link">Suite · ${escape(groups[next[0]][next[1]].title)} →</button>`).onclick = () => show(...next);
    window.scrollTo({top:0,behavior:'instant'});
    wrap.querySelector('h1').focus({preventScroll:true});
  }
  const [g,i] = memory.current || [];
  if (groups[g]?.[i]) show(g,i);
  else show(0,0);
}

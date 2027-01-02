// Calculatrice scientifique : un bouton flottant dans l’espace de travail ouvre une calculatrice
// qui reste à côté du cours. Aucune donnée n’est envoyée : le mode et l’historique restent dans l’onglet.
(() => {
  'use strict';

  /* ---------- Calcul ---------- */

  const NORMALIZE = [
    [/sin⁻¹/g, 'asin'], [/cos⁻¹/g, 'acos'], [/tan⁻¹/g, 'atan'],
    [/×/g, '*'], [/÷/g, '/'], [/[−–]/g, '-'], [/π/g, 'pi'], [/√/g, 'sqrt'], [/∛/g, 'cbrt'],
    [/²/g, '^2'], [/³/g, '^3'], [/,/g, '.'], [/\s+/g, '']
  ];
  const FUNCTIONS = new Set(['sin', 'cos', 'tan', 'asin', 'acos', 'atan', 'sinh', 'cosh', 'tanh', 'ln', 'log', 'sqrt', 'cbrt', 'abs', 'exp']);

  function tokenize(source) {
    let text = String(source);
    NORMALIZE.forEach(([from, to]) => { text = text.replace(from, to); });
    const tokens = [];
    let i = 0;
    while (i < text.length) {
      const rest = text.slice(i);
      const number = /^(\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/.exec(rest);
      if (number) { tokens.push({type: 'num', value: parseFloat(number[0])}); i += number[0].length; continue; }
      const word = /^[a-zA-Z]+/.exec(rest);
      if (word) { splitWord(word[0]).forEach(t => tokens.push(t)); i += word[0].length; continue; }
      if ('+-*/^()!%'.includes(text[i])) { tokens.push({type: 'op', value: text[i]}); i++; continue; }
      throw new Error('Caractère inconnu : ' + text[i]);
    }
    return tokens;
  }

  // "pie" ou "sinpi" arrivent collés : on découpe en noms connus, du plus long au plus court.
  function splitWord(word) {
    const names = ['asin', 'acos', 'atan', 'sinh', 'cosh', 'tanh', 'sqrt', 'cbrt', 'sin', 'cos', 'tan', 'abs', 'exp', 'log', 'ans', 'ln', 'pi', 'e'];
    const out = [];
    let w = word.toLowerCase();
    while (w) {
      const name = names.find(n => w.startsWith(n));
      if (!name) throw new Error('Fonction inconnue : ' + word);
      out.push(FUNCTIONS.has(name) ? {type: 'fn', value: name} : {type: 'const', value: name});
      w = w.slice(name.length);
    }
    return out;
  }

  function gamma(x) {
    if (x < 0.5) return Math.PI / (Math.sin(Math.PI * x) * gamma(1 - x));
    const g = 7, c = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
    x -= 1;
    let a = c[0];
    const t = x + g + 0.5;
    for (let k = 1; k < g + 2; k++) a += c[k] / (x + k);
    return Math.sqrt(2 * Math.PI) * Math.pow(t, x + 0.5) * Math.exp(-t) * a;
  }

  function factorial(n) {
    if (n < 0 && Number.isInteger(n)) throw new Error('Factorielle d’un entier négatif');
    if (Number.isInteger(n)) { let r = 1; for (let k = 2; k <= n; k++) { r *= k; if (!isFinite(r)) break; } return r; }
    return gamma(n + 1);
  }

  // Évite 1,2e-16 pour sin(π) : un résultat trigonométrique très proche de 0 ou de ±1 est arrondi.
  const snap = v => Math.abs(v) < 1e-14 ? 0 : Math.abs(Math.abs(v) - 1) < 1e-14 ? Math.sign(v) : v;

  function applyFunction(name, x, degrees) {
    const toRad = degrees ? Math.PI / 180 : 1;
    const fromRad = degrees ? 180 / Math.PI : 1;
    switch (name) {
      case 'sin': return snap(Math.sin(x * toRad));
      case 'cos': return snap(Math.cos(x * toRad));
      case 'tan': {
        const c = snap(Math.cos(x * toRad));
        if (c === 0) throw new Error('tan n’est pas définie ici');
        return snap(Math.sin(x * toRad)) / c;
      }
      case 'asin': if (x < -1 || x > 1) throw new Error('sin⁻¹ demande une valeur entre −1 et 1'); return Math.asin(x) * fromRad;
      case 'acos': if (x < -1 || x > 1) throw new Error('cos⁻¹ demande une valeur entre −1 et 1'); return Math.acos(x) * fromRad;
      case 'atan': return Math.atan(x) * fromRad;
      case 'sinh': return Math.sinh(x);
      case 'cosh': return Math.cosh(x);
      case 'tanh': return Math.tanh(x);
      case 'ln': if (x <= 0) throw new Error('ln demande un nombre positif'); return Math.log(x);
      case 'log': if (x <= 0) throw new Error('log demande un nombre positif'); return Math.log10(x);
      case 'sqrt': if (x < 0) throw new Error('√ d’un nombre négatif'); return Math.sqrt(x);
      case 'cbrt': return Math.cbrt(x);
      case 'abs': return Math.abs(x);
      case 'exp': return Math.exp(x);
    }
    throw new Error('Fonction inconnue');
  }

  function evaluate(source, {degrees = true, ans = 0} = {}) {
    const tokens = tokenize(source);
    if (!tokens.length) throw new Error('Expression vide');
    let pos = 0;
    const peek = () => tokens[pos];
    const isOp = (t, v) => t && t.type === 'op' && t.value === v;
    const startsValue = t => t && (t.type === 'num' || t.type === 'const' || t.type === 'fn' || isOp(t, '('));

    function expression() {
      let v = term();
      while (isOp(peek(), '+') || isOp(peek(), '-')) {
        const op = tokens[pos++].value;
        const r = term();
        v = op === '+' ? v + r : v - r;
      }
      return v;
    }
    function term() {
      let v = unary();
      for (;;) {
        const t = peek();
        if (isOp(t, '*')) { pos++; v *= unary(); }
        else if (isOp(t, '/')) { pos++; const d = unary(); if (d === 0) throw new Error('Division par zéro'); v /= d; }
        else if (startsValue(t)) v *= unary(); // multiplication implicite : 2π, 3(4+1), 2sin(30)
        else return v;
      }
    }
    function unary() {
      if (isOp(peek(), '-')) { pos++; return -unary(); }
      if (isOp(peek(), '+')) { pos++; return unary(); }
      return power();
    }
    function power() {
      const base = postfix();
      if (isOp(peek(), '^')) { pos++; return Math.pow(base, unary()); }
      return base;
    }
    function postfix() {
      let v = primary();
      for (;;) {
        if (isOp(peek(), '!')) { pos++; v = factorial(v); }
        else if (isOp(peek(), '%')) { pos++; v /= 100; }
        else return v;
      }
    }
    function primary() {
      const t = tokens[pos++];
      if (!t) throw new Error('Expression incomplète');
      if (t.type === 'num') return t.value;
      if (t.type === 'const') return t.value === 'pi' ? Math.PI : t.value === 'e' ? Math.E : ans;
      if (t.type === 'fn') {
        // sin(30) ou sin 30 : l’argument est la puissance qui suit.
        return applyFunction(t.value, unary(), degrees);
      }
      if (isOp(t, '(')) {
        const v = expression();
        if (isOp(peek(), ')')) pos++; // une parenthèse oubliée à la fin est fermée toute seule
        else if (peek()) throw new Error('Parenthèse manquante');
        return v;
      }
      throw new Error('Expression incomplète');
    }

    const result = expression();
    if (pos < tokens.length) throw new Error(isOp(peek(), ')') ? 'Parenthèse en trop' : 'Expression mal écrite');
    if (Number.isNaN(result)) throw new Error('Résultat non défini');
    if (!isFinite(result)) throw new Error('Nombre trop grand');
    return result;
  }

  const SUPERSCRIPT = {'-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹'};

  // Affichage : 12 chiffres significatifs, puissances de 10 au-delà de 10¹² ou en dessous de 10⁻⁶.
  function format(value) {
    if (value === 0) return '0';
    const abs = Math.abs(value);
    if (abs >= 1e12 || abs < 1e-6) {
      const [mantissa, exponent] = value.toExponential(9).split('e');
      const m = String(parseFloat(mantissa));
      const exp = String(parseInt(exponent, 10)).replace(/[-0-9]/g, c => SUPERSCRIPT[c]);
      return `${m} × 10${exp}`;
    }
    return String(parseFloat(value.toPrecision(12)));
  }
  // Même nombre, écrit pour être retapé dans une expression.
  function plain(value) {
    const abs = Math.abs(value);
    if (value !== 0 && (abs >= 1e12 || abs < 1e-6)) return String(parseFloat(value.toExponential(11))).replace('e+', 'E').replace('e', 'E');
    return String(parseFloat(value.toPrecision(12)));
  }

  window.PrepagoCalc = Object.freeze({evaluate, format, plain, tokenize});

  /* ---------- Interface ---------- */

  if (typeof document === 'undefined' || !document.body) return;

  const STORE = 'prepago-calc';
  const saved = (() => { try { return JSON.parse(sessionStorage.getItem(STORE) || '{}'); } catch { return {}; } })();
  const state = {
    degrees: saved.degrees !== false,
    history: Array.isArray(saved.history) ? saved.history.slice(0, 8) : [],
    ans: typeof saved.ans === 'number' ? saved.ans : 0,
    second: false,
    justEvaluated: false
  };
  const persist = () => { try { sessionStorage.setItem(STORE, JSON.stringify({degrees: state.degrees, history: state.history, ans: state.ans})); } catch {} };

  const ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="2.5" width="14" height="19" rx="2.5"/><rect x="8" y="5.5" width="8" height="4" rx="1"/><path d="M8.5 13h.01M12 13h.01M15.5 13h.01M8.5 16.5h.01M12 16.5h.01M15.5 16.5v.01"/></svg>';

  // [libellé, texte inséré, classe, libellé en mode 2nde, texte inséré en mode 2nde]
  const KEYS = [
    ['2nde', '@second', 'fn'], ['π', 'π', 'fn'], ['e', 'e', 'fn'], ['Ans', 'Ans', 'fn'], ['AC', '@clear', 'danger'],
    ['sin', 'sin(', 'fn', 'sin⁻¹', 'sin⁻¹('], ['cos', 'cos(', 'fn', 'cos⁻¹', 'cos⁻¹('], ['tan', 'tan(', 'fn', 'tan⁻¹', 'tan⁻¹('], ['(', '(', 'fn'], [')', ')', 'fn'],
    ['ln', 'ln(', 'fn', 'eˣ', 'e^('], ['log', 'log(', 'fn', '10ˣ', '10^('], ['√', '√(', 'fn', '∛', '∛('], ['x²', '²', 'fn', 'x³', '³'], ['xʸ', '^', 'fn'],
    ['7', '7'], ['8', '8'], ['9', '9'], ['÷', '÷', 'op'], ['⌫', '@back', 'op'],
    ['4', '4'], ['5', '5'], ['6', '6'], ['×', '×', 'op'], ['n!', '!', 'op'],
    ['1', '1'], ['2', '2'], ['3', '3'], ['−', '−', 'op'], ['×10ˣ', 'E', 'op'],
    ['0', '0'], ['.', '.'], ['%', '%', 'op'], ['+', '+', 'op'], ['=', '@equals', 'equals']
  ];
  const NAMES = {'2nde': 'Fonctions secondes', 'Ans': 'Dernier résultat', 'AC': 'Tout effacer', '⌫': 'Effacer un caractère', 'x²': 'Carré', 'xʸ': 'Puissance', '×10ˣ': 'Puissance de 10', 'n!': 'Factorielle', '√': 'Racine carrée', '−': 'Moins', '÷': 'Diviser', '×': 'Multiplier'};

  const fab = document.createElement('button');
  fab.type = 'button';
  fab.className = 'pg-calc-fab';
  fab.hidden = true;
  fab.setAttribute('aria-label', 'Ouvrir la calculatrice scientifique');
  fab.setAttribute('aria-expanded', 'false');
  fab.title = 'Calculatrice';
  fab.innerHTML = ICON;

  const panel = document.createElement('section');
  panel.className = 'pg-calc';
  panel.hidden = true;
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', 'Calculatrice scientifique');
  panel.innerHTML = `
    <header class="pg-calc-head">
      <strong>Calculatrice</strong>
      <div class="pg-calc-mode" role="group" aria-label="Unité des angles">
        <button type="button" data-mode="deg">DEG</button><button type="button" data-mode="rad">RAD</button>
      </div>
      <button type="button" class="pg-calc-close" aria-label="Fermer la calculatrice">×</button>
    </header>
    <div class="pg-calc-screen">
      <div class="pg-calc-last" aria-live="polite"></div>
      <input class="pg-calc-input" type="text" inputmode="none" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Expression à calculer" placeholder="0">
      <div class="pg-calc-preview" aria-live="polite"></div>
    </div>
    <details class="pg-calc-history"><summary>Historique</summary><ol></ol></details>
    <div class="pg-calc-keys"></div>`;

  const input = panel.querySelector('.pg-calc-input');
  const preview = panel.querySelector('.pg-calc-preview');
  const last = panel.querySelector('.pg-calc-last');
  const historyList = panel.querySelector('.pg-calc-history ol');
  const historyBox = panel.querySelector('.pg-calc-history');
  const keys = panel.querySelector('.pg-calc-keys');

  KEYS.forEach(([label, insert, cls = 'num', label2, insert2]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'pg-calc-key is-' + cls;
    b.dataset.insert = insert;
    b.dataset.label = label;
    if (label2) { b.dataset.label2 = label2; b.dataset.insert2 = insert2; }
    b.textContent = label;
    if (NAMES[label]) b.setAttribute('aria-label', NAMES[label]);
    keys.append(b);
  });

  document.body.append(fab, panel);

  function drawMode() {
    panel.querySelectorAll('[data-mode]').forEach(b => {
      const on = (b.dataset.mode === 'deg') === state.degrees;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', String(on));
    });
  }
  function drawSecond() {
    keys.querySelectorAll('.pg-calc-key').forEach(b => {
      if (b.dataset.insert === '@second') { b.classList.toggle('is-on', state.second); b.setAttribute('aria-pressed', String(state.second)); }
      if (b.dataset.label2) b.textContent = state.second ? b.dataset.label2 : b.dataset.label;
    });
  }
  function drawHistory() {
    historyBox.hidden = !state.history.length;
    historyList.innerHTML = '';
    state.history.forEach(item => {
      const li = document.createElement('li');
      const b = document.createElement('button');
      b.type = 'button';
      b.title = 'Réutiliser ce résultat';
      const e = document.createElement('span'); e.textContent = item.expr;
      const r = document.createElement('strong'); r.textContent = '= ' + format(item.value);
      b.append(e, r);
      b.onclick = () => { insertText(plain(item.value)); };
      li.append(b);
      historyList.append(li);
    });
  }
  function livePreview() {
    const text = input.value.trim();
    preview.classList.remove('is-error');
    if (!text || state.justEvaluated) { preview.textContent = ''; return; }
    try { preview.textContent = '= ' + format(evaluate(text, {degrees: state.degrees, ans: state.ans})); }
    catch { preview.textContent = ''; }
  }

  function insertText(text) {
    // Après « = », un chiffre ou une fonction commence un nouveau calcul ; un opérateur continue avec le résultat.
    if (state.justEvaluated) {
      state.justEvaluated = false;
      if (!/^[+\-−×÷*/^²³!%E]/.test(text)) input.value = '';
      last.textContent = '';
    }
    const start = input.selectionStart ?? input.value.length;
    const end = input.selectionEnd ?? input.value.length;
    input.value = input.value.slice(0, start) + text + input.value.slice(end);
    const caret = start + text.length;
    input.setSelectionRange(caret, caret);
    livePreview();
  }

  function backspace() {
    state.justEvaluated = false;
    const start = input.selectionStart ?? input.value.length;
    const end = input.selectionEnd ?? input.value.length;
    if (start !== end) { input.value = input.value.slice(0, start) + input.value.slice(end); input.setSelectionRange(start, start); }
    else if (start > 0) {
      // Efface « sin( » ou « sin⁻¹( » d’un coup.
      const before = input.value.slice(0, start);
      const word = /(sin⁻¹\(|cos⁻¹\(|tan⁻¹\(|[a-zA-Z]+\(|√\(|∛\(|Ans)$/.exec(before);
      const cut = word ? word[0].length : 1;
      input.value = before.slice(0, -cut) + input.value.slice(start);
      input.setSelectionRange(start - cut, start - cut);
    }
    livePreview();
  }

  function clearAll() {
    input.value = '';
    last.textContent = '';
    state.justEvaluated = false;
    livePreview();
  }

  function equals() {
    const text = input.value.trim();
    if (!text) return;
    try {
      const value = evaluate(text, {degrees: state.degrees, ans: state.ans});
      state.ans = value;
      state.history = [{expr: text, value}, ...state.history.filter(h => h.expr !== text)].slice(0, 8);
      last.textContent = text + ' =';
      input.value = plain(value);
      input.setSelectionRange(input.value.length, input.value.length);
      preview.textContent = '';
      preview.classList.remove('is-error');
      input.dataset.pretty = format(value);
      state.justEvaluated = true;
      persist();
      drawHistory();
      showPretty();
    } catch (error) {
      preview.textContent = error.message;
      preview.classList.add('is-error');
    }
  }
  // Un résultat en puissance de 10 s’affiche joliment sous la ligne de saisie.
  function showPretty() {
    const pretty = input.dataset.pretty;
    if (pretty && pretty !== input.value) preview.textContent = '= ' + pretty;
  }

  keys.addEventListener('click', event => {
    const b = event.target.closest('.pg-calc-key');
    if (!b) return;
    const action = state.second && b.dataset.insert2 ? b.dataset.insert2 : b.dataset.insert;
    if (action === '@second') { state.second = !state.second; drawSecond(); return; }
    if (action === '@clear') clearAll();
    else if (action === '@back') backspace();
    else if (action === '@equals') equals();
    else insertText(action);
    if (state.second && b.dataset.insert2) { state.second = false; drawSecond(); }
    if (!matchMedia('(pointer: coarse)').matches) input.focus();
  });

  panel.querySelectorAll('[data-mode]').forEach(b => b.addEventListener('click', () => {
    state.degrees = b.dataset.mode === 'deg';
    persist();
    drawMode();
    livePreview();
  }));

  input.addEventListener('input', () => { state.justEvaluated = false; last.textContent = ''; livePreview(); });
  input.addEventListener('keydown', event => {
    if (event.key === 'Enter' || (event.key === '=' && !event.ctrlKey)) { event.preventDefault(); equals(); }
    else if (event.key === 'Escape') { event.preventDefault(); close(); }
    else if (state.justEvaluated && event.key.length === 1 && !event.ctrlKey && !event.metaKey) {
      event.preventDefault();
      insertText(event.key === '*' ? '×' : event.key === '/' ? '÷' : event.key);
    }
  });

  function open() {
    panel.hidden = false;
    fab.setAttribute('aria-expanded', 'true');
    fab.classList.add('is-open');
    drawMode(); drawSecond(); drawHistory();
    if (!matchMedia('(pointer: coarse)').matches) input.focus();
  }
  function close() {
    panel.hidden = true;
    fab.setAttribute('aria-expanded', 'false');
    fab.classList.remove('is-open');
    fab.focus({preventScroll: true});
  }
  fab.addEventListener('click', () => (panel.hidden ? open() : close()));
  panel.querySelector('.pg-calc-close').addEventListener('click', close);

  // Visible seulement dans l’espace de travail : ni sur l’accueil public, ni à la connexion,
  // ni pendant une épreuve chronométrée ou en mode concentration plein écran.
  const gate = document.querySelector('#authGate');
  function sync() {
    const b = document.body.classList;
    const show = !b.contains('landing-view') && !b.contains('auth-pending') && !b.contains('epreuve-running') &&
      !b.contains('focus-cockpit-immersive') && (!gate || gate.hidden);
    fab.hidden = !show;
    if (!show && !panel.hidden) { panel.hidden = true; fab.setAttribute('aria-expanded', 'false'); fab.classList.remove('is-open'); }
  }
  const watch = new MutationObserver(sync);
  watch.observe(document.body, {attributes: true, attributeFilter: ['class']});
  if (gate) watch.observe(gate, {attributes: true, attributeFilter: ['hidden']});
  sync();
})();

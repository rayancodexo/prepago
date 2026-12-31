(() => {
  'use strict';

  function mount(article, hints, askVolt, typeset) {
    if (article.querySelector('.volt-exercise')) return;
    const hintDetails = [...article.querySelectorAll('details')]
      .find(item => item.querySelector('summary')?.textContent.trim() === 'Indice');
    const container = document.createElement('div');
    container.className = 'volt-exercise';
    container.innerHTML = `
      <button type="button" class="volt-help" aria-expanded="false"><span aria-hidden="true"></span>Je bloque</button>
      <section class="volt-feedback" hidden>
        <strong class="volt-stage" role="status"></strong>
        <div class="volt-hint"></div>
        <div class="volt-actions">
          <button type="button" data-volt-next>Un autre indice</button>
          <button type="button" data-volt-done>J’ai compris</button>
          <button type="button" data-volt-ask>Poser une question à Volt</button>
        </div>
        <form class="volt-question" hidden>
          <label>Où est-ce que tu bloques ?
            <textarea name="question" rows="3" required maxlength="1200"></textarea>
          </label>
          <button type="submit">Envoyer à Volt</button>
          <div role="status" class="volt-answer"></div>
        </form>
      </section>`;
    if (hintDetails) { hintDetails.before(container); hintDetails.hidden = true; }
    else article.append(container);

    const button = container.querySelector('.volt-help');
    const feedback = container.querySelector('.volt-feedback');
    const next = container.querySelector('[data-volt-next]');
    const form = container.querySelector('form');
    const field = form.elements.question;
    const submit = form.querySelector('button');
    const answer = form.querySelector('.volt-answer');
    let index = 0;

    function showHint() {
      container.querySelector('.volt-stage').textContent = 'Indice ' + (index + 1) + ' sur ' + hints.length;
      const hint = document.createElement('div');
      hint.textContent = hints[index];
      container.querySelector('.volt-hint').replaceChildren(hint);
      typeset(hint);
      next.hidden = index >= hints.length - 1;
    }

    button.addEventListener('click', () => {
      feedback.hidden = false;
      button.setAttribute('aria-expanded', 'true');
      showHint();
      container.querySelector(next.hidden ? '[data-volt-done]' : '[data-volt-next]').focus();
    });
    next.addEventListener('click', () => {
      index++;
      showHint();
      if (next.hidden) container.querySelector('[data-volt-done]').focus();
    });
    container.querySelector('[data-volt-done]').addEventListener('click', () => {
      feedback.hidden = true;
      button.setAttribute('aria-expanded', 'false');
      index = 0;
      button.focus();
    });
    container.querySelector('[data-volt-ask]').addEventListener('click', () => {
      form.hidden = false;
      field.focus();
    });
    form.addEventListener('submit', async event => {
      event.preventDefault();
      const question = field.value.trim();
      if (form.hidden || feedback.hidden || submit.disabled || !question) return;
      submit.disabled = true;
      answer.textContent = 'Volt réfléchit…';
      try {
        const message = document.createElement('div');
        message.textContent = await askVolt(question);
        answer.replaceChildren(message);
        typeset(message);
      } catch (error) {
        answer.textContent = error.message;
      } finally {
        submit.disabled = false;
      }
    });
  }

  function statementOf(article) {
    const copy = article.cloneNode(true);
    copy.querySelectorAll('details, .it-draft, textarea, input, button, [hidden], script, style').forEach(node => node.remove());
    copy.querySelectorAll('svg').forEach(figure => {
      const labels = [...figure.querySelectorAll('title, desc, text')].map(node => node.textContent);
      figure.replaceWith(' [Schéma : ' + [figure.getAttribute('aria-label'), ...labels].filter(Boolean).join(', ') + '] ');
    });
    copy.querySelectorAll('h3, p, br, li, tr, pre').forEach(node => node.after('\n'));
    copy.querySelectorAll('td, th').forEach(node => node.after(' '));
    return copy.textContent.trim();
  }

  function tutorFor(chapter, statement) {
    const [, level, subject] = chapter.split(':');
    return async function askVolt(studentQuestion) {
      const tutor = window.PrepagoAILive;
      if (!window.PrepagoAICore?.hasWorkspaceAccess(window.PrepagoAccount)) {
        throw new Error('Les questions personnalisées sont réservées à Prépa + IA.');
      }
      const status = tutor?.info();
      if (status?.checking) throw new Error('Connexion à Volt en cours. Réessaie dans quelques secondes.');
      if (!status?.enabled) throw new Error('Volt est indisponible pour le moment.');
      if (status.remaining === 0) throw new Error('Tu as utilisé tes indices du jour. Reviens demain.');
      const question = [
        'Réponds au blocage précis de l’élève avec un indice court, sans donner le résultat.',
        'Utilise les délimiteurs LaTeX \\( et \\) pour les formules. Si un schéma est incomplet, ne suppose pas sa géométrie.',
        statement,
        "Question de l’élève : " + studentQuestion
      ].join('\n');
      const result = await tutor.ask({mode: 'hint', level, subject, chapter, question});
      return result.answer;
    };
  }

  function attach(article, chapter, typeset) {
    const askVolt = tutorFor(chapter, statementOf(article));
    const hints = window.PrepagoPreparedHints?.read(article);
    if (hints?.length) mount(article, hints, askVolt, typeset);
  }

  window.PrepagoVoltExercises = Object.freeze({ attach, tutorFor });
})();

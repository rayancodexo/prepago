(() => {
  'use strict';

  function mount(article, getHint, typeset) {
    if (article.querySelector('.volt-exercise')) return;
    const details = [...article.querySelectorAll('details')];
    const hint = details.find(item => item.querySelector('summary')?.textContent.trim() === 'Indice');
    const container = document.createElement('div');
    container.className = 'volt-exercise';
    container.innerHTML = `
      <button type="button" class="volt-help"><span aria-hidden="true"></span>Je bloque</button>
      <div class="volt-feedback" role="status" aria-live="polite"></div>`;
    if (details.length) details[0].before(container);
    else article.append(container);

    const button = container.querySelector('button');
    const label = button.lastChild;
    const feedback = container.querySelector('.volt-feedback');
    let answered = false;

    button.addEventListener('click', async () => {
      if (answered) {
        feedback.hidden = !feedback.hidden;
        button.setAttribute('aria-expanded', String(!feedback.hidden));
        label.textContent = feedback.hidden ? 'Revoir l’indice de Volt' : 'Masquer l’indice de Volt';
        return;
      }
      if (button.disabled) return;
      button.disabled = true;
      label.textContent = 'Volt réfléchit…';
      feedback.replaceChildren();
      try {
        const answer = await getHint();
        if (!answer?.trim()) throw new Error('Volt n’a pas pu proposer d’indice.');
        const heading = document.createElement('strong');
        heading.textContent = 'Indice de Volt';
        const message = document.createElement('div');
        message.textContent = answer;
        feedback.append(heading, message);
        typeset(message);
        answered = true;
        button.setAttribute('aria-expanded', 'true');
        label.textContent = 'Masquer l’indice de Volt';
      } catch (error) {
        label.textContent = 'Réessayer avec Volt';
        feedback.textContent = error.message || 'Volt est indisponible pour le moment.';
        if (hint) {
          hint.open = true;
          feedback.append(' Voici l’indice du cours.');
        }
      } finally {
        button.disabled = false;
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

  function attach(article, chapter, typeset) {
    const statement = statementOf(article);
    const [, level, subject] = chapter.split(':');
    async function getHint() {
      const tutor = window.PrepagoAILive;
      if (!window.PrepagoAICore?.hasWorkspaceAccess(window.PrepagoAccount)) {
        throw new Error('Les indices de Volt sont réservés à Prépa + IA.');
      }
      const status = tutor?.info();
      if (status?.checking) throw new Error('Connexion à Volt en cours. Réessaie dans quelques secondes.');
      if (!status?.enabled) throw new Error('Volt est indisponible pour le moment.');
      if (status.remaining === 0) throw new Error('Tu as utilisé tes indices du jour. Reviens demain.');
      const question = [
        'Donne un seul indice court pour commencer cet exercice. Termine par une question qui aide à avancer, sans donner le résultat.',
        'Utilise les délimiteurs LaTeX \\( et \\) pour les formules. Si un schéma est incomplet, ne suppose pas sa géométrie.',
        statement
      ].join('\n');
      const result = await tutor.ask({mode: 'hint', level, subject, chapter, question});
      return result.answer;
    }
    mount(article, getHint, typeset);
  }

  window.PrepagoVoltExercises = Object.freeze({ attach });
})();

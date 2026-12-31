/* Upgrade screen shown when a plan limit is reached (see plans-config.js). Not an error. */
(() => {
  const perks = [
    'Colles illimitées, seul ou à deux',
    'Mode duo sur deux téléphones avec un code',
    'Mes épreuves : courbes par matière et questions à retravailler',
    'Matières, tâches, calendrier et concentration'
  ];
  function html(result, back = '') {
    return `<section class="card upgrade-card" role="region" aria-labelledby="upgradeTitle">
      <span class="upgrade-kicker">Formule ${esc(window.PrepagoPlans.NAMES[result.plan] || '')}</span>
      <h2 id="upgradeTitle">Continue avec Prepago</h2>
      <p>${esc(result.message)}</p>
      <ul>${perks.map(p => `<li>${uiIcon('check')}<span>${p}</span></li>`).join('')}</ul>
      <div class="upgrade-actions"><a class="primary-btn" href="/tarifs/">Voir les formules</a>${back ? `<button type="button" class="secondary-btn" ${back}>Retour</button>` : ''}</div>
    </section>`;
  }
  /* Shown in place of a course that needs the pass. */
  function coursePass() {
    return `<div class="co-pass" role="region" aria-labelledby="coursePassTitle">
      <h2 id="coursePassTitle">Ce chapitre fait partie de l’offre Prépa</h2>
      <p><b>${window.PrepagoPlans.PRICES.prepa} DH / mois</b>, tarif de lancement la première année.</p>
      <ul>${['Tous les cours de maths et de physique', 'La fiche de chaque chapitre, à imprimer', 'Les exercices avec indice et correction'].map(p => `<li>${uiIcon('check')}<span>${p}</span></li>`).join('')}</ul>
      <a class="in-primary" href="/tarifs/">Voir les offres</a>
      <p class="co-pass-free">Le premier chapitre de chaque année est gratuit, en maths et en physique.</p>
    </div>`;
  }
  window.PrepagoUpgrade = {html, coursePass};
})();

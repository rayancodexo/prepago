(() => {
  'use strict';

  // Use the exercise's own hint as the source of the method. These prompts
  // suggest a step to try and never copy from the correction.
  const nextSteps = [
    [/contrapos/i, 'Écris l’implication sous la forme « si A, alors B ». Pars de la négation de B et cherche comment en déduire celle de A.'],
    [/absurde/i, 'Suppose que la conclusion est fausse. Écris une conséquence immédiate et cherche quelle hypothèse elle peut contredire.'],
    [/r[ée]currence/i, 'Vérifie le premier rang. Pour le rang suivant, écris l’hypothèse de récurrence à côté de la relation donnée et repère où la substituer.'],
    [/b[ée]zout|pgcd|euclide/i, 'Écris la division euclidienne avec quotient et reste. Quelle égalité peux-tu réutiliser pour le reste suivant ou pour une combinaison linéaire ?'],
    [/quantificateur|n[ée]gation|contre.exemple/i, 'Isole la propriété à tester et note ce qui suffirait à la contredire. Vérifie séparément les hypothèses quand tu essaies une valeur.'],
    [/factoris|facteur commun/i, 'Écris les termes qui ont un facteur en commun. Fais apparaître ce facteur avant de simplifier ou de discuter son signe.'],
    [/pivot|[ée]limin|derni[èe]res lignes/i, 'Choisis le coefficient qui sert de pivot et écris l’opération sur une seule ligne. Vérifie le terme constant avant de passer à la ligne suivante.'],
    [/lin[ée]aire|engendr|combinaison|famille libre/i, 'Attribue un coefficient inconnu à chaque vecteur, puis écris la combinaison coordonnée par coordonnée. Commence par l’équation la plus courte.'],
    [/d[ée]rive|d[ée]riv[ée]e|d[ée]rivation/i, 'Écris la dérivée terme par terme en repérant les facteurs et les fonctions composées. Garde les valeurs numériques pour l’étape suivante.'],
    [/int[ée]gr|primitive/i, 'Écris les bornes à côté de l’intégrande. Fais la transformation proposée par l’indice et vérifie ce qu’elle change dans les bornes ou le différentiel.'],
    [/altern[ée]|converg|major|reste|d[ée]cro[iî]t/i, 'Écris l’inégalité ou le critère choisi et vérifie chacune de ses conditions sur les termes de l’exercice. Applique-le seulement après cette vérification.'],
    [/probabilit[ée]|densit[ée] de probabilit/i, 'Traduis l’événement par un intervalle ou une condition. Identifie les cas à compter ou la densité à intégrer, puis pose le calcul.'],
    [/unit[ée]|conversion|dimension/i, 'Écris chaque valeur avec son unité, ramène les grandeurs aux mêmes unités et contrôle l’unité obtenue avant la dernière opération.'],
    [/force|ressort|poids|coriolis|archim[èe]de/i, 'Choisis le système et des axes orientés. Projette chaque force sur l’axe utile avec son signe, puis écris le bilan.'],
    [/filtre|coupure|pulsation|fr[ée]quence|spectre|raies/i, 'Mets les fréquences ou les pulsations dans la même unité. Compare la grandeur demandée à la valeur de référence donnée par l’indice.'],
    [/phase|onde plane|longueur d.onde/i, 'Recopie la phase avec ses signes et regroupe les termes en espace et en temps. Pose ensuite la condition que la phase reste constante.'],
    [/tension|r[ée]sistan|condensat|courant|mailles/i, 'Oriente les tensions et les courants sur le schéma. Écris une première relation littérale avec ces signes avant de remplacer les valeurs.'],
    [/\brange\b|boucle|parcours|it[ée]rat/i, 'Trace la première et la dernière itération sur papier. Note l’état initial, la mise à jour et la condition d’arrêt avant d’écrire la boucle.'],
    [/r[ée]curs|appel/i, 'Choisis la plus petite entrée et écris la condition d’arrêt. Pour le cas général, écris un seul appel sur une entrée plus petite et ce qu’il doit renvoyer.'],
    [/\b(?:liste|tableau|pile|file)\b|indices|indice de/i, 'Trace l’exécution sur une petite entrée. Écris la position lue et la valeur conservée après la première mise à jour.'],
    [/octet|pixel|bits/i, 'Sépare le nombre d’éléments de la taille d’un élément. Ramène les deux données à des unités compatibles avant de former le total.'],
  ];

  function blockText(element) {
    const copy = element.cloneNode(true);
    copy.querySelectorAll('summary,details,label,textarea,button,input,script,style,svg,[hidden]').forEach(node => node.remove());
    copy.querySelectorAll('h3,p,li,br,pre').forEach(node => node.after('\n'));
    return copy.textContent.trim();
  }

  function openingPrompt(statement, hint, isComputing) {
    if (isComputing) return 'Choisis une petite entrée valide et calcule à la main ce que ton programme devrait renvoyer pour cette entrée.';
    if (/vrai ou faux|vraie ou fausse|contre.exemple|\\forall/i.test(statement)) {
      return 'Repère les hypothèses de la première assertion. Essaie une valeur simple qui les satisfait, puis vérifie la conclusion.';
    }
    if (/montr(?:e|er)|d[ée]montr(?:e|er)|prouv(?:e|er)/i.test(statement)) {
      return 'Recopie ce qu’il faut démontrer. Souligne les hypothèses qui concernent cette affirmation et repère la définition à écrire en premier.';
    }
    if (/unit[ée]|\\mathrm|\\omega|\\lambda|\\mu_0/i.test(statement + hint)) {
      return 'Repère la grandeur demandée et l’unité attendue. Entoure les données qui peuvent entrer dans une relation avec elle.';
    }
    return 'Isole la première question que tu veux traiter. Fais deux lignes sur ton brouillon : les données que tu connais et la quantité ou propriété que tu cherches.';
  }

  function read(article) {
    const prepared = [...article.querySelectorAll('[data-volt-hint]')];
    if (prepared.length === 3) return prepared.map(blockText);

    const hintPanel = [...article.querySelectorAll('details')].find(details =>
      /^indice$/i.test(details.querySelector('summary')?.textContent.trim() || ''));
    const hint = hintPanel ? blockText(hintPanel) : '';
    const statement = blockText(article);
    const isComputing = Boolean(article.closest('.it-content'));
    const applicable = isComputing ? nextSteps.slice(-4) : nextSteps.slice(0, -4);
    const step = applicable.find(([pattern]) => pattern.test(hint))?.[1];
    const fallback = isComputing
      ? 'Applique la piste à ton exemple à la main. Note les valeurs des variables après la première opération, puis vérifie le cas d’une entrée minimale.'
      : 'Applique la piste à une seule sous-question. Écris la première égalité, inégalité ou condition qu’elle donne avec les données de l’énoncé, puis arrête-toi pour vérifier cette ligne.';

    return [
      openingPrompt(statement, hint, isComputing),
      hint || 'Cherche dans le cours une définition ou une relation qui relie les données à la quantité demandée. Vérifie ses hypothèses.',
      step || fallback,
    ];
  }

  window.PrepagoPreparedHints = Object.freeze({ read });
})();

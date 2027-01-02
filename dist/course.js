/* Courses: a chapter of Matières with its own course, summary sheet and corrected exercises.
   Each chapter is one file in /cours/: text, formulas in LaTeX, figures in SVG. This script opens it over the
   chapter list, typesets the formulas, runs the few moving figures and ticks the chapter's four usual steps.
   To publish a chapter: write its file, then add its curriculumId (cpge-catalog.js) to COURSES. A chapter
   of the programme that needs several files lists them in parts. */
(() => {
  'use strict';
  const { icon, subjectStyle } = window.PrepagoInside;
  const KATEX = '/vendor/katex-0.16.47/';

  const lists = { tutor: '/cours/informatique/listes.json?v=1', extra: 'Les listes · Python interactif' };
  const COURSES = {
    'mp:sup:computing:9231f953c1': lists,
    'psi:sup:computing:9231f953c1': lists,
    'psi:sup:physics:ce45f3202d': { file: '/cours/physique/regime-transitoire.html?v=2', extra: 'fiche et 8 exos corrigés' },
    'psi:sup:physics:348c760d5c': { file: '/cours/physique/mouvement-point.html?v=2', extra: 'fiche et 8 exos corrigés' },
    'psi:sup:physics:a27440e8b4': { file: '/cours/physique/lois-newton.html?v=2', extra: 'fiche et 8 exos corrigés' },
    'psi:sup:physics:d90f670f1a': { file: '/cours/physique/energie-mecanique.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:sup:physics:c363703b5a': { file: '/cours/physique/particules-chargees.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:sup:physics:92283a004f': { file: '/cours/physique/oscillateur-mecanique.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:sup:physics:474631462b': { file: '/cours/physique/moment-cinetique.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:sup:physics:0984fc0a13': { file: '/cours/physique/forces-centrales.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:sup:physics:fbfe0c69c3': { file: '/cours/physique/referentiel-non-galileen.html?v=2', extra: 'fiche et 8 exos corrigés' },
    'psi:sup:physics:4403f5b3de': { file: '/cours/physique/systeme-points.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:sup:physics:4bd0808e44': { file: '/cours/physique/mecanique-solide.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:sup:physics:3d9ffae4c9': { file: '/cours/physique/descriptions-systeme-equilibre.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:sup:physics:a1f779c308': { file: '/cours/physique/statique-fluides.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:sup:physics:b8d21b7d9f': { file: '/cours/physique/premier-principe.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:sup:physics:6d87721fe5': { file: '/cours/physique/deuxieme-principe.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:sup:physics:15ae2cd438': { file: '/cours/physique/changement-phase.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:sup:physics:78c0a0cd08': { file: '/cours/physique/machines-thermiques.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:spe:physics:d0a98fd288': { file: '/cours/physique/fluides-ecoulement.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:spe:physics:099aa62cdc': { file: '/cours/physique/cinematique-fluides.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:spe:physics:71c12f098a': { file: '/cours/physique/dynamique-fluides.html?v=2', extra: 'fiche et 12 exos corrigés' },
    'psi:spe:physics:55bd7a9b80': { file: '/cours/physique/bilans-fluides.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:spe:physics:13d6b2e813': { file: '/cours/physique/stabilite-systeme-lineaire.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:spe:physics:85f72f7cee': { file: '/cours/physique/oscillateurs.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:spe:physics:dcc8e69cdc': { file: '/cours/physique/electronique-numerique.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:spe:physics:69af114a65': { file: '/cours/physique/modulation-amplitude.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:spe:physics:94027aa729': { file: '/cours/physique/conduction-thermique.html?v=2', extra: 'fiche et 8 exos corrigés' },
    'psi:spe:physics:a3e32fd4fd': { file: '/cours/physique/diffusion-particules.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:spe:physics:609ea0d7cb': { file: '/cours/physique/transport-charge.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:spe:physics:ea34a973ae': { file: '/cours/physique/condensateur.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:spe:physics:cedf432ead': { file: '/cours/physique/equations-maxwell.html?v=2', extra: 'fiche et 8 exos corrigés' },
    'psi:spe:physics:6194442399': { file: '/cours/physique/forces-laplace.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:spe:physics:5964538735': { file: '/cours/physique/induction.html?v=2', extra: 'fiche et 8 exos corrigés' },
    'psi:spe:physics:1c80ab20a4': { file: '/cours/physique/milieux-ferromagnetiques.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:spe:physics:2f37e7d306': { file: '/cours/physique/conversion-statique.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:spe:physics:08391cc37e': { file: '/cours/physique/conversion-electromecanique.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:spe:physics:df06ea3866': { file: '/cours/physique/conversion-electronique.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:spe:physics:b7a0dc3f7a': { file: '/cours/physique/propagation-non-dispersive.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:spe:physics:4f52c91dea': { file: '/cours/physique/ondes-sonores.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:spe:physics:91ad30dcbb': { file: '/cours/physique/ondes-em-vide.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:spe:physics:ef3caae59e': { file: '/cours/physique/propagation-dispersive.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:spe:physics:8a8b9e51e4': { file: '/cours/physique/interferences.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:spe:physics:26366ffaf8': { file: '/cours/physique/reseau-plan.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:spe:physics:831c19c31a': { file: '/cours/physique/mesures-incertitudes.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:sup:physics:935022c8e1': { file: '/cours/physique/lois-generales-arqs.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:sup:physics:997cc38ddd': { file: '/cours/physique/circuits-lineaires.html?v=2', extra: 'fiche et 12 exos corrigés' },
    'psi:sup:physics:e7617ecdcc': { file: '/cours/physique/sinusoidal-force.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:sup:physics:e396a71f99': { file: '/cours/physique/filtrage-lineaire.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:sup:physics:753a575e87': { file: '/cours/physique/amplificateur-lineaire-integre.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:sup:physics:ccb404dfb6': { file: '/cours/physique/optique-geometrique.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:sup:physics:15d2df09b9': { file: '/cours/physique/images-gauss.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:sup:physics:bc30bcbbc4': { file: '/cours/physique/dispositifs-optiques.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:sup:physics:8b6ad36080': { file: '/cours/physique/physique-quantique.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:sup:physics:651391bf5e': { file: '/cours/physique/champ-electrostatique.html?v=2', extra: 'fiche et 8 exos corrigés' },
    'psi:sup:physics:947ae6a8b4': { file: '/cours/physique/dipole-electrostatique.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:sup:physics:11ccc4e6d4': { file: '/cours/physique/champ-magnetostatique.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:sup:physics:20af70ecdf': { file: '/cours/physique/dipole-magnetique.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:sup:physics:831c19c31a': { file: '/cours/physique/mesures-incertitudes.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:sup:math:b901bdf472': { file: '/cours/maths/ensembles-logique.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:sup:math:3325418bfb': { file: '/cours/maths/complexes.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:sup:math:d5b2314475': { file: '/cours/maths/calcul-algebrique.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:sup:math:bba813b31f': { file: '/cours/maths/entiers-rationnels.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:sup:math:d258fb4670': { file: '/cours/maths/nombres-reels.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:sup:math:ba54e0d7a5': { file: '/cours/maths/suites-numeriques.html?v=3', extra: 'fiche et 12 exos corrigés' },
    'psi:sup:math:2a09b8ea11': { file: '/cours/maths/limites-continuite.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:sup:math:72a428984b': { file: '/cours/maths/derivation.html?v=2', extra: 'fiche et 8 exos corrigés' },
    'psi:sup:math:2059552ec0': { file: '/cours/maths/fonctions-usuelles.html?v=2', extra: 'fiche et 8 exos corrigés' },
    'psi:sup:math:8c06149866': { file: '/cours/maths/primitives-equations-differentielles.html?v=2', extra: 'fiche et 8 exos corrigés' },
    'psi:sup:math:323d427cd2': { file: '/cours/maths/calcul-matriciel.html?v=2', extra: 'fiche et 8 exos corrigés' },
    'psi:sup:math:e6cca2cb94': { file: '/cours/maths/polynomes-fractions.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:sup:math:911d267d91': { file: '/cours/maths/developpements-limites.html?v=2', extra: 'fiche et 8 exos corrigés' },
    'psi:sup:math:da54ee715b': { file: '/cours/maths/espaces-vectoriels.html?v=2', extra: 'fiche et 8 exos corrigés' },
    'psi:sup:math:eb62e6d3da': { file: '/cours/maths/matrices-determinants.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:sup:math:83aeff3212': { file: '/cours/maths/espaces-prehilbertiens.html?v=2', extra: 'fiche et 8 exos corrigés' },
    'psi:sup:math:239597a35c': { file: '/cours/maths/integration-segment.html?v=2', extra: 'fiche et 8 exos corrigés' },
    'psi:sup:math:25a22df480': { file: '/cours/maths/series-numeriques.html?v=2', extra: 'fiche et 8 exos corrigés' },
    'psi:sup:math:ba40284025': { file: '/cours/maths/fonctions-deux-variables.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:sup:math:bf396cef23': { file: '/cours/maths/denombrement.html?v=2', extra: 'fiche et 8 exos corrigés' },
    'psi:sup:math:85d764ce3f': { file: '/cours/maths/probabilites-univers-fini.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:spe:math:8bfa7fbea6': { file: '/cours/maths/complements-algebre-lineaire.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:spe:math:43c7cc7ad9': { file: '/cours/maths/reduction.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:spe:math:bc3b3d3236': { file: '/cours/maths/espaces-normes.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:spe:math:defce0f0b9': { file: '/cours/maths/integration-intervalle.html?v=2', extra: 'fiche et 8 exos corrigés' },
    'psi:spe:math:2ec599c791': { file: '/cours/maths/fonctions-vectorielles.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:spe:math:d47ace55b2': { file: '/cours/maths/suites-series-fonctions.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:spe:math:8b5a5f505f': { file: '/cours/maths/series-entieres.html?v=2', extra: 'fiche et 8 exos corrigés' },
    'psi:spe:math:c28de6ce1e': { file: '/cours/maths/endomorphismes-euclidiens.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:spe:math:db2bd44ee8': { file: '/cours/maths/integrales-parametre.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:spe:math:1078234936': { file: '/cours/maths/probabilites.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:spe:math:acac03c765': { file: '/cours/maths/equations-differentielles-lineaires.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'psi:spe:math:d3c55fefaf': { file: '/cours/maths/calcul-differentiel.html?v=1', extra: 'fiche et 8 exos corrigés' },
    /* MP. Its first year is MPSI. A chapter of the programme that needs several courses lists them in parts. */
    'mp:sup:math:8bf37b338e': { parts: [{ title: 'Logique et ensembles', file: '/cours/maths/ensembles-logique.html?v=1' }, { title: 'Relations', file: '/cours/maths/relations-binaires.html?v=1' }], extra: '2 cours et 16 exos corrigés' },
    'mp:sup:math:4e38fac7d8': { parts: [{ title: 'Nombres réels', file: '/cours/maths/nombres-reels.html?v=1' }, { title: 'Nombres complexes', file: '/cours/maths/complexes.html?v=1' }, { title: 'Calcul algébrique', file: '/cours/maths/calcul-algebrique.html?v=1' }], extra: '3 cours et 24 exos corrigés' },
    'mp:sup:math:ba54e0d7a5': { file: '/cours/maths/suites-numeriques.html?v=3', extra: 'fiche et 12 exos corrigés' },
    'mp:sup:math:479aa92544': { parts: [{ title: 'Limites et continuité', file: '/cours/maths/limites-continuite.html?v=1' }, { title: 'Dérivation', file: '/cours/maths/derivation.html?v=2' }, { title: 'Fonctions usuelles', file: '/cours/maths/fonctions-usuelles.html?v=2' }, { title: 'Primitives et équations différentielles', file: '/cours/maths/primitives-equations-differentielles.html?v=2' }], extra: '4 cours et 32 exos corrigés' },
    'mp:sup:math:f04ee343ea': { parts: [{ title: 'Arithmétique', file: '/cours/maths/arithmetique-entiers.html?v=1' }, { title: 'Groupes, anneaux et corps', file: '/cours/maths/structures-algebriques.html?v=1' }, { title: 'Calcul matriciel et systèmes', file: '/cours/maths/calcul-matriciel.html?v=2' }], extra: '3 cours et 24 exos corrigés' },
    'mp:sup:math:e6cca2cb94': { file: '/cours/maths/polynomes-arithmetique.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'mp:sup:math:c6a09305f1': { file: '/cours/maths/developpements-limites.html?v=2', extra: 'fiche et 8 exos corrigés' },
    'mp:sup:math:79868e0bd8': { parts: [{ title: 'Espaces vectoriels', file: '/cours/maths/espaces-vectoriels.html?v=2' }, { title: 'Sous-espaces affines', file: '/cours/maths/sous-espaces-affines.html?v=1' }], extra: '2 cours et 16 exos corrigés' },
    'mp:sup:math:3b095cb6d8': { file: '/cours/maths/matrices-applications-lineaires.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'mp:sup:math:eb0c2d5195': { file: '/cours/maths/groupe-symetrique-determinants.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'mp:sup:math:83aeff3212': { file: '/cours/maths/espaces-prehilbertiens.html?v=2', extra: 'fiche et 8 exos corrigés' },
    'mp:sup:math:0d4ea5257b': { parts: [{ title: 'Intégrale sur un segment', file: '/cours/maths/integration-segment.html?v=2' }, { title: 'Intégrale sur un intervalle', file: '/cours/maths/integration-intervalle.html?v=2' }], extra: '2 cours et 16 exos corrigés' },
    'mp:sup:math:25a22df480': { file: '/cours/maths/series-numeriques.html?v=2', extra: 'fiche et 8 exos corrigés' },
    'mp:sup:math:ba40284025': { file: '/cours/maths/fonctions-deux-variables.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'mp:sup:math:69c1193373': { parts: [{ title: 'Dénombrement', file: '/cours/maths/denombrement.html?v=2' }, { title: 'Probabilités', file: '/cours/maths/probabilites-univers-fini.html?v=1' }], extra: '2 cours et 16 exos corrigés' },
    'mp:spe:math:12cdb104bc': { file: '/cours/maths/groupes-anneaux.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'mp:spe:math:bc3b3d3236': { file: '/cours/maths/topologie-espaces-normes.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'mp:spe:math:65dfc4f833': { file: '/cours/maths/reduction-endomorphismes.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'mp:spe:math:02d9007603': { file: '/cours/maths/series-vecteurs.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'mp:spe:math:fcfe1e1114': { file: '/cours/maths/familles-sommables.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'mp:spe:math:530de92045': { file: '/cours/maths/derivation-integration-vectorielles.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'mp:spe:math:43d62f8805': { file: '/cours/maths/convergence-uniforme.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'mp:spe:math:8b5a5f505f': { file: '/cours/maths/series-entieres.html?v=2', extra: 'fiche et 8 exos corrigés' },
    'mp:spe:math:d7b7a2f0e5': { file: '/cours/maths/adjoint-isometries.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'mp:spe:math:db2bd44ee8': { file: '/cours/maths/integrales-parametre.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'mp:spe:math:1078234936': { file: '/cours/maths/probabilites.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'mp:spe:math:acac03c765': { file: '/cours/maths/systemes-differentiels-lineaires.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'mp:spe:math:deab6e51be': { file: '/cours/maths/differentielle-optimisation.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'mp:sup:physics:b2a2ccaa41': { file: '/cours/physique/lois-generales-arqs.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'mp:sup:physics:752952a21c': { file: '/cours/physique/circuits-lineaires.html?v=2', extra: 'fiche et 12 exos corrigés' },
    'mp:sup:physics:ce45f3202d': { file: '/cours/physique/regime-transitoire.html?v=2', extra: 'fiche et 8 exos corrigés' },
    'mp:sup:physics:e7617ecdcc': { file: '/cours/physique/sinusoidal-force.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'mp:sup:physics:e396a71f99': { file: '/cours/physique/filtrage-lineaire.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'mp:sup:physics:753a575e87': { file: '/cours/physique/amplificateur-lineaire-integre.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'mp:sup:physics:ccb404dfb6': { file: '/cours/physique/optique-geometrique.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'mp:sup:physics:15d2df09b9': { file: '/cours/physique/images-gauss.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'mp:sup:physics:bc30bcbbc4': { file: '/cours/physique/dispositifs-optiques.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'mp:sup:physics:348c760d5c': { file: '/cours/physique/mouvement-point.html?v=2', extra: 'fiche et 8 exos corrigés' },
    'mp:sup:physics:a27440e8b4': { file: '/cours/physique/lois-newton.html?v=2', extra: 'fiche et 8 exos corrigés' },
    'mp:sup:physics:d90f670f1a': { file: '/cours/physique/energie-mecanique.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'mp:sup:physics:c363703b5a': { file: '/cours/physique/particules-chargees.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'mp:sup:physics:92283a004f': { file: '/cours/physique/oscillateur-mecanique.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'mp:sup:physics:474631462b': { file: '/cours/physique/moment-cinetique.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'mp:sup:physics:0984fc0a13': { file: '/cours/physique/forces-centrales.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'mp:sup:physics:fbfe0c69c3': { file: '/cours/physique/referentiel-non-galileen.html?v=2', extra: 'fiche et 8 exos corrigés' },
    'mp:sup:physics:b02e74a42a': { file: '/cours/physique/physique-quantique.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'mp:sup:physics:3d9ffae4c9': { file: '/cours/physique/descriptions-systeme-equilibre.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'mp:sup:physics:a1f779c308': { file: '/cours/physique/statique-fluides.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'mp:sup:physics:b8d21b7d9f': { file: '/cours/physique/premier-principe.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'mp:sup:physics:6d87721fe5': { file: '/cours/physique/deuxieme-principe.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'mp:sup:physics:15ae2cd438': { file: '/cours/physique/changement-phase.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'mp:sup:physics:78c0a0cd08': { file: '/cours/physique/machines-thermiques.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'mp:sup:physics:4db15f86ec': { file: '/cours/physique/champ-electrostatique.html?v=2', extra: 'fiche et 8 exos corrigés' },
    'mp:sup:physics:947ae6a8b4': { file: '/cours/physique/dipole-electrostatique.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'mp:sup:physics:f139e4f54d': { file: '/cours/physique/champ-magnetostatique.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'mp:sup:physics:20af70ecdf': { file: '/cours/physique/dipole-magnetique.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'mp:sup:physics:831c19c31a': { file: '/cours/physique/mesures-incertitudes.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'mp:spe:physics:5f557c694a': { file: '/cours/physique/spectre-signal-periodique.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'mp:spe:physics:fac3fa13ab': { file: '/cours/physique/filtrage-signal-periodique.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'mp:spe:physics:dcc8e69cdc': { file: '/cours/physique/electronique-numerique.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'mp:spe:physics:69af114a65': { file: '/cours/physique/modulation-amplitude.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'mp:spe:physics:4bd0808e44': { file: '/cours/physique/mecanique-solide-contact.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'mp:spe:physics:3d375ba8e4': { file: '/cours/physique/lois-locales-statique.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'mp:spe:physics:6194442399': { file: '/cours/physique/forces-laplace.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'mp:spe:physics:5964538735': { file: '/cours/physique/induction.html?v=2', extra: 'fiche et 8 exos corrigés' },
    'mp:spe:physics:cedf432ead': { file: '/cours/physique/equations-maxwell.html?v=2', extra: 'fiche et 8 exos corrigés' },
    'mp:spe:physics:93f4b2159e': { file: '/cours/physique/energie-electromagnetique.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'mp:spe:physics:eb98186848': { file: '/cours/physique/propagation-electromagnetique.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'mp:spe:physics:293fd85e2f': { file: '/cours/physique/reflexion-conducteur-parfait.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'mp:spe:physics:036e878991': { file: '/cours/physique/rayonnement-dipolaire.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'mp:spe:physics:ea56c62f72': { file: '/cours/physique/modele-scalaire-lumiere.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'mp:spe:physics:78676b0eb4': { file: '/cours/physique/interferences-michelson.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'mp:spe:physics:26366ffaf8': { file: '/cours/physique/reseau-plan.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'mp:spe:physics:94027aa729': { parts: [{ title: 'Conduction', file: '/cours/physique/conduction-thermique.html?v=2' }, { title: 'Rayonnement', file: '/cours/physique/rayonnement-thermique.html?v=1' }], extra: '2 cours et 16 exos corrigés' },
    'mp:spe:physics:aa6a97ea9d': { file: '/cours/physique/thermodynamique-statistique.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'mp:spe:physics:ac742ca703': { file: '/cours/physique/equation-schrodinger.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'mp:spe:physics:f790caf6ef': { file: '/cours/physique/particule-libre.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'mp:spe:physics:1918a1f908': { file: '/cours/physique/marche-puits-potentiel.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'mp:spe:physics:75451a1d9b': { file: '/cours/physique/etats-non-stationnaires.html?v=1', extra: 'fiche et 8 exos corrigés' },
    'mp:spe:physics:831c19c31a': { file: '/cours/physique/mesures-incertitudes.html?v=1', extra: 'fiche et 8 exos corrigés' }
  };
  const foundations = {1:'Premiers programmes', 3:'Correction et terminaison', 4:'Types composés', 14:'Principes de la programmation dynamique', 16:'Représenter un graphe', 19:'Modèle relationnel'};
  for (const [key, id] of Object.entries(window.PrepagoIT || {})) {
    const base = {file: '/cours/informatique/' + id + '.html?v=2', computing: true, title: foundations[id]};
    const title = window.PrepagoITExtensions?.[id];
    const course = COURSES[key] = {...base, extra: 'quiz, cartes de révision et 3 exercices corrigés', ...COURSES[key]};
    if (title) {
      course.parts = [base, {file: '/cours/informatique/suite-' + id + '.html?v=1', computing: true, title}];
      course.extra = (course.tutor ? 'Python interactif, ' : '') + '2 cours dont « ' + title + ' », 2 quiz et 6 exercices corrigés';
    }
  }
  const PARTS = {
    methods: { tab: 'Méthodes et astuces' },
    course: { tab: 'Cours', todo: 'J’ai fini le cours', done: 'Cours terminé', next: 'le résumé' },
    summary: { tab: 'Résumé', todo: 'Je connais la fiche', done: 'Résumé terminé', next: 'les exos faciles' },
    easy: { tab: '<em>Exos </em>faciles', todo: 'J’ai fait les exos faciles', done: 'Exos faciles terminés', next: 'les exos avancés' },
    advanced: { tab: '<em>Exos </em>avancés', todo: 'J’ai fait les exos avancés', done: 'Exos avancés terminés' }
  };

  let view = null; // the open course: { subjectId, chapterId, part, piece, root, ready }; piece is the number of the course in a chapter in parts
  const courseOf = chapter => COURSES[chapter?.curriculumId] || null;
  const piecesOf = chapter => courseOf(chapter)?.parts || [courseOf(chapter)];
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
        return answer.text().then(text => text.replace(/^<meta charset="utf-8"><meta http-equiv="Content-Security-Policy"[^>]*>\s*/, ''));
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
      const pieces = node.querySelectorAll('.base');
      if (pieces.length > 2) { // a long formula may wrap: only its last piece keeps the comma
        if (!end) return;
        const mark = document.createElement('span');
        mark.className = 'co-mark';
        mark.textContent = end;
        pieces[pieces.length - 1].append(mark);
        after.data = after.data.slice(end.length);
        return;
      }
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
  /* A slider, the sentence next to it and the buttons that jump to a value. draw(value) redraws and returns the sentence. */
  function slide(lab, draw) {
    const slider = lab.querySelector('input'), output = lab.querySelector('output');
    const show = () => {
      output.textContent = draw(Number(slider.value));
      slider.setAttribute('aria-valuetext', output.textContent.replace(' · ', ', '));
    };
    slider.addEventListener('input', show);
    lab.addEventListener('click', event => {
      const pick = event.target.closest('[data-q]');
      if (pick) { slider.value = pick.dataset.q; show(); }
    });
    show();
  }
  const fr = number => String(number).replace('.', ',').replace('-', '−');
  const label = (x, y, text, size = 18) => `<text class="it" x="${x}" y="${y}" font-size="${size}">${text}</text>`;
  const word = (x, y, text, more = '') => `<text class="sm" style="font-size:16px" x="${x}" y="${y}" ${more}>${text}</text>`;
  const low = text => `<tspan font-size="70%" dy="5">${text}</tspan>`, up = text => `<tspan font-style="normal" font-family="KaTeX_Main">${text}</tspan>`;
  const point = (x, y) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="7" fill="var(--tone)"/>`;
  const BLUE = '#2451C6', WARM = '#B8620E'; // the second colour of a figure: BLUE in physics (violet), WARM in maths (blue)
  const arrow = (x1, y1, x2, y2, colour = 'var(--tone)', width = 3) => {
    const angle = Math.atan2(x2 - x1, y1 - y2) * 180 / Math.PI;
    return `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}" style="fill:none;stroke:${colour};stroke-width:${width}"/><path d="M-6 9L0 0L6 9" transform="translate(${x2.toFixed(1)} ${y2.toFixed(1)}) rotate(${angle.toFixed(1)})" style="fill:none;stroke:${colour};stroke-width:${width}"/>`;
  };

  const LABS = {
    /* Series RLC under a voltage step: u_C(t) and its phase portrait for a chosen Q. */
    rlc(lab) {
      const VALUES = [.1, .2, .3, .4, .5, .6, .7, .8, 1, 1.5, 2, 3, 4, 5, 7, 10], uC = `u${low('C')}`;
      slide(lab, index => {
        const q = VALUES[index], name = q === .5 ? 'Critique' : q > .5 ? 'Pseudo-périodique' : 'Apériodique';
        const tx = t => 40 + t * 12.2, ty = s => 262 - s * 118, px = s => 34 + s * 122, py = d => 150 - d * 118;
        lab.querySelector('[data-plot=time]').innerHTML = `<path class="ax" d="M40 14V262H414"/><path class="dash" d="M40 ${ty(1)}H414"/>${label(18, ty(1) + 6, 'E')}${label(402, 284, 't')}<path class="curve" d="${curve(420, p => [tx(p * 30), ty(secondOrder(p * 30, q)[0])])}"/>`;
        lab.querySelector('[data-plot=phase]').innerHTML = `<path class="ax" d="M34 14V286M34 150H292"/>${label(268, 172, uC)}<path class="curve is-thin" d="${curve(900, p => { const [s, d] = secondOrder(p * Math.max(30, 14 * q, 5 / q), q); return [px(s), py(d)]; })}"/><circle cx="${px(1)}" cy="150" r="5" fill="#121E35"/><path class="dash" d="M${px(1)} 150V278"/>${label(px(1) - 6, 297, 'E', 17)}${label(42, 26, `d${uC}<tspan dy="-5">/dt</tspan>`, 17)}`;
        return `Q = ${fr(q)} · ${name}`;
      });
    },

    /* Inverting amplifier built with a first-order op-amp (gain × bandwidth = 1 MHz): its gain, and a 20 kHz sine at its output. */
    gain(lab) {
      const RATIOS = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000], tx = f => 52 + (Math.log10(f) - 1) * 63, ty = db => 226 - db * 2, db = g => 20 * Math.log10(g);
      const digits = value => fr(value >= 100 ? Math.round(value / 10) * 10 : value >= 10 ? Math.round(value) : value.toFixed(1));
      slide(lab, index => {
        const ratio = RATIOS[index], cut = 1e6 / (1 + ratio), gain = f => ratio / Math.hypot(1, f / cut), at = p => 10 ** (1 + p * 5.6);
        const rows = [0, 40, 80].map(value => `<path class="ax" style="stroke:#D5DCE7" d="M52 ${ty(value)}H405"/>${word(44, ty(value) + 5, `${value} dB`, 'text-anchor="end"')}`).join('');
        const columns = [[10, '10 Hz'], [1e3, '1 kHz'], [1e5, '100 kHz']].map(([f, name]) => word(tx(f), 278, name, `text-anchor="${f === 10 ? 'start' : 'middle'}"`)).join('');
        lab.querySelector('[data-plot=bode]').innerHTML = `${rows}${columns}<path class="ax" d="M52 16V256H408"/>
          <path class="dash" d="${curve(120, p => { const f = at(p); return [tx(f), ty(db(1e5 / Math.hypot(1, f / 10)))]; })}"/>
          <path class="curve" d="${curve(160, p => { const f = at(p); return [tx(f), ty(db(gain(f)))]; })}"/>
          <path class="dash" d="M${tx(cut).toFixed(1)} ${ty(db(gain(cut))).toFixed(1)}V256"/>${point(tx(cut), ty(db(gain(cut))))}${label(tx(cut) + (cut > 2e5 ? -22 : 8), 248, `f${low('c')}`)}`;
        const left = Math.hypot(1, 2e4 / cut), late = Math.atan(2e4 / cut), wave = (height, lag) => curve(160, p => [22 + p * 258, 158 - height * Math.sin(4 * Math.PI * p - lag)]);
        lab.querySelector('[data-plot=time]').innerHTML = `<path class="ax" d="M22 40V276M22 158H290"/><path class="dash" d="${wave(100, 0)}"/><path class="curve" d="${wave(100 / left, late)}"/>${word(150, 24, `amplitude : ${Math.round(100 / left)} % de l’idéal`, 'text-anchor="middle"')}`;
        return `${ratio.toLocaleString('fr-FR')} · coupure ${digits(cut / 1e3)} kHz`;
      });
    },

    /* Hysteresis comparator next to a simple one: only the first remembers where it comes from. */
    hysteresis(lab) {
      const EDGE = 5, tx = v => 210 + v * 18, sx = v => 150 + v * 13, TOP = 62, BOTTOM = 232;
      let high = false;
      const names = (x, axis) => `${label(x, 24, `v${low('s')}`)}${label(axis, 170, `v${low('e')}`)}`;
      slide(lab, value => {
        if (value > EDGE) high = true; else if (value < -EDGE) high = false;
        const sign = value > 0, y = up => up ? TOP : BOTTOM;
        lab.querySelector('[data-plot=cycle]').innerHTML = `<path class="ax" d="M26 147H398M210 280V14"/>${names(218, 380)}
          <path class="v" style="stroke:#B9C3D6;stroke-width:3" d="M${tx(-9.8)} ${BOTTOM}H${tx(EDGE)}V${TOP}M${tx(9.8)} ${TOP}H${tx(-EDGE)}V${BOTTOM}"/>
          <path class="v" style="stroke:#7F8DA6" d="M-6 9L0 0L6 9" transform="translate(${tx(EDGE)} 112)"/><path class="v" style="stroke:#7F8DA6" d="M-6 9L0 0L6 9" transform="translate(${tx(-EDGE)} 182) rotate(180)"/>
          ${label(tx(EDGE) + 8, 168, `+V${low('b')}`)}${label(tx(-EDGE) - 40, 136, `−V${low('b')}`)}${label(150, 50, `+V${low(up('sat'))}`)}${label(216, 254, `−V${low(up('sat'))}`)}
          <path class="curve" d="${high ? `M${tx(-EDGE)} ${TOP}H${tx(9.8)}` : `M${tx(-9.8)} ${BOTTOM}H${tx(EDGE)}`}"/>${point(tx(value), y(high))}`;
        lab.querySelector('[data-plot=simple]').innerHTML = `<path class="ax" d="M14 147H290M150 280V14"/>${names(158, 268)}
          <path class="v" style="stroke:#B9C3D6;stroke-width:3" d="M${sx(-9.8)} ${BOTTOM}H150V${TOP}H${sx(9.8)}"/>
          <path class="curve" d="${sign ? `M150 ${TOP}H${sx(9.8)}` : `M${sx(-9.8)} ${BOTTOM}H150`}"/>${point(sx(value), y(sign))}`;
        return `${fr(value)} V · sortie à ${high ? '+' : '−'}Vsat`;
      });
    },

    /* Wien oscillator whose amplifier clips at ±14 V. Time in units of RC: v is the series capacitor, u the filter's output. */
    wien(lab) {
      const GAINS = [2.6, 2.8, 2.9, 3, 3.05, 3.1, 3.2, 3.3, 3.5, 3.8, 4.2, 4.6], SAT = 14, STEP = .02;
      const output = (gain, u) => Math.max(-SAT, Math.min(SAT, gain * u));
      function run(gain, duration) {
        const slope = (v, u) => { const s = output(gain, u); return [s - u - v, s - 2 * u - v]; }, out = [];
        let v = 0, u = 1 / gain;
        for (let i = 0; i <= duration / STEP; i++) {
          out.push(output(gain, u));
          const a = slope(v, u), b = slope(v + a[0] * STEP / 2, u + a[1] * STEP / 2);
          v += b[0] * STEP; u += b[1] * STEP;
        }
        return out;
      }
      /* One period of the settled signal, its first harmonic and its distortion. */
      function settle(gain) {
        const s = run(gain, 900), ends = [];
        for (let i = s.length - 1; i > 0 && ends.length < 2; i--) if (s[i - 1] < 0 && s[i] >= 0) ends.push(i - s[i] / (s[i] - s[i - 1]));
        const [end, start] = ends, at = p => { const x = start + (p % 1) * (end - start), i = Math.floor(x); return s[i] + (s[i + 1] - s[i]) * (x - i); };
        const part = n => { let a = 0, b = 0; for (let i = 0; i < 720; i++) { const y = at(i / 720), t = 2 * Math.PI * n * i / 720; a += y * Math.cos(t) / 360; b += y * Math.sin(t) / 360; } return [a, b]; };
        const first = part(1), size = n => Math.hypot(...part(n));
        let rest = 0;
        for (let n = 2; n <= 15; n++) rest += size(n) ** 2;
        return { at, pure: p => first[0] * Math.cos(2 * Math.PI * p) + first[1] * Math.sin(2 * Math.PI * p), distortion: 100 * Math.sqrt(rest) / Math.hypot(...first) };
      }
      const ty = s => 150 - s * 8, limits = width => `<path class="dash" d="M30 ${ty(SAT)}H${width}M30 ${ty(-SAT)}H${width}"/>`;
      const memory = new Map();
      slide(lab, index => {
        const gain = GAINS[index], begin = run(gain, 80);
        if (gain > 3 && !memory.has(gain)) memory.set(gain, settle(gain));
        const end = memory.get(gain);
        lab.querySelector('[data-plot=start]').innerHTML = `<path class="ax" d="M30 14V286M30 150H408"/>${limits(400)}${label(36, 28, `+V${low(up('sat'))}`, 17)}${label(396, 172, 't')}<path class="curve is-thin" d="${curve(800, p => [30 + p * 370, ty(begin[Math.round(p * (begin.length - 1))])])}"/>`;
        const shape = f => curve(240, p => [30 + p * 250, ty(f(p * 2))]);
        lab.querySelector('[data-plot=steady]').innerHTML = `<path class="ax" d="M30 14V286M30 150H292"/>${limits(284)}${end ? `<path class="curve" d="${shape(end.at)}"/><path class="dash" style="stroke:#121E35" d="${shape(end.pure)}"/>` : gain === 3 ? `<path class="curve" d="${shape(p => Math.sin(2 * Math.PI * p))}"/>` : '<path class="curve" d="M30 150H280"/>'}`;
        return `A = ${fr(gain)} · ${end ? `TDH ${fr(end.distortion.toFixed(end.distortion < 10 ? 1 : 0))} %` : gain === 3 ? 'cas théorique' : 's’éteint'}`;
      });
    },

    /* Sampling at 10 kHz: the real sine, the samples, and the slower sine that goes through the same points. */
    repliement(lab) {
      const RATE = 10, sx = f => 22 + f * 13;
      slide(lab, f => {
        const seen = Math.abs(f - RATE * Math.round(f / RATE)), right = f === seen, tx = t => 24 + t * 372, ty = y => 150 - y * 104;
        const sine = (freq, points) => curve(points, t => [tx(t), ty(Math.cos(2 * Math.PI * freq * t))]);
        const dots = Array.from({ length: RATE + 1 }, (_, n) => point(tx(n / RATE), ty(Math.cos(2 * Math.PI * f * n / RATE)))).join('');
        lab.querySelector('[data-plot=time]').innerHTML = `<path class="ax" d="M24 26V274M24 150H408"/>${label(396, 172, 't')}${right ? '' : `<path class="v" style="stroke:${BLUE};stroke-width:1.6" d="${sine(f, 700)}"/>`}<path class="curve" d="${sine(seen, 300)}"/>${dots}`;
        const line = (freq, colour) => `<path class="curve" style="stroke:${colour};stroke-width:7;stroke-linecap:butt" d="M${sx(freq)} 232V92"/>`;
        lab.querySelector('[data-plot=lines]').innerHTML = `<rect x="22" y="60" width="${5 * 13}" height="172" style="fill:var(--tone-bg)"/><path class="ax" d="M22 40V232H292"/><path class="dash" d="M${sx(5)} 60V232M${sx(10)} 60V232M${sx(20)} 60V232"/>
          ${right ? '' : line(f, BLUE)}${line(seen, 'var(--tone)')}${label(sx(5) - 16, 256, `f${low('e')}<tspan dy="-5">/</tspan>${up('2')}`)}${label(sx(10) - 6, 256, `f${low('e')}`)}${label(sx(20) - 14, 256, `${up('2')}f${low('e')}`)}${word(24, 52, 'affiché')}`;
        return `${f} kHz · ${right ? (f === 5 ? 'à la limite' : 'bien affiché') : `tu lis ${seen ? `${seen} kHz` : '0 Hz'}`}`;
      });
    },

    /* Amplitude modulation: the signal for a chosen m, and its envelope next to what was sent. */
    am(lab) {
      const sent = (m, p) => 1 + m * Math.cos(4 * Math.PI * p);
      slide(lab, value => {
        const m = value / 10, ty = y => 150 - y * 46, ey = y => 206 - y * 64;
        const edge = sign => curve(200, p => [24 + p * 372, ty(sign * sent(m, p))]);
        lab.querySelector('[data-plot=wave]').innerHTML = `<path class="ax" d="M24 20V280M24 150H408"/>${label(396, 172, 't')}<path class="curve is-thin" style="stroke-width:2" d="${curve(1500, p => [24 + p * 372, ty(sent(m, p) * Math.cos(56 * Math.PI * p))])}"/><path class="dash" style="stroke:#121E35" d="${edge(1)}${edge(-1)}"/>`;
        const shape = f => curve(300, p => [22 + p * 258, ey(f(p))]);
        lab.querySelector('[data-plot=envelope]').innerHTML = `<path class="ax" d="M22 30V270M22 206H292"/><path class="curve" d="${shape(p => Math.abs(sent(m, p)))}"/><path class="dash" style="stroke:#121E35" d="${shape(p => sent(m, p))}"/>`;
        return `m = ${fr(m)} · ${m === 0 ? 'porteuse seule' : m < 1 ? 'enveloppe fidèle' : m === 1 ? 'à la limite' : 'surmodulation'}`;
      });
    },
    /* Density of air in a small cube: 60 measures. The spread is 1/√N for N molecules. */
    meso(lab) {
      const noise = []; // the same 60 normal draws for every size
      for (let i = 0, seed = 10; i < 60; i++) {
        const next = () => { seed = seed * 16807 % 2147483647; return seed / 2147483647; };
        noise.push(Math.sqrt(-2 * Math.log(next())) * Math.cos(2 * Math.PI * next()));
      }
      const spread = side => 1 / Math.sqrt(2.4e25 * (side * 1e-9) ** 3), sx = side => 62 + (Math.log10(side) - 1) * 104, sy = gap => 26 - (Math.log10(gap) + .4) * 56;
      const percent = gap => fr(gap < .001 ? (gap * 100).toFixed(2) : gap < .1 ? (gap * 100).toFixed(1) : Math.round(gap * 100));
      slide(lab, index => {
        const side = 10 ** (1 + index / 4), gap = spread(side), ty = y => 150 - (y - 1) * 200;
        lab.querySelector('[data-plot=density]').innerHTML = `<path class="ax" d="M44 20V280H410"/>${word(36, ty(1) + 5, '1', 'text-anchor="end"')}${word(36, ty(1.5) + 5, '1,5', 'text-anchor="end"')}${word(36, ty(.5) + 5, '0,5', 'text-anchor="end"')}<path class="dash" d="M44 ${ty(1)}H410"/><path class="curve is-thin" d="M${noise.map((g, i) => `${(50 + i * 6).toFixed(1)} ${ty(1 + g * gap).toFixed(1)}`).join('L')}"/>`;
        lab.querySelector('[data-plot=spread]').innerHTML = `<path class="ax" d="M62 16V252H290"/>${[[.1, '10 %'], [.01, '1 %'], [.001, '0,1 %']].map(([g, name]) => `<path class="ax" style="stroke:#D5DCE7" d="M62 ${sy(g).toFixed(1)}H286"/>${word(56, sy(g) + 5, name, 'text-anchor="end"')}`).join('')}${[[10, '10 nm'], [100, '100 nm'], [1000, '1 µm']].map(([s, name]) => word(sx(s), 276, name, `text-anchor="${s === 1000 ? 'end' : 'middle'}"`)).join('')}<path class="curve" d="M${sx(10)} ${sy(spread(10)).toFixed(1)}L${sx(1000)} ${sy(spread(1000)).toFixed(1)}"/>${point(sx(side), sy(gap))}`;
        return `${side < 999 ? `${Math.round(side)} nm` : '1 µm'} · écart ${percent(gap)} %`;
      });
    },

    /* Isothermal atmosphere: pressure up to 20 km, and 300 molecules placed with the same law. */
    atmo(lab) {
      const TOP = 20, dots = Array.from({ length: 300 }, (_, i) => [(i * .618034) % 1, (i + .5) / 300]);
      slide(lab, T => {
        const H = 8.31 * T / (.029 * 9.8) / 1e3, tx = z => 44 + z * 17.8, ty = p => 256 - p * 220;
        lab.querySelector('[data-plot=curve]').innerHTML = `<path class="ax" d="M44 16V256H410"/>${label(12, 42, `P${low(up('0'))}`)}${[5, 10, 15, 20].map(z => word(z === 20 ? 412 : tx(z), 280, z === 20 ? '20 km' : z, `text-anchor="${z === 20 ? 'end' : 'middle'}"`)).join('')}<path class="curve" d="${curve(120, p => [tx(p * TOP), ty(Math.exp(-p * TOP / H))])}"/>${H < TOP ? `<path class="dash" d="M44 ${ty(Math.exp(-1)).toFixed(1)}H${tx(H).toFixed(1)}V256"/>${point(tx(H), ty(Math.exp(-1)))}${label(tx(H) + 10, 248, 'H')}` : ''}`;
        const height = u => -H * Math.log(1 - u * (1 - Math.exp(-TOP / H)));
        lab.querySelector('[data-plot=column]').innerHTML = `<path class="ax" d="M60 12V280H250V12"/>${word(52, 24, '20 km', 'text-anchor="end"')}${word(52, 280, '0', 'text-anchor="end"')}${dots.map(([x, u]) => `<circle cx="${(66 + x * 178).toFixed(1)}" cy="${(277 - height(u) * 13).toFixed(1)}" r="2.6" fill="var(--tone)"/>`).join('')}`;
        return `T = ${T} K · H = ${fr(H.toFixed(1))} km`;
      });
    },

    /* Isothermal compression from P0 to 4 P0 in N steps: each step costs P_ext × ΔV. */
    etapes(lab) {
      const tx = v => 44 + v * 340, ty = p => 262 - p * 56, work = n => n * (4 ** (1 / n) - 1), wx = n => 40 + (n - 1) * 8.4, wy = w => 256 - w * 72;
      slide(lab, n => {
        const r = 4 ** (1 / n), stairs = Array.from({ length: n }, (_, i) => `L${tx(r ** -i).toFixed(1)} ${ty(r ** (i + 1)).toFixed(1)}L${tx(r ** -(i + 1)).toFixed(1)} ${ty(r ** (i + 1)).toFixed(1)}`).join('');
        lab.querySelector('[data-plot=pv]').innerHTML = `<path d="M${tx(1)} ${ty(0)}${stairs}L${tx(.25)} ${ty(0)}Z" style="fill:var(--tone-bg)"/><path class="ax" d="M44 16V262H410"/>${label(52, 24, 'P')}${label(396, 284, 'V')}${label(4, ty(1) + 6, `P${low(up('0'))}`, 17)}${label(2, ty(4) + 6, `${up('4')}P${low(up('0'))}`, 17)}<path class="dash" d="M44 ${ty(1)}H${tx(1)}M44 ${ty(4)}H${tx(.25)}"/><path class="curve" style="stroke:${BLUE}" d="${curve(80, p => { const v = 1 - .75 * p; return [tx(v), ty(1 / v)]; })}"/><path class="v" style="stroke-width:2.4" d="M${tx(1)} ${ty(1)}${stairs}"/><text class="sm" style="font-size:16px;fill:${BLUE}" x="140" y="${n === 1 ? 190 : 60}" ${n === 1 ? '' : 'dx="110"'}>isotherme</text>`;
        lab.querySelector('[data-plot=work]').innerHTML = `<path class="ax" d="M40 16V256H292"/>${label(12, 30, 'W')}<path class="dash" d="M40 ${wy(Math.log(4)).toFixed(1)}H290"/>${label(150, wy(Math.log(4)) + 24, `nRT ${up('ln 4')}`, 17)}${Array.from({ length: 30 }, (_, i) => `<circle cx="${wx(i + 1).toFixed(1)}" cy="${wy(work(i + 1)).toFixed(1)}" r="2.6" fill="#7F8DA6"/>`).join('')}${point(wx(n), wy(work(n)))}${word(288, 280, 'étapes', 'text-anchor="end"')}`;
        return `${n} étape${n > 1 ? 's' : ''} · W = ${fr(work(n).toFixed(2))} nRT`;
      });
    },

    /* Two blocks of 1 kJ/K at 360 K and 280 K: entropy created once the heat Q has moved from hot to cold. */
    contact(lab) {
      const created = q => 1e3 * (Math.log((360 - q) / 360) + Math.log((280 + q) / 280)), tx = q => 44 + q * 4.4, ty = s => 250 - s * 13;
      slide(lab, q => {
        const s = created(q), part = (a, b, style) => `<path class="curve" style="${style}" d="${curve(60, p => { const x = a + (b - a) * p; return [tx(x), ty(created(x))]; })}"/>`;
        lab.querySelector('[data-plot=entropy]').innerHTML = `<path class="ax" d="M44 16V250H410"/>${label(10, 32, `S${low('c')}`)}${word(tx(40), 274, '40 kJ', 'text-anchor="middle"')}${word(412, 274, '80 kJ', 'text-anchor="end"')}<path class="dash" d="M${tx(40)} 250V${ty(created(40)).toFixed(1)}"/>${part(0, 40, '')}${part(40, 80, 'stroke:#B9C3D6;stroke-dasharray:3 8')}${word(tx(70), 74, 'interdit', 'text-anchor="middle"')}${point(tx(q), ty(s))}`;
        const block = (x, T, colour) => `<rect x="${x}" y="${(250 - (T - 240) * 1.6).toFixed(1)}" width="84" height="${((T - 240) * 1.6).toFixed(1)}" rx="8" fill="${colour}"/>${word(x + 42, 274, `${T} K`, 'text-anchor="middle"')}`;
        lab.querySelector('[data-plot=blocks]').innerHTML = `<path class="ax" d="M30 250H280"/>${block(52, 360 - q, '#E3A27E')}${block(166, 280 + q, '#8FABEA')}`;
        return `Q = ${q} kJ · S créée = ${fr(s.toFixed(1)).replace('−0,0', '0,0')} J/K`;
      });
    },

    /* Van der Waals isotherms in reduced units, with the level of the plateau found by the equal-area rule. */
    andrews(lab) {
      const pressure = (t, v) => 8 * t / (3 * v - 1) - 3 / v ** 2;
      const solve = (f, a, b) => { const rising = f(b) > f(a); for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (f(m) > 0 === rising) b = m; else a = m; } return (a + b) / 2; };
      function plateau(t) {
        const turn = v => (3 * v - 1) ** 2 / (4 * v ** 3) - t, low1 = solve(turn, .334, 1), high1 = solve(turn, 1, 60);
        const ends = p => [solve(v => pressure(t, v) - p, .3334, low1), solve(v => pressure(t, v) - p, high1, 400)];
        const area = p => { const [l, g] = ends(p); return 8 * t / 3 * Math.log((3 * g - 1) / (3 * l - 1)) + 3 / g - 3 / l - p * (g - l); };
        const p = solve(area, Math.max(.01, pressure(t, low1) + 1e-6), pressure(t, high1) - 1e-6);
        return [p, ...ends(p)];
      }
      const table = [];
      for (let t = 80; t < 100; t++) table.push([t / 100, ...plateau(t / 100)]);
      const tx = v => 40 + (v - .4) * 78, ty = p => 262 - p * 108, inside = ([x, y]) => x < 408 && y > 16;
      const path = list => `M${list.filter(inside).map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}`;
      const dome = path([...table.map(([, p, l]) => [tx(l), ty(p)]), [tx(1), ty(1)], ...table.slice().reverse().map(([, p, , g]) => [tx(g), ty(p)])]);
      slide(lab, value => {
        const t = value / 100, flat = table.find(row => row[0] === t), points = [];
        for (let v = .42; v < 5.2; v += v < 1 ? .006 : .03) if (!flat || v < flat[2] || v > flat[3]) points.push([tx(v), ty(pressure(t, v))]); else if (points.length && !points.done) { points.push([tx(flat[2]), ty(flat[1])], [tx(flat[3]), ty(flat[1])]); points.done = true; }
        lab.querySelector('[data-plot=pv]').innerHTML = `<path class="ax" d="M40 14V262H412"/>${label(14, 30, 'P')}${label(398, 284, 'v')}<path class="dash" d="${dome}"/>${label(tx(1) - 5, ty(1) - 12, 'C')}<circle cx="${tx(1)}" cy="${ty(1)}" r="4.5" fill="#121E35"/><path class="curve" d="${path(points)}"/>`;
        const px = T => 40 + (T - .78) * 560, line = curve(table.length - 1, p => { const row = table[Math.round(p * (table.length - 1))]; return [px(row[0]), ty(row[1])]; });
        lab.querySelector('[data-plot=pt]').innerHTML = `<path class="ax" d="M40 14V262H292"/>${label(14, 30, 'P')}${label(278, 284, 'T')}<path class="curve" style="stroke:#7F8DA6" d="${line}L${px(1)} ${ty(1)}"/>${label(px(1) + 8, ty(1) - 6, 'C')}<circle cx="${px(1)}" cy="${ty(1)}" r="4.5" fill="#121E35"/><path class="dash" style="stroke:var(--tone)" d="M${px(t).toFixed(1)} 262V20"/>${flat ? point(px(t), ty(flat[1])) : ''}${word(70, 60, 'liquide')}${word(196, 236, 'gaz')}`;
        return `${fr(t)} · ${flat ? `palier à ${fr(flat[1].toFixed(2))} Pc` : t === 1 ? 'isotherme critique' : 'plus de palier'}`;
      });
    },

    /* Air-standard Otto cycle: 1 bar and 300 K at the start, heated by 1200 K at constant volume. */
    otto(lab) {
      const G = 1.4, ratio = a => 1 - a ** (1 - G), rx = a => 40 + (a - 1) * 13, ry = r => 256 - r * 300;
      slide(lab, a => {
        const p2 = a ** G, p3 = a * (300 * a ** (G - 1) + 1200) / 300, p4 = p3 / a ** G, tx = v => 70 + v * 310, ty = p => 256 - p / p3 * 216;
        const adiabat = (from, start, stop) => curve(70, p => { const v = start + (stop - start) * p; return [tx(v), ty(from * (start / v) ** G)]; });
        const loop = `${adiabat(1, 1, 1 / a)}L${tx(1 / a).toFixed(1)} ${ty(p3).toFixed(1)}${adiabat(p3, 1 / a, 1).replace('M', 'L')}L${tx(1)} ${ty(1).toFixed(1)}Z`;
        lab.querySelector('[data-plot=cycle]').innerHTML = `<path d="${loop}" style="fill:var(--tone-bg)"/><path class="ax" d="M52 16V256H412"/>${label(28, 26, 'P')}${label(398, 280, 'V')}${word(tx(1 / a) + 14, 44, `${Math.round(p3)} bar`)}<path class="curve" d="${loop}"/>${[[1, 1, '1', 10, 8], [1 / a, p2, '2', -20, 6], [1 / a, p3, '3', -20, 6], [1, p4, '4', 10, -6]].map(([v, p, n, dx, dy]) => `<circle cx="${tx(v).toFixed(1)}" cy="${ty(p).toFixed(1)}" r="4.5" fill="#121E35"/>${label(tx(v) + dx, ty(p) + dy, up(n))}`).join('')}`;
        lab.querySelector('[data-plot=yield]').innerHTML = `<path class="ax" d="M40 16V256H292"/>${label(12, 30, 'r')}${label(280, 280, 'a')}${[.2, .4, .6].map(r => `<path class="ax" style="stroke:#D5DCE7" d="M40 ${ry(r)}H290"/>${word(290, ry(r) - 5, `${r * 100} %`, 'text-anchor="end"')}`).join('')}<path class="curve" d="${curve(80, p => { const x = 1 + 19 * p; return [rx(x), ry(ratio(x))]; })}"/>${point(rx(a), ry(ratio(a)))}`;
        return `a = ${a} · r = ${Math.round(100 * ratio(a))} %`;
      });
    },

    /* Iron bar of 1 m at 20 °C whose left end is suddenly held at 100 °C: temperature and flux by Fourier series. */
    barre(lab) {
      const TIMES = [[0, 't = 0'], [60, '1 min'], [300, '5 min'], [900, '15 min'], [1800, '30 min'], [3600, '1 h'], [5400, '1 h 30'], [7200, '2 h'], [10800, '3 h'], [16200, '4 h 30'], [21600, '6 h'], [32400, '9 h'], [43200, '12 h']];
      const fade = (n, t) => Math.exp(-((n * Math.PI) ** 2) * 2.3e-5 * t);
      const heat = (x, t) => { if (!t) return x ? 20 : 100; let sum = 100 - 80 * x; for (let n = 1; n <= 160; n++) sum -= 160 / (n * Math.PI) * Math.sin(n * Math.PI * x) * fade(n, t); return sum; };
      const flux = (x, t) => { let sum = 1; for (let n = 1; n <= 160; n++) sum += 2 * Math.cos(n * Math.PI * x) * fade(n, t); return sum; };
      slide(lab, index => {
        const [t, name] = TIMES[index], tx = x => 52 + x * 344, ty = T => 256 - (T - 10) * 2.4, fx = x => 36 + x * 246, fy = j => 256 - Math.min(j, 9) * 46;
        lab.querySelector('[data-plot=profile]').innerHTML = `<path class="ax" d="M52 16V256H410"/>${word(44, ty(100) + 5, '100 °C', 'text-anchor="end" textLength="42"')}${word(44, ty(20) + 5, '20 °C', 'text-anchor="end"')}${word(tx(1), 280, '1 m', 'text-anchor="middle"')}<path class="dash" d="M${tx(0)} ${ty(100)}L${tx(1)} ${ty(20)}"/><path class="curve" d="${curve(120, p => [tx(p), ty(heat(p, t))])}"/>`;
        lab.querySelector('[data-plot=flux]').innerHTML = `<path class="ax" d="M36 16V256H292"/>${label(8, 34, `j${low('Q')}`)}<path class="dash" d="M36 ${fy(1)}H284"/>${t ? `<path class="curve" d="${curve(120, p => [fx(p), fy(flux(p, t))])}"/>` : ''}${word(282, 280, '1 m', 'text-anchor="end"')}`;
        const end = t ? flux(1, t) : 0;
        return `${name} · ${!t ? 'on commence' : end < .01 ? 'le bout droit ne sent rien' : end < .95 ? 'la chaleur arrive' : 'régime stationnaire'}`;
      });
    },

    /* A drop of ink in still water (D = 1e-9 m²/s): the bell widens like the square root of time. */
    tache(lab) {
      const HOURS = [.5, 1, 4, 9, 16, 25, 36, 49, 64, 81, 100], width = h => Math.sqrt(2e-9 * 3600 * h) * 1e3, tx = x => 214 + x * 3.6, ty = c => 250 - c * 218, wx = h => 40 + h * 2.4, wy = w => 256 - w * 8;
      slide(lab, index => {
        const hours = HOURS[index], w = width(hours), peak = width(.5) / w;
        lab.querySelector('[data-plot=profile]').innerHTML = `<path class="ax" d="M18 250H410M214 250V16"/>${label(222, 28, 'C')}${[-40, 40].map(x => word(tx(x), 274, `${fr(x)} mm`, 'text-anchor="middle"')).join('')}<path class="curve" d="${curve(300, p => { const x = -53 + 106 * p; return [tx(x), ty(peak * Math.exp(-x * x / (2 * w * w)))]; })}"/><path class="dash" d="M${tx(-w).toFixed(1)} 250V${ty(peak * .607).toFixed(1)}H${tx(w).toFixed(1)}V250"/>`;
        lab.querySelector('[data-plot=width]').innerHTML = `<path class="ax" d="M40 16V256H292"/>${[10, 20].map(v => `<path class="ax" style="stroke:#D5DCE7" d="M40 ${wy(v)}H290"/>${word(290, wy(v) - 5, `${v} mm`, 'text-anchor="end"')}`).join('')}${word(280, 280, '100 h', 'text-anchor="end"')}<path class="curve" d="${curve(80, p => [wx(100 * p), wy(width(100 * p))])}"/>${point(wx(hours), wy(w))}`;
        return `${hours === .5 ? '30 min' : `${hours} h`} · largeur ${fr(w < 10 ? w.toFixed(1) : Math.round(w))} mm`;
      });
    },

    /* A point on an ellipse: velocity along the track, acceleration towards the inside. */
    frenet(lab) {
      const A = 150, B = 92, speed = f => Math.hypot(A * Math.sin(f), B * Math.cos(f)) / A;
      slide(lab, index => {
        const degrees = index * 15, f = degrees * Math.PI / 180, x = 210 + A * Math.cos(f), y = 150 - B * Math.sin(f), sx = d => 34 + d * .7, sy = v => 262 - v * 200;
        lab.querySelector('[data-plot=track]').innerHTML = `<ellipse class="ax" style="fill:none" cx="210" cy="150" rx="${A}" ry="${B}"/>${arrow(x, y, x - A * .55 * Math.sin(f), y - B * .55 * Math.cos(f), BLUE)}${arrow(x, y, x - A * .5 * Math.cos(f), y + B * .5 * Math.sin(f))}<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="7" fill="#121E35"/>`;
        lab.querySelector('[data-plot=speed]').innerHTML = `<path class="ax" d="M34 16V262H292"/>${label(8, 32, 'v')}${[0, 180, 360].map(d => word(sx(d), 284, `${d}°`, `text-anchor="${d === 360 ? 'end' : 'middle'}"`)).join('')}<path class="curve" style="stroke:${BLUE}" d="${curve(90, p => [sx(p * 360), sy(speed(p * 2 * Math.PI))])}"/>${point(sx(degrees), sy(speed(f)))}`;
        const turn = degrees % 180;
        return `${degrees}° · ${turn === 0 ? 'vitesse minimale' : turn === 90 ? 'vitesse maximale' : turn < 90 ? 'il accélère' : 'il freine'}`;
      });
    },

    /* A 1 kg block on a tilted board with f = 0.5: friction adapts, then the block slides. */
    pente(lab) {
      const G = 9.8, F = .5, rad = d => d * Math.PI / 180, slips = d => Math.tan(rad(d)) > F, friction = d => slips(d) ? F * G * Math.cos(rad(d)) : G * Math.sin(rad(d));
      slide(lab, d => {
        const a = rad(d), along = [Math.cos(a), -Math.sin(a)], up = [-Math.sin(a), -Math.cos(a)], foot = [54 + 190 * along[0], 262 + 190 * along[1]], c = [foot[0] + 24 * up[0], foot[1] + 24 * up[1]], N = 7 * G * Math.cos(a), T = 7 * friction(d);
        lab.querySelector('[data-plot=board]').innerHTML = `<path class="ax" d="M54 262H410"/><path class="w" style="stroke-width:4" d="M54 262L${(54 + 330 * along[0]).toFixed(1)} ${(262 + 330 * along[1]).toFixed(1)}"/><rect x="-32" y="-48" width="64" height="48" rx="4" fill="#E9EDF5" stroke="#121E35" stroke-width="2" transform="translate(${foot[0].toFixed(1)} ${foot[1].toFixed(1)}) rotate(${-d})"/>
          ${arrow(c[0], c[1], c[0], c[1] + 7 * G, BLUE)}${arrow(foot[0], foot[1], foot[0] + N * up[0], foot[1] + N * up[1])}${T > 4 ? arrow(foot[0], foot[1], foot[0] + T * along[0], foot[1] + T * along[1]) : ''}${d ? label(112 + d * .6, 256, 'α') : ''}`;
        const sx = x => 40 + x * 5.4, sy = t => 256 - t * 46;
        lab.querySelector('[data-plot=friction]').innerHTML = `<path class="ax" d="M40 16V256H292"/>${label(48, 30, `R${low('T')}`)}${[0, 45].map(x => word(sx(x), 278, `${x}°`, 'text-anchor="middle"')).join('')}<path class="dash" d="M${sx(26.57).toFixed(1)} 256V${sy(4.38).toFixed(1)}"/>${word(sx(26.57), 278, '26,6°', 'text-anchor="middle"')}<path class="curve" d="${curve(90, p => [sx(45 * p), sy(friction(45 * p))])}"/>${point(sx(d), sy(friction(d)))}`;
        return `α = ${d}° · ${slips(d) ? `il glisse, a = ${fr((G * (Math.sin(a) - F * Math.cos(a))).toFixed(2))} m/s²` : 'immobile'}`;
      });
    },

    /* A roller coaster without friction, released at height h: where it can go, and how fast. */
    bosse(lab) {
      const STOPS = [[0, 8], [2.5, 0], [5, 4], [7.5, 1], [10, 8]];
      const height = x => { const i = Math.min(3, Math.floor(x / 2.5)), [a, p] = STOPS[i], q = STOPS[i + 1][1]; return p + (q - p) * (1 - Math.cos(Math.PI * (x - a) / 2.5)) / 2; };
      slide(lab, h => {
        const tx = x => 24 + x * 37.6, ty = z => 270 - z * 30, sx = x => 26 + x * 26, sy = v => 150 - v * 11, inside = [];
        for (let x = 0; x <= 10.0001; x += .02) if (height(Math.min(x, 10)) <= h + 1e-9 && (h > 4 || x <= 5.001)) inside.push(Math.min(x, 10));
        const line = list => `M${list.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}`, v = x => Math.sqrt(Math.max(0, 19.6 * (h - height(x)))), from = inside[0], to = inside[inside.length - 1];
        lab.querySelector('[data-plot=track]').innerHTML = `<path d="${line([[tx(from), ty(h)], ...inside.map(x => [tx(x), ty(height(x))]), [tx(to), ty(h)]])}Z" style="fill:var(--tone-bg)"/><path class="ax" d="M24 14V270H410"/>${label(30, 26, 'z')}<path class="dash" d="M24 ${ty(h)}H404"/><path class="w" style="fill:none;stroke-width:3" d="${curve(200, p => [tx(10 * p), ty(height(10 * p))])}"/>${point(tx(from), ty(h) - 7)}`;
        lab.querySelector('[data-plot=phase]').innerHTML = `<path class="ax" d="M26 14V286M26 150H292"/>${label(34, 28, 'v')}${label(280, 172, 'x')}<path class="curve" d="${line([...inside.map(x => [sx(x), sy(v(x))]), ...inside.slice().reverse().map(x => [sx(x), sy(-v(x))])])}Z"/>`;
        return `h = ${fr(h)} m · ${h < 4 ? 'bloqué à gauche' : h === 4 ? 'il s’arrête au sommet' : `il passe à ${fr(v(5).toFixed(1))} m/s`}`;
      });
    },

    /* Electrons accelerated by U, then bent by 1 mT coming out of the screen. */
    cercle(lab) {
      const radius = U => Math.sqrt(2 * 9.11e-31 * U / 1.6e-19) / 1e-3 * 100;
      const field = Array.from({ length: 28 }, (_, i) => { const x = 36 + (i % 7) * 58, y = 36 + Math.floor(i / 7) * 76; return `<circle cx="${x}" cy="${y}" r="6" class="ax" style="fill:none;stroke:#B9C3D6"/><circle cx="${x}" cy="${y}" r="1.7" fill="#B9C3D6"/>`; }).join('');
      slide(lab, U => {
        const R = radius(U), r = R * 17, sx = u => 40 + u * .48, sy = c => 256 - c * 28;
        lab.querySelector('[data-plot=path]').innerHTML = `${field}<circle class="curve" style="fill:none" cx="${(360 - r).toFixed(1)}" cy="150" r="${r.toFixed(1)}"/><path class="dash" d="M${(360 - r).toFixed(1)} 150H360"/>${label(360 - r / 2 - 6, 142, 'R')}${arrow(360, 150, 360, 92, BLUE)}${label(370, 106, 'v')}<circle cx="360" cy="150" r="7" fill="#121E35"/>`;
        lab.querySelector('[data-plot=radius]').innerHTML = `<path class="ax" d="M40 16V256H292"/>${label(12, 30, 'R')}${[4, 8].map(c => `<path class="ax" style="stroke:#D5DCE7" d="M40 ${sy(c)}H290"/>${word(48, sy(c) - 5, `${c} cm`)}`).join('')}${word(288, 278, '500 V', 'text-anchor="end"')}<path class="curve" d="${curve(80, p => [sx(500 * p), sy(radius(500 * p))])}"/>${point(sx(U), sy(R))}`;
        return `U = ${U} V · R = ${fr(R.toFixed(1))} cm`;
      });
    },

    /* Forced oscillator: position (its peak needs Q > 0.71) and speed (its peak never moves). */
    resonance(lab) {
      const VALUES = [.5, .7, 1, 1.5, 2, 3, 5, 7, 10], gain = (u, q) => 1 / Math.hypot(1 - u * u, u / q), speed = (u, q) => u ? 1 / Math.hypot(1, q * (u - 1 / u)) : 0;
      slide(lab, index => {
        const q = VALUES[index], sharp = q > Math.SQRT1_2, at = sharp ? Math.sqrt(1 - 1 / (2 * q * q)) : 0, peak = sharp ? gain(at, q) : 1, top = Math.max(2, peak * 1.12), tx = u => 46 + u * 142, ty = g => 256 - g / top * 230, sx = u => 34 + u * 100, sy = s => 256 - s * 210;
        const digits = value => fr(value >= 9.95 ? Math.round(value) : value.toFixed(1));
        lab.querySelector('[data-plot=position]').innerHTML = `<path class="ax" d="M46 14V256H412"/><path class="dash" d="M46 ${ty(1).toFixed(1)}H404"/>${word(38, ty(1) + 5, '1', 'text-anchor="end"')}${label(tx(1) - 7, 280, `ω${low(up('0'))}`)}${label(398, 280, 'ω')}<path class="dash" d="M${tx(1)} 256V20"/><path class="curve" d="${curve(500, p => [tx(2.5 * p), ty(gain(2.5 * p, q))])}"/>${sharp ? point(tx(at), ty(peak)) + word(tx(at) + 14, ty(peak) + 4, `× ${digits(peak)}`) : ''}`;
        lab.querySelector('[data-plot=speed]').innerHTML = `<path class="ax" d="M34 14V256H292"/><path class="dash" d="M34 ${sy(Math.SQRT1_2).toFixed(1)}H288M${sx(1)} 256V${sy(1)}"/>${label(sx(1) - 7, 280, `ω${low(up('0'))}`)}${label(280, 280, 'ω')}<path class="curve" style="stroke:${BLUE}" d="${curve(400, p => [sx(2.5 * p), sy(speed(2.5 * p, q))])}"/>`;
        return `Q = ${fr(q)} · ${sharp ? `pic à ${fr(at.toFixed(2))} ω0` : 'pas de pic'}`;
      });
    },

    /* A 25 cm spanner pushed with 100 N: the lever arm is the distance to the line of the force. */
    levier(lab) {
      slide(lab, d => {
        const a = d * Math.PI / 180, s = Math.abs(Math.sin(a)) < 1e-9 ? 0 : Math.sin(a), O = [84, 150], P = [294, 150], u = [Math.cos(a), -Math.sin(a)], along = (O[0] - P[0]) * u[0], H = [P[0] + along * u[0], P[1] + along * u[1]];
        const arm = 25 * s, digits = value => fr(Number(value.toFixed(1))), sx = x => 40 + x * 1.36, sy = m => 256 - m * 8.6;
        lab.querySelector('[data-plot=key]').innerHTML = `<path d="M${O[0]} ${O[1]}H${P[0]}" stroke="#7F8DA6" stroke-width="16" stroke-linecap="round"/><circle cx="${O[0]}" cy="${O[1]}" r="21" fill="#7F8DA6"/><circle cx="${O[0]}" cy="${O[1]}" r="9" fill="#fff"/><path class="dash" d="M${(P[0] - 260 * u[0]).toFixed(1)} ${(P[1] - 260 * u[1]).toFixed(1)}L${(P[0] + 260 * u[0]).toFixed(1)} ${(P[1] + 260 * u[1]).toFixed(1)}"/>
          ${s ? `<path class="dash" style="stroke:var(--tone);stroke-width:3" d="M${O[0]} ${O[1]}L${H[0].toFixed(1)} ${H[1].toFixed(1)}"/>` : ''}${arrow(P[0], P[1], P[0] + 90 * u[0], P[1] + 90 * u[1], BLUE, 3.4)}${label(P[0] + 90 * u[0] + (d > 90 ? -26 : 12), P[1] + 90 * u[1] + (d < 20 || d > 160 ? -14 : 6), 'F')}<circle cx="${P[0]}" cy="${P[1]}" r="6" fill="#121E35"/>`;
        lab.querySelector('[data-plot=moment]').innerHTML = `<path class="ax" d="M40 16V256H292"/>${[10, 20].map(m => `<path class="ax" style="stroke:#D5DCE7" d="M40 ${sy(m)}H290"/>${word(sx(90), sy(m) - 6, `${m} N·m`, 'text-anchor="middle"')}`).join('')}${[0, 90, 180].map(x => word(sx(x), 278, `${x}°`, 'text-anchor="middle"')).join('')}<path class="curve" d="${curve(90, p => [sx(180 * p), sy(25 * Math.sin(Math.PI * p))])}"/>${point(sx(d), sy(arm))}`;
        return `${d}° · bras ${digits(arm)} cm · ${digits(arm)} N·m`;
      });
    },

    /* A satellite launched at right angles, with a chosen fraction of the circular speed. */
    orbite(lab) {
      const VALUES = [.7, .8, .9, .95, 1, 1.1, 1.2, 1.3, Math.SQRT2, 1.5, 1.6];
      slide(lab, index => {
        const u = VALUES[index], u2 = index === 8 ? 2 : u * u, r = angle => u2 / (1 + (u2 - 1) * Math.cos(angle)), total = u2 / 2 - 1, well = x => u2 / (2 * x * x) - 1 / x, last = u2 < 2 ? 2 * Math.PI : Math.acos((u2 / 9 - 1) / (u2 - 1));
        lab.querySelector('[data-plot=orbit]').innerHTML = `<circle class="dash" style="fill:none" cx="320" cy="150" r="40"/><path class="curve" d="${curve(400, p => { const a = last * p, d = 40 * r(a); return [320 + d * Math.cos(a), 150 - d * Math.sin(a)]; })}"/><circle cx="320" cy="150" r="13" fill="#E9A23B"/>${arrow(360, 150, 360, 150 - 46 * u, BLUE)}<circle cx="360" cy="150" r="6" fill="#121E35"/>`;
        const sx = x => 34 + x * 42, sy = e => 128 - e * 104, reach = [];
        for (let x = .3; x < 6.1; x += .01) if (well(x) <= total + 1e-3) reach.push(x);
        lab.querySelector('[data-plot=energy]').innerHTML = `<path class="ax" d="M34 14V286M34 128H292"/>${label(42, 28, 'E')}${label(280, 118, 'r')}<path class="curve is-thin" style="stroke:#7F8DA6;stroke-width:3" d="${curve(300, p => { const x = .42 + 5.6 * p; return [sx(x), Math.max(8, sy(well(x)))]; })}"/><path class="dash" d="M34 ${sy(total).toFixed(1)}H288"/><path class="curve" d="M${sx(reach[0]).toFixed(1)} ${sy(total).toFixed(1)}H${Math.min(290, sx(reach[reach.length - 1])).toFixed(1)}"/>${index === 4 ? point(sx(1), sy(total)) : ''}`;
        const period = (2 - u2) ** -1.5;
        return `v = ${index === 4 ? '' : `${fr(Number(u.toFixed(2)))} `}v0 · ${index === 4 ? 'cercle' : index === 8 ? 'parabole' : u2 > 2 ? 'hyperbole' : `ellipse, T = ${fr(period.toFixed(1))} T0`}`;
      });
    },

    /* A puck thrown from the centre of a merry-go-round (1 rad/s, 2 m/s), seen from it and from the ground. */
    manege(lab) {
      slide(lab, t => {
        const place = (cx, scale, time, turn) => { const a = Math.PI / 2 - turn * time, d = 2 * time * scale; return [cx + d * Math.cos(a), 150 - d * Math.sin(a)]; };
        const disc = (cx, r, turn) => `<circle cx="${cx}" cy="150" r="${r}" style="fill:var(--tone-bg);stroke:#B9C3D6;stroke-width:2"/>${[0, 1, 2, 3].map(i => { const a = turn + i * Math.PI / 2; return `<path class="ax" style="stroke:${i ? '#D5DCE7' : '#7F8DA6'};stroke-width:${i ? 1.5 : 3}" d="M${cx} 150L${(cx + r * Math.cos(a)).toFixed(1)} ${(150 - r * Math.sin(a)).toFixed(1)}"/>`; }).join('')}`;
        const view = (cx, r, scale, turn, face) => { const [x, y] = place(cx, scale, t, turn); return `${disc(cx, r, face)}<path class="dash" d="M${cx} 150V${150 - r}"/><path class="curve" d="${curve(120, p => place(cx, scale, p * t, turn))}"/><circle cx="${cx}" cy="150" r="4" fill="#121E35"/>${point(x, y)}`; };
        lab.querySelector('[data-plot=turning]').innerHTML = view(210, 132, 21, 1, Math.PI / 2);
        lab.querySelector('[data-plot=ground]').innerHTML = view(150, 126, 20, 0, Math.PI / 2 + t);
        return `t = ${fr(t)} s · ${t ? `dévié de ${Math.round(t * 180 / Math.PI)}°` : 'au départ'}`;
      });
    },

    /* A rocket that bursts in two at the top of its flight: the centre of mass keeps to its parabola. */
    eclat(lab) {
      const tx = x => 24 + x * 7.4, ty = z => 268 - z * 11.4, high = t => 19.6 * t - 4.9 * t * t;
      slide(lab, t => {
        const later = Math.max(0, t - 2), left = 10 * t - 5 * later, right = 10 * t + 5 * later, z = high(t);
        const piece = (x, y) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="8" fill="var(--tone)"/>`, mass = (x, y) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5" fill="#121E35"/>`;
        const branch = side => later ? `<path class="curve" d="${curve(60, p => { const s = later * p; return [tx(20 + (10 + side * 5) * s), ty(high(2 + s))]; })}"/>` : '';
        lab.querySelector('[data-plot=flight]').innerHTML = `<path class="ax" d="M24 14V268H412"/>${word(tx(20), 290, '20 m', 'text-anchor="middle"')}${word(tx(40), 290, '40 m', 'text-anchor="middle"')}<path class="dash" d="${curve(90, p => [tx(40 * p), ty(high(4 * p))])}"/>${branch(-1)}${branch(1)}${piece(tx(left), ty(z))}${piece(tx(right), ty(z))}${mass(tx(10 * t), ty(z))}${label(tx(10 * t) - 7, ty(z) - 14, 'G')}`;
        lab.querySelector('[data-plot=own]').innerHTML = `<path class="ax" d="M20 150H284"/>${later ? `<path class="curve" d="M${150 - 55 * later} 150H${150 + 55 * later}"/>` : ''}${piece(150 - 55 * later, 150)}${piece(150 + 55 * later, 150)}${mass(150, 150)}${label(143, 132, 'G')}`;
        return `t = ${fr(t)} s · ${t < 2 ? 'un seul morceau' : t === 2 ? 'elle éclate' : `à ${fr(Number(left.toFixed(1)))} m et ${fr(Number(right.toFixed(1)))} m`}`;
      });
    },

    /* Heavy pendulum: phase portrait, and its period from the arithmetic-geometric mean. */
    pendule(lab) {
      const period = d => { let a = 1, b = Math.cos(d * Math.PI / 360); for (let i = 0; i < 20; i++) [a, b] = [(a + b) / 2, Math.sqrt(a * b)]; return 1 / a; };
      const tx = q => 210 + q * 40, ty = w => 148 - w * 52, sx = d => 40 + d * 1.4, sy = r => 256 - (r - 1) * 144;
      const closed = d => { const c = Math.cos(d * Math.PI / 180), top = d * Math.PI / 180; return curve(240, p => { const s = Math.cos(2 * Math.PI * p), q = top * s, w = Math.sqrt(Math.max(0, 2 * (Math.cos(q) - c))) * (p < .5 ? -1 : 1); return [tx(q), ty(w)]; }); };
      const open = (w0, sign) => curve(200, p => { const q = -4.9 + 9.8 * p; return [tx(q), ty(sign * Math.sqrt(Math.max(0, w0 * w0 - 2 * (1 - Math.cos(q)))))]; });
      slide(lab, d => {
        const grey = path => `<path class="v" style="fill:none;stroke:#C9D1DF;stroke-width:1.8" d="${path}"/>`;
        lab.querySelector('[data-plot=phase]').innerHTML = `<path class="ax" d="M12 148H410M210 14V268"/>${label(398, 140, 'θ')}<text class="it" x="220" y="36" font-size="18">θ</text><circle cx="226.5" cy="18" r="1.8" fill="#121E35"/>${[-180, 180].map(a => word(tx(a * Math.PI / 180), 288, `${fr(a)}°`, 'text-anchor="middle"')).join('')}${grey(closed(50))}${grey(closed(100))}${grey(closed(140))}${grey(open(2.35, 1))}${grey(open(2.35, -1))}<path class="dash" d="${open(2, 1)}${open(2, -1)}"/><path class="curve" d="${d < 180 ? closed(d) : d === 180 ? `${open(2, 1)}${open(2, -1)}` : open(2.35, 1)}"/>`;
        lab.querySelector('[data-plot=period]').innerHTML = `<path class="ax" d="M40 16V256H292"/>${[1, 1.5, 2].map(r => `${r > 1 ? `<path class="ax" style="stroke:#D5DCE7" d="M40 ${sy(r)}H290"/>` : ''}${word(33, sy(r) + 5, fr(r), 'text-anchor="end"')}`).join('')}${word(sx(90), 278, '90°', 'text-anchor="middle"')}${word(296, 278, '180°', 'text-anchor="end"')}<path class="curve" d="${curve(120, p => [sx(172 * p), sy(period(172 * p))])}"/>${d < 180 ? point(sx(d), sy(period(d))) : ''}`;
        return d < 180 ? `${d}° · T = ${fr(period(d).toFixed(2))} T0` : d === 180 ? '180° · équilibre instable' : 'Il fait des tours';
      });
    },

    /* 1 cm of water between two plates; the lower one starts to move at t = 0. */
    couette(lab) {
      const TIMES = [0, .5, 1, 2, 5, 10, 20, 50, 100, 120], fade = (n, t) => Math.exp(-((n * Math.PI) ** 2) * t / 100);
      const speed = (y, t) => { if (!t) return y ? 0 : 1; let sum = 1 - y; for (let n = 1; n <= 120; n++) sum -= 2 / (n * Math.PI) * Math.sin(n * Math.PI * y) * fade(n, t); return Math.max(0, sum); };
      const force = t => { if (t < .3) return 0; let sum = 1; for (let n = 1; n <= 120; n++) sum += 2 * (n % 2 ? -1 : 1) * fade(n, t); return Math.max(0, sum); };
      slide(lab, index => {
        const t = TIMES[index], tx = v => 70 + v * 270, ty = y => 256 - y * 206, sx = s => 40 + s * 2.05, sy = f => 256 - f * 206;
        const rows = Array.from({ length: 9 }, (_, i) => (i + 1) / 10).filter(y => speed(y, t) > .05).map(y => arrow(70, ty(y), tx(speed(y, t)), ty(y), BLUE, 2)).join('');
        lab.querySelector('[data-plot=profile]').innerHTML = `<rect x="30" y="${ty(1)}" width="370" height="206" fill="#EAF0FC"/><rect x="30" y="${ty(1) - 14}" width="370" height="14" fill="#7F8DA6"/><rect x="30" y="256" width="370" height="14" fill="#7F8DA6"/>${arrow(330, 286, 392, 286, '#121E35')}${word(320, 291, 'la plaque avance', 'text-anchor="end"')}<path class="dash" d="M70 256V${ty(1)}L70 ${ty(1)}L${tx(1)} 256"/>${rows}<path class="curve" d="${curve(120, p => [tx(speed(p, t)), ty(p)])}"/>`;
        lab.querySelector('[data-plot=force]').innerHTML = `<path class="ax" d="M40 16V256H292"/>${label(12, 30, 'F')}<path class="dash" d="M40 ${sy(1)}H288"/>${word(sx(60), 278, '60 s', 'text-anchor="middle"')}${word(292, 278, '120 s', 'text-anchor="end"')}<path class="curve" d="${curve(120, p => [sx(120 * p), sy(force(120 * p))])}"/>${point(sx(t), sy(force(t)))}`;
        return `${t === 120 ? '2 min' : `${fr(t)} s`} · ${!t ? 'on commence' : force(t) < .01 ? 'le haut ne sent rien' : force(t) < .95 ? 'le mouvement monte' : 'régime établi'}`;
      });
    },

    /* Steady flow in a narrowing pipe: v = 1 + 3x, so the particle speeds up while nothing changes in time. */
    convergent(lab) {
      slide(lab, percent => {
        const at = percent / 100, v = 1 + 3 * at, tx = x => 26 + x * 300, half = x => 104 / (1 + 3 * x), sx = x => 40 + x * 246, sy = s => 256 - s * 54, edge = sign => curve(60, p => [tx(p * 1.0), 150 + sign * half(p)]);
        const lines = [.35, .7].flatMap(k => [k, -k]).map(k => `<path class="v" style="fill:none;stroke:#A9BCE8;stroke-width:1.6" d="${curve(60, p => [tx(p), 150 + k * half(p)])}H410"/>`).join('');
        lab.querySelector('[data-plot=pipe]').innerHTML = `<path d="${edge(-1)}H410V${150 + half(1)}${curve(60, p => [tx(1 - p), 150 + half(1 - p)]).replace('M', 'L')}Z" fill="#EAF0FC"/>${lines}<path class="w" style="fill:none" d="${edge(-1)}H410"/><path class="w" style="fill:none" d="${edge(1)}H410"/>${arrow(tx(at), 150, tx(at) + 21 * v, 150, BLUE, 3.4)}${point(tx(at), 150)}`;
        lab.querySelector('[data-plot=curves]').innerHTML = `<path class="ax" d="M40 16V256H292"/>${label(48, 28, 'v')}${[1, 2, 3, 4].map(s => word(32, sy(s) + 5, s, 'text-anchor="end"')).join('')}${word(sx(1), 278, '1 m', 'text-anchor="middle"')}<path class="curve" style="stroke:${BLUE}" d="M${sx(0)} ${sy(1)}L${sx(1)} ${sy(4)}"/>${point(sx(at), sy(v))}`;
        return `v = ${fr(Number(v.toFixed(1)))} m/s · a = ${fr(Number((3 * v).toFixed(1)))} m/s²`;
      });
    },

    /* Poiseuille flow with the same pressure drop in a narrower pipe: the flow goes like the fourth power. */
    tuyau(lab) {
      slide(lab, percent => {
        const k = percent / 100, half = 112 * k, sx = x => 40 + x * 240, sy = d => 256 - d * 216, shape = r => curve(60, p => { const y = -1 + 2 * p; return [90 + 270 * r * r * (1 - y * y), 150 + 112 * r * y]; });
        const rows = [-.75, -.5, -.25, 0, .25, .5, .75].map(y => arrow(90, 150 + half * y, 90 + 270 * k * k * (1 - y * y), 150 + half * y, BLUE, 2)).join('');
        lab.querySelector('[data-plot=profile]').innerHTML = `<rect x="20" y="${150 - half}" width="386" height="${2 * half}" fill="#EAF0FC"/><path class="dash" d="M20 38H406M20 262H406${shape(1)}"/><path class="w" style="stroke-width:4" d="M20 ${150 - half}H406M20 ${150 + half}H406"/>${rows}<path class="curve" d="${shape(k)}"/>`;
        lab.querySelector('[data-plot=flow]').innerHTML = `<path class="ax" d="M40 16V256H292"/>${[.5, 1].map(d => `<path class="ax" style="stroke:#D5DCE7" d="M40 ${sy(d)}H290"/>${word(48, sy(d) - 5, `${d * 100} %`)}`).join('')}${word(sx(.5), 278, '50 %', 'text-anchor="middle"')}${word(292, 278, '100 %', 'text-anchor="end"')}<path class="curve" d="${curve(80, p => [sx(p), sy(p ** 4)])}"/>${point(sx(k), sy(k ** 4))}`;
        return `R = ${percent} % · débit ${Math.round(100 * k ** 4)} %`;
      });
    },

    /* Wind turbine: share of the wind's power taken for a chosen v2/v1. */
    betz(lab) {
      const VALUES = [0, .1, .2, 1 / 3, .4, .5, .6, .7, .8, .9, 1], share = x => (1 + x) * (1 - x * x) / 2;
      slide(lab, index => {
        const x = VALUES[index], before = 64 * Math.sqrt((1 + x) / 2), after = Math.min(134, x ? 64 * Math.sqrt((1 + x) / (2 * x)) : 134), sx = r => 40 + r * 240, sy = p => 256 - p * 340;
        const side = s => `M14 ${(150 + s * before).toFixed(1)}C90 ${(150 + s * before).toFixed(1)} 140 ${150 + s * 60} 200 ${150 + s * 64}S330 ${(150 + s * after).toFixed(1)} 408 ${(150 + s * after).toFixed(1)}`;
        lab.querySelector('[data-plot=stream]').innerHTML = `<path d="${side(-1)}V${(150 + after).toFixed(1)}C330 ${(150 + after).toFixed(1)} 260 ${150 + 68} 200 214C140 210 90 ${(150 + before).toFixed(1)} 14 ${(150 + before).toFixed(1)}Z" fill="#EAF0FC"/><path class="w" style="fill:none" d="${side(-1)}"/><path class="w" style="fill:none" d="${side(1)}"/><path d="M200 150Q191 116 200 88Q209 116 200 150Q191 184 200 212Q209 184 200 150Z" fill="var(--tone)"/><circle cx="200" cy="150" r="6" fill="#121E35"/>${arrow(24, 150, 104, 150, BLUE, 3.4)}${arrow(222, 150, 222 + 40 * (1 + x), 150, BLUE, 3.4)}${x > .05 ? arrow(322, 150, 322 + 80 * x, 150, BLUE, 3.4) : ''}${label(48, 138, `v${low(up('1'))}`)}${label(236, 138, 'v')}${label(326, 138, `v${low(up('2'))}`)}`;
        lab.querySelector('[data-plot=power]').innerHTML = `<path class="ax" d="M40 16V256H292"/>${[.2, .4, .6].map(p => `<path class="ax" style="stroke:#D5DCE7" d="M40 ${sy(p)}H290"/>${word(290, sy(p) - 5, `${Math.round(p * 100)} %`, 'text-anchor="end"')}`).join('')}${word(sx(1 / 3), 278, '1/3', 'text-anchor="middle"')}${word(sx(1), 278, '1', 'text-anchor="middle"')}<path class="dash" d="M${sx(1 / 3)} 256V${sy(16 / 27).toFixed(1)}"/><path class="curve" d="${curve(80, p => [sx(p), sy(share(p))])}"/>${point(sx(x), sy(share(x)))}`;
        return `v2/v1 = ${fr(Number(x.toFixed(2)))} · ${Math.round(100 * share(x))} % du vent`;
      });
    },

    /* Drude model: drift speed after the field (0.10 V/m, copper) is switched on, and one electron followed for 200 fs with and without the field. The drift of the path is hugely exaggerated. */
    drudeDerive(lab) {
      const SEED = 1032408, SPAN = 200, SPEED = 1.05, PUSH = .011, draws = [];
      for (let i = 0, seed = SEED; i < 120; i++) {
        const next = () => { seed = seed * 16807 % 2147483647; return seed / 2147483647; };
        draws.push([-Math.log(next()), 2 * Math.PI * next()]);
      }
      const walk = (tau, push) => {
        const at = [[START[0], START[1]]], hits = [];
        for (let i = 0, t = 0, [x, y] = START; t < SPAN && i < draws.length; i++) {
          const flight = Math.min(draws[i][0] * tau, SPAN - t), vx = SPEED * Math.cos(draws[i][1]), vy = SPEED * Math.sin(draws[i][1]);
          for (let k = 1; k <= 6; k++) { const s = flight * k / 6; at.push([x + vx * s - push * s * s / 2, y + vy * s]); }
          [x, y] = at[at.length - 1]; t += flight;
          if (t < SPAN) hits.push([x, y]);
        }
        return { at, hits, end: at[at.length - 1] };
      };
      const START = [205, 170], line = at => `M${at.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}`;
      slide(lab, tau => {
        const limit = .01759 * tau, tx = t => 52 + t * 1.4, ty = v => 256 - v * 232, speed = t => limit * (1 - Math.exp(-t / tau));
        lab.querySelector('[data-plot=speed]').innerHTML = `<path class="ax" style="stroke:#D5DCE7" d="M52 ${ty(.5)}H402"/><path class="ax" d="M52 14V256H410"/>${word(44, ty(.5) + 5, '0,5', 'text-anchor="end"')}${word(44, 262, '0', 'text-anchor="end"')}${word(60, 24, 'v en mm/s')}${word(402, 280, '250 fs', 'text-anchor="end"')}<path class="dash" d="M52 ${ty(limit).toFixed(1)}H402M${tx(tau).toFixed(1)} ${ty(speed(tau)).toFixed(1)}V256"/><path class="curve" d="${curve(200, p => [tx(p * 250), ty(speed(p * 250))])}"/>${point(tx(tau), ty(speed(tau)))}${label(tx(tau) - 5, 280, 'τ', 20)}`;
        const free = walk(tau, 0), pushed = walk(tau, PUSH), dot = ([x, y]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3" fill="#121E35"/>`;
        lab.querySelector('[data-plot=path]').innerHTML = `${arrow(200, 24, 268, 24, BLUE)}${label(276, 31, 'E', 20)}<path class="dash" d="${line(free.at)}"/><path class="curve is-thin" d="${line(pushed.at)}"/>${pushed.hits.map(dot).join('')}<circle cx="${START[0]}" cy="${START[1]}" r="6" fill="#fff" stroke="#121E35" stroke-width="2"/><circle cx="${free.end[0].toFixed(1)}" cy="${free.end[1].toFixed(1)}" r="6" fill="#7F8DA6"/>${point(...pushed.end)}`;
        return `τ = ${tau} fs · v = ${fr(limit.toFixed(2))} mm/s`;
      });
    },

    /* Plane capacitor (200 cm2, 500 V at 2 mm): the gap changes, with the charge kept (left) or the voltage kept (right). One arrow per drawn charge. */
    condoPlaques(lab) {
      const GAPS = [1, 1.5, 2, 3, 4, 6], sx = e => 40 + e * 40, sy = w => 256 - w * 72, times = r => r > 1 ? `× ${fr(+r.toFixed(2))}` : `÷ ${fr(+(1 / r).toFixed(2))}`;
      slide(lab, index => {
        const e = GAPS[index], top = 246 - 29 * e, C = 177 / e;
        const plates = (left, count, colour, title, under) => {
          const xs = Array.from({ length: count }, (_, i) => left + (i + .5) * 168 / count), sign = (x, y, plus) => `<path d="M${(x - 4).toFixed(1)} ${y}h8${plus ? `M${x.toFixed(1)} ${y - 4}v8` : ''}" style="fill:none;stroke:${colour};stroke-width:2"/>`;
          return `${word(left + 84, 20, title, 'text-anchor="middle" font-weight="700"')}<path class="w" style="stroke-width:5" d="M${left} ${top}H${left + 168}M${left} 246H${left + 168}"/>${xs.map(x => sign(x, top - 11, true) + sign(x, 258, false) + arrow(x, top + 5, x, 240, colour, 2)).join('')}${word(left + 84, 288, under, 'text-anchor="middle"')}`;
        };
        lab.querySelector('[data-plot=plates]').innerHTML = plates(22, 6, 'var(--tone)', 'Q fixée', `U = ${250 * e} V`) + plates(230, 12 / e, BLUE, 'U fixée', 'U = 500 V');
        lab.querySelector('[data-plot=energy]').innerHTML = `<path class="ax" d="M40 16V256H292"/>${[1, 2, 3].map(w => `<path class="ax" style="stroke:#D5DCE7" d="M40 ${sy(w)}H290"/>${word(32, sy(w) + 5, `× ${w}`, 'text-anchor="end"')}`).join('')}${[2, 4, 6].map(v => word(sx(v), 278, `${v} mm`, 'text-anchor="middle"')).join('')}<path class="curve" d="${curve(40, p => [sx(1 + 5 * p), sy((1 + 5 * p) / 2)])}"/><path class="curve" style="stroke:${BLUE}" d="${curve(80, p => [sx(1 + 5 * p), sy(2 / (1 + 5 * p))])}"/>${word(204, 92, 'Q fixée', 'text-anchor="end"')}${word(286, 208, 'U fixée', 'text-anchor="end"')}${point(sx(e), sy(e / 2))}${point(sx(e), sy(2 / e)).replace('var(--tone)', BLUE)}`;
        return `e = ${fr(e)} mm, C = ${Math.round(C)} pF · énergie ${e === 2 ? 'de départ' : `${times(e / 2)} (Q) ou ${times(2 / e)} (U)`}`;
      });
    },

    /* Skin effect in copper: current density against depth for a chosen frequency, and the skin depth against frequency. */
maxwellPeau(lab) {
  const STEPS = [[50, '50 Hz'], [100, '100 Hz'], [200, '200 Hz'], [500, '500 Hz'], [1e3, '1 kHz'], [2e3, '2 kHz'], [5e3, '5 kHz'], [1e4, '10 kHz'], [2e4, '20 kHz'], [5e4, '50 kHz'], [1e5, '100 kHz']];
  const depth = f => 1e3 * Math.sqrt(2 / (4e-7 * Math.PI * 5.9e7 * 2 * Math.PI * f));
  slide(lab, index => {
    const [f, name] = STEPS[index], d = depth(f), tx = x => 52 + x * 34.4, ty = y => 224 - y * 180, fx = v => 58 + (Math.log10(v) - 1.5) * 60, fy = v => 156 - Math.log10(v) * 92;
    const wave = curve(600, p => [tx(10 * p), ty(Math.exp(-10 * p / d) * Math.cos(10 * p / d))]), top = curve(600, p => [tx(10 * p), ty(Math.exp(-10 * p / d))]);
    lab.querySelector('[data-plot=profile]').innerHTML = `<rect x="52" y="16" width="344" height="246" fill="#F6E3B8" opacity=".45"/><path d="${top}V224H52Z" fill="var(--tone)" opacity=".14"/><path class="ax" d="M52 16V262M52 224H410"/>${word(44, ty(1) + 5, '100 %', 'text-anchor="end" textLength="40"')}${word(44, ty(1 / Math.E) + 5, '37 %', 'text-anchor="end"')}${word(44, 229, '0', 'text-anchor="end"')}<path class="dash" d="M52 ${ty(1 / Math.E).toFixed(1)}H${tx(d).toFixed(1)}V224"/><path d="${wave}" style="fill:none;stroke:${BLUE};stroke-width:2.4"/><path class="curve" d="${top}"/>${point(tx(d), ty(1 / Math.E))}${label(tx(d) + 12, ty(1 / Math.E) - 8, 'δ', 20)}${word(52, 284, '0')}${word(396, 284, '10 mm', 'text-anchor="end"')}${word(224, 284, '5 mm', 'text-anchor="middle"')}`;
    lab.querySelector('[data-plot=depth]').innerHTML = `${[[10, '10 mm'], [1, '1 mm'], [.1, '0,1 mm']].map(([v, t]) => `<path class="ax" style="stroke:#D5DCE7" d="M58 ${fy(v)}H290"/>${word(64, fy(v) - 5, t)}`).join('')}<path class="ax" d="M58 16V262H292"/>${[[100, '100 Hz'], [1e4, '10 kHz']].map(([v, t]) => word(fx(v), 284, t, 'text-anchor="middle"')).join('')}${label(30, 32, 'δ', 20)}<path class="curve" d="${curve(20, p => { const v = 50 * 2000 ** p; return [fx(v), fy(depth(v))]; })}"/>${point(fx(f), fy(d))}`;
    return `${name} · δ = ${fr(d.toFixed(d < 1 ? 2 : 1))} mm`;
  });
},

    /* Rectangular loop seen along its axis in a uniform field: forces, torque and potential energy for a chosen angle. */
    laplaceSpire(lab) {
      slide(lab, angle => {
        const rad = angle * Math.PI / 180, c = Math.cos(rad), s = Math.sin(rad), torque = Math.abs(angle) === 180 ? 0 : -s, ink = '#121E35';
        const ox = 220, oy = 150, half = 72, px = ox - half * s, py = oy - half * c, qx = ox + half * s, qy = oy + half * c;
        const wire = (x, y, d) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="9" style="fill:#fff;stroke:${ink};stroke-width:2"/>${d ? `<path d="M${(x - 5.5).toFixed(1)} ${(y - 5.5).toFixed(1)}l11 11m0 -11l-11 11" style="fill:none;stroke:${ink};stroke-width:2"/>` : `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3" fill="${ink}"/>`}`;
        const turn = Math.abs(torque) < .01 ? '' : (() => {
          const way = Math.sign(torque), r = 128, from = rad + way * .12, to = rad + way * (.12 + .5 * Math.abs(torque)), at = a => [ox + r * Math.cos(a), oy - r * Math.sin(a)], [x, y] = at(to), tilt = Math.atan2(-way * Math.sin(to), way * Math.cos(to)) * 180 / Math.PI;
          return `<path d="${curve(30, p => at(from + (to - from) * p))}" style="fill:none;stroke:var(--tone);stroke-width:3"/><path d="M-6 9L0 0L6 9" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${tilt.toFixed(1)})" style="fill:none;stroke:var(--tone);stroke-width:3"/>`;
        })();
        lab.querySelector('[data-plot=loop]').innerHTML = `${[50, 150, 250].map(y => arrow(14, y, 60, y, BLUE, 2.4)).join('')}<text class="it" x="26" y="38" font-size="20" style="fill:${BLUE}">B</text><path class="dash" d="M${ox} ${oy}H400"/><path class="w" style="stroke-width:4" d="M${px.toFixed(1)} ${py.toFixed(1)}L${qx.toFixed(1)} ${qy.toFixed(1)}"/>${arrow(ox, oy, ox + 88 * c, oy - 88 * s, ink, 2.8)}${label(ox + 104 * c - 7, oy - 104 * s + 6, 'm', 20)}${arrow(px, py, px, py - 54)}${arrow(qx, qy, qx, qy + 54)}${wire(px, py, false)}${wire(qx, qy, true)}<circle cx="${ox}" cy="${oy}" r="4" fill="${ink}"/>${turn}`;
        const gx = a => 150 + a * .72, gy = e => 146 - e * 98;
        lab.querySelector('[data-plot=curves]').innerHTML = `<path class="ax" d="M20 146H290M150 262V24"/>${word(gx(-180), 284, '−180°', 'text-anchor="middle"')}${word(150, 284, '0', 'text-anchor="middle"')}${word(gx(180) - 4, 284, '180°', 'text-anchor="middle"')}<path class="dash" style="stroke:${BLUE};stroke-width:2.4" d="${curve(90, p => [gx(-180 + 360 * p), gy(-Math.sin((2 * p - 1) * Math.PI))])}"/><path class="curve" d="${curve(90, p => [gx(-180 + 360 * p), gy(-Math.cos((2 * p - 1) * Math.PI))])}"/><path class="dash" d="M${gx(angle).toFixed(1)} ${gy(-c).toFixed(1)}V${gy(torque).toFixed(1)}"/><circle cx="${gx(angle).toFixed(1)}" cy="${gy(torque).toFixed(1)}" r="5.5" fill="${BLUE}"/>${point(gx(angle), gy(-c))}`;
        const state = !angle ? 'équilibre stable' : Math.abs(angle) === 180 ? 'équilibre instable' : `Γ = ${fr(torque.toFixed(2)).replace(/^(?=\d)/, '+')} mB, retour vers 0°`;
        return `θ = ${fr(angle)}° · ${state}`;
      });
    },

    /* Laplace rails, bar pulled by a constant force (F = 0.10 N, a = 0.20 m, m = 50 g, R = 0.50 ohm): speed and induced current for a chosen B. */
inductionRails(lab) {
  const F = .1, a = .2, m = .05, R = .5, T = 5, tx = t => 52 + t * 68, ty = v => 256 - v * 22, sx = t => 46 + t * 46, sy = i => 44 - i * 180;
  slide(lab, tenths => {
    const B = tenths / 10, k = B * a, top = B ? F * R / (k * k) : Infinity, tau = B ? m * R / (k * k) : Infinity;
    const speed = t => B ? top * (1 - Math.exp(-t / tau)) : F * t / m, current = t => -k * speed(t) / R, last = B ? -F / k : 0;
    lab.querySelector('[data-plot=speed]').innerHTML = `<path class="ax" d="M52 16V256H412"/>${label(60, 26, 'v')}${label(398, 246, 't')}${[5, 10].map(v => `<path class="ax" style="stroke:#D5DCE7" d="M52 ${ty(v)}H392"/>${word(46, ty(v) + 5, v, 'text-anchor="end"')}`).join('')}${word(76, 26, 'en m/s')}${word(tx(5), 280, '5 s', 'text-anchor="middle"')}${top <= 10 ? `<path class="dash" d="M52 ${ty(top).toFixed(1)}H392"/>` : ''}<path class="curve" d="${curve(100, p => [tx(p * T), ty(speed(p * T))])}"/>`;
    lab.querySelector('[data-plot=current]').innerHTML = `<path class="ax" d="M46 16V270M46 44H292"/>${label(54, 264, 'i')}${word(sx(5), 32, '5 s', 'text-anchor="middle"')}${word(38, 49, '0', 'text-anchor="end"')}<path class="ax" style="stroke:#D5DCE7" d="M46 ${sy(-1)}H280"/>${word(42, sy(-1) + 5, '−1 A', 'text-anchor="end"')}${B && last >= -1.2 ? `<path class="dash" d="M46 ${sy(last).toFixed(1)}H280"/>` : ''}<path class="curve" d="${curve(100, p => [sx(p * T), sy(current(p * T))])}"/>`;
    return B ? `B = ${fr(B.toFixed(1))} T · vitesse limite ${fr(top < 10 ? (top + 1e-9).toFixed(1) : Math.round(top))} m/s` : 'B = 0 · pas de courant, pas de frein';
  });
},

    /* Magnetic circuit with an air gap: N = 100, I = 1 A, l = 50 cm, µr = 5000, S = 10 cm². Field lines, and L against the gap e. */
    ferroEntrefer(lab) {
      const field = e => .04 * Math.PI / (e + .1), henry = e => 100 * field(e); // e in mm, B in T, L in mH
      slide(lab, tenths => {
        const e = tenths / 10, B = field(e), L = henry(e), half = e * 32, n = Math.max(1, Math.round(8 * B / field(0))), sx = x => 44 + x * 236, sy = y => 256 - y * 1.7;
        const top = 150 - half, bottom = 150 + half, iron = 'fill:#D5DCE7;stroke:#121E35;stroke-width:2';
        let lines = '';
        for (let i = 0; i < n; i++) {
          const d = 52 * (i + 1) / (n + 1);
          lines += `<path d="M${90 + d} ${30 + d}H${370 - d}V${270 - d}H${90 + d}Z" style="fill:none;stroke:${BLUE};stroke-width:2"/>`;
        }
        const mid = 52 * (Math.floor((n - 1) / 2) + 1) / (n + 1), coil = [96, 120, 144, 168, 192].map(y => `<path class="v" style="stroke-width:4" d="M84 ${y + 6}L148 ${y - 6}"/>`).join('');
        lab.querySelector('[data-plot=circuit]').innerHTML = `<path style="${iron}" d="M90 30H370V${top}H318V82H142V218H318V${bottom}H370V270H90Z"/>${e ? '' : '<path d="M319 150H369" style="stroke:#D5DCE7;stroke-width:4"/>'}
          ${lines}${coil}${arrow(236, 30 + mid, 244, 30 + mid, BLUE, 3)}${arrow(244, 270 - mid, 236, 270 - mid, BLUE, 3)}
          <path class="v" d="M30 102H84M84 198H30"/>${arrow(40, 102, 60, 102, 'var(--tone)', 2.4)}${label(38, 88, 'I')}${label(38, 156, 'N')}
          ${e ? `${arrow(388, half < 12 ? top - 26 : 150, 388, top, '#55637A', 1.6)}${arrow(388, half < 12 ? bottom + 26 : 150, 388, bottom, '#55637A', 1.6)}${label(400, 155, 'e')}` : ''}`;
        lab.querySelector('[data-plot=inductance]').innerHTML = `<path class="ax" d="M44 16V256H292"/>${[50, 100].map(y => `<path class="ax" style="stroke:#D5DCE7" d="M44 ${sy(y)}H290"/>${word(38, sy(y) + 5, y, 'text-anchor="end"')}`).join('')}${label(52, 28, 'L')}${word(68, 28, '(mH)')}${word(44, 278, '0', 'text-anchor="middle"')}${word(sx(.5), 278, '0,5', 'text-anchor="middle"')}${word(292, 278, '1 mm', 'text-anchor="end"')}<path class="curve" d="${curve(100, p => [sx(p), sy(henry(p))])}"/>${point(sx(e), sy(L))}`;
        return `e = ${fr(e)} mm · B = ${fr(B.toFixed(2))} T · L = ${Math.round(L)} mH`;
      });
    },

    /* Power line: 20 MW delivered through 10 ohms. Losses against the voltage at the end of the line. */
convStatLigne(lab) {
      const VOLTS = [20, 30, 40, 60, 90, 120, 150, 225], P = 20, r = 10, amps = U => P * 1e3 / U, lost = U => r * amps(U) ** 2 / 1e6;
      const sx = U => 48 + U * 1.52, sy = p => 256 - p * 22, h = p => p * 6.8;
      slide(lab, index => {
        const U = VOLTS[index], I = amps(U), J = lost(U), sent = 256 - h(P + J);
        lab.querySelector('[data-plot=loss]').innerHTML = `<path class="ax" d="M48 16V256H410"/>${[5, 10].map(p => `<path class="ax" style="stroke:#D5DCE7" d="M48 ${sy(p)}H404"/>${word(40, sy(p) + 5, p, 'text-anchor="end"')}`).join('')}${word(58, 26, 'pertes (MW)')}${[60, 150, 225].map(u => word(sx(u), 280, u === 225 ? '225 kV' : u, 'text-anchor="middle"')).join('')}${label(330, 238, 'U')}<path class="curve" d="${curve(200, p => { const u = 20 + 205 * p; return [sx(u), sy(lost(u))]; })}"/><path class="dash" d="M${sx(U).toFixed(1)} 256V${sy(J).toFixed(1)}"/>${point(sx(U), sy(J))}`;
        lab.querySelector('[data-plot=power]').innerHTML = `<rect x="50" y="${(256 - h(P)).toFixed(1)}" width="80" height="${h(P)}" fill="#C9D8F8"/><rect x="50" y="${sent.toFixed(1)}" width="80" height="${h(J).toFixed(1)}" fill="var(--tone)"/><rect x="180" y="${(256 - h(P)).toFixed(1)}" width="80" height="${h(P)}" fill="#C9D8F8"/><path class="ax" d="M20 256H290"/>${word(90, 280, 'envoyée', 'text-anchor="middle"')}${word(220, 280, 'reçue', 'text-anchor="middle"')}${word(90, (sent - 9).toFixed(1), `${fr((P + J).toFixed(1))} MW`, 'text-anchor="middle"')}${word(220, (247 - h(P)).toFixed(1), '20 MW', 'text-anchor="middle"')}`;
        return `U = ${U} kV · ${Math.round(I)} A · pertes ${J < .995 ? `${Math.round(J * 1e3)} kW` : `${fr(J.toFixed(1))} MW`}`;
      });
    },

    /* Synchronous machine: torque against the angle between the two fields, with the load line. Past the maximum torque, no equilibrium. */
    electromecaAngle(lab) {
      const tx = a => 210 + a * 1.02, ty = g => 146 - g * 92, G = `<tspan font-style="normal" font-family="KaTeX_Main">Γ</tspan>`;
      slide(lab, percent => {
        const g = percent / 100, held = Math.abs(g) <= 1, a = held ? Math.asin(g) * 180 / Math.PI : 0, twin = (g < 0 ? -180 : 180) - a;
        const spots = !held ? '' : `${percent && Math.abs(g) < 1 ? `<circle cx="${tx(twin).toFixed(1)}" cy="${ty(g).toFixed(1)}" r="6.5" style="fill:#fff;stroke:#121E35;stroke-width:2.4"/>` : ''}${point(tx(a), ty(g))}`;
        lab.querySelector('[data-plot=torque]').innerHTML = `<rect x="${tx(-90)}" y="30" width="${tx(90) - tx(-90)}" height="232" style="fill:var(--tone-bg)"/><path class="ax" d="M14 146H408M210 262V18"/><path class="curve" d="${curve(160, p => { const x = -180 + 360 * p; return [tx(x), ty(Math.sin(x * Math.PI / 180))]; })}"/><path d="M20 ${ty(g).toFixed(1)}H400" style="fill:none;stroke:${BLUE};stroke-width:2.4;stroke-dasharray:8 6"/>${spots}${label(218, 24, G)}${label(396, 170, 'α')}${word(tx(-90), 284, '−90°', 'text-anchor="middle"')}${word(tx(90), 284, '90°', 'text-anchor="middle"')}${word(210, 284, 'zone stable', 'text-anchor="middle"')}`;
        const turn = d => [150 + 88 * Math.cos((90 - d) * Math.PI / 180), 156 - 88 * Math.sin((90 - d) * Math.PI / 180)], [x, y] = turn(a), [mx, my] = [150 + 46 * Math.sin(a / 2 * Math.PI / 180), 156 - 46 * Math.cos(a / 2 * Math.PI / 180)];
        const arc = held && Math.abs(a) > 8 ? `<path class="v" style="stroke:#121E35" d="${curve(24, p => [150 + 34 * Math.sin(a * p * Math.PI / 180), 156 - 34 * Math.cos(a * p * Math.PI / 180)])}"/>${Math.abs(a) > 20 ? label(mx + (a > 0 ? 0 : -12), my + 2, 'α') : ''}` : '';
        const rotor = held ? `${arrow(150, 156, x, y)}${arc}` : [60, 15, -30, -75].map((d, i) => { const [u, v] = turn(d + percent); return `<g opacity="${1 - i * .25}">${arrow(150, 156, u, v)}</g>`; }).join('');
        const name = held ? label(142 + 72 * Math.sin((a + (a < 0 ? -24 : 24)) * Math.PI / 180), 162 - 72 * Math.cos((a + (a < 0 ? -24 : 24)) * Math.PI / 180), `B${low('r')}`).replace('class="it"', 'class="it vt"') : '';
        lab.querySelector('[data-plot=fields]').innerHTML = `<circle cx="150" cy="156" r="118" style="fill:#EEF1F6;stroke:#121E35;stroke-width:2"/><circle cx="150" cy="156" r="102" style="fill:#fff;stroke:#121E35;stroke-width:2"/>${arrow(150, 156, 150, 62, BLUE, 3.4)}<text class="it" style="fill:${BLUE}" x="${a >= 0 && held ? 116 : 158}" y="88" font-size="18">B${low('s')}</text>${rotor}${name}<circle cx="150" cy="156" r="5" fill="#121E35"/>`;
        return `Couple demandé : ${fr(percent)} % · ${!held ? 'décrochage' : `α = ${fr(Math.round(a))}°, ${!percent ? 'à vide' : Math.abs(g) === 1 ? 'à la limite' : g > 0 ? 'moteur' : 'alternateur'}`}`;
      });
    },

    /* Series chopper (E = 48 V, L = 0.50 mH, 20 kHz, mean current 5 A): voltage and current in time, and the current ripple against the duty cycle. */
convElecHacheur(lab) {
  const E = 48, RIPPLE = 48 / (5e-4 * 2e4), MEAN = 5, LONG = 3, tx = t => 50 + t * 116, ty = u => 124 - u * 1.8, iy = i => 218 - (i - MEAN) * 44, ax = a => 40 + a * 240, ay = r => 250 - r * 160;
  slide(lab, value => {
    const a = value / 20, ripple = RIPPLE * a * (1 - a), turns = Array.from({ length: LONG }, (_, n) => n);
    const volts = turns.map(n => `${n ? 'V' : `M${tx(0)} `}${ty(E).toFixed(1)}H${tx(n + a).toFixed(1)}V${ty(0)}H${tx(n + 1)}`).join('');
    const amps = turns.map(n => `${n ? '' : `M${tx(0)} ${iy(MEAN - ripple / 2).toFixed(1)}`}L${tx(n + a).toFixed(1)} ${iy(MEAN + ripple / 2).toFixed(1)}L${tx(n + 1)} ${iy(MEAN - ripple / 2).toFixed(1)}`).join('');
    lab.querySelector('[data-plot=time]').innerHTML = `<path class="ax" d="M50 14V${ty(0)}H410M50 158V276H410"/>${label(58, 24, 'u')}${label(58, 172, 'i')}${word(44, ty(E) + 5, '48 V', 'text-anchor="end"')}${word(44, ty(0) + 5, '0', 'text-anchor="end"')}${word(44, iy(MEAN) + 5, '5 A', 'text-anchor="end"')}${label(398, 296, 't')}
      <path class="dash" d="M50 ${iy(MEAN)}H398"/><path class="curve" d="${volts}"/><path class="dash" style="stroke:${BLUE};stroke-width:2.4" d="M50 ${ty(a * E).toFixed(1)}H398"/><path class="curve" style="stroke:${BLUE}" d="${amps}"/>`;
    lab.querySelector('[data-plot=ripple]').innerHTML = `<path class="ax" d="M40 30V250H292"/>${label(48, 36, 'Δi')}${word(34, 256, '0', 'text-anchor="end"')}${word(ax(.5), 274, '0,5', 'text-anchor="middle"')}${word(ax(1), 274, '1', 'text-anchor="middle"')}${label(262, 296, 'α')}<path class="dash" d="M${ax(.5)} 250V${ay(1.2)}"/>
      <path class="curve is-thin" style="stroke:#B9C3D6" d="${curve(80, p => [ax(p), ay(RIPPLE * p * (1 - p))])}"/>${point(ax(a), ay(ripple))}`;
    return `α = ${fr(a.toFixed(2))} · ⟨u⟩ = ${fr((a * E).toFixed(1))} V · Δi = ${fr(ripple.toFixed(2))} A`;
  });
},

    /* Melde's string (1 m, 20 m/s, vibrator 2 mm, light damping): shape and largest amplitude for a driving frequency. */
    melde(lab) {
      const N = .08, sq = u => Math.sinh(u) ** 2, top = f => 2 / Math.sqrt(Math.sin(Math.PI * f / 10) ** 2 + sq(N));
      const sx = x => 34 + x * 352, fx = f => 40 + (f - 5) * 6, fy = A => 256 - A * 8.6;
      slide(lab, f => {
        const K = Math.PI * f / 10, A = top(f), n = Math.round(f / 10), at = (x, phase) => { const s = K * (1 - x), d = N * (1 - x); return A * (Math.sin(s) * Math.cosh(d) * Math.cos(phase) + Math.cos(s) * Math.sinh(d) * Math.sin(phase)); };
        const string = (phase, style) => `<path ${style} d="${curve(200, p => [sx(p), 150 - 4.4 * at(p, phase)])}"/>`;
        lab.querySelector('[data-plot=string]').innerHTML = `<path class="dash" d="M20 150H400"/>${[.25, .5, .75, 1].map(p => string(p * Math.PI, 'class="v" style="stroke-width:1.6;opacity:.35"')).join('')}${string(0, 'class="curve"')}<rect x="22" y="136" width="12" height="28" rx="3" fill="#121E35"/><path class="w" style="stroke-width:4" d="M388 122V178"/>${word(14, 290, 'vibreur')}${word(406, 290, 'bout fixe', 'text-anchor="end"')}`;
        lab.querySelector('[data-plot=peak]').innerHTML = `<path class="ax" d="M40 16V256H292"/>${[10, 20].map(v => `<path class="ax" style="stroke:#D5DCE7" d="M40 ${fy(v)}H290"/>${word(34, fy(v) + 5, v, 'text-anchor="end"')}`).join('')}${word(48, 22, 'mm')}${[10, 20, 30, 40].map(v => word(fx(v), 278, v, 'text-anchor="middle"')).join('')}${word(294, 296, 'Hz', 'text-anchor="end"')}<path class="curve is-thin" d="${curve(400, p => [fx(5 + 40 * p), fy(top(5 + 40 * p))])}"/>${point(fx(f), fy(A))}`;
        return `${f} Hz · ${f % 10 ? 'hors résonance' : `résonance, ${n} fuseau${n > 1 ? 'x' : ''}`} · ventre ${f % 10 ? fr(A.toFixed(1)) : Math.round(A)} mm`;
      });
    },

    /* Sound pulse on a plane interface: reflected and transmitted overpressures, and the share of power, for a chosen Z2/Z1. */
    sonoresInterface(lab) {
      const RATIOS = [.01, .03, .1, .2, .5, 1, 2, 5, 10, 30, 100], power = z => 4 * z / (1 + z) ** 2;
      slide(lab, index => {
        const z = RATIOS[index], r = (z - 1) / (z + 1), t = 2 * z / (z + 1), sx = d => 40 + (d + 2) * 60, sy = p => 256 - p * 214;
        const pulse = (centre, height, from, to) => curve(100, p => { const x = from + p * (to - from); return [x, 180 - 58 * height * Math.exp(-(((x - centre) / 20) ** 2))]; });
        lab.querySelector('[data-plot=pulses]').innerHTML = `<rect x="10" y="10" width="200" height="280" fill="#EAF0FC"/><rect x="210" y="10" width="200" height="280" fill="#F6E3B8"/><path class="ax" d="M10 180H410"/><path class="w" d="M210 10V290"/>${label(24, 38, `Z${low(up('1'))}`)}${label(376, 38, `Z${low(up('2'))}`)}<path class="dash" d="${pulse(110, 1, 30, 190)}"/><path class="curve" style="stroke:${BLUE}" d="${pulse(110, r, 14, 206)}"/><path class="curve" d="${pulse(310, t, 214, 406)}"/>${Math.abs(r) > .01 ? arrow(140, 266, 80, 266, BLUE) : ''}${arrow(280, 266, 340, 266)}`;
        lab.querySelector('[data-plot=share]').innerHTML = `<path class="ax" d="M40 16V256H292"/>${label(50, 26, 'T')}${[.5, 1].map(p => `<path class="ax" style="stroke:#D5DCE7" d="M40 ${sy(p)}H290"/>${word(288, sy(p) - 5, `${p * 100} %`, 'text-anchor="end"')}`).join('')}${word(sx(-2), 278, '0,01', 'text-anchor="middle"')}${word(sx(0), 278, '1', 'text-anchor="middle"')}${word(sx(2), 278, '100', 'text-anchor="middle"')}<path class="curve" d="${curve(100, p => [sx(-2 + 4 * p), sy(power(10 ** (-2 + 4 * p)))])}"/>${point(sx(Math.log10(z)), sy(power(z)))}`;
        return `Z2/Z1 = ${fr(z)} · ${Math.round(100 * power(z))} % de la puissance passe`;
      });
    },

    /* Standing wave in front of a perfect conductor: E and cB at a chosen time, and how the energy goes from one to the other. */
emVideMiroir(lab) {
  const NAMES = ['0', 'T/16', 'T/8', '3T/16', 'T/4', '5T/16', '3T/8', '7T/16', 'T/2', '9T/16', '5T/8', '11T/16', '3T/4', '13T/16', '7T/8', '15T/16', 'T'];
  slide(lab, index => {
    const w = index * Math.PI / 8, tx = x => 360 + x * 224, ty = v => 152 - v * 100, sx = t => 40 + t * 236, sy = p => 250 - p * 196;
    const wave = shape => curve(180, p => { const x = -1.5 + 1.5 * p; return [tx(x), ty(shape(2 * Math.PI * x))]; });
    const nodes = [0, -.5, -1, -1.5].map(x => `<circle cx="${tx(x)}" cy="152" r="5" fill="#121E35"/>`).join('');
    lab.querySelector('[data-plot=field]').innerHTML = `<rect x="360" y="36" width="50" height="232" fill="#D5DCE7"/><path class="ax" d="M18 152H360"/><path class="w" d="M360 36V268"/><path class="dash" d="${wave(a => Math.sin(a))}${wave(a => -Math.sin(a))}"/>
      <path class="curve" style="stroke:${BLUE}" d="${wave(a => Math.cos(a) * Math.cos(w))}"/><path class="curve" d="${wave(a => Math.sin(a) * Math.sin(w))}"/>${nodes}
      <text class="it vt" x="24" y="24" font-size="20">E</text><text class="it" style="fill:${BLUE}" x="56" y="24" font-size="20">cB</text>${word(385, 26, 'métal', 'text-anchor="middle"')}${[[-1, '−λ'], [-.5, '−λ/2'], [0, '0']].map(([x, name]) => word(tx(x), 290, name, 'text-anchor="middle"')).join('')}`;
    const electric = Math.sin(w) ** 2, t = index / 16;
    lab.querySelector('[data-plot=energy]').innerHTML = `<path class="ax" d="M40 36V250H292"/>${[.5, 1].map(p => `<path class="ax" style="stroke:#D5DCE7" d="M40 ${sy(p)}H290"/>`).join('')}${word(40, 22, '100 %')}${[[0, '0'], [.5, 'T/2'], [1, 'T']].map(([x, name]) => word(sx(x), 276, name, 'text-anchor="middle"')).join('')}
      <path class="curve is-thin" style="stroke:${BLUE}" d="${curve(120, p => [sx(p), sy(Math.cos(2 * Math.PI * p) ** 2)])}"/><path class="curve is-thin" d="${curve(120, p => [sx(p), sy(Math.sin(2 * Math.PI * p) ** 2)])}"/>
      <path class="dash" d="M${sx(t).toFixed(1)} 250V40"/><circle cx="${sx(t).toFixed(1)}" cy="${sy(1 - electric).toFixed(1)}" r="7" fill="${BLUE}"/>${point(sx(t), sy(electric))}`;
    const share = Math.round(100 * electric);
    return `t = ${NAMES[index]} · ${share === 0 ? 'E est nul partout' : share === 100 ? 'B est nul partout' : `énergie électrique ${share} %`}`;
  });
},

    /* Plane wave in a plasma for a chosen ω/ωp: E(x) at two instants, then vφ and vg against ω. Lengths in c/ωp, speeds in c. */
dispPlasma(lab) {
  const VALUES = [.3, .5, .6, .8, .95, 1.05, 1.25, 1.5, 2, 2.5, 3];
  slide(lab, index => {
    const u = VALUES[index], open = u > 1, k = Math.sqrt(Math.abs(u * u - 1)), tx = x => 40 + x * 18, ty = e => 150 - e * 84, sx = w => 36 + w * 80, sy = v => 256 - v * 66;
    const field = (x, f) => open ? Math.cos(f - k * x) : Math.exp(-k * x) * Math.cos(f), wave = f => curve(400, p => [tx(20 * p), ty(field(20 * p, f))]), edge = s => curve(200, p => [tx(20 * p), ty(s * (open ? 1 : Math.exp(-k * 20 * p)))]);
    const phase = w => 1 / Math.sqrt(1 - 1 / (w * w)), group = w => Math.sqrt(1 - 1 / (w * w)), from = 1 / Math.sqrt(1 - 1 / 12.25);
    lab.querySelector('[data-plot=wave]').innerHTML = `<rect x="40" y="46" width="366" height="208" fill="#EEF1F6"/><path class="ax" d="M40 30V270M40 150H410"/>${label(12, 40, 'E')}${label(398, 174, 'x')}${word(400, 38, open ? 'l’onde avance' : 'l’onde reste au bord', 'text-anchor="end"')}<path class="dash" d="${edge(1)}${edge(-1)}"/><path class="curve" style="stroke:${BLUE};stroke-width:2.4" d="${wave(Math.PI / 3)}"/><path class="curve" d="${wave(0)}"/>${word(44, 288, 'instant t')}<path class="curve" d="M112 283H136"/>${word(150, 288, 'un sixième de période après')}<path class="curve" style="stroke:${BLUE};stroke-width:2.4" d="M380 283H404"/>`;
    lab.querySelector('[data-plot=speed]').innerHTML = `<rect x="36" y="20" width="80" height="236" fill="#EEF1F6"/><path class="ax" d="M36 16V256H292"/><path class="dash" d="M36 ${sy(1)}H288M${sx(1)} 256V20"/>${label(16, sy(1) + 6, 'c')}${label(sx(1) - 8, 280, `ω${low('p')}`)}${label(280, 280, 'ω')}<path class="curve" style="stroke:${BLUE}" d="${curve(300, p => { const w = from + (3.1 - from) * p; return [sx(w), sy(phase(w))]; })}"/><path class="curve" d="${curve(300, p => { const w = 1 + 2.1 * p * p; return [sx(w), sy(group(w))]; })}"/>${label(200, 160, `v${low('φ')}`)}${label(200, 224, `v${low('g')}`)}${open ? `<circle cx="${sx(u).toFixed(1)}" cy="${sy(phase(u)).toFixed(1)}" r="7" fill="${BLUE}"/>${point(sx(u), sy(group(u)))}` : `<circle cx="${sx(u).toFixed(1)}" cy="256" r="7" fill="#121E35"/>`}`;
    return `ω = ${fr(u)} ωp · ${open ? `vφ = ${fr(phase(u).toFixed(2))} c · vg = ${fr(group(u).toFixed(2))} c` : `δ = ${fr((1 / k).toFixed(2))} c/ωp · pas de propagation`}`;
  });
},

    /* Young's holes with a wide source (600 nm, a = 0.5 mm, source 1 m away, screen 2 m away): the fringes blur as the source grows. */
interfBrouillage(lab) {
  const contrast = b => b ? Math.sin(Math.PI * b / 1.2) / (Math.PI * b / 1.2) : 1;
  slide(lab, tenths => {
    const b = tenths / 10, c = contrast(b), light = x => 1 + c * Math.cos(2 * Math.PI * x / 2.4), seen = Math.round(100 * Math.abs(c)), dp = b / 2.4;
    const tx = x => 216 + x * 31, ty = i => 186 - i * 78, sx = v => 44 + v * 132, sy = v => 246 - v * 200;
    const strip = Array.from({ length: 124 }, (_, k) => { const x = -6 + (k + .5) * 12 / 124, v = (light(x) / 2) ** (1 / 2.2); return `<rect x="${(tx(x) - 1.5).toFixed(1)}" y="200" width="3.6" height="52" shape-rendering="crispEdges" fill="rgb(${Math.round(255 * v)},${Math.round(150 * v)},${Math.round(40 * v)})"/>`; }).join('');
    lab.querySelector('[data-plot=screen]').innerHTML = `<path class="ax" d="M30 186H410M30 186V14"/>${label(10, 28, 'I')}<path class="dash" d="M30 ${ty(1)}H408"/><path class="curve" d="${curve(200, p => [tx(-6 + 12 * p), ty(light(-6 + 12 * p))])}"/>${strip}${[-4.8, -2.4, 0, 2.4, 4.8].map(x => word(tx(x), 276, fr(x), 'text-anchor="middle"')).join('')}${word(408, 296, 'x en mm', 'text-anchor="end"')}`;
    lab.querySelector('[data-plot=contrast]').innerHTML = `<path class="ax" d="M44 16V246H292"/>${label(20, 30, 'C')}${word(36, sy(1) + 5, '1', 'text-anchor="end"')}${word(36, 251, '0', 'text-anchor="end"')}<path class="dash" d="M${sx(1.2).toFixed(1)} 246V60"/>${word(sx(1.2), 50, 'Δp = 1/2', 'text-anchor="middle"')}${[.6, 1.2, 1.8].map(v => word(sx(v), 268, fr(v), 'text-anchor="middle"')).join('')}${word(288, 292, 'b en mm', 'text-anchor="end"')}<path class="curve" d="${curve(120, p => [sx(1.8 * p), sy(Math.abs(contrast(1.8 * p)))])}"/>${point(sx(b), sy(Math.abs(c)))}`;
    return `b = ${fr(b)} mm · Δp = ${fr(Number(dp.toFixed(2)))} · ${seen > 75 ? 'franges nettes' : seen > 25 ? 'franges pâles' : seen > 0 ? 'presque rien' : 'brouillage total'}`;
  });
},

    /* Grating with N slits: the principal peaks against the phase step, and the Fresnel diagram of the first zero (N arrows that close). */
    reseauPics(lab) {
      const COUNTS = [2, 3, 4, 5, 6, 8, 10, 12, 20, 40], tx = f => 96 + f * 36, ty = i => 250 - i * 190;
      const light = (n, f) => { const s = Math.sin(f / 2); return Math.abs(s) < 1e-6 ? 1 : (Math.sin(n * f / 2) / (n * s)) ** 2; };
      slide(lab, index => {
        const n = COUNTS[index], turn = 2 * Math.PI / n, from = -2, to = 8.5, deg = Math.round(360 / n), end = tx(turn);
        lab.querySelector('[data-plot=peaks]').innerHTML = `<path class="ax" d="M18 250H410M96 262V30"/>${label(104, 30, 'I')}${label(394, 280, 'φ')}${word(96, 280, '0', 'text-anchor="middle"')}${label(tx(2 * Math.PI) - 10, 280, `${up('2')}π`)}<path class="dash" d="M${tx(2 * Math.PI).toFixed(1)} 250V60"/><path class="curve is-thin" d="${curve(1400, p => { const f = from + (to - from) * p; return [tx(f), ty(light(n, f))]; })}"/><path class="v" style="stroke:${BLUE};stroke-width:4;stroke-linecap:butt" d="M96 250H${end.toFixed(1)}"/><circle cx="${end.toFixed(1)}" cy="250" r="5" fill="${BLUE}"/>${word(166, 46, `demi-largeur 2π/${n}`)}`;        const side = Math.min(104, 2 * 104 * Math.sin(Math.PI / n)), radius = side / (2 * Math.sin(Math.PI / n));
        const corner = k => { const angle = k * turn - Math.PI / 2 - turn / 2; return [150 + radius * Math.cos(angle), 146 - radius * Math.sin(angle)]; };
        const arrows = Array.from({ length: n }, (_, k) => { const [a, b] = corner(k), [c, d] = corner(k + 1), shift = n === 2 ? (k ? -7 : 7) : 0, colour = k ? 'var(--tone)' : BLUE; return n > 12 ? `<path d="M${a.toFixed(1)} ${b.toFixed(1)}L${c.toFixed(1)} ${d.toFixed(1)}" style="fill:none;stroke:${colour};stroke-width:4"/>` : arrow(a, b + shift, c, d + shift, colour, 3); }).join('');
        lab.querySelector('[data-plot=fresnel]').innerHTML = `${arrows}${word(150, 288, `chaque flèche tourne de ${deg}°`, 'text-anchor="middle"')}`;
        return `${n} fentes · premier zéro à ${deg}°`;
      });
    },

    /* n timings of ten swings, drawn from the same law (20.04 s, spread 0.085 s): the histogram settles, the type A uncertainty shrinks like 1/sqrt(n). */
mesuresNombre(lab) {
  const SIZES = [5, 10, 20, 50, 100, 200, 500, 1000, 2000], MEAN = 20.04, SPREAD = .085, draws = [];
  for (let i = 0, seed = 33; i < 2000; i++) {
    const next = () => { seed = seed * 16807 % 2147483647; return seed / 2147483647; };
    draws.push(MEAN + SPREAD * Math.sqrt(-2 * Math.log(next())) * Math.cos(2 * Math.PI * next()));
  }
  const tx = v => 214 + (v - MEAN) * 560, nx = n => 58 + Math.log10(n) * 68, uy = u => 256 - u * 3400;
  const digits = value => fr(value >= .01 ? value.toFixed(3) : value.toFixed(4));
  slide(lab, index => {
    const n = SIZES[index], some = draws.slice(0, n), mean = some.reduce((a, b) => a + b, 0) / n, s = Math.sqrt(some.reduce((a, b) => a + (b - mean) ** 2, 0) / (n - 1)), u = s / Math.sqrt(n);
    const STEP = .04, counts = Array.from({ length: 16 }, (_, k) => some.filter(v => Math.floor((v - MEAN) / STEP + 8) === k).length), top = Math.max(...counts);
    const bars = counts.map((c, k) => c ? `<rect x="${(tx(MEAN + (k - 8) * STEP) + 1).toFixed(1)}" y="${(250 - c / top * 190).toFixed(1)}" width="20.4" height="${(c / top * 190).toFixed(1)}" style="fill:var(--tone);opacity:.35"/>` : '').join('');
    lab.querySelector('[data-plot=histogram]').innerHTML = `${bars}<path class="ax" d="M20 250H408"/>${[19.8, 20, 20.2].map(v => `<path class="ax" d="M${tx(v).toFixed(1)} 250V256"/>${word(tx(v).toFixed(1), 276, `${fr(v.toFixed(1))} s`, 'text-anchor="middle"')}`).join('')}<path class="w" d="M${tx(mean).toFixed(1)} 250V42"/><path class="v" style="stroke-width:5" d="M${tx(mean - u).toFixed(1)} 42H${tx(mean + u).toFixed(1)}"/>${word(tx(mean).toFixed(1), 26, 'moyenne ± u', 'text-anchor="middle"')}`;
    lab.querySelector('[data-plot=uncertainty]').innerHTML = `<path class="ax" d="M58 16V256H292"/>${label(68, 28, 'u')}${[.02, .04, .06].map(v => `<path class="ax" style="stroke:#D5DCE7" d="M58 ${uy(v)}H290"/>${word(52, uy(v) + 5, fr(v), 'text-anchor="end"')}`).join('')}${[1, 10, 100, 1000].map(v => word(nx(v), 278, v === 1000 ? '1 000' : v, 'text-anchor="middle"')).join('')}<path class="dash" d="${curve(80, p => { const m = 10 ** (.25 + 3.1 * p); return [nx(m), uy(SPREAD / Math.sqrt(m))]; })}"/>${point(nx(n), uy(u))}`;
    return `n = ${n.toLocaleString('fr-FR')} · s = ${digits(s)} s · u = ${digits(u)} s`;
  });
},

    /* Two ammeters 1 m apart on the same wire: their currents in time, and the point (frequency, size) in the ARQS domain. */
arqsTaille(lab) {
  const FREQ = [[1e3, '1 kHz'], [1e5, '100 kHz'], [1e6, '1 MHz'], [3e6, '3 MHz'], [1e7, '10 MHz'], [2e7, '20 MHz'], [3e7, '30 MHz'], [6e7, '60 MHz'], [1e8, '100 MHz'], [1.5e8, '150 MHz']];
  slide(lab, index => {
    const [f, name] = FREQ[index], wave = 3e8 / f, late = 1 / wave;
    const tx = t => 30 + t * 180, ty = i => 148 - i * 88, fx = v => 50 + (Math.log10(v) - 1) * 26, fy = l => 258 - (Math.log10(l) + 3) * 24;
    const beat = (shift, style) => `<path ${style} d="${curve(240, p => [tx(2 * p), ty(Math.cos(2 * Math.PI * (2 * p - shift)))])}"/>`;
    lab.querySelector('[data-plot=time]').innerHTML = `<path class="ax" d="M30 40V256M30 148H408"/>${label(14, 36, 'i', 20)}${label(402, 170, 't', 20)}${beat(0, 'class="curve" style="stroke-width:6;opacity:.45"')}${beat(late, `style="fill:none;stroke:${BLUE};stroke-width:2.6"`)}<path class="ax" d="M30 272H210M30 266v12M210 266v12"/>${word(120, 292, 'une période', 'text-anchor="middle"')}<path d="M112 20h26" style="fill:none;stroke:var(--tone);stroke-width:6;opacity:.45"/>${word(144, 26, 'en A')}<path d="M232 20h26" style="fill:none;stroke:${BLUE};stroke-width:2.6"/>${word(264, 26, 'en B, 1 m plus loin')}`;
    lab.querySelector('[data-plot=domain]').innerHTML = `<path d="M50 258V${fy(3e6).toFixed(1)}L${fx(1e10).toFixed(1)} ${fy(3e-3).toFixed(1)}V258Z" style="fill:var(--tone)" opacity=".13"/>${[1, 1e3].map(l => `<path class="ax" style="stroke:#D5DCE7" d="M50 ${fy(l)}H288"/>`).join('')}<path class="ax" d="M50 14V258H290"/>${[[1e-3, '1 mm'], [1, '1 m'], [1e3, '1 km']].map(([l, t]) => word(44, fy(l) + 5, t, 'text-anchor="end"')).join('')}${[[1e3, '1 kHz'], [1e6, '1 MHz'], [1e9, '1 GHz']].map(([v, t]) => word(fx(v), 280, t, 'text-anchor="middle"')).join('')}<path class="dash" d="M${fx(30).toFixed(1)} ${fy(1e7).toFixed(1)}L${fx(1e10).toFixed(1)} ${fy(3e-2).toFixed(1)}"/><path class="curve is-thin" d="M50 ${fy(3e6).toFixed(1)}L${fx(1e10).toFixed(1)} ${fy(3e-3).toFixed(1)}"/>${word(62, 226, 'ARQS valable', 'font-weight="700"')}${label(178, 78, 'ℓ = λ', 19)}${point(fx(f), fy(1))}`;
    return `${name} · λ = ${fr(wave >= 1e3 ? wave / 1e3 : wave)} ${wave >= 1e3 ? 'km' : 'm'} · ${wave > 10 ? 'ARQS valable' : wave === 10 ? 'à la limite' : 'ARQS fausse'}`;
  });
},

    /* A 50 ohm generator feeding an instrument of input resistance Re: the signal that arrives, and u/e against Re. */
circuitsEntree(lab) {
  const LOADS = [5, 10, 25, 50, 100, 200, 500, 1e3, 5e3, 1e4, 1e5, 1e6], RS = 50, ratio = r => r / (r + RS), ty = v => 150 - v * 112, rx = r => 44 + (Math.log10(r) - .5) * 42, ry = v => 250 - v * 200;
  const name = r => r >= 1e6 ? `${fr(r / 1e6)} MΩ` : r >= 1e3 ? `${fr(r / 1e3)} kΩ` : `${r} Ω`;
  slide(lab, index => {
    const load = LOADS[index], k = ratio(load), wave = height => curve(200, p => [40 + p * 340, ty(height * Math.sin(4 * Math.PI * p))]);
    lab.querySelector('[data-plot=time]').innerHTML = `<path class="ax" d="M40 20V280M40 150H408"/>${label(398, 172, 't')}<path class="curve" d="${wave(k)}"/><path class="dash" style="stroke:${BLUE};stroke-width:2.2" d="${wave(1)}"/>${label(94, 32, 'e')}${word(210, 296, `amplitude : ${fr((100 * k).toFixed(k > .9995 ? 0 : 1))} % de e`, 'text-anchor="middle"')}`;
    const ticks = [[1, 1], [.5, '0,5'], [0, 0]].map(([v, t]) => word(36, ry(v) + 5, t, 'text-anchor="end"')).join('') + [[50, '50 Ω'], [5e3, '5 kΩ'], [5e5, '500 kΩ']].map(([r, t]) => word(rx(r).toFixed(1), 270, t, 'text-anchor="middle"')).join('');
    lab.querySelector('[data-plot=ratio]').innerHTML = `<path class="ax" d="M44 26V250H292"/><path class="dash" d="M44 ${ry(1)}H290M44 ${ry(.5)}H${rx(50).toFixed(1)}V250"/>${label(52, 34, 'u/e')}${label(268, 296, `R${low('e')}`)}${ticks}<path class="curve is-thin" d="${curve(160, p => { const r = 10 ** (.5 + p * 5.8); return [rx(r), ry(ratio(r))]; })}"/>${point(rx(load), ry(k))}`;
    return `Re = ${name(load)} · perte : ${fr((100 * (1 - k)).toPrecision(2))} %`;
  });
},

    /* Series RLC with Q = 2 driven at a chosen frequency: current amplitude with its bandwidth, and the Fresnel diagram for a fixed source amplitude. */
sinusFresnel(lab) {
  const Q = 2, AMBER = '#9A4F06', current = x => x ? 1 / Math.hypot(1, Q * (x - 1 / x)) : 0, mid = Math.sqrt(1 + 1 / (4 * Q * Q)), low1 = mid - 1 / (2 * Q), high = mid + 1 / (2 * Q);
  slide(lab, value => {
    const x = value / 100, I = current(x), phase = Math.atan(Q * (x - 1 / x)), tx = u => 58 + u * 138, ty = s => 256 - s * 212;
    const inside = curve(80, p => { const u = low1 + (high - low1) * p; return [tx(u), ty(current(u))]; });
    lab.querySelector('[data-plot=current]').innerHTML = `<path d="${inside}V256H${tx(low1).toFixed(1)}Z" fill="var(--tone)" opacity=".16"/><path class="ax" d="M58 14V256H410"/><path class="dash" d="M58 ${ty(1)}H404M58 ${ty(Math.SQRT1_2).toFixed(1)}H404"/>${word(50, ty(1) + 5, '100 %', 'text-anchor="end" textLength="42"')}${word(50, ty(Math.SQRT1_2) + 5, '71 %', 'text-anchor="end"')}<path class="ax" d="M${tx(1)} 251V261"/>${label(tx(1) - 9, 282, `ω${low(up('0'))}`)}${label(396, 282, 'ω')}<path class="curve" d="${curve(400, p => [tx(2.5 * p), ty(current(2.5 * p))])}"/><path class="dash" d="M${tx(x).toFixed(1)} ${ty(I).toFixed(1)}V256"/>${point(tx(x), ty(I))}`;
    const s = 74, ox = 82, oy = 188, tip = ox + s * I, L = s * Q * x * I, C = s * Q / x * I, topL = oy - L, end = topL + C, side = tip + 15;
    lab.querySelector('[data-plot=fresnel]').innerHTML = `<path class="ax" d="M${ox} ${oy}H292"/>${word(294, oy + 22, 'courant', 'text-anchor="end"')}<path class="dash" d="M${tip.toFixed(1)} ${topL.toFixed(1)}H${side.toFixed(1)}M${tip.toFixed(1)} ${end.toFixed(1)}H${side.toFixed(1)}"/>${arrow(ox, oy, tip, oy, '#121E35')}${arrow(tip, oy, tip, topL, BLUE)}${arrow(side, topL, side, end, AMBER)}${arrow(ox, oy, tip, end, 'var(--tone)', 3.6)}${label(ox - 40, oy + 6, `U${low('R')}`)}<text class="it" x="${(tip - 10).toFixed(1)}" y="${(topL - 10).toFixed(1)}" font-size="18" style="fill:${BLUE}">U${low('L')}</text><text class="it" x="${(side + 9).toFixed(1)}" y="${((topL + end) / 2).toFixed(1)}" font-size="18" style="fill:${AMBER}">U${low('C')}</text><text class="it vt" x="${(ox + (tip - ox) * .5 - 22).toFixed(1)}" y="${((oy + end) / 2 + (phase > .05 ? -12 : 26)).toFixed(1)}" font-size="18">E</text>`;
    const lag = Math.round(Math.abs(phase) * 180 / Math.PI);
    return `ω = ${fr(x.toFixed(2))} ω0 · i ${lag ? `en ${x < 1 ? 'avance' : 'retard'} de ${lag}°` : 'en phase avec e'} · I = ${Math.round(100 * I)} % du maximum`;
  });
},

    /* A 0–4 V square wave of frequency f through a first-order low-pass whose cut-off slides from 100 f down to f/100. */
    filtrageCreneau(lab) {
      const STEPS = [[100, '100 f'], [30, '30 f'], [10, '10 f'], [3, '3 f'], [1, 'f'], [1 / 3, 'f/3'], [.1, 'f/10'], [1 / 30, 'f/30'], [.01, 'f/100']];
      const tx = p => 40 + p * 176, ty = v => 240 - v * 48, sx = n => 34 + n * 32, sy = v => 246 - v * 72;
      const ranks = [0, 1, 3, 5, 7], size = n => n ? 8 / (Math.PI * n) : 2;
      slide(lab, index => {
        const [ratio, name] = STEPS[index], half = Math.PI * ratio, high = 4 / (1 + Math.exp(-half)), wave = 2 * high - 4;
        const seen = p => { const t = p % 1; return t < .5 ? 4 - high * Math.exp(-2 * half * t) : high * Math.exp(-2 * half * (t - .5)); };
        lab.querySelector('[data-plot=time]').innerHTML = `<path class="ax" d="M40 16V240H410"/>${word(32, ty(4) + 5, '4 V', 'text-anchor="end"')}${word(32, ty(2) + 5, '2 V', 'text-anchor="end"')}${word(32, ty(0) + 5, '0', 'text-anchor="end"')}${label(404, 230, 't')}
          <path class="v" style="stroke:${BLUE};stroke-width:1.6" d="M${tx(0)} ${ty(4)}H${tx(.5)}V${ty(0)}H${tx(1)}V${ty(4)}H${tx(1.5)}V${ty(0)}H${tx(2)}V${ty(4)}"/><path class="dash" d="M40 ${ty(2)}H400"/>
          <path class="curve" d="${curve(1200, p => [tx(2 * p), ty(seen(2 * p))])}"/>${label(tx(1) - 6, 264, 'T')}${label(tx(2) - 12, 264, `${up('2')}T`)}`;
        lab.querySelector('[data-plot=spectrum]').innerHTML = `<path class="ax" d="M34 16V246H292"/>
          ${ranks.map(n => `<path d="M${sx(n)} 246V${sy(size(n)).toFixed(1)}" style="fill:none;stroke:#B9C7EA;stroke-width:12"/><path d="M${sx(n)} 246V${sy(size(n) / Math.hypot(1, n / ratio)).toFixed(1)}" style="fill:none;stroke:var(--tone);stroke-width:5"/>`).join('')}
          <path class="dash" style="stroke:${BLUE}" d="${curve(300, p => [sx(7.8 * p), sy(2.9 / Math.hypot(1, 7.8 * p / ratio))])}"/>
          ${word(34, 270, '0', 'text-anchor="middle"')}${label(sx(1) - 4, 270, 'f')}${[3, 5, 7].map(n => label(sx(n) - 8, 270, `${up(n)}f`)).join('')}`;
        const says = ratio > 20 ? 'créneau intact' : ratio > 2 ? 'bords arrondis' : ratio > .2 ? 'créneau déformé' : ratio > .02 ? `triangle de ${fr(wave.toFixed(2))} V` : `moyenne, à ${fr(wave.toFixed(2))} V près`;
        return `fc = ${name} · ${says}`;
      });
    },

    /* Astable built with one ideal op-amp, for a chosen R1/R2. Voltages in units of Vsat, time in units of RC, capacitor empty at the start.
       Left: output (blue) and capacitor voltage. Right: the loop followed on the hysteresis characteristic. */
    aliAstable(lab) {
      const RATIOS = [.2, .3, .5, .7, 1, 1.5, 2, 3, 5], END = 8, tx = t => 40 + t * 45, ty = v => 148 - v * 104, sx = v => 150 + v * 112;
      const sat = low(up('sat')), sign = up('+'), minus = up('−'), tip = (x, y, turn) => `<path style="fill:none;stroke:${BLUE};stroke-width:3" d="M-6 9L0 0L6 9" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${turn})"/>`;
      slide(lab, index => {
        const ratio = RATIOS[index], edge = ratio / (1 + ratio), half = Math.log(1 + 2 * ratio), first = -Math.log(1 - edge);
        const state = t => {
          if (t < first) return 1 - Math.exp(-t);
          const n = Math.floor((t - first) / half), side = n % 2 ? 1 : -1;
          return side * (1 - (1 + edge) * Math.exp(-(t - first - n * half)));
        };
        let square = `M${tx(0)} ${ty(1)}`, side = 1;
        for (let t = first; t < END; t += half) { side = -side; square += `H${tx(t).toFixed(1)}V${ty(side)}`; }
        square += `H${tx(END)}`;
        lab.querySelector('[data-plot=time]').innerHTML = `<path class="ax" d="M40 14V276M40 148H414"/><path class="dash" d="M40 ${ty(edge).toFixed(1)}H${tx(END)}M40 ${ty(-edge).toFixed(1)}H${tx(END)}"/>
          ${[2, 4, 6].map(t => `<path class="ax" d="M${tx(t)} 270V278"/>${word(tx(t), 295, `${t} RC`, 'text-anchor="middle"')}`).join('')}<path class="ax" d="M40 274H400"/>${label(404, 268, 't')}
          <path style="fill:none;stroke:${BLUE};stroke-width:2.4" d="${square}"/><path class="curve is-thin" d="${curve(900, p => [tx(p * END), ty(state(p * END))])}"/>
          <text class="it" x="46" y="28" font-size="18" style="fill:${BLUE}">v${low('s')}</text><text class="it vt" x="74" y="28" font-size="18">u</text>`;
        const l = sx(-edge), r = sx(edge), a = ty(1), b = ty(-1);
        lab.querySelector('[data-plot=loop]').innerHTML = `<path class="ax" d="M20 148H288M150 280V14"/>${label(274, 170, 'u')}<text class="it" x="158" y="26" font-size="18" style="fill:${BLUE}">v${low('s')}</text>
          <path style="fill:none;stroke:#B9C3D6;stroke-width:3" d="M22 ${a}H${l.toFixed(1)}M${r.toFixed(1)} ${b}H280"/>
          <path style="fill:none;stroke:${BLUE};stroke-width:3" d="M${l.toFixed(1)} ${a}H${r.toFixed(1)}V${b}H${l.toFixed(1)}Z"/>${tip(r, 104, 180)}${tip(l, 196, 0)}
          ${label(24, a - 10, `${sign}V${sat}`, 17)}${label(222, b + 24, `${minus}V${sat}`, 17)}`;
        return `R₁/R₂ = ${fr(ratio)} · seuils ±${fr(edge.toFixed(2))} Vsat, T = ${fr((2 * half).toFixed(2))} RC`;
      });
    },

    /* Snell-Descartes at a flat surface, light going up from glass (n = 1.5) into air: the three rays, and i2 as a function of i1 with the total reflection beyond 41.8 degrees. */
    optiqueSnell(lab) {
      const N = 1.5, RAD = Math.PI / 180, LIMIT = Math.asin(1 / N) / RAD, out = i => Math.asin(Math.min(1, N * Math.sin(i * RAD))) / RAD;
      const sx = i => 44 + i * 2.6, sy = i => 256 - i * 2.4;
      slide(lab, i => {
        const total = i > LIMIT, j = out(i), s = Math.sin(i * RAD), c = Math.cos(i * RAD), t = j * RAD;
        const chevron = (x, y, turn, colour) => `<path d="M-6 9L0 0L6 9" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${turn.toFixed(1)})" style="fill:none;stroke:${colour};stroke-width:3"/>`;
        const ray = (x, y, colour, width) => `<path d="M210 150L${x.toFixed(1)} ${y.toFixed(1)}" style="fill:none;stroke:${colour};stroke-width:${width}"/>`;
        lab.querySelector('[data-plot=rays]').innerHTML = `<rect x="6" y="150" width="408" height="144" fill="#E6EDFA"/><path class="w" d="M6 150H414"/><path class="dash" d="M210 10V290"/>
          ${ray(210 - 138 * s, 150 + 138 * c, 'var(--tone)', 3.5)}${chevron(210 - 62 * s, 150 + 62 * c, i, 'var(--tone)')}
          ${ray(210 + 138 * s, 150 + 138 * c, BLUE, total ? 3.5 : 1.8)}${chevron(210 + 96 * s, 150 + 96 * c, 180 - i, BLUE)}
          ${total ? word(222, 74, 'aucun rayon ne sort', 'font-weight="700"') : ray(210 + 134 * Math.sin(t), 150 - 134 * Math.cos(t), 'var(--tone)', 3) + chevron(210 + 84 * Math.sin(t), 150 - 84 * Math.cos(t), j, 'var(--tone)')}
          ${word(14, 30, 'air, n = 1,0')}${word(14, 176, 'verre, n = 1,5')}`;
        lab.querySelector('[data-plot=graph]').innerHTML = `<rect x="${sx(LIMIT).toFixed(1)}" y="16" width="${(sx(90) - sx(LIMIT)).toFixed(1)}" height="240" fill="#EEF1F6"/><path class="ax" d="M44 12V256H290"/><path class="dash" d="M${sx(LIMIT).toFixed(1)} 16V256M44 ${sy(90)}H278"/>
          <path class="curve" d="${curve(200, p => { const a = LIMIT * (1 - (1 - p) ** 2); return [sx(a), sy(out(a))]; })}"/>${label(52, 26, `i${low('2')}`)}${label(270, 248, `i${low('1')}`)}
          ${[30, 60, 90].map(v => word(sx(v), 276, `${v}°`, 'text-anchor="middle"')).join('')}${[30, 60, 90].map(v => word(38, sy(v) + 5, `${v}°`, 'text-anchor="end"')).join('')}
          ${word(215, 130, 'réflexion', 'text-anchor="middle"')}${word(215, 150, 'totale', 'text-anchor="middle"')}${total ? `<path d="M${sx(i).toFixed(1)} 160V256" style="fill:none;stroke:${BLUE};stroke-width:3.5"/>` : point(sx(i), sy(j))}`;
        return `i₁ = ${i}° · ${total ? 'réflexion totale' : `i₂ = ${fr(+j.toFixed(1))}°`}`;
      });
    },

    /* Converging thin lens (f' = 10 cm): the three construction rays and the image for a real or virtual object. */
gaussLentille(lab) {
  const F = 10, tall = 42, ORANGE = 'var(--co-amber)';
  slide(lab, a => {
    const far = a === -F, i = far ? Infinity : a * F / (a + F), g = far ? Infinity : F / (a + F), tx = x => 210 + x * 4.7, ty = y => 150 - y;
    const seg = (x1, y1, x2, y2, more = 'class="v" style="stroke-width:1.8"') => `<path ${more} d="M${tx(x1).toFixed(1)} ${ty(y1).toFixed(1)}L${tx(x2).toFixed(1)} ${ty(y2).toFixed(1)}"/>`;
    /* One ray, by its height h on the lens; before it aims at the object point, after it goes with the image point. */
    const ray = h => {
      const before = a ? (h - tall) / -a : 0, after = before - h / F, from = a < 0 ? a : -44;
      return seg(from, h + before * from, 0, h) + seg(0, h, 44, h + after * 44)
        + (a > 0 ? seg(0, h, a, tall, 'class="dash"') : '') + (i < 0 ? seg(0, h, i, g * tall, 'class="dash"') : '');
    };
    const heights = a ? [tall, 0, ...(Math.abs(g * tall) < 130 ? [g * tall] : [])] : [tall];
    const spot = (x, name, dx = -5, y = 172) => `<circle cx="${tx(x)}" cy="150" r="4" fill="#121E35"/>${label(tx(x) + dx, y, name, 17)}`;
    lab.querySelector('[data-plot=rays]').innerHTML = `<path class="dash" d="M4 150H416"/>${heights.map(ray).join('')}<path class="w" d="M210 16V284M204 25L210 16L216 25M204 275L210 284L216 275"/>${spot(-F, 'F')}${spot(F, 'F ′')}${label(215, 172, 'O', 17)}${far ? '' : arrow(tx(i), 150, tx(i), ty(g * tall), ORANGE, 4)}${arrow(tx(a), 150, tx(a), ty(tall), BLUE, 4)}`;
    const sx = v => 170 + v * 3.6, sy = v => 150 - v * 3.2, branch = (from, to) => curve(120, p => { const x = from + (to - from) * p; return [sx(x), sy(x * F / (x + F))]; });
    lab.querySelector('[data-plot=place]').innerHTML = `<path class="ax" d="M14 150H290M170 286V14"/><path class="dash" d="M${sx(-F)} 14V286M14 ${sy(F)}H290"/><path class="curve" d="${branch(-43, -13.1)}"/><path class="curve" d="${branch(-8, 33)}"/>${label(178, 28, 'OA′')}${label(262, 174, 'OA')}${word(sx(-F) - 6, 280, '−10', 'text-anchor="end"')}${word(286, sy(F) - 7, '10', 'text-anchor="end"')}${word(18, 24, 'en cm')}${Math.abs(i) < 43 ? point(sx(a), sy(i)) : ''}`;
    const round = v => fr(Number(v.toFixed(Math.abs(v) < 1 ? 2 : 1)));
    return `OA = ${fr(a)} cm · ${far ? 'image à l’infini' : a ? `image ${i > 0 ? 'réelle' : 'virtuelle'}, OA′ = ${round(i)} cm · γ = ${round(g)}` : 'objet et image sur la lentille · γ = 1'}`;
  });
},

    /* A 50 mm lens focused at 3 m: the aperture sets the blur discs of a near and a far lamp, the sharp zone and the exposure time. */
photoNettete(lab) {
  const STOPS = [2, 2.8, 4, 5.6, 8, 11, 16, 22], TIMES = ['1/1000', '1/500', '1/250', '1/125', '1/60', '1/30', '1/15', '1/8'], AMBER = '#9A4F06';
  slide(lab, index => {
    const stop = STOPS[index], half = 112 / stop, shift = .03 * stop / 2.5, near = 1 / (1 / 3 + shift), far = 1 / (1 / 3 - shift);
    const spread = half * 40 / 140, tx = metres => 26 + metres * 24.4, side = sign => `M150 ${100 + sign * 80}V${(100 + sign * half).toFixed(1)}`;
    const beam = (d, colour) => `<path d="${d}" style="fill:${colour};fill-opacity:.12;stroke:${colour};stroke-width:1.8"/>`, h = half.toFixed(1);
    const lamp = (metres, colour) => `<circle cx="${tx(metres).toFixed(1)}" cy="246" r="6" fill="${colour}"/>`;
    lab.querySelector('[data-plot=rays]').innerHTML = `<path class="dash" d="M10 100H410"/>${beam(`M10 ${100 - h}H150L290 100L330 ${(100 + spread).toFixed(1)}V${(100 - spread).toFixed(1)}L290 100L150 ${100 + +h}H10`, BLUE)}${beam(`M18 100L150 ${100 - h}L330 100L150 ${100 + +h}Z`, 'var(--tone)')}<path class="w" style="stroke-width:6" d="${side(-1)}${side(1)}"/><path class="w" d="M330 30V170"/>${word(150, 200, 'diaphragme', 'text-anchor="middle"')}${word(330, 200, 'capteur', 'text-anchor="middle"')}<path d="M${tx(near).toFixed(1)} 246H${tx(far).toFixed(1)}" style="fill:none;stroke:#C9B3F2;stroke-width:18"/><path class="ax" d="M26 246H410"/>${lamp(2, AMBER)}${lamp(3, 'var(--tone)')}${lamp(10, BLUE)}${[0, 5, 10, 15].map(m => `<path class="ax" d="M${tx(m)} 258v6"/>${word(tx(m), 282, m === 15 ? '15 m' : m, 'text-anchor="middle"')}`).join('')}`;
    const spot = (y, metres, colour) => { const size = Math.max(.03, 2500 / stop * Math.abs(1 / metres - 1 / 3) / 1000), blurred = size > .0301; return `<circle cx="180" cy="${y}" r="${(size * 150).toFixed(1)}" style="fill:${colour};fill-opacity:${blurred ? .4 : 1};stroke:${colour};stroke-width:1"/>${word(24, y - 3, `${metres} m`, 'font-weight="700"')}${word(24, y + 17, blurred ? 'flou' : 'net')}`; };
    lab.querySelector('[data-plot=photo]').innerHTML = `<rect x="6" y="6" width="288" height="246" rx="10" fill="#F7F8FA"/>${spot(48, 2, AMBER)}${spot(118, 3, 'var(--tone)')}${spot(196, 10, BLUE)}${word(150, 282, `pose : ${TIMES[index]} s`, 'text-anchor="middle"')}`;
    const say = metres => fr(metres.toFixed(1));
    return `f/${fr(stop)} · net de ${say(near)} m à ${say(far)} m`;
  });
},

    /* Particles sent one by one through two slits: random impacts drawn with the density |Ψ|², and their histogram. */
quantiqueImpacts(lab) {
  const COUNTS = [1, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000], BINS = 42, FRINGES = 7;
  const density = x => { const u = FRINGES * x, w = 2 * x; return Math.cos(Math.PI * u) ** 2 * (w ? (Math.sin(Math.PI * w) / (Math.PI * w)) ** 2 : 1); }; // x from -0.5 to 0.5
  const hits = []; // the same draws every time: a larger number only adds points
  for (let seed = 77; hits.length < 5000;) {
    const next = () => { seed = seed * 16807 % 2147483647; return seed / 2147483647; };
    const x = next() - .5, y = next();
    if (next() < density(x)) hits.push([x, y]);
  }
  let mean = 0;
  for (let i = 0; i < 1000; i++) mean += density((i + .5) / 1000 - .5) / 1000;
  slide(lab, index => {
    const n = COUNTS[index], seen = hits.slice(0, n), bins = Array(BINS).fill(0);
    seen.forEach(([x]) => { bins[Math.min(BINS - 1, Math.floor((x + .5) * BINS))]++; });
    const size = n < 100 ? 6 : n < 1000 ? 4 : n < 3000 ? 2.6 : 1.9, tx = x => 210 + x * 380, sx = x => 152 + x * 256, sy = v => 256 - v * 200;
    lab.querySelector('[data-plot=screen]').innerHTML = `<rect x="12" y="12" width="396" height="252" rx="6" fill="#121E35"/><path style="fill:none;stroke:#C9B4F5;stroke-width:${size};stroke-linecap:round" d="${seen.map(([x, y]) => `M${tx(x).toFixed(1)} ${(22 + y * 232).toFixed(1)}h.01`).join('')}"/>${label(396, 290, 'x')}`;
    const bars = bins.map((k, i) => { const h = Math.min(1.16, k / n * BINS * mean); return `<rect x="${(sx(i / BINS - .5) + .5).toFixed(1)}" y="${sy(h).toFixed(1)}" width="${(256 / BINS - 1).toFixed(1)}" height="${(256 - sy(h)).toFixed(1)}" fill="var(--tone)" opacity=".45"/>`; }).join('');
    lab.querySelector('[data-plot=count]').innerHTML = `${bars}<path class="ax" d="M24 16V256H292"/>${label(278, 280, 'x')}<path class="dash" style="stroke:#121E35;stroke-width:2" d="${curve(260, p => [sx(p - .5), sy(density(p - .5))])}"/>`;
    return `${n.toLocaleString('fr-FR').replace(/\s/g, ' ')} particule${n > 1 ? 's' : ''} · ${n === 1 ? 'un point, au hasard' : n < 50 ? 'aucun ordre visible' : n < 200 ? 'on devine des bandes' : 'les bandes sont là'}`;
  });
},

    /* Two point charges, q on the left and k·q on the right: field lines with equipotentials, and the potential along their axis. */
champElecCarte(lab) {
  slide(lab, quarters => {
    const k = quarters / 4, S = 78, px = x => 210 + S * x, py = y => 150 - S * y;
    const field = (x, y) => { const a = Math.hypot(x + 1, y) ** 3, b = Math.hypot(x - 1, y) ** 3; return [(x + 1) / a + k * (x - 1) / b, y / a + k * y / b]; };
    const volt = x => 1 / Math.abs(x + 1) + k / Math.abs(x - 1);
    /* Follows the field (turn = false) or an equipotential (turn = true), with unit steps and a midpoint rule. */
    const follow = (x, y, step, turn, stop) => {
      const way = (u, v) => { const [a, b] = field(u, v), n = Math.hypot(a, b) || 1; return turn ? [-b / n, a / n] : [a / n, b / n]; }, at = [[x, y]];
      for (let i = 0; i < 2600; i++) {
        const [a, b] = way(x, y), [c, d] = way(x + a * step / 2, y + b * step / 2);
        x += c * step; y += d * step;
        if (i % 4 === 3) at.push([x, y]);
        if (stop(x, y)) break;
      }
      at.push([x, y]);
      return at;
    };
    const path = (at, side = 1) => `M${at.map(([x, y]) => `${px(x).toFixed(1)} ${py(side * y).toFixed(1)}`).join('L')}`;
    let lines = '', heads = '', levels = '';
    const send = (cx, count, first) => {
      for (let i = 0; i < count; i++) {
        const a = first + (i + (count % 2 ? 0 : .5)) * 2 * Math.PI / count, at = follow(cx + .06 * Math.cos(a), .06 * Math.sin(a), .02, false, (x, y) => Math.abs(x) > 3 || Math.abs(y) > 2.2 || (k < 0 && Math.hypot(x - 1, y) < .06));
        lines += path(at);
        const m = Math.min(8, at.length - 2), [x, y] = at[m], [u, v] = at[m + 1];
        heads += `<path d="M-5 7L0 0L5 7" transform="translate(${px(x).toFixed(1)} ${py(y).toFixed(1)}) rotate(${(Math.atan2(u - x, v - y) * 180 / Math.PI).toFixed(1)})" style="fill:none;stroke:var(--tone);stroke-width:2"/>`;
      }
    };
    send(-1, 12, Math.PI);
    if (k > 0) send(1, 12 * k, 0);
    [-2.6, -1.6, -1, -.65, -.4, -.25, 0, .25, .4, .65, 1, 1.6, 2.6].forEach(level => {
      const seen = [];
      for (let x = -9, was = volt(x) - level; x < 9; x += .0137) {
        const now = volt(x + .0137) - level;
        if (was * now < 0 && Math.abs(now - was) < 3) {
          const s = x + .0137 * was / (was - now);
          if (!seen.some(v => Math.abs(v - s) < .04)) {
            const up = field(s, 0)[0] > 0 ? 1 : -1, at = follow(s, 0, .03 * up, true, (u, v) => v < 0 || Math.hypot(u, v) > 10), end = at[at.length - 1];
            if (end[1] < 0) seen.push(end[0]);
            levels += path(at) + path(at, -1);
          }
        }
        was = now;
      }
    });
    const charge = (x, value) => `<circle cx="${px(x)}" cy="150" r="13" style="fill:${value ? value > 0 ? '#C43D3D' : BLUE : '#C9D1DE'}"/><path d="M${px(x) - 6} 150h12${value > 0 ? `M${px(x)} 144v12` : ''}" style="fill:none;stroke:#fff;stroke-width:${value ? 2.6 : 0}"/>`;
    lab.querySelector('[data-plot=map]').innerHTML = `<path d="${levels}" style="fill:none;stroke:${BLUE};stroke-width:1.5;stroke-dasharray:5 4"/><path class="v" d="${lines}"/>${heads}${charge(-1, 1)}${charge(1, k)}`;
    const sx = x => 150 + 47 * x, sy = v => 150 - 27 * Math.max(-7, Math.min(7, v));
    lab.querySelector('[data-plot=axis]').innerHTML = `<path class="ax" d="M8 150H292M150 292V10"/><path class="dash" d="M${sx(-1)} 10V290M${sx(1)} 10V290"/>${label(158, 26, 'V')}${label(280, 142, 'x')}${label(sx(-1) - 16, 284, 'q')}${label(sx(1) + 8, 284, 'q’')}<path class="curve" style="stroke:${BLUE}" d="${curve(600, p => { const x = -3 + 6 * p; return [sx(x), sy(volt(x + 1e-6))]; })}"/>${Math.abs(k) === 1 ? point(150, sy(1 + k)) : ''}`;
    const name = k === 1 ? '+q' : k === -1 ? '−q' : k ? `${fr(k)} q` : '0';
    return `q’ = ${name} · ${k === 1 ? 'symétrie, E = 0 au milieu' : k === -1 ? 'antisymétrie, V = 0 au milieu' : k ? 'le plan du milieu n’a plus rien de spécial' : 'une seule charge, équipotentielles sphériques'}`;
  });
},

    /* Electric dipole: a point M turns around it at a fixed distance. Field vector and field line through M (left), V and E against the angle (right). */
    dipElecPoint(lab) {
      slide(lab, angle => {
        const rad = angle * Math.PI / 180, c = Math.cos(rad), s = angle % 180 ? Math.sin(rad) : 0, size = Math.sqrt(1 + 3 * c * c), ox = 210, oy = 176, R = 100, ink = '#121E35';
        const mx = ox + R * c, my = oy - R * s, ez = 3 * c * c - 1, ey = 3 * c * s, k = 31, nx = ey / size, ny = ez / size;
        const inside = ([x, y]) => x > 8 && x < 412 && y > 8 && y < 292;
        const line = K => {
          let d = '', pen = false;
          for (let i = 1; i < 720; i++) {
            const t = i * Math.PI / 720, r = K * Math.sin(t) ** 2, at = [ox + r * Math.cos(t), oy - r * Math.sin(t)];
            pen = inside(at) ? (d += `${pen ? 'L' : 'M'}${at[0].toFixed(1)} ${at[1].toFixed(1)}`, true) : false;
          }
          return d;
        };
        lab.querySelector('[data-plot=map]').innerHTML = `<path class="ax" d="M12 ${oy}H408"/><circle class="dash" cx="${ox}" cy="${oy}" r="${R}"/><path style="fill:none;stroke:var(--tone);stroke-width:1.8;opacity:.55" d="${s ? line(R / (s * s)) : `M12 ${oy}H408`}"/>${s ? `<path class="ax" d="M${ox} ${oy}L${mx.toFixed(1)} ${my.toFixed(1)}"/>` : ''}${arrow(ox - 24, oy, ox + 26, oy, ink, 4)}${label(ox - 6, oy + 28, 'p', 20)}${label(398, oy + 24, 'z', 18)}${arrow(mx, my, mx + k * ez, my - k * ey)}<text class="it vt" x="${(s ? mx + k * ez + 16 * nx - 6 : mx + 26).toFixed(1)}" y="${(s ? my - k * ey + 16 * ny + 6 : my - 12).toFixed(1)}" font-size="20">E</text><circle cx="${mx.toFixed(1)}" cy="${my.toFixed(1)}" r="5" fill="${ink}"/>${label((mx + 19 * nx - 8).toFixed(1), (my + 19 * ny + 7).toFixed(1), 'M', 19)}`;
        const gx = a => 44 + a * 1.3, gy = v => 176 - v * 70;
        lab.querySelector('[data-plot=values]').innerHTML = `<path class="ax" d="M44 ${gy(0)}H290M44 262V22"/>${[1, 2].map(v => word(34, gy(v) + 5, v, 'text-anchor="end"')).join('')}${word(34, gy(-1) + 5, '−1', 'text-anchor="end"')}${word(34, gy(0) + 5, '0', 'text-anchor="end"')}${[90, 180].map(a => word(gx(a) - (a > 90 ? 6 : 0), 286, `${a}°`, 'text-anchor="middle"')).join('')}<path class="dash" d="M44 ${gy(1)}H278M${gx(90)} 262V${gy(1)}"/><path class="curve" d="${curve(90, p => [gx(180 * p), gy(Math.sqrt(1 + 3 * Math.cos(Math.PI * p) ** 2))])}"/><path class="curve" style="stroke:${BLUE}" d="${curve(90, p => [gx(180 * p), gy(Math.cos(Math.PI * p))])}"/><text class="it vt" x="86" y="46" font-size="20">E</text><text class="it" x="104" y="166" font-size="20" style="fill:${BLUE}">V</text>${point(gx(angle), gy(size))}${point(gx(angle), gy(c)).replace('var(--tone)', BLUE)}`;
        return `θ = ${angle}° · V = ${fr((Math.abs(c) < 1e-9 ? 0 : c).toFixed(2))} V₀, E = ${fr(size.toFixed(2))} E₀`;
      });
    },

    /* Thick straight wire (current out of the page): Ampère's circle of radius r, the current it encloses, and B(r). Lengths in units of the wire's radius a. */
    magnetoFil(lab) {
      slide(lab, value => {
        const r = value / 10, inside = r < 1, share = Math.min(1, r * r), field = inside ? r : 1 / r, ink = '#121E35', a = 48, ox = 190, oy = 150, R = r * a;
        const dots = Array.from({ length: 37 }, (_, i) => { const d = Math.sqrt((i + .5) / 37), t = i * 2.39996; return `<circle cx="${(ox + a * d * Math.cos(t)).toFixed(1)}" cy="${(oy - a * d * Math.sin(t)).toFixed(1)}" r="2.1" style="fill:${d < r ? ink : '#A9B4C5'}"/>`; }).join('');
        const at = t => [ox + R * Math.cos(t), oy - R * Math.sin(t)], long = 18 + 52 * field;
        const fields = [20, 140, 260].map(deg => { const t = deg * Math.PI / 180, [x, y] = at(t); return arrow(x, y, x - long * Math.sin(t), y - long * Math.cos(t), BLUE, 2.8); }).join('');
        const [mx, my] = at(20 * Math.PI / 180);
        lab.querySelector('[data-plot=wire]').innerHTML = `<circle cx="${ox}" cy="${oy}" r="${a}" style="fill:#EEF1F6;stroke:${ink};stroke-width:2"/><circle cx="${ox}" cy="${oy}" r="${Math.min(R, a).toFixed(1)}" style="fill:var(--tone);fill-opacity:.2"/>${dots}<circle cx="${ox}" cy="${oy}" r="${R.toFixed(1)}" style="fill:none;stroke:var(--tone);stroke-width:3"/>${fields}<circle cx="${mx.toFixed(1)}" cy="${my.toFixed(1)}" r="4" fill="${ink}"/>${label(mx + 11, my + 15, 'M', 19)}<text class="it" x="${(mx + 8).toFixed(1)}" y="${(my - long).toFixed(1)}" font-size="20" style="fill:${BLUE}">B</text>`;
        const gx = x => 44 + x * 86, gy = y => 252 - y * 190, law = x => x < 1 ? x : 1 / x;
        lab.querySelector('[data-plot=field]').innerHTML = `<path class="ax" d="M44 22V252H288"/><path class="dash" d="M${gx(1)} 252V${gy(1)}H44"/>${label(12, 30, 'B')}${label(274, 278, 'r')}${label(gx(1) - 5, 278, 'a')}${word(40, 278, '0', 'text-anchor="middle"')}<path class="curve" d="${curve(140, p => [gx(2.75 * p), gy(law(2.75 * p))])}"/><path class="dash" d="M${gx(r).toFixed(1)} 252V${gy(field).toFixed(1)}"/>${point(gx(r), gy(field))}`;
        return `r = ${fr(r.toFixed(1))} a · courant enlacé : ${Math.round(share * 100)} % de I · B = ${Math.round(field * 100)} % du maximum`;
      });
    },

    /* Magnetic dipole seen from far away: B at a point that turns around it at a fixed distance, and its two components (unit B0 = µ0·M/4πr³). */
dipMagChamp(lab) {
  slide(lab, degrees => {
    const t = degrees * Math.PI / 180, c = Math.cos(t), s = Math.sin(t), ox = 210, oy = 150, r = 82, k = 27, ink = '#121E35';
    const px = ox + r * s, py = oy - r * c, bx = 3 * c * s, bz = 3 * c * c - 1, size = Math.sqrt(1 + 3 * c * c);
    const line = (reach, side) => `<path class="ax" style="stroke:#C3CDDC;stroke-width:1.8" d="${curve(80, p => { const a = p * Math.PI, d = reach * Math.sin(a) ** 2; return [ox + side * d * Math.sin(a), oy - d * Math.cos(a)]; })}"/><path d="M-5 8L0 0L5 8" transform="translate(${ox + side * reach} ${oy}) rotate(180)" style="fill:none;stroke:#9AA7BC;stroke-width:1.8"/>`;
    lab.querySelector('[data-plot=map]').innerHTML = `${[62, 122, 188].map(d => line(d, 1) + line(d, -1)).join('')}<circle class="dash" cx="${ox}" cy="${oy}" r="${r}"/><path class="ax" d="M${ox} ${oy}L${px.toFixed(1)} ${py.toFixed(1)}"/>${arrow(ox, oy + 24, ox, oy - 26, 'var(--tone)', 4)}<text x="${ox - 22}" y="${oy + 8}" font-size="22" text-anchor="middle" style="fill:var(--tone);font-family:KaTeX_Caligraphic,serif">M</text>${arrow(px, py, px + k * bx, py - k * bz, BLUE, 3.4)}<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="6" fill="${ink}"/><text class="it" x="${(px + k * bx + 16).toFixed(1)}" y="${(py - k * bz + 7).toFixed(1)}" font-size="21" style="fill:${BLUE}">B</text>`;
    const gx = d => 38 + d * 1.24, gy = b => 150 - b * 56;
    lab.querySelector('[data-plot=parts]').innerHTML = `<path class="ax" d="M38 24V276M38 150H294"/>${[2, 1, -1, -2].map(b => word(30, gy(b) + 5, fr(b), 'text-anchor="end"')).join('')}${word(gx(90), 294, '90°', 'text-anchor="middle"')}${word(gx(180) - 6, 294, '180°', 'text-anchor="middle"')}${label(280, 142, 'θ')}<path class="dash" d="M${gx(degrees).toFixed(1)} 30V276"/><path class="curve" d="${curve(90, p => [gx(180 * p), gy(2 * Math.cos(p * Math.PI))])}"/><path class="dash" style="stroke:${BLUE};stroke-width:2.6" d="${curve(90, p => [gx(180 * p), gy(Math.sin(p * Math.PI))])}"/>${point(gx(degrees), gy(2 * c))}<circle cx="${gx(degrees).toFixed(1)}" cy="${gy(s).toFixed(1)}" r="5.5" fill="${BLUE}"/>`;
    return `θ = ${degrees}° · B = ${fr(size.toFixed(2))} B₀${degrees === 90 ? ', opposé au moment' : degrees % 180 ? '' : ', dans le sens du moment'}`;
  });
},

    /* The rule x ↦ x² cut by the line y = m: antecedents from R to R, then from R+ to R+. */
    ensLogAntecedents(lab) {
      const ty = y => 200 - y * 40, END = 2.14;
      slide(lab, value => {
        const m = value / 2, under = m === .5 ? 222 : 192, root = Math.sqrt(Math.max(m, 0)), line = `style="stroke:${WARM};stroke-width:3"`;
        const mark = (x, at) => `<path class="dash" d="M${at.toFixed(1)} ${ty(m)}V${ty(0)}"/>${point(at, ty(m))}${word(at.toFixed(1), 222, fr(Number(x.toFixed(2))), 'text-anchor="middle"')}`;
        const left = x => 210 + x * 75, right = x => 40 + x * 104, name = (x, y) => `<text class="sm" style="font-size:16px;fill:${WARM}" text-anchor="end" x="${x}" y="${y}">y = m</text>`;
        lab.querySelector('[data-plot=all]').innerHTML = `<path class="ax" d="M20 200H408M210 288V12"/>${label(396, under, 'x')}${m === 4 ? '' : label(218, 26, 'y')}
          <path class="curve" d="${curve(120, p => { const x = (2 * p - 1) * END; return [left(x), ty(x * x)]; })}"/><path class="v" ${line} d="M20 ${ty(m)}H408"/>${name(m > 0 && m < 1 ? 70 : 408, m > 0 && m < 1 ? ty(m) - 8 : m === 0 ? 222 : ty(m) + (m > 3 || m < 0 ? 20 : -8))}
          ${m < 0 ? '' : m === 0 ? mark(0, left(0)) : mark(-root, left(-root)) + mark(root, left(root))}`;
        lab.querySelector('[data-plot=half]').innerHTML = `<path class="ax" d="M40 200H292M40 200V12"/>${label(280, under, 'x')}${label(18, 26, 'y')}
          <path class="curve" d="${curve(80, p => [right(p * END), ty((p * END) ** 2)])}"/>
          ${m < 0 ? word(40, 258, 'm n’est pas dans l’arrivée') : `<path class="v" ${line} d="M40 ${ty(m)}H292"/>${name(m > 2.5 ? 130 : 292, m === 0 ? 222 : ty(m) - 8)}${mark(root, right(root))}`}`;
        return `m = ${fr(m)} · ${m < 0 ? 'aucun antécédent' : m === 0 ? 'un seul antécédent' : 'deux antécédents'}`;
      });
    },

    /* The n roots of z^n = 2i on their circle, and the powers of the root z1 that spiral up to a = 2i. */
complexesRoots(lab) {
  const at = (ox, oy, size, r, angle) => [ox + size * r * Math.cos(angle), oy - size * r * Math.sin(angle)], ink = '#121E35';
  slide(lab, n => {
    const r = 2 ** (1 / n), first = Math.PI / 2 / n, step = 2 * Math.PI / n, root = k => at(210, 150, 74, r, first + k * step);
    const axes = (x, y, right) => `<path class="ax" d="M${x - 134} ${y}H${right}M${x} 290V10"/>`;
    const sides = Array.from({ length: n }, (_, k) => root(k).map(v => v.toFixed(1)).join(' ')).join('L');
    const dots = Array.from({ length: n }, (_, k) => { const [x, y] = root(k); return k ? `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5.5" fill="${k === 1 ? WARM : ink}"/>` : point(x, y); }).join('');
    const name = k => { const [x, y] = at(210, 150, 74, r + .27, first + k * step); return label((Math.abs(x - 210) < 14 ? 220 : x - 9).toFixed(1), (Math.abs(y - 150) < 30 ? Math.min(y + 6, 138) : y + 6).toFixed(1), `z${low(up(k))}`); };
    lab.querySelector('[data-plot=roots]').innerHTML = `${axes(210, 150, 344)}<circle class="dash" cx="210" cy="150" r="${(74 * r).toFixed(1)}"/>
      <path class="v" d="M${sides}Z"/>${arrow(210, 150, ...root(0))}${dots}${name(0)}${name(1)}`;
    const turn = 2.5 * Math.PI, place = s => at(150, 160, 62, 2 ** s, s * turn);
    const steps = Array.from({ length: n - 1 }, (_, k) => { const [x, y] = place((k + 1) / n); return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5" fill="${k ? ink : WARM}"/>`; }).join('');
    const [sx, sy] = at(150, 160, 62, 2 ** (1 / n) + .3, turn / n), [ax, ay] = place(1), [ux, uy] = place(0);
    lab.querySelector('[data-plot=powers]').innerHTML = `<path class="ax" d="M12 160H290M150 290V10"/><path class="curve is-thin" style="stroke:${WARM}" d="${curve(160, p => place(p))}"/>
      <circle cx="${ux}" cy="${uy}" r="3.5" fill="${ink}"/>${steps}${point(ax, ay)}${label((Math.abs(sx - 150) < 14 ? 160 : sx - 8).toFixed(1), (sy + 6).toFixed(1), `z${low(up(1))}`)}${label(162, 32, `a = ${up('2')}i`)}`;
    return `n = ${n} · un écart de ${fr(Math.round(3600 / n) / 10)}° entre deux solutions`;
  });
},

    /* Telescoping sum of 1/k - 1/(k+1): a staircase from 1 down to 1/(n+1), and its steps stacked in one column. */
calcAlgTelescope(lab) {
  const tx = k => 46 + (k - 1) * 28, ty = v => 266 - v * 236, tint = k => k % 2 ? 'var(--tone)' : WARM;
  const step = (x, k, width) => `<path d="M${x} ${ty(1 / k).toFixed(1)}V${ty(1 / (k + 1)).toFixed(1)}" style="fill:none;stroke:${tint(k)};stroke-width:${width}"/>`;
  slide(lab, n => {
    const ks = Array.from({ length: n }, (_, i) => i + 1), end = ty(1 / (n + 1)).toFixed(1), right = tx(n + 1);
    const levels = `<path class="ax" style="stroke:#7F8DA6;stroke-width:2.4" d="${ks.map(k => `M${tx(k)} ${ty(1 / k).toFixed(1)}H${tx(k + 1)}`).join('')}"/>`;
    lab.querySelector('[data-plot=stairs]').innerHTML = `<path class="ax" d="M46 14V266H410"/><path class="dash" d="M46 ${ty(1)}H410M${right} ${end}H410"/>${levels}${ks.map(k => step(tx(k + 1), k, 7)).join('')}${word(36, ty(1) + 6, '1', 'text-anchor="end"')}${word(36, 272, '0', 'text-anchor="end"')}${[1, 2, 3, 4, 5].filter(k => k <= n).map(k => word((tx(k) + tx(k + 1)) / 2, 288, k, 'text-anchor="middle"')).join('')}${label(398, 288, 'k')}`;
    lab.querySelector('[data-plot=stack]').innerHTML = `<path class="ax" d="M20 266H284"/><path class="dash" d="M20 ${ty(1)}H284M20 ${end}H284"/>${ks.map(k => step(110, k, 56)).join('')}${word(160, ty(1) + 22, 'départ : 1')}${word(160, ty(1 / (n + 1)) - 10, `arrivée : 1/${n + 1}`)}`;
    return `n = ${n} · somme = ${n}/${n + 1}`;
  });
},

    /* Euclid's algorithm on 42 and b: the rectangle 42 × b cut into greatest squares, next to its divisions. */
entEuclide(lab) {
  const A = 42, U = 9;
  slide(lab, b => {
    const steps = [];
    for (let x = A, y = b; y > 0;) { const r = x % y; steps.push([x, y, Math.floor(x / y), r]); [x, y] = [y, r]; }
    const last = steps.length - 1, gcd = steps[last][1];
    let left = 21, top = 150 - b * U / 2, squares = '', shown = '';
    steps.forEach(([, side, count], index) => {
      const size = side * U, wide = index % 2 === 0, style = index === last ? `fill:${WARM};stroke:#fff` : `fill:${index % 2 ? '#fff' : 'var(--tone-bg)'};stroke:var(--tone)`;
      for (let i = 0; i < count; i++) {
        squares += `<rect x="${left}" y="${top}" width="${size}" height="${size}" style="${style};stroke-width:1.5"/>`;
        if (size >= 27) shown += `<text class="sm" style="font-size:16px${index === last ? ';fill:#fff' : ''}" x="${left + size / 2}" y="${top + size / 2 + 6}" text-anchor="middle">${side}</text>`;
        if (wide) left += size; else top += size;
      }
    });
    lab.querySelector('[data-plot=tiles]').innerHTML = squares + shown;
    const y = index => 40 + index * 36, cell = (x, row, text, more = '') => `<text class="sm" style="font-size:19px${more}" x="${x}" y="${y(row)}" text-anchor="end">${text}</text>`;
    lab.querySelector('[data-plot=lines]').innerHTML = steps.map(([x, d, q, r], row) => `${cell(60, row, x)}${cell(82, row, '=')}${cell(120, row, d, row === last ? `;font-weight:800;fill:${WARM}` : '')}${cell(144, row, '×')}${cell(180, row, q)}${cell(204, row, '+')}${cell(240, row, r)}`).join('')
      + `<text class="sm" style="font-size:19px;font-weight:800;fill:${WARM}" x="34" y="${y(last) + 48}">pgcd = ${gcd}</text>`;
    return `42 ∧ ${b} = ${gcd} · ${steps.length} division${steps.length > 1 ? 's' : ''}`;
  });
},

    /* sup of X = { n/(n+1) } is 1: for every ε, some element of X is above 1 − ε. Left: the elements against n. Right: the real line seen through a lens near 1. */
    reelsSup(lab) {
      const EPS = [.6, .5, .4, .3, .2, .15, .1, .07, .05], x = n => n / (n + 1), tx = n => 50 + n * 15, ty = v => 254 - v * 204;
      slide(lab, index => {
        const eps = EPS[index], edge = Number((1 - eps).toFixed(2));
        let first = 0;
        while (x(first) <= edge + 1e-9) first++;
        const dot = (cx, cy, inside, big) => `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${big ? 7 : 4}" fill="${inside ? 'var(--tone)' : '#7F8DA6'}"/>`;
        const dots = Array.from({ length: 24 }, (_, n) => dot(tx(n), ty(x(n)), n >= first, n === first)).join('');
        lab.querySelector('[data-plot=set]').innerHTML = `<rect x="50" y="${ty(1)}" width="360" height="${(eps * 204).toFixed(1)}" fill="var(--tone-bg)"/><path class="ax" d="M50 22V254H410"/><path class="v" d="M50 ${ty(1)}H410"/><path class="dash" d="M50 ${ty(edge).toFixed(1)}H410"/><path class="dash" d="M${tx(first)} ${ty(x(first)).toFixed(1)}V254"/>${dots}${word(42, ty(1) + 5, '1', 'text-anchor="end"')}${word(42, 259, '0', 'text-anchor="end"')}${word(tx(first), 277, `n = ${first}`, 'text-anchor="middle"')}${word(230, 36, 'majorant : 1', 'text-anchor="middle"')}${word(first > 14 ? 244 : 300, Math.max(ty(edge) + 24, 100).toFixed(1), `1 − ε = ${fr(edge)}`, '')}`;
        const lx = v => 236 + (v - 1) / eps * 150;
        let near = '';
        for (let n = 0; n < 700; n++) if (lx(x(n)) > 14 && n !== first) near += dot(lx(x(n)), 150, n >= first, false);
        lab.querySelector('[data-plot=zoom]').innerHTML = `<rect x="86" y="112" width="150" height="76" fill="var(--tone-bg)"/><path class="ax" d="M12 150H290"/><path class="dash" d="M86 104V198"/><path class="v" d="M236 104V198"/>${near}${dot(lx(x(first)), 150, true, true)}${word(86, 220, fr(edge), 'text-anchor="middle"')}${word(86, 240, '1 − ε', 'text-anchor="middle"')}${word(236, 220, '1', 'text-anchor="middle"')}${word(lx(x(first)).toFixed(1), 92, `${first}/${first + 1}`, 'text-anchor="middle"')}`;
        return `ε = ${fr(eps)} · ${first}/${first + 1} dépasse ${fr(edge)}`;
      });
    },

    /* Definition of a limit: the band [1 − ε, 1 + ε] around 1, for u_n = 1 + 2(−1)^n/n (from rank N on, every point is inside) and for (−1)^n (never, once ε < 2). */
    suitesBande(lab) {
      const EPS = [2.2, 1, .7, .5, .4, .25, .2, .125, .1], ty = y => 150 - (y - 1) * 54;
      const dots = (count, value, eps, tx) => Array.from({ length: count }, (_, k) => { const n = k + 1, v = value(n); return `<circle cx="${tx(n).toFixed(1)}" cy="${ty(v).toFixed(1)}" r="4.5" fill="${Math.abs(v - 1) <= eps + 1e-9 ? 'var(--tone)' : WARM}"/>`; }).join('');
      const band = (eps, x, end) => `<rect x="${x}" y="${ty(1 + eps).toFixed(1)}" width="${end - x}" height="${(eps * 108).toFixed(1)}" fill="var(--tone)" opacity=".13"/><path class="dash" d="M${x} 150H${end}"/>`;
      slide(lab, index => {
        const eps = EPS[index], rank = Math.ceil(2 / eps - 1e-9), tx = n => 40 + n * 14.6, sx = n => 36 + n * 19;
        lab.querySelector('[data-plot=oui]').innerHTML = `${band(eps, 40, 408)}<path class="ax" d="M40 16V282H410"/>${word(30, 155, '1', 'text-anchor="end"')}${label(396, 299, 'n')}
          <path class="v" style="stroke-dasharray:3 6" d="M${tx(rank).toFixed(1)} 22V282"/>${word(tx(rank) + 6, 32, `N = ${rank}`)}${dots(25, n => 1 + 2 * (n % 2 ? -1 : 1) / n, eps, tx)}`;
        lab.querySelector('[data-plot=non]').innerHTML = `${band(eps, 36, 290)}<path class="ax" d="M36 16V282H292"/>${word(26, 155, '1', 'text-anchor="end"')}${word(30, 263, '−1', 'text-anchor="end"')}${label(278, 299, 'n')}${dots(13, n => n % 2 ? -1 : 1, eps, sx)}`;
        return `ε = ${fr(eps)} · à partir de N = ${rank}`;
      });
    },

    /* Limit at 1 with epsilon and eta: x squared always has an answer, a function with a jump of 0.4 has none once epsilon reaches the jump. */
limcontEpsilon(lab) {
  slide(lab, tenths => {
    const eps = tenths / 10, good = Math.floor((Math.sqrt(1 + eps) - 1) * 100 + 1e-9) / 100, jump = tenths > 4 ? (tenths - 4) / 10 : 0;
    const plot = (tx, ty, right, top, eta, name, paths) => {
      const y1 = ty(1 + eps), y2 = ty(1 - eps), x1 = tx(1 - eta), x2 = tx(1 + eta), n = value => value.toFixed(1);
      return `<rect x="${n(tx(0))}" y="${n(y1)}" width="${n(right - tx(0))}" height="${n(y2 - y1)}" fill="${WARM}" opacity=".16"/>${eta ? `<rect x="${n(x1)}" y="${top}" width="${n(x2 - x1)}" height="${n(ty(0) - top)}" fill="var(--tone)" opacity=".15"/>` : ''}
        <path class="ax" d="M${n(tx(0))} ${top}V${n(ty(0))}H${right}"/><path class="dash" d="M${n(tx(0))} ${n(ty(1))}H${n(tx(1))}V${n(ty(0))}"/>
        <path d="M${n(tx(0))} ${n(y1)}H${right}M${n(tx(0))} ${n(y2)}H${right}" style="fill:none;stroke:${WARM};stroke-width:1.8"/>
        ${eta ? `<path class="v" d="M${n(x1)} ${top}V${n(ty(0))}M${n(x2)} ${top}V${n(ty(0))}"/>` : ''}${paths}
        ${word(n(tx(0) - 8), n(ty(1) + 6), '1', 'text-anchor="end"')}${word(n(tx(1)), n(ty(0) + 24), '1', 'text-anchor="middle"')}${label(n(tx(0) + 10), top + 16, name, 20)}`;
    };
    const lx = x => 40 + x * 225, ly = y => 264 - y * 116, rx = x => 34 + x * 128, ry = y => 264 - y * 116;
    lab.querySelector('[data-plot=good]').innerHTML = plot(lx, ly, 410, 14, good, 'f', `<path class="curve" d="${curve(90, p => { const x = p * Math.sqrt(2.13); return [lx(x), ly(x * x)]; })}"/>${point(lx(1), ly(1))}`);
    lab.querySelector('[data-plot=jump]').innerHTML = plot(rx, ry, 292, 14, jump, 'g', `<path class="curve" d="M${rx(.4)} ${ry(0)}L${rx(1)} ${ry(.6).toFixed(1)}M${rx(1)} ${ry(1)}L${rx(1.98).toFixed(1)} ${ry(1.98).toFixed(1)}"/><circle cx="${rx(1)}" cy="${ry(.6).toFixed(1)}" r="6" fill="#fff" stroke="var(--tone)" stroke-width="2.6"/>${point(rx(1), ry(1))}`);
    return `ε = ${fr(eps)} · f : η = ${fr(good)} · g : ${jump ? `η = ${fr(jump)}` : 'aucun η'}`;
  });
},

    /* Derivative: the secant (AM) of y = x²/2 at a = 1 turns into the tangent when h goes to 0; the magnifier follows h. */
deriveeSecante(lab) {
  const STEPS = [-2, -1.5, -1, -.5, -.2, -.1, -.01, .01, .1, .2, .5, 1, 1.5, 2], f = x => x * x / 2;
  slide(lab, index => {
    const h = STEPS[index], rate = 1 + h / 2, tx = x => 126 + x * 52, ty = y => 262 - y * 52, zoom = 60 / Math.abs(h), zx = d => 150 + d * zoom, zy = d => 150 - d * zoom, reach = slope => 142 / Math.hypot(1, slope) / zoom;
    const line = (slope, from, to, x, y) => `M${x(from).toFixed(1)} ${y(slope * from).toFixed(1)}L${x(to).toFixed(1)} ${y(slope * to).toFixed(1)}`;
    const ax = d => tx(1 + d), ay = d => ty(.5 + d), dark = (x, y) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="6" fill="#121E35"/>`;
    const arc = Array.from({ length: 121 }, (_, i) => (i / 60 - 1) * 143 / zoom).map(d => [zx(d), zy(f(1 + d) - .5)]).filter(([x, y]) => Math.hypot(x - 150, y - 150) < 143);
    lab.querySelector('[data-plot=graph]').innerHTML = `<path class="ax" d="M14 262H412M126 290V10"/>${label(398, 284, 'x')}${label(106, 24, 'y')}<path class="curve" d="${curve(120, p => [tx(-2 + p * 5.1), ty(f(-2 + p * 5.1))])}"/>
      <path class="dash" style="stroke-width:2.4" d="${line(1, -1.8, 3.6, ax, ay)}"/><path class="v" style="stroke:${WARM};stroke-width:3" d="${line(rate, -2.8, rate > 1.4 ? 2.2 : 3.2, ax, ay)}"/>
      ${dark(tx(1), ty(.5))}${point(tx(1 + h), ty(f(1 + h)))}${label(tx(1) + 2, ty(.5) + 24, 'A', 20)}${Math.abs(h) < .3 ? '' : label(tx(1 + h) + (h < -1 ? 5 : -28), ty(f(1 + h)) - 11, 'M', 20)}`;
    lab.querySelector('[data-plot=zoom]').innerHTML = `<circle cx="150" cy="150" r="146" style="fill:none;stroke:#C3CDDC;stroke-width:3"/><path class="curve" d="${curve(arc.length - 1, p => arc[Math.round(p * (arc.length - 1))])}"/>
      <path class="dash" style="stroke-width:2.4" d="${line(1, -reach(1), reach(1), zx, zy)}"/><path class="v" style="stroke:${WARM};stroke-width:3" d="${line(rate, -reach(rate), reach(rate), zx, zy)}"/>${dark(150, 150)}${point(zx(h), zy(h * rate))}${label(158, 176, 'A', 20)}`;
    return `h = ${fr(h)} · pente ${fr(rate)}`;
  });
},

    /* exp, the fixed point A(0, 1) and a moving point M: the line AM, and its slope, which always increases. */
usuellesPentes(lab) {
  const slope = x => Math.abs(x) < 1e-9 ? 1 : (Math.exp(x) - 1) / x;
  slide(lab, index => {
    const x = index / 4, m = slope(x), tx = u => 272 + u * 78, ty = v => 252 - v * 47, sx = u => 180 + u * 52, sy = v => 252 - v * 88;
    const low1 = Math.max(-3.2, (-.5 - 1) / m), high = Math.min(1.7, (4.9 - 1) / m);
    lab.querySelector('[data-plot=graph]').innerHTML = `<path class="ax" d="M18 252H412M272 290V14"/><path class="dash" d="M${tx(x).toFixed(1)} 252V${ty(Math.exp(x)).toFixed(1)}"/>
      <path class="dash" style="stroke:${WARM};stroke-width:2" d="M${tx(low1).toFixed(1)} ${ty(1 + m * low1).toFixed(1)}L${tx(high).toFixed(1)} ${ty(1 + m * high).toFixed(1)}"/><path class="curve" d="${curve(120, p => { const u = -3.2 + 4.78 * p; return [tx(u), ty(Math.exp(u))]; })}"/>
      <path style="fill:none;stroke:${WARM};stroke-width:4" d="M${tx(0)} ${ty(1)}L${tx(x).toFixed(1)} ${ty(Math.exp(x)).toFixed(1)}"/><circle cx="${tx(0)}" cy="${ty(1)}" r="6" fill="#121E35"/>${point(tx(x), ty(Math.exp(x)))}${label(280, 228, 'A')}${index ? label(tx(x) - 24, ty(Math.exp(x)) - 12, 'M') : ''}`;
    lab.querySelector('[data-plot=slope]').innerHTML = `<path class="ax" d="M12 252H290M180 290V14"/>${[1, 2].map(v => `<path class="ax" style="stroke:#D5DCE7" d="M14 ${sy(v)}H286"/>${word(174, sy(v) - 6, v, 'text-anchor="end"')}`).join('')}${[-3, -2, -1, 1].map(u => word(sx(u), 272, fr(u), 'text-anchor="middle"')).join('')}
      <path class="curve" style="stroke:${WARM}" d="${curve(90, p => { const u = -3.2 + 4.8 * p; return [sx(u), sy(slope(u))]; })}"/>${point(sx(x), sy(m))}`;
    return `abscisse ${fr(x)} · pente ${fr(m.toFixed(2))} · ${index ? index > 0 ? 'plus que la tangente' : 'moins que la tangente' : 'la tangente en A'}`;
  });
},

    /* The solutions of y' + y = x on [0, 4.6]: the initial value picks one curve, and its gap to y_p = x - 1 solves the homogeneous equation. */
primEdoCauchy(lab) {
  const END = 4.6, tx = x => 46 + x * 78, ty = y => 160 - y * 40, gx = x => 40 + x * 52, gy = y => 175 - y * 36;
  const solution = (x, k) => x - 1 + k * Math.exp(-x);
  const path = k => curve(120, p => [tx(p * END), ty(solution(p * END, k))]);
  slide(lab, start => {
    const k = start + 1, others = [-2, -1, 1, 2, 3, 4].filter(c => c !== k);
    lab.querySelector('[data-plot=family]').innerHTML = `<path class="ax" d="M46 292V12M46 160H410"/>${others.map(c => `<path class="v" style="stroke:#B9C3D6" d="${path(c)}"/>`).join('')}
      <path d="${path(0)}" style="fill:none;stroke:${WARM};stroke-width:2.6;stroke-dasharray:7 6"/><path class="curve" d="${path(k)}"/>${point(tx(0), ty(start))}${label(396, 182, 'x')}${label(22, 24, 'y')}${label(24, 166, '0', 17)}`;
    lab.querySelector('[data-plot=gap]').innerHTML = `<path class="ax" d="M40 292V12M40 175H292"/><path class="curve" d="${curve(120, p => [gx(p * END), gy(k * Math.exp(-p * END))])}"/>${point(gx(0), gy(k))}${label(278, 197, 'x')}${label(18, 181, '0', 17)}${word(166, 28, `λ = ${fr(k)}`, 'text-anchor="middle"')}`;
    return `y(0) = ${fr(start)} · λ = ${fr(k)}`;
  });
},

    /* Gauss elimination seen in the plane: L2 becomes L2 + λ L1. The line turns around the common point (2, 1); at λ = −3 the unknown x disappears. */
    calcMatPivot(lab) {
      const tx = x => 80 + x * 62, ty = y => 222 - y * 62, one = [1, 2, 4], two = [3, 1, 7];
      const line = ([a, b]) => {
        const n = Math.hypot(a, b), u = -b / n, v = a / n;
        const reach = side => { let r = 9; if (u) r = Math.min(r, ((side * u > 0 ? 5.2 : -1.1) - 2) / (side * u)); if (v) r = Math.min(r, ((side * v > 0 ? 3 : -1.1) - 1) / (side * v)); return side * r; };
        return [-1, 1].map((side, k) => `${k ? 'L' : 'M'}${tx(2 + reach(side) * u).toFixed(1)} ${ty(1 + reach(side) * v).toFixed(1)}`).join('');
      };
      const equation = ([a, b, c]) => {
        const term = (k, name, first) => k ? `${k < 0 ? '−' : first ? '' : up('+')}${first ? '' : ' '}${Math.abs(k) === 1 ? '' : up(fr(Math.abs(k)))}${name}` : '';
        return `${[term(a, 'x', true), term(b, 'y', !a)].filter(Boolean).join(' ')} ${up(`= ${fr(c)}`)}`;
      };
      const number = (x, y, value, colour) => `<text x="${x}" y="${y}" font-size="21" text-anchor="middle" style="fill:${colour}">${fr(value)}</text>`;
      slide(lab, index => {
        const k = (index - 12) / 2, now = two.map((value, i) => value + k * one[i]);
        lab.querySelector('[data-plot=lines]').innerHTML = `<path class="ax" d="M12 ${ty(0)}H408M${tx(0)} 290V14"/>${label(394, ty(0) + 24, 'x')}${label(tx(0) - 20, 24, 'y')}<path class="dash" d="${line(two)}"/>
          <path class="curve" style="stroke:${WARM}" d="${line(one)}"/><path class="curve" d="${line(now)}"/><circle cx="${tx(2)}" cy="${ty(1)}" r="7" fill="#121E35"/>${word(tx(2) + 14, ty(1) - 14, '(2 ; 1)')}`;
        lab.querySelector('[data-plot=matrix]').innerHTML = `<text class="it" x="24" y="46" font-size="22" style="fill:${WARM}">L${low(up(1))}<tspan dy="-5"> :  ${equation(one)}</tspan></text><text class="it" x="24" y="88" font-size="22" style="fill:var(--tone)">L${low(up(2))}<tspan dy="-5"> :  ${equation(now)}</tspan></text>
          ${one.map((value, i) => number([76, 144, 224][i], 178, value, WARM)).join('')}${now.map((value, i) => number([76, 144, 224][i], 226, value, 'var(--tone)')).join('')}
          <path class="ax" d="M184 146V242"/><path class="w" d="M46 142H36V246H46M254 142H264V246H254"/>`;
        return `λ = ${fr(k)} · ${!k ? 'le système de départ' : !now[0] ? 'x a disparu, on lit y = 1' : !now[1] ? 'y a disparu, on lit x = 2' : 'la droite tourne, le point reste'}`;
      });
    },

    /* The three roots of x^3 - 3x + c: on the curve when they are real, always in the complex plane. */
polyRoots(lab) {
  slide(lab, v => {
    const c = v / 2, side = Math.sign(c), P = x => x ** 3 - 3 * x + c, size = Math.abs(c), roots = [];
    if (size < 2) { const t = Math.acos(-c / 2) / 3; for (let k = 0; k < 3; k++) roots.push([2 * Math.cos(t + 2 * k * Math.PI / 3), 0, 1]); }
    else if (size === 2) roots.push([-2 * side, 0, 1], [side, 0, 2]);
    else { const r = -2 * side * Math.cosh(Math.acosh(size / 2) / 3), h = Math.sqrt(-c / r - r * r / 4); roots.push([r, 0, 1], [-r / 2, h, 1], [-r / 2, -h, 1]); }
    const X = x => 210 + 60 * x, Y = y => 150 - 17 * y, U = x => 150 + 54 * x, V = y => 150 - 54 * y;
    let from = -3.2, to = 3.2;
    while (P(from) < -8.2) from += .005;
    while (P(to) > 8.2) to -= .005;
    const ring = (x, y) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="13" style="fill:none;stroke:${WARM};stroke-width:2.6"/>`;
    const real = roots.filter(r => !r[1]), pair = roots.filter(r => r[1]);
    lab.querySelector('[data-plot=graph]').innerHTML = `<path class="ax" d="M14 150H406M210 292V8"/>${[-2, -1, 1, 2].map(k => `<path class="ax" d="M${X(k)} 146V154"/>`).join('')}
      <path class="curve" d="${curve(160, s => { const x = from + (to - from) * s; return [X(x), Y(P(x))]; })}"/>
      ${real.map(([x, , m]) => (m > 1 ? ring(X(x), 150) : '') + point(X(x), 150)).join('')}${label(396, 174, 'x')}`;
    lab.querySelector('[data-plot=plane]').innerHTML = `<path class="ax" d="M10 150H290M150 290V10"/>${[-2, -1, 1, 2].map(k => `<path class="ax" d="M${U(k)} 146V154M146 ${V(k)}H154"/>`).join('')}
      ${pair.length ? `<path class="dash" d="M${U(pair[0][0]).toFixed(1)} ${V(pair[0][1]).toFixed(1)}V${V(pair[1][1]).toFixed(1)}"/>` : ''}
      ${pair.map(([x, y]) => `<circle cx="${U(x).toFixed(1)}" cy="${V(y).toFixed(1)}" r="7" fill="${WARM}"/>`).join('')}
      ${real.map(([x, , m]) => (m > 1 ? ring(U(x), 150) : '') + point(U(x), 150)).join('')}
      ${label(161, 101, 'i')}${label(253, 178, up('2'))}`;
    return `c = ${fr(c)} · ${size < 2 ? '3 racines réelles simples' : size === 2 ? '1 racine simple et 1 racine double' : '1 racine réelle et 2 racines conjuguées'}`;
  });
},

    /* Expansions of ln(1+x) at 0: the curve with its polynomial of order n, and the error divided by x^n, which goes to 0 at 0. */
dlTaylor(lab) {
  slide(lab, n => {
    const f = x => Math.log(1 + x), P = x => { let s = 0; for (let k = n; k >= 1; k--) s = s * x + (k % 2 ? 1 : -1) / k; return s * x; };
    const tx = x => 150 + x * 118, ty = y => 160 - y * 66, sx = x => 140 + x * 100, sy = y => 150 - y * 110;
    /* error / x^n: near 0 the difference is lost in rounding, so use its series there */
    const quotient = x => { if (Math.abs(x) > .25) return (f(x) - P(x)) / x ** n; let s = 0; for (let k = n + 40; k > n; k--) s = s * x + (k % 2 ? 1 : -1) / k; return s * x; };
    const keep = Array.from({ length: 281 }, (_, i) => -1.12 + i * .0119).filter(x => x < 1.9 && Math.abs(P(x)) < 2.05), start = keep[0], stop = keep[keep.length - 1];
    lab.querySelector('[data-plot=graph]').innerHTML = `<path class="ax" d="M14 160H410M150 290V14"/><path class="dash" d="M${tx(-1)} 290V14"/>${label(398, 182, 'x')}${label(158, 28, 'y')}${label(tx(1) - 5, 182, '1')}<path class="ax" d="M${tx(1)} 155V165"/>
      <path class="curve" d="${curve(200, p => { const x = -.856 + p * 3.05; return [tx(x), ty(f(x))]; })}"/><path class="curve is-thin" style="stroke:${WARM}" d="${curve(200, p => { const x = start + p * (stop - start); return [tx(x), ty(P(x))]; })}"/>${point(150, 160)}`;
    lab.querySelector('[data-plot=rest]').innerHTML = `<path class="ax" d="M12 150H290M140 290V14"/><path class="ax" d="M${sx(1)} 145V155M${sx(-1)} 145V155"/>${label(sx(1) - 5, 174, '1')}${label(sx(-1) - 12, 174, '−1')}${label(278, 138, 'x')}<path class="curve" style="stroke:${WARM}" d="${curve(200, p => { const x = -.7 + p * 2.1; return [sx(x), sy(quotient(x))]; })}"/>${point(140, 150)}`;
    return `n = ${n} · erreur en 0,5 : ${fr(Number(Math.abs(f(.5) - P(.5)).toPrecision(2)))}`;
  });
},

    /* Rank theorem: u(x, y) = (x + y, x + ky) on the grid [−2, 2]². At k = 1 the image falls onto a line and a kernel line appears. */
    evRang(lab) {
      const KS = [-1, -.5, 0, .5, 1, 1.5, 2], RANGE = [-2, -1, 0, 1, 2], tx = x => 210 + x * 58, ty = y => 150 - y * 58, sx = x => 150 + x * 22, sy = y => 150 - y * 22;
      const grid = to => RANGE.map(c => [[c, -2, c, 2], [-2, c, 2, c]].map(([a, b, x, y]) => { const p = to(a, b), q = to(x, y); return `M${p[0].toFixed(1)} ${p[1].toFixed(1)}L${q[0].toFixed(1)} ${q[1].toFixed(1)}`; }).join('')).join('');
      const e = n => `e${low(up(n))}`, dot = (x, y) => `<circle cx="${x}" cy="${y}" r="7" fill="${WARM}"/>`;
      slide(lab, index => {
        const k = KS[index], flat = k === 1, to = (x, y) => [sx(x + y), sy(x + k * y)], [ax, ay] = to(1, 0), [bx, by] = to(0, 1);
        const kernel = flat ? `<path d="M${tx(-2.3)} ${ty(2.3)}L${tx(2.3)} ${ty(-2.3)}" style="fill:none;stroke:${WARM};stroke-width:4"/>${word(tx(-2.3) - 12, ty(2.3) + 24, 'Ker u', `text-anchor="end" fill="${WARM}"`)}` : `${dot(tx(0), ty(0))}${word(tx(0) - 12, ty(0) + 26, 'Ker u = {0}', 'text-anchor="end" stroke="#fff" stroke-width="5" paint-order="stroke"')}`;
        lab.querySelector('[data-plot=depart]').innerHTML = `<path d="${grid((x, y) => [tx(x), ty(y)])}" style="fill:none;stroke:#AFC0E6;stroke-width:1.6"/>${kernel}${arrow(tx(0), ty(0), tx(1), ty(0))}${arrow(tx(0), ty(0), tx(0), ty(1), '#121E35')}${label(tx(1) + 6, ty(0) + 22, e('1'))}${label(tx(0) + 8, ty(1) - 6, e('2'))}`;
        lab.querySelector('[data-plot=arrivee]').innerHTML = `<path class="ax" d="M8 150H292M150 8V292"/><path d="${grid(to)}" style="fill:none;stroke:${flat ? 'var(--tone)' : '#AFC0E6'};stroke-width:${flat ? 4 : 1.6}"/>${flat ? `${word(230, 118, 'Im u')}${dot(150, 150)}${word(160, 180, 'tout Ker u → 0')}` : `${arrow(150, 150, ax, ay)}${arrow(150, 150, bx, by, '#121E35')}`}`;
        return `k = ${fr(k)} · dim Ker u = ${flat ? 1 : 0}, rg u = ${flat ? 1 : 2}`;
      });
    },

    /* Signed area: u = (2, 1) is fixed, v = (1, y) moves. The parallelogram is flat at y = 1/2 and turns over below; the determinant 2y − 1 is a straight line in y. */
    matDetArea(lab) {
      const tx = x => 130 + x * 44, ty = y => 205 - y * 44, gx = y => 118 + y * 52, gy = d => 150 - d * 23;
      slide(lab, index => {
        const y = index / 2 - 2, det = 2 * y - 1, colour = det < 0 ? WARM : 'var(--tone)', grid = '#D5DCE7';
        const columns = [-2, -1, 0, 1, 2, 3, 4, 5, 6].map(x => `M${tx(x)} 8V292`).join(''), rows = [-1, 0, 1, 2, 3, 4].map(v => `M8 ${ty(v)}H412`).join('');
        lab.querySelector('[data-plot=area]').innerHTML = `<path class="ax" style="stroke:${grid}" d="${columns}${rows}"/><path class="ax" d="M8 ${ty(0)}H412M${tx(0)} 292V8"/>
          <path d="M${tx(0)} ${ty(0)}L${tx(2)} ${ty(1)}L${tx(3)} ${ty(1 + y)}L${tx(1)} ${ty(y)}Z" style="fill:${colour};fill-opacity:.2;stroke:${colour};stroke-width:1.5"/>
          ${arrow(tx(0), ty(0), tx(2), ty(1), '#121E35')}${arrow(tx(0), ty(0), tx(1), ty(y), det ? colour : '#121E35')}
          ${label(tx(2) + 10, ty(1) + (y < 0 ? -8 : 22), 'u', 22)}${label(tx(1) - 26, ty(y) + (y < 0 ? -1 : -4), 'v', 22)}`;
        lab.querySelector('[data-plot=line]').innerHTML = `<path class="ax" d="M8 150H292M${gx(0)} 288V12"/>${label(276, 172, 'y')}${label(gx(0) - 38, 26, up('det'))}
          <path class="curve is-thin" d="M${gx(.5)} 150L${gx(3)} ${gy(5)}"/><path class="curve is-thin" style="stroke:${WARM}" d="M${gx(-2)} ${gy(-5)}L${gx(.5)} 150"/>
          <path class="dash" d="M${gx(y)} 150V${gy(det)}H${gx(0)}"/><circle cx="${gx(y)}" cy="${gy(det)}" r="7" style="fill:${det ? colour : '#121E35'}"/>${label(190, 284, up('2y − 1').replace('2y', '2<tspan font-style="italic" font-family="KaTeX_Math">y</tspan>'))}`;
        return `y = ${fr(y)} · det = ${fr(det)}, ${!det ? 'parallélogramme plat' : det > 0 ? 'sens direct' : 'sens indirect'}`;
      });
    },

    /* Distance to a line F: y = t e slides on F, x = (1, 7) stays, e = (4/5, 3/5). The distance √((t − 5)² + 25) is smallest at the orthogonal projection, t = 5. */
prehilbertProjection(lab) {
  const px = v => 56 + v * 32, py = v => 262 - v * 32, gap = t => Math.hypot(t - 5, 5), gx = t => 44 + t * 23, gy = d => 254 - d * 26;
  slide(lab, t => {
    const best = t === 5, a = .8 * t, b = .6 * t, tint = best ? 'var(--tone)' : WARM;
    const corner = best ? `<path class="w" style="stroke-width:1.6" d="M${px(4.4)} ${py(3.3)}L${px(4.4 - .3)} ${py(3.3 + .4)}L${px(3.7)} ${py(3.4)}"/>` : '';
    lab.querySelector('[data-plot=plane]').innerHTML = `<path class="v" d="M${px(-.9)} ${py(-.675)}L${px(9.2)} ${py(6.9)}"/>${corner}<path d="M${px(1)} ${py(7)}L${px(a).toFixed(1)} ${py(b).toFixed(1)}" style="fill:none;stroke:${tint};stroke-width:3.5"/>${arrow(px(0), py(0), px(1), py(7), '#121E35', 2.6)}${point(px(a), py(b))}<circle cx="${px(0)}" cy="${py(0)}" r="4" fill="#121E35"/>${label(px(1) + 8, py(7) - 4, 'x', 20)}${label((px(a) + 10).toFixed(1), (py(b) + 22).toFixed(1), best ? `y = p${low('F')}<tspan dy="-5">(x)</tspan>` : 'y', 20)}${label(348, 36, 'F', 20)}${word(px(0) - 16, py(0) - 4, '0', 'text-anchor="middle"')}`;
    lab.querySelector('[data-plot=distance]').innerHTML = `<path class="ax" d="M44 26V254H288"/><path class="dash" d="M44 ${gy(5)}H276M${gx(5)} ${gy(5)}V254"/><path class="curve" d="${curve(80, s => [gx(10 * s), gy(gap(10 * s))])}"/>${point(gx(t), gy(gap(t)))}${word(34, gy(5) + 5, '5', 'text-anchor="end"')}${word(gx(5), 275, '5', 'text-anchor="middle"')}${word(gx(10), 275, '10', 'text-anchor="middle"')}${word(34, 259, '0', 'text-anchor="end"')}${label(284, 244, 't')}${label(54, 34, '‖x − y‖')}`;
    return `t = ${fr(t)} · distance ${best ? 'minimale' : '≈'} ${fr(gap(t).toFixed(2)).replace(',00', '')}`;
  });
},

    /* The integral of t² on [0,1] squeezed between two staircases. Left: the n rectangles below the curve and what the upper ones add. Right: both areas against n, on each side of 1/3. */
    integEncadre(lab) {
      const COUNTS = [1, 2, 3, 4, 5, 6, 8, 10, 15, 20, 30, 50], tx = t => 44 + t * 340, ty = v => 262 - v * 226, px = i => 58 + i * 20, py = v => 256 - v * 222;
      const under = n => (n - 1) * (2 * n - 1) / (6 * n * n), over = n => (n + 1) * (2 * n + 1) / (6 * n * n);
      slide(lab, index => {
        const n = COUNTS[index], box = (k, from, to, colour, tint) => `<rect x="${tx(k / n).toFixed(1)}" y="${ty(to).toFixed(1)}" width="${(340 / n).toFixed(1)}" height="${((to - from) * 226).toFixed(1)}" style="fill:${colour};fill-opacity:${tint};stroke:${colour};stroke-width:${n > 20 ? .7 : 1.4}"/>`;
        let boxes = '';
        for (let k = 0; k < n; k++) { const low2 = (k / n) ** 2, high2 = ((k + 1) / n) ** 2; if (k) boxes += box(k, 0, low2, 'var(--tone)', .2); boxes += box(k, low2, high2, WARM, .24); }
        lab.querySelector('[data-plot=area]').innerHTML = `${boxes}<path class="ax" d="M44 14V262H410"/><path class="curve" d="${curve(100, p => [tx(p), ty(p * p)])}"/>${word(36, ty(1) + 5, '1', 'text-anchor="end"')}${word(36, 282, '0', 'text-anchor="end"')}${word(384, 282, '1', 'text-anchor="middle"')}${label(400, 252, 't')}`;
        const dots = COUNTS.map((m, i) => [[under(m), 'var(--tone)'], [over(m), WARM]].map(([v, colour]) => `<circle cx="${px(i)}" cy="${py(v).toFixed(1)}" r="${i === index ? 7 : 3.5}" style="fill:${colour};fill-opacity:${i === index ? 1 : .55}"/>`).join('')).join('');
        lab.querySelector('[data-plot=bounds]').innerHTML = `<path class="ax" d="M40 20V256H290"/><path class="dash" d="M40 ${py(1 / 3).toFixed(1)}H290"/><path class="v" style="stroke:#7F8DA6" d="M${px(index)} ${py(under(n)).toFixed(1)}V${py(over(n)).toFixed(1)}"/>${dots}${word(34, py(1) + 5, '1', 'text-anchor="end"')}${word(34, py(1 / 3) + 5, '1/3', 'text-anchor="end"')}${word(34, 261, '0', 'text-anchor="end"')}${word(px(index), 278, `n = ${n}`, `text-anchor="${index ? 'middle' : 'start'}"`)}${word(168, 60, 'aire dessus', `text-anchor="start" fill="${WARM}"`)}${word(168, 238, 'aire dessous')}`;
        const text = (value, round) => fr((round(Number((value * 1000).toFixed(6))) / 1000).toFixed(3));
        return `n = ${n} · ${text(under(n), Math.floor)} ≤ aire ≤ ${text(over(n), Math.ceil)}`;
      });
    },

    /* Riemann series: the first 40 partial sums (and the sum when it exists), next to rectangles of area 1/k^alpha under the curve 1/t^alpha. */
    serieRiemann(lab) {
      const ALPHAS = [.5, .7, .9, 1, 1.2, 1.5, 2, 2.5, 3], SUMS = [, , , , 5.592, 2.612, 1.645, 1.341, 1.202], ty = s => 262 - s * 39, tx = n => 40 + n * 9, ax = t => 34 + t * 42, ay = v => 262 - v * 150;
      slide(lab, index => {
        const a = ALPHAS[index], sum = SUMS[index], tone = sum ? 'var(--tone)' : WARM;
        let s = 0, dots = '';
        for (let n = 1; n <= 40; n++) { s += n ** -a; if (s < 6.2) dots += `<circle cx="${tx(n)}" cy="${ty(s).toFixed(1)}" r="4" fill="${tone}"/>`; }
        const marks = [2, 4, 6].map(v => word(30, ty(v) + 5, v, 'text-anchor="end"')).join('');
        lab.querySelector('[data-plot=sommes]').innerHTML = `<path class="ax" d="M40 14V262H412"/>${marks}${label(398, 284, 'n')}${dots}${sum ? `<path class="dash" d="M40 ${ty(sum).toFixed(1)}H410"/>${label(44, ty(sum) - 8, 'S')}` : ''}`;
        const boxes = [1, 2, 3, 4, 5, 6].map(k => `<rect x="${ax(k - 1)}" y="${ay(k ** -a).toFixed(1)}" width="42" height="${(150 * k ** -a).toFixed(1)}" style="fill:${tone};fill-opacity:.2;stroke:${tone};stroke-width:1.5"/>`).join('');
        const start = 1.6 ** (-1 / a);
        lab.querySelector('[data-plot=aires]').innerHTML = `${boxes}<path class="ax" d="M34 14V262H294"/><path class="curve is-thin" style="stroke:${tone}" d="${curve(160, p => { const t = start + p * (6.1 - start); return [ax(t), ay(t ** -a)]; })}"/>${word(26, ay(1) + 5, '1', 'text-anchor="end"')}${[1, 2, 3, 4, 5].map(k => word(ax(k), 281, k, 'text-anchor="middle"')).join('')}${label(286, 283, 't')}`;
        return `α = ${fr(a)} · ${sum ? `converge, S ≈ ${fr(sum)}` : 'diverge'}`;
      });
    },

    /* Two variables: the slope of f = x²/2 + y² at a = (1.6, 0.6) in the direction v, seen from above, and as a function of the angle with the gradient. */
deuxVarGradient(lab) {
  const S = 60, ox = 166, oy = 172, tx = x => ox + x * S, ty = y => oy - y * S, A = [1.6, .6], G = [1.6, 1.2], base = Math.atan2(G[1], G[0]);
  const sx = d => 40 + d * .66, sy = s => 140 - s * 52, level = c => `cx="${ox}" cy="${oy}" rx="${(Math.sqrt(2 * c) * S).toFixed(1)}" ry="${(Math.sqrt(c) * S).toFixed(1)}"`;
  slide(lab, degrees => {
    const angle = degrees * Math.PI / 180, x = Math.cos(base + angle), y = Math.sin(base + angle), slope = Math.round(200 * Math.cos(angle)) / 100 + 0, side = degrees > 180 ? -1 : 1;
    const foot = [A[0] + Math.cos(angle) * G[0] / 2, A[1] + Math.cos(angle) * G[1] / 2], tip = [tx(A[0] + x), ty(A[1] + y)];
    lab.querySelector('[data-plot=map]').innerHTML = `<ellipse class="ax" ${level(.35)}/><ellipse class="ax" ${level(3.1)}/><ellipse class="v" ${level(1.64)}/>
      <path class="dash" d="M${tip[0].toFixed(1)} ${tip[1].toFixed(1)}L${tx(foot[0]).toFixed(1)} ${ty(foot[1]).toFixed(1)}L${tx(A[0])} ${ty(A[1])}"/>
      ${arrow(tx(A[0]), ty(A[1]), tx(A[0] + G[0]), ty(A[1] + G[1]), WARM)}${arrow(tx(A[0]), ty(A[1]), tip[0], tip[1], 'var(--tone)', 4)}<circle cx="${tx(A[0])}" cy="${ty(A[1])}" r="6" fill="#121E35"/>
      ${label(tx(A[0] + G[0]) - 14, ty(A[1] + G[1]) - 14, `${up('∇')}f(a)`)}${label(tip[0] - 5 - side * y * 18, tip[1] + 6 - side * x * 18, 'v', 20)}${label(tx(A[0]) - 5 + side * 13, ty(A[1]) + 6 + side * 17, 'a')}`;
    lab.querySelector('[data-plot=slope]').innerHTML = `<path class="ax" d="M40 16V264M40 140H292"/><path class="dash" d="M40 ${sy(2)}H280M40 ${sy(-2)}H280"/>
      ${[2, 0, -2].map(s => word(32, sy(s) + 5, fr(s), 'text-anchor="end"')).join('')}${[[90, '90°'], [180, '180°'], [270, '270°']].map(([d, name]) => `<path class="ax" d="M${sx(d)} 136V144"/>${word(sx(d), 284, name, 'text-anchor="middle"')}`).join('')}${label(280, 132, 'θ')}
      <path class="curve" d="${curve(120, p => [sx(360 * p), sy(2 * Math.cos(2 * Math.PI * p))])}"/>${point(sx(degrees), sy(slope))}`;
    return `θ = ${degrees}° · pente ${fr(slope)}`;
  });
},

    /* Lists of p distinct letters among a, b, c, d, one box per subset: p! lists in a box, so (number of lists) / p! subsets. */
    denombCombinaisons(lab) {
      const orders = letters => letters.length ? letters.flatMap((first, i) => orders(letters.filter((_, j) => j !== i)).map(rest => first + rest)) : [''];
      const subsets = (letters, p) => p === 0 ? [[]] : letters.length < p ? [] : [...subsets(letters.slice(1), p - 1).map(rest => [letters[0], ...rest]), ...subsets(letters.slice(1), p)];
      const GRID = [[1, 1, 1], [2, 1, 1], [3, 1, 2], [2, 2, 3], [1, 4, 6]], COUNT = [1, 4, 6, 4, 1], FACT = [1, 1, 2, 6, 24];
      slide(lab, p => {
        const boxes = subsets(['a', 'b', 'c', 'd'], p), [wide, inside, tall] = GRID[p], high = Math.ceil(boxes.length / wide);
        const w = (404 - 10 * (wide - 1)) / wide, h = (284 - 10 * (high - 1)) / high;
        lab.querySelector('[data-plot=lists]').innerHTML = boxes.map((box, k) => {
          const x = 8 + (k % wide) * (w + 10), y = 8 + Math.floor(k / wide) * (h + 10), top = y + 38, step = (h - 44) / tall;
          return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="6" style="fill:var(--tone);fill-opacity:.08;stroke:var(--tone);stroke-width:2"/>${word((x + w / 2).toFixed(1), (y + 26).toFixed(1), p ? `{${box.join(', ')}}` : '∅', 'text-anchor="middle" font-weight="700"')}
            ${orders(box).map((list, i) => `<text class="sm" style="font-size:16px;fill:${WARM}" text-anchor="middle" x="${(x + w * (i % inside + .5) / inside).toFixed(1)}" y="${(top + step * (Math.floor(i / inside) + .5) + 5).toFixed(1)}">${p ? `(${[...list].join(', ')})` : 'liste vide'}</text>`).join('')}`;
        }).join('');
        lab.querySelector('[data-plot=bars]').innerHTML = `<path class="ax" d="M20 252H284"/>${COUNT.map((count, k) => `<rect x="${28 + k * 51}" y="${252 - count * 34}" width="36" height="${count * 34}" style="fill:var(--tone);fill-opacity:${k === p ? 1 : .2}"/>${word(46 + k * 51, 244 - count * 34, count, 'text-anchor="middle"')}${word(46 + k * 51, 274, k, `text-anchor="middle"${k === p ? ' font-weight="700"' : ''}`)}`).join('')}${label(286, 274, 'p')}`;
        const lists = COUNT[p] * FACT[p];
        return `p = ${p} · ${lists} liste${lists > 1 ? 's' : ''} ÷ ${p}! = ${COUNT[p]} partie${COUNT[p] > 1 ? 's' : ''}`;
      });
    },

    /* Binomial law with n = 10: its bars with the mean and one standard deviation, and its distribution function in steps. */
probaFiniBinomiale(lab) {
  const N = 10, choose = k => { let c = 1; for (let i = 1; i <= k; i++) c = c * (N - k + i) / i; return c; };
  slide(lab, index => {
    const p = index / 20, law = Array.from({ length: N + 1 }, (_, k) => choose(k) * p ** k * (1 - p) ** (N - k)), mean = N * p, spread = Math.sqrt(N * p * (1 - p));
    const tx = k => 62 + k * 33, ty = v => 236 - v * 200, x0 = Math.max(48, tx(mean - spread)), x1 = Math.min(406, tx(mean + spread));
    const grid = (x, right, at) => [.5, 1].map(v => `<path class="ax" style="stroke:#D5DCE7" d="M${x} ${at(v)}H${right}"/>${word(x - 6, at(v) + 5, v === 1 ? '1' : '0,5', 'text-anchor="end"')}`).join('');
    lab.querySelector('[data-plot=loi]').innerHTML = `<rect x="${x0.toFixed(1)}" y="24" width="${(x1 - x0).toFixed(1)}" height="212" style="fill:var(--tone-bg)"/>${grid(44, 408, ty)}<path class="ax" d="M44 16V236H408"/>
      ${law.map((v, k) => `<rect x="${tx(k) - 8}" y="${ty(v).toFixed(1)}" width="16" height="${(v * 200).toFixed(1)}" fill="var(--tone)"/>${word(tx(k), 256, k, 'text-anchor="middle"')}`).join('')}
      <path style="fill:none;stroke:${WARM};stroke-width:3" d="M${tx(mean).toFixed(1)} 24V236"/><path d="M${tx(mean).toFixed(1)} 262l-8 13h16z" fill="${WARM}"/><text class="sm" style="font-size:16px;fill:${WARM}" x="${tx(mean).toFixed(1)}" y="294" text-anchor="middle">E(X)</text>`;
    const sx = x => 62 + x * 20, sy = v => 256 - v * 220;
    let sum = 0, steps = `<path class="curve" d="M42 256H${sx(0)}"/>`, jumps = '';
    law.forEach((v, k) => {
      if (v > .004) jumps += `<path class="dash" d="M${sx(k)} ${sy(sum).toFixed(1)}V${sy(sum + v).toFixed(1)}"/>`;
      sum += v;
      steps += `<path class="curve" d="M${sx(k)} ${sy(sum).toFixed(1)}H${k === N ? 288 : sx(k + 1)}"/>${v > .004 ? `<circle cx="${sx(k)}" cy="${sy(sum).toFixed(1)}" r="4.5" fill="var(--tone)"/>` : ''}`;
    });
    lab.querySelector('[data-plot=repartition]').innerHTML = `${grid(42, 290, sy)}<path class="ax" d="M42 16V256H290"/>${[0, 5, 10].map(k => word(sx(k), 278, k, 'text-anchor="middle"')).join('')}${jumps}${steps}`;
    return `p = ${fr(p)} · espérance ${fr(mean)} · écart-type ${fr(+spread.toFixed(2))}`;
  });
},

    /* A line D turning in the plane and its image under u of matrix (1.5 0.5 ; 0 1). In the turned basis the matrix gets a zero exactly when D is stable; its trace never moves. */
    compLinStable(lab) {
      const sx = x => 210 + x * 84, sy = y => 150 - y * 84, two = value => fr((Math.round(value * 100) / 100 || 0).toFixed(2));
      slide(lab, angle => {
        const t = angle * Math.PI / 180, c = Math.cos(t), s = Math.sin(t), ux = 1.5 * c + .5 * s, uy = s;
        const cells = [[ux * c + uy * s, -1.5 * s * c + .5 * c * c + c * s], [-ux * s + uy * c, 1.5 * s * s - .5 * s * c + c * c]], stable = Math.abs(cells[1][0]) < 1e-9;
        const far = Math.min(205 / Math.abs(c || 1e-9), 142 / Math.abs(s || 1e-9)), size = Math.hypot(ux, uy), side = stable ? 0 : 1, turn = !stable && cells[1][0] < 0 ? 1 : -1;
        const end = (r, away) => [Math.min(388, Math.max(16, sx(r[0]) + away[0])), Math.min(290, Math.max(20, sy(r[1]) + away[1]))];
        const n1 = end([c, s], [-turn * s * 22 - 8, -turn * c * 22 + 6]), n2 = end([ux + ux / size * .2, uy + uy / size * .2], ux < -.3 ? turn > 0 ? [2, 0] : [-58, 24] : [-10 - s * (side ? 0 : 16), 6 - c * (side ? 0 : 16)]);
        const tag = end([-c * 1.35, -s * 1.35], [-s * 20 - 6, -c * 20 + 6]);
        lab.querySelector('[data-plot=plane]').innerHTML = `<path class="ax" d="M10 150H410M210 292V10"/>
          <path class="dash" d="M${(210 - far * c).toFixed(1)} ${(150 + far * s).toFixed(1)}L${(210 + far * c).toFixed(1)} ${(150 - far * s).toFixed(1)}"/>
          ${arrow(sx(0), sy(0), sx(ux), sy(uy), WARM, 3)}${arrow(sx(0), sy(0), sx(c), sy(s), 'var(--tone)', 4)}
          <g style="fill:var(--tone)">${label(n1[0].toFixed(1), n1[1].toFixed(1), `e${low(up(1))}`, 20)}</g><g style="fill:${WARM}">${label(n2[0].toFixed(1), n2[1].toFixed(1), `u(e${low(up(1))}<tspan dy="-5">)</tspan>`, 20)}</g>${label(tag[0].toFixed(1), tag[1].toFixed(1), 'D', 20)}`;
        const number = (x, y, value, colour) => `<text x="${x}" y="${y}" font-size="24" text-anchor="middle" style="fill:${colour}">${two(value)}</text>`;
        lab.querySelector('[data-plot=matrix]').innerHTML = `${stable ? '<rect x="62" y="134" width="82" height="46" rx="8" style="fill:var(--tone);fill-opacity:.16"/>' : ''}
          ${number(103, 104, cells[0][0], 'var(--tone)')}${number(198, 104, cells[0][1], '#121E35')}${number(103, 166, cells[1][0], stable ? 'var(--tone)' : WARM)}${number(198, 166, cells[1][1], '#121E35')}
          <path class="w" d="M62 66H50V192H62M238 66H250V192H238"/>${word(150, 36, 'colonnes : u(e₁) et u(e₂)', 'text-anchor="middle"')}${word(150, 238, `trace : ${two(cells[0][0])} + ${two(cells[1][1])}`.replace('+ −', '− '), 'text-anchor="middle"')}${word(150, 264, `= ${two(cells[0][0] + cells[1][1])}`, 'text-anchor="middle"')}`;
        return `${angle}° · ${stable ? 'D est stable, le zéro apparaît' : 'D n’est pas stable'}`;
      });
    },

    /* The matrix (1 1 ; t 1): the parabola (x-1)^2 - t next to the real eigenlines, directed by (1, ±√t). At t = 0 the two lines merge, below there is none. */
    reducParam(lab) {
      const VALUES = [-1.44, -1, -.64, -.36, -.16, 0, .04, .16, .36, .64, 1, 1.44, 1.96];
      const tx = x => 130 + x * 88, ty = y => 190 - y * 52, sx = x => 150 + x * 54, sy = y => 150 - y * 54, two = value => fr(Math.round(value * 100) / 100);
      slide(lab, index => {
        const t = VALUES[index], root = Math.sqrt(Math.max(0, t)), roots = t > 0 ? [1 + root, 1 - root] : t === 0 ? [1] : [];
        lab.querySelector('[data-plot=chi]').innerHTML = `<path class="ax" d="M14 190H410M130 292V12"/>${label(396, 212, 'x')}${label(140, 26, `χ${low('A')}<tspan dy="-5">(x)</tspan>`)}
          <path class="curve" d="${curve(120, p => { const x = 1 + (2 * p - 1) * Math.sqrt(3 + t); return [tx(x), ty((x - 1) ** 2 - t)]; })}"/>
          ${roots.map(point0 => point(tx(point0), 190)).join('')}
          ${roots.length ? roots.map((value, k) => `<text x="${(tx(value) + (roots.length === 1 ? 0 : k ? (value > 0 && value < .3 ? -36 : -20) : 22)).toFixed(1)}" y="216" font-size="18" text-anchor="middle" style="fill:var(--tone)">${two(value)}</text>`).join('') : word(tx(1), 218, 'aucune racine réelle', 'text-anchor="middle"')}`;
        const lines = roots.map((value, k) => {
          const slope = k ? -root : root, far = Math.min(2.6, 2.1 / Math.abs(slope || 1e-9)), size = Math.hypot(1, slope), x = 1 / size, y = slope / size, colour = k ? WARM : 'var(--tone)';
          return `<path d="M${sx(-far).toFixed(1)} ${sy(-far * slope).toFixed(1)}L${sx(far).toFixed(1)} ${sy(far * slope).toFixed(1)}" style="fill:none;stroke:${colour};stroke-width:2;stroke-dasharray:6 5"/>${Math.abs(value) > .01 ? arrow(150, 150, sx(value * x), sy(value * y), colour, 4) : `<circle cx="150" cy="150" r="6" style="fill:${colour}"/>`}`;
        }).join('');
        const middle = (y, text) => word(150, y, text, 'text-anchor="middle"');
        lab.querySelector('[data-plot=plane]').innerHTML = `<path class="ax" d="M8 150H292M150 268V32"/>${lines}${middle(22, roots.length === 2 ? 'deux droites propres' : roots.length ? 'une seule droite propre' : 'aucune droite propre')}${middle(291, 'flèches : images de vecteurs unitaires').replace('16px', '15px')}`;
        return `t = ${two(t)} · ${t > 0 ? 'diagonalisable sur ℝ' : t === 0 ? 'non diagonalisable, même sur ℂ' : 'diagonalisable sur ℂ, pas sur ℝ'}`;
      });
    },

    /* f_n(t) = t^n on [0,1]: the sup norm stays 1 while the L1 norm (the area) is 1/(n+1). */
normesPuissance(lab) {
  const px = t => 52 + t * 320, py = y => 254 - y * 200, gx = n => 44 + (n - 1) * 9.6, gy = v => 254 - v * 200;
  slide(lab, n => {
    const area = 1 / (n + 1), line = curve(120, s => { const t = Math.pow(s, 1 / Math.sqrt(n)); return [px(t), py(Math.pow(t, n))]; });
    const dots = (value, colour) => Array.from({ length: 24 }, (_, k) => `<circle cx="${gx(k + 1).toFixed(1)}" cy="${gy(value(k + 1)).toFixed(1)}" r="2.6" fill="${colour}"/>`).join('');
    const big = (value, colour) => `<circle cx="${gx(n).toFixed(1)}" cy="${gy(value).toFixed(1)}" r="7" fill="${colour}"/>`;
    lab.querySelector('[data-plot=graph]').innerHTML = `<path d="${line}L${px(1)} ${py(0)}Z" style="fill:${WARM};fill-opacity:.2;stroke:none"/><path class="ax" d="M52 22V254H404"/><path class="dash" d="M52 ${py(1)}H${px(1)}V${py(0)}"/><path class="curve" d="${line}"/>${word(42, py(1) + 6, '1', 'text-anchor="end"')}${word(42, 260, '0', 'text-anchor="end"')}${word(px(1), 276, '1', 'text-anchor="middle"')}${label(396, 276, 't')}${word(64, py(1) - 12, 'hauteur : ‖f‖∞ = 1')}`;
    lab.querySelector('[data-plot=norms]').innerHTML = `<path class="ax" d="M44 22V254H288"/><path class="dash" d="M${gx(n).toFixed(1)} 254V${gy(1)}"/>${dots(() => 1, 'var(--tone)')}${dots(k => 1 / (k + 1), WARM)}${big(1, 'var(--tone)')}${big(area, WARM)}${word(34, gy(1) + 6, '1', 'text-anchor="end"')}${word(34, 260, '0', 'text-anchor="end"')}${word(gx(1), 276, '1', 'text-anchor="middle"')}${label(278, 276, 'n')}${word(264, gy(1) - 16, '‖f‖∞', 'text-anchor="end"')}${word(264, 200, '‖f‖₁ (aire)', 'text-anchor="end"')}`;
    const exact = Math.abs(area * 1000 - Math.round(area * 1000)) < 1e-9;
    return `n = ${n} · ‖f‖∞ = 1 · ‖f‖₁ ${exact ? '=' : '≈'} ${fr(Number(area.toFixed(3)))}`;
  });
},

    /* 1/t^alpha seen from both ends. Left: the area over ]0,1] and the area after 1. Right: the area from 1 to X and from 1/X to 1, X on a log scale, with the limit when there is one. */
    intervRiemann(lab) {
      const ALPHAS = [.2, .5, .8, 1, 1.2, 1.5, 2, 3], END = Math.log(1000), tx = t => 40 + t * 62, ty = v => 262 - v * 62, sx = s => 40 + s / END * 236, sy = v => 256 - v * 38;
      const piece = (k, s) => k ? (Math.exp(k * s) - 1) / k : s; // the integral of e^(ku) from 0 to s
      slide(lab, index => {
        const a = ALPHAS[index], start = 4 ** (-1 / a), f = p => [tx(p), ty(p ** -a)], left = curve(120, p => f(start + p * (1 - start))), right = curve(120, p => f(1 + p * 5));
        lab.querySelector('[data-plot=aires]').innerHTML = `<path d="M${tx(0)} ${ty(0)}L${tx(0)} ${ty(4)}L${left.slice(1)}L${tx(1)} ${ty(0)}Z" style="fill:${WARM};fill-opacity:.24"/><path d="M${tx(1)} ${ty(0)}L${right.slice(1)}L${tx(6)} ${ty(0)}Z" style="fill:var(--tone);fill-opacity:.2"/><path class="ax" d="M40 10V262H416"/><path class="v" style="stroke:#7F8DA6" d="M${tx(1)} ${ty(0)}V${ty(1)}"/><path class="curve" style="stroke:${WARM}" d="${left}"/><path class="curve" d="${right}"/>${word(tx(1), 282, '1', 'text-anchor="middle"')}${word(34, 282, '0', 'text-anchor="end"')}${word(32, ty(1) + 5, '1', 'text-anchor="end"')}${label(404, 284, 't')}`;
        const line = (k, colour) => {
          const last = Math.min(END, k > 0 ? Math.log(1 + 6 * k) / k : k ? END : 6), dash = k < 0 && -1 / k < 6 ? `<path class="dash" style="stroke:${colour}" d="M40 ${sy(-1 / k).toFixed(1)}H282"/>` : '';
          return `${dash}<path class="curve" style="stroke:${colour}" d="${curve(100, p => [sx(p * last), sy(piece(k, p * last))])}"/>`;
        };
        lab.querySelector('[data-plot=limites]').innerHTML = `<path class="ax" d="M40 14V256H292"/>${[2, 4, 6].map(v => word(32, sy(v) + 5, v, 'text-anchor="end"')).join('')}${[1, 10, 100, 1000].map(x => word(sx(Math.log(x)), 277, x, 'text-anchor="middle"')).join('')}${label(280, 251, 'X', 15)}${line(a - 1, WARM)}${a === 1 ? `<path class="curve" style="stroke-dasharray:10 12" d="${curve(2, p => [sx(p * 6), sy(p * 6)])}"/>` : line(1 - a, 'var(--tone)')}`;
        return `α = ${fr(a)} · ${a === 1 ? 'diverge en 0 et en +∞' : a > 1 ? 'converge en +∞, diverge en 0' : 'converge en 0, diverge en +∞'}`;
      });
    },

    /* Vector functions: f(t) = (1 + 2 cos t)(cos t, sin t) with its velocity, tangent and normal; next to it the velocity drawn from O, with the acceleration at its tip. */
vectVitesse(lab) {
  const { cos, sin, PI } = Math, S = 62, ox = 110, oy = 150, Z = 41, tx = x => ox + x * S, ty = y => oy - y * S, zx = x => 150 + x * Z, zy = y => 150 - y * Z;
  const at = t => [cos(t) + 1 + cos(2 * t), sin(t) + sin(2 * t)], speed = t => [-sin(t) - 2 * sin(2 * t), cos(t) + 2 * cos(2 * t)], pull = t => [-cos(t) - 4 * cos(2 * t), -sin(t) - 4 * sin(2 * t)];
  const time = k => { if (!k) return '0'; const g = [12, 6, 4, 3, 2, 1].find(d => k % d === 0 && 12 % d === 0), p = k / g, q = 12 / g; return `${p === 1 ? '' : p}π${q === 1 ? '' : '/' + q}`; };
  slide(lab, index => {
    const t = index * PI / 12, [x, y] = at(t), [vx, vy] = speed(t), [ax, ay] = pull(t), size = Math.hypot(vx, vy), X = tx(x), Y = ty(y), line = (dx, dy, r) => `M${(X - dx * r).toFixed(1)} ${(Y + dy * r).toFixed(1)}L${(X + dx * r).toFixed(1)} ${(Y - dy * r).toFixed(1)}`;
    const ux = vx / size, uy = vy / size, tipX = zx(vx), tipY = zy(vy);
    lab.querySelector('[data-plot=path]').innerHTML = `<path class="ax" d="M20 ${oy}H408M${ox} 290V10"/><path class="curve" d="${curve(160, p => { const [a, b] = at(2 * PI * p); return [tx(a), ty(b)]; })}"/>
      <path class="dash" style="stroke-width:2.4" d="${line(ux, uy, 66)}${line(-uy, ux, 38)}"/>${arrow(X, Y, X + vx * S / 2, Y - vy * S / 2, WARM, 4)}${point(X, Y)}${label(ox - 58, oy - 6, 'O')}`;
    lab.querySelector('[data-plot=speed]').innerHTML = `<path class="ax" d="M12 150H288M150 288V12"/><path class="curve" d="${curve(160, p => { const [a, b] = speed(2 * PI * p); return [zx(a), zy(b)]; })}"/>
      ${arrow(150, 150, tipX, tipY, WARM, 4)}${arrow(tipX, tipY, tipX + ax * Z / 4, tipY - ay * Z / 4, '#121E35', 3)}${label(vx < -.01 ? 158 : 128, vy < 0 ? 143 : 171, 'O')}`;
    return `t = ${time(index)} · vitesse ${fr(Math.round(size * 100) / 100)}${index === 8 || index === 16 ? ', point double' : ''}`;
  });
},

    /* Two bumps on [0,1] that both tend to 0 at each fixed point: n x^n (1-x) keeps a height near 1/e and always leaves the tube, x^n (1-x) sinks into it. */
ssfBosses(lab) {
  const RANKS = [1, 2, 3, 4, 6, 10, 15, 25, 40, 60], EPS = .1;
  slide(lab, index => {
    const n = RANKS[index], top = n / (n + 1), low1 = top ** n / (n + 1), high = n * low1, two = value => fr(value.toFixed(value < .1 ? 3 : 2));
    const plot = (left, right, factor, name, peak) => {
      const tx = x => left + x * (right - left), ty = y => 254 - y * 520, g = x => factor * x ** n * (1 - x), px = tx(top).toFixed(1), py = ty(peak).toFixed(1);
      return `<rect x="${left}" y="${ty(EPS)}" width="${right - left}" height="${ty(0) - ty(EPS)}" fill="${WARM}" opacity=".16"/><path d="M${left} ${ty(EPS)}H${right}" style="fill:none;stroke:${WARM};stroke-width:1.8"/>
        <path class="ax" d="M${left} 20V254H${right + 14}"/><path class="dash" d="M${left} ${py}H${px}M${tx(.8)} 254V${ty(g(.8)).toFixed(1)}"/>
        <path class="curve" d="${curve(600, p => [tx(p), ty(g(p))])}"/>${point(tx(.8), ty(g(.8)))}<circle cx="${px}" cy="${py}" r="5" fill="#121E35"/>
        ${word(left - 8, ty(EPS) + 6, '0,1', 'text-anchor="end"')}${word(left - 8, 260, '0', 'text-anchor="end"')}${word(tx(.8), 278, '0,8', 'text-anchor="middle"')}${word(right, 278, '1', 'text-anchor="middle"')}${label(left + 12, 34, `${name}${low('n')}`, 22)}`;
    };
    lab.querySelector('[data-plot=reste]').innerHTML = plot(44, 394, n, 'g', high);
    lab.querySelector('[data-plot=ecrase]').innerHTML = plot(40, 278, 1, 'f', low1);
    return `n = ${n} · max de gₙ : ${two(high)} · max de fₙ : ${two(low1)}`;
  });
},

    /* Power series of 1/(1 + z^2): the partial sum against the function on the real axis (left), and in the complex plane the zone where they differ by less than 0.1 (right), which fills the unit disc and never leaves it. */
    sentDisque(lab) {
      const tx = t => 210 + t * 100, ty = y => 214 - y * 118, px = 150, U = 88;
      slide(lab, N => {
        const f = t => 1 / (1 + t * t), sum = t => { let s = 0; for (let n = 0; n <= N; n++) s += (-t * t) ** n; return s; };
        /* The gap grows with |t|, so the partial sum leaves the frame once on each side. */
        let end = 1.9; while (end > .5 && (sum(end) > 1.6 || sum(end) < -.5)) end -= .002;
        lab.querySelector('[data-plot=courbes]').innerHTML = `<rect x="${tx(-1)}" y="20" width="200" height="256" fill="var(--tone)" opacity=".1"/><path class="ax" d="M12 ${ty(0)}H408M210 14V286"/><path class="dash" d="M${tx(-1)} 20V276M${tx(1)} 20V276"/>${word(tx(-1) - 6, ty(0) + 20, '−1', 'text-anchor="end"')}${word(tx(1) + 6, ty(0) + 20, '1')}${label(398, ty(0) - 8, 't')}<path class="curve" style="stroke:${WARM}" d="${curve(120, p => { const t = -1.95 + 3.9 * p; return [tx(t), ty(f(t))]; })}"/><path class="curve is-thin" d="${curve(300, p => { const t = -end + 2 * end * p; return [tx(t), ty(sum(t))]; })}"/>`;
        /* On each ray the gap |z|^(2N+2) / |1 + z^2| increases inside the disc: the edge of the zone is found by bisection. */
        const edge = a => { let low = 0, high = 1; for (let i = 0; i < 40; i++) { const r = (low + high) / 2, s = r * r; if (r ** (2 * N + 2) < .1 * Math.hypot(1 + s * Math.cos(2 * a), s * Math.sin(2 * a))) low = r; else high = r; } return low; };
        const zone = curve(360, p => { const a = 2 * Math.PI * p, r = edge(a); return [px + U * r * Math.cos(a), px - U * r * Math.sin(a)]; });
        const pole = y => `<circle cx="150" cy="${y}" r="5" fill="${WARM}"/>`;
        lab.querySelector('[data-plot=plan]').innerHTML = `<path d="${zone}Z" style="fill:var(--tone);fill-opacity:.35;stroke:none"/><path class="ax" d="M20 150H284M150 284V16"/><circle class="dash" cx="150" cy="150" r="${U}"/>${pole(px - U)}${pole(px + U)}${label(158, px - U - 8, 'i')}${label(158, px + U + 20, '−i')}${word(px + U + 7, 170, '1')}`;
        const gap = t => t ** (2 * N + 2) / (1 + t * t);
        return `${N + 1} terme${N ? 's' : ''} · écart ${fr(gap(.8).toFixed(3))} en 0,8 et ${fr(gap(1.2).toFixed(1))} en 1,2`;
      });
    },

    /* Spectral theorem in the plane: u has the matrix (2 1 ; 1 2). x turns on the unit circle, u(x) on an ellipse. They are on one line only for the eigenvectors, at 45° (value 3) and 135° (value 1), where ⟨u(x), x⟩ = 2 + sin 2θ is largest and smallest. */
euclidienSpectral(lab) {
  const px = v => 210 + v * 46, py = v => 150 - v * 46, gx = d => 40 + d * 1.36, gy = q => 254 - q * 66, value = d => 2 + Math.sin(d * Math.PI / 90);
  const image = (c, s) => [2 * c + s, c + 2 * s], round = p => 2 * Math.PI * p;
  slide(lab, d => {
    const c = Math.cos(d * Math.PI / 180), s = Math.sin(d * Math.PI / 180), [a, b] = image(c, s), q = value(d), own = d === 45 ? 3 : d === 135 ? 1 : 0;
    const size = Math.hypot(a, b), side = c * b - s * a > 0 ? 1 : -1, far = side * 13; // the label x sits outside the circle, on the side away from u(x)
    lab.querySelector('[data-plot=plane]').innerHTML = `<path class="ax" d="M50 150H370M210 292V8"/><path class="dash" d="M${px(-2.9)} ${py(-2.9)}L${px(2.9)} ${py(2.9)}M${px(-1.6)} ${py(1.6)}L${px(1.6)} ${py(-1.6)}"/><path class="w" style="stroke:#7F8DA6" d="${curve(90, p => [px(Math.cos(round(p))), py(Math.sin(round(p)))])}"/><path class="v" style="stroke:${WARM};stroke-width:2;stroke-opacity:.55" d="${curve(120, p => { const [m, n] = image(Math.cos(round(p)), Math.sin(round(p))); return [px(m), py(n)]; })}"/>${arrow(px(0), py(0), px(a), py(b), WARM, 3)}${arrow(px(0), py(0), px(c), py(s), 'var(--tone)', 4)}<g style="paint-order:stroke;stroke:#fff;stroke-width:5px">${own === 1 ? label((px(c) - 88).toFixed(1), (py(s) + 14).toFixed(1), 'u(x) = x', 20) : label((px(a) + 20 * a / size - (a < 0 ? 30 : 0)).toFixed(1), (py(b) - 14 * b / size + 4).toFixed(1), 'u(x)', 20) + label((px(c) + 15 * c + far * s - 5).toFixed(1), (py(s) - 15 * s + far * c + 6).toFixed(1), 'x', 21)}</g>`;
    lab.querySelector('[data-plot=form]').innerHTML = `<path class="ax" d="M40 20V254H292"/><path class="dash" d="M40 ${gy(3)}H285M40 ${gy(1)}H285M${gx(d)} ${gy(q).toFixed(1)}V254"/><path class="curve" d="${curve(90, p => [gx(180 * p), gy(value(180 * p))])}"/>${point(gx(d), gy(q))}${[1, 3].map(v => word(30, gy(v) + 5, v, 'text-anchor="end"')).join('')}${[0, 45, 90, 135, 180].map(v => word(gx(v), 276, `${v}°`, 'text-anchor="middle"')).join('')}`;
    return own ? `${d}° · vecteur propre : u(x) = ${own === 1 ? '' : own}x` : `${d}° · ⟨u(x), x⟩ ${Math.abs(q * 2 - Math.round(q * 2)) < 1e-9 ? '=' : '≈'} ${fr(Number(q.toFixed(2)))}`;
  });
},

    /* The Gamma function: the area under t^(x-1) e^(-t) for a chosen x, next to the curve of Gamma. The dashed curve dominates every x of [1/2, 3]. */
    ipGamma(lab) {
      const XS = [.25, .5, .75, 1, 1.5, 2, 2.5, 3, 3.5, 4], LOW = .5, HIGH = 3;
      const tx = t => 40 + t * 45, ty = v => 262 - Math.min(v, 2.1) * 150, px = x => 34 + x * 60, py = v => 262 - v * 38;
      const gamma = x => { // Stirling after a shift of 8
        let shift = 1, z = x;
        while (z < x + 8) shift *= z++;
        return Math.sqrt(2 * Math.PI / z) * (z / Math.E) ** z * Math.exp(1 / (12 * z) - 1 / (360 * z ** 3)) / shift;
      };
      const kernel = (x, t) => t ** (x - 1) * Math.exp(-t), time = p => .0005 + 8 * p * p;
      slide(lab, index => {
        const x = XS[index], inside = x >= LOW && x <= HIGH, colour = inside ? 'var(--tone)' : WARM;
        const shape = curve(400, p => [tx(time(p)), ty(kernel(x, time(p)))]), bound = curve(400, p => { const t = time(p); return [tx(t), ty(Math.max(kernel(LOW, t), kernel(HIGH, t)))]; });
        lab.querySelector('[data-plot=area]').innerHTML = `<path d="${shape}L${tx(8)} 262L${tx(0)} 262Z" style="fill:${colour};opacity:.18"/><path class="ax" d="M40 14V262H414M${tx(1)} 257V267"/><path class="curve is-thin" style="stroke:${colour}" d="${shape}"/><path class="dash" style="stroke:#121E35;stroke-width:2" d="${bound}"/>${word(tx(1), 284, '1', 'text-anchor="middle"')}${word(32, ty(1) + 5, '1', 'text-anchor="end"')}<path class="ax" d="M35 ${ty(1)}H45"/>${label(398, 284, 't')}${label(tx(4.4), ty(kernel(HIGH, 4.4)) - 14, 'φ', 20)}`;
        const g = gamma(x);
        lab.querySelector('[data-plot=gamma]').innerHTML = `<rect x="${px(LOW)}" y="24" width="${(HIGH - LOW) * 60}" height="238" style="fill:var(--tone);opacity:.1"/><path class="ax" d="M34 14V262H290"/><path class="curve is-thin" d="${curve(200, p => { const at = .165 + p * 3.835; return [px(at), py(gamma(at))]; })}"/><path class="dash" d="M${px(x)} 262V${py(g).toFixed(1)}H34"/><circle cx="${px(x)}" cy="${py(g).toFixed(1)}" r="7" style="fill:${colour}"/>${[1, 2, 3].map(n => word(px(n), 282, n, 'text-anchor="middle"')).join('')}${word(26, py(1) + 5, '1', 'text-anchor="end"')}${label(278, 282, 'x')}${label(196, 150, up('Γ'), 20)}`;
        return `x = ${fr(x)} · Γ(x) = ${fr(g.toFixed(2))} · ${inside ? 'sous φ' : 'dépasse φ'}`;
      });
    },

    /* Limit theorems with exponential variables of mean 1: density of the standardised sum next to the Gaussian, and density of the mean. The sum of n of them follows the gamma law, so both curves are exact. */
probaLimites(lab) {
  const COUNTS = [1, 2, 4, 9, 16, 25, 49, 100];
  slide(lab, index => {
    const n = COUNTS[index], root = Math.sqrt(n);
    let logFactorial = 0;
    for (let i = 2; i < n; i++) logFactorial += Math.log(i);
    const gamma = t => t < 0 || (t === 0 && n > 1) ? 0 : Math.exp((n === 1 ? 0 : (n - 1) * Math.log(t)) - t - logFactorial);
    const tx = x => 200 + x * 50, ty = v => 256 - v * 225, start = Math.max(-3.4, -root);
    lab.querySelector('[data-plot=somme]').innerHTML = `<path class="ax" d="M20 256H406M200 262V16"/>${[-3, -2, -1, 0, 1, 2, 3].map(x => word(tx(x), 280, fr(x), 'text-anchor="middle"')).join('')}
      <path class="curve" d="M22 256H${tx(start).toFixed(1)}L${curve(260, p => { const x = start + p * (4 - start); return [tx(x), ty(root * gamma(n + root * x))]; }).slice(1)}"/>
      <path style="fill:none;stroke:${WARM};stroke-width:2.6;stroke-dasharray:7 5" d="${curve(160, p => { const x = -3.5 + 7.5 * p; return [tx(x), ty(Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI))]; })}"/><text class="sm" style="font-size:16px;fill:${WARM}" x="290" y="200">gaussienne</text>`;
    const mx = m => 30 + m * 84, my = v => 256 - v * 56;
    lab.querySelector('[data-plot=moyenne]').innerHTML = `<path class="ax" d="M20 256H292M30 262V16"/>${[0, 1, 2, 3].map(m => word(mx(m), 280, m, 'text-anchor="middle"')).join('')}<path style="fill:none;stroke:${WARM};stroke-width:2.6;stroke-dasharray:7 5" d="M${mx(1)} 256V20"/>
      <path class="curve" d="M20 256H30L${curve(300, p => [mx(3 * p), my(n * gamma(3 * n * p))]).slice(1)}"/><text class="sm" style="font-size:16px;fill:${WARM}" x="${mx(1) + 26}" y="34">µ = 1</text>`;
    return `n = ${n} · écart-type de la moyenne : ${fr(+(1 / root).toFixed(2))}`;
  });
},

    /* X' = AX with eigenvectors (1,1), eigenvalue −1, and (1,−1), eigenvalue s: one solution in time, and trajectories in the plane. */
eqDiffSpectre(lab) {
  const LIM = 2.9, tx = t => 40 + t * 72, ty = v => 150 - v * 45, px = x => 150 + x * 46, py = y => 150 - y * 46;
  slide(lab, s => {
    const at = (c, d) => t => [c * Math.exp(-t) + d * Math.exp(s * t), c * Math.exp(-t) - d * Math.exp(s * t)];
    const end = move => { let t = 0; while (t < 5 && Math.max(...move(t + .02).map(Math.abs)) < LIM) t += .02; return t; };
    const trail = (c, d) => { const move = at(c, d), last = end(move); return curve(90, p => { const [x, y] = move(last * p); return [px(x), py(y)]; }); };
    const main = at(1.5, .6), last = end(main), line = i => curve(120, p => [tx(last * p), ty(main(last * p)[i])]);
    lab.querySelector('[data-plot=time]').innerHTML = `<path class="ax" d="M40 14V286M40 150H410"/><path class="curve" d="${line(0)}"/><path class="curve" style="stroke:${WARM}" d="${line(1)}"/>${label(398, 172, 't')}${word(30, 156, '0', 'text-anchor="end"')}`;
    const before = main(.42), after = main(.5), turn = arrow(px(before[0]), py(before[1]), px(after[0]), py(after[1]), 'var(--tone)', 3.5);
    lab.querySelector('[data-plot=plane]').innerHTML = `<path class="ax" d="M10 150H290M150 290V10"/><path class="dash" d="M18 282L282 18M18 18L282 282"/>
      ${[[1.5, -.6], [-1.5, .6], [-1.5, -.6], [1.4, 1.4], [1.4, -1.4], [-1.4, 1.4], [-1.4, -1.4]].map(([c, d]) => `<path class="v" style="stroke-width:1.8;opacity:.55" d="${trail(c, d)}"/>`).join('')}
      <path class="curve" d="${trail(1.5, .6)}"/>${turn}${point(px(2.1), py(.9))}<g style="paint-order:stroke;stroke:#fff;stroke-width:6px">${label(256, 74, `V${low('1')}`)}${label(256, 240, `V${low('2')}`)}</g>${label(284, 143, 'x')}${label(156, 22, 'y')}`;
    return `λ₂ = ${fr(s)} · ${s < 0 ? 'toutes les solutions tendent vers 0' : s === 0 ? 'toutes les solutions sont bornées' : 'des solutions partent à l’infini'}`;
  });
},

    /* Second order: f(a+h) - f(a) = (r h1² + 2 h1 h2 + r h2²)/2 near a critical point with r = t and s = 1. The map of its level lines, and the two eigenvalues r - 1 and r + 1 of the hessian as functions of r. */
calcDiffHessienne(lab) {
  const S = 62, cx = 210, cy = 150, sx = r => 160 + r * 40, sy = l => 136 - l * 28;
  slide(lab, r => {
    const small = r - 1, big = r + 1, half = big / 2, other = small / 2; // f = half·u² + other·v² in the axes (1, 1)/√2 and (1, -1)/√2
    const level = c => {
      let d = '', pen = false;
      for (let i = 0; i <= 720; i++) {
        const w = i * Math.PI / 360, size = c / (half * Math.cos(w) ** 2 + other * Math.sin(w) ** 2), far = Math.sqrt(size);
        if (!(size > 0) || far > 9) { pen = false; continue; }
        const u = far * Math.cos(w) / Math.SQRT2, v = far * Math.sin(w) / Math.SQRT2;
        d += `${pen ? 'L' : 'M'}${(cx + (u + v) * S).toFixed(1)} ${(cy - (u - v) * S).toFixed(1)}`;
        pen = true;
      }
      return d && `<path class="v" d="${d}" style="stroke-width:2.4${c < 0 ? `;stroke:${WARM}` : ''}"/>`;
    };
    lab.querySelector('[data-plot=map]').innerHTML = `<path class="ax" d="M16 ${cy}H404M${cx} 284V16"/><path class="dash" d="M${cx - 130} ${cy + 130}L${cx + 130} ${cy - 130}M${cx - 130} ${cy - 130}L${cx + 130} ${cy + 130}"/>
      ${[.3, 1, 2.2, 4].map(c => level(c) + level(-c)).join('')}<circle cx="${cx}" cy="${cy}" r="6" fill="#121E35"/>
      <rect x="382" y="156" width="34" height="26" fill="#fff"/>${label(384, 174, `h${low('1')}`)}<rect x="178" y="6" width="26" height="28" fill="#fff"/>${label(180, 24, `h${low('2')}`)}`;
    lab.querySelector('[data-plot=eigen]').innerHTML = `<path class="ax" d="M30 136H290M160 252V14"/><path class="dash" d="M${sx(-1)} 24V252M${sx(1)} 24V252"/>
      <path class="curve" d="M${sx(-3)} ${sy(-4)}L${sx(3)} ${sy(2)}M${sx(-3)} ${sy(-2)}L${sx(3)} ${sy(4)}"/>${[small, big].map(l => `<circle cx="${sx(r)}" cy="${sy(l)}" r="7" fill="${l < 0 ? WARM : l > 0 ? 'var(--tone)' : '#121E35'}"/>`).join('')}
      ${label(280, 156, 'r')}${label(168, 26, 'λ')}${[[-2, 'sommet'], [0, 'col'], [2, 'creux']].map(([at, name]) => word(sx(at), 280, name, 'text-anchor="middle"')).join('')}`;
    const kind = small > 0 ? 'minimum local strict' : big < 0 ? 'maximum local strict' : small < 0 && big > 0 ? 'point-col' : 'on ne conclut pas';
    return `r = ${fr(r)} · λ = ${fr(small)} et ${fr(big)} : ${kind}`;
  });
},
    /* The adjoint in the plane: u has the matrix (1 -1 ; 1/2 2), y = (3/5, 4/5) is fixed and u*(y) = (1, 1). x turns on the unit circle. The projection of u(x) on the line of y and the projection of u*(y) on the line of x always have the same signed length, cos θ + sin θ. */
    mpAdjoint(lab) {
      const Y = [.6, .8], S = [1, 1], R = 66;
      const halo = text => `<g style="paint-order:stroke;stroke:#fff;stroke-width:5px">${text}</g>`;
      slide(lab, d => {
        const t = d * Math.PI / 180, x = [Math.cos(t), Math.sin(t)], u = [x[0] - x[1], x[0] / 2 + 2 * x[1]], q = x[0] + x[1], zero = Math.abs(q) < 1e-9;
        /* v is projected on the line of the unit vector n: a wide band from 0 to the foot, and the perpendicular. */
        const plane = (name, cx, cy, wide, v, n, vName, nName, vColour, nColour) => {
          const px = a => cx + a * R, py = a => cy - a * R, size = Math.hypot(v[0], v[1]), foot = [q * n[0], q * n[1]], side = v[0] * n[1] - v[1] * n[0] > 0 ? 1 : -1;
          const far = 1 + 15 / R, nx = px(n[0] * far) - side * n[1] * 15, ny = py(n[1] * far) - side * n[0] * 15, grow = 1 + 19 / (R * size);
          lab.querySelector(`[data-plot=${name}]`).innerHTML = `<path class="ax" style="stroke:#D5DCE7" d="M${cx - wide} ${cy}H${cx + wide}M${cx} 292V8"/><circle cx="${cx}" cy="${cy}" r="${R}" style="fill:none;stroke:#B9C3D6;stroke-width:1.6"/>
            <path class="dash" d="M${px(-1.7 * n[0]).toFixed(1)} ${py(-1.7 * n[1]).toFixed(1)}L${px(2.1 * n[0]).toFixed(1)} ${py(2.1 * n[1]).toFixed(1)}M${px(v[0]).toFixed(1)} ${py(v[1]).toFixed(1)}L${px(foot[0]).toFixed(1)} ${py(foot[1]).toFixed(1)}"/>
            ${zero ? '' : `<path d="M${cx} ${cy}L${px(foot[0]).toFixed(1)} ${py(foot[1]).toFixed(1)}" style="fill:none;stroke:${WARM};stroke-width:13;stroke-opacity:.35"/>`}
            ${arrow(cx, cy, px(v[0]), py(v[1]), vColour)}${arrow(cx, cy, px(n[0]), py(n[1]), nColour)}
            ${halo(label((px(v[0] * grow) - (v[0] < -.2 ? 34 : v[0] < .4 ? 16 : 4)).toFixed(1), (py(v[1] * grow) + 6).toFixed(1), vName, 20) + label((nx - 5).toFixed(1), (ny + 6).toFixed(1), nName, 21))}`;
        };
        plane('image', 210, 168, 160, u, Y, 'u(x)', 'y', 'var(--tone)', '#121E35');
        plane('adjoint', 150, 168, 135, S, x, 'u*(y)', 'x', '#121E35', 'var(--tone)');
        return `${d}° · ⟨u(x), y⟩ = ⟨x, u*(y)⟩ ${zero || Math.abs(Math.abs(q) - 1) < 1e-9 ? '=' : '≈'} ${fr(Number(q.toFixed(2)) || 0)}`;
      });
    },
    /* Multiplication by a modulo 15: every x between 0 and 14 is sent to the remainder of ax. All remainders are reached, 1 included, exactly when a and 15 are coprime. */
    mpArithInverse(lab) {
      const N = 15, gcd = (a, b) => b ? gcd(b, a % b) : a, all = Array.from({ length: N }, (_, x) => x);
      const tx = x => 32 + x * 26, TOP = 62, BOTTOM = 238;
      slide(lab, a => {
        const d = gcd(a, N), inverse = all.find(x => a * x % N === 1), hit = r => r % d === 0;
        const line = (x, style) => `<path d="M${tx(x)} ${TOP}L${tx(a * x % N)} ${BOTTOM}" style="fill:none;${style}"/>`;
        const dot = (x, y, on, warm) => `<circle cx="${tx(x)}" cy="${y}" r="6" style="fill:${warm ? WARM : on ? 'var(--tone)' : '#fff'};stroke:${warm ? WARM : on ? 'var(--tone)' : '#7F8DA6'};stroke-width:2"/>`;
        const name = (x, y, warm) => word(tx(x), y, x, `text-anchor="middle"${warm ? ` font-weight="700" fill="${WARM}"` : ''}`);
        lab.querySelector('[data-plot=map]').innerHTML = word(22, 20, 'x') + word(22, 290, `reste de ${a} × x par 15`)
          + all.filter(x => x !== inverse).map(x => line(x, 'stroke:var(--tone);stroke-width:1.8;opacity:.6')).join('') + (inverse ? line(inverse, `stroke:${WARM};stroke-width:4`) : '')
          + all.map(x => dot(x, TOP, true, x === inverse) + name(x, 46, x === inverse) + dot(x, BOTTOM, hit(x), inverse && x === 1) + name(x, 264, inverse && x === 1)).join('');
        const cells = all.map(r => {
          const x = 18 + r % 5 * 54, y = 40 + Math.floor(r / 5) * 40, warm = inverse && r === 1, on = hit(r);
          return `<rect x="${x}" y="${y}" width="48" height="34" rx="8" style="fill:${warm ? WARM : on ? 'var(--tone)' : '#fff'};stroke:${warm ? WARM : on ? 'var(--tone)' : '#B9C3D6'};stroke-width:1.5"/><text class="sm" style="font-size:17px;fill:${on ? '#fff' : '#627087'}" x="${x + 24}" y="${y + 23}" text-anchor="middle">${r}</text>`;
        }).join('');
        const says = inverse ? [`${a} × ${inverse} = ${a * inverse}`, `${a * inverse} = 15 × ${(a * inverse - 1) / N} + 1`, `${inverse} est l’inverse de ${a}`] : [`que des multiples de ${d}`, 'le reste 1 est impossible', `${a} n’a pas d’inverse`];
        lab.querySelector('[data-plot=rests]').innerHTML = word(18, 24, `restes atteints : ${N / d} sur 15`) + cells
          + says.map((text, i) => word(18, 194 + i * 30, text, i === 2 ? `font-weight="700"${inverse ? ` fill="${WARM}"` : ''}` : '')).join('');
        return `${a} ∧ 15 = ${d} · ${inverse ? `inverse : ${inverse}` : 'pas d’inverse'}`;
      });
    },
    /* x^n on [0,a]: the rank from which the whole graph is under 0.1 is the rank of the worst point, a. On [0,1[ the rank blows up and no common one exists. */
mpCuRang(lab) {
  const ENDS = [.3, .5, .7, .8, .9, .95, .99, 1], EPS = .1, need = x => x <= EPS ? 1 : Math.ceil(Math.log(EPS) / Math.log(x) - 1e-9);
  const tx = x => 48 + x * 330, ty = y => 254 - y * 214, gx = x => 50 + x * 222, gy = n => 254 - Math.log10(n) * 72;
  slide(lab, index => {
    const a = ENDS[index], open = a === 1, n = open ? 230 : need(a), rest = (from, to) => curve(300, p => { const x = from + p * (to - from); return [tx(x), ty(x ** n)]; });
    const band = (x0, x1, top, bottom) => `<rect x="${x0}" y="${top.toFixed(1)}" width="${(x1 - x0).toFixed(1)}" height="${(bottom - top).toFixed(1)}" fill="${WARM}" opacity=".18"/>`;
    const tag = (x, y) => word(x.toFixed(1), y, open ? '1' : `a = ${fr(a)}`, `text-anchor="middle" fill="${WARM}"`);
    lab.querySelector('[data-plot=graphe]').innerHTML = `${band(tx(0), tx(a), ty(EPS), ty(0))}<path d="M${tx(0)} ${ty(EPS)}H${tx(a).toFixed(1)}" style="fill:none;stroke:${WARM};stroke-width:1.8"/>
      <path class="ax" d="M48 16V254H398"/><path class="dash" d="M${tx(a).toFixed(1)} 254V${ty(1)}M48 ${ty(1)}H${tx(1)}"/>${open ? '' : `<path class="v" style="stroke:#B9C3D6;stroke-width:3" d="${rest(a, 1)}"/>`}
      <path class="curve" d="${rest(0, a)}"/>${open ? `<circle cx="${tx(1)}" cy="${ty(1)}" r="6" fill="#fff" stroke="var(--tone)" stroke-width="2.6"/>` : point(tx(a), ty(a ** n))}
      ${word(40, ty(1) + 6, '1', 'text-anchor="end"')}${word(40, ty(EPS) + 6, '0,1', 'text-anchor="end"')}${word(40, 262, '0', 'text-anchor="end"')}${tag(tx(a), 278)}${label(64, 74, `x<tspan font-size="70%" dy="-8">${up(n)}</tspan>`, 24)}`;
    const last = Math.exp(Math.log(EPS) / 1000), steps = curve(900, p => { const x = 1 - (1 - p) ** 2.5 * 1, z = Math.min(x, last); return [gx(z), gy(need(z))]; });
    lab.querySelector('[data-plot=rang]').innerHTML = `${band(gx(0), gx(a), open ? 26 : gy(n), 254)}<path class="ax" d="M50 16V254H288"/>${[1, 10, 100, 1000].map(v => word(43, gy(v) + 6, v, 'text-anchor="end"')).join('')}
      <path class="dash" d="M${gx(a).toFixed(1)} 254V26"/>${open ? '' : `<path d="M50 ${gy(n).toFixed(1)}H${gx(a).toFixed(1)}" style="fill:none;stroke:${WARM};stroke-width:1.8"/>`}<path class="curve is-thin" d="${steps}"/>${open ? '' : point(gx(a), gy(n))}${tag(gx(a) - (index > 4 && !open ? 12 : 0), 278)}`;
    return open ? 'Sur [0, 1[ · aucun rang commun' : `a = ${fr(a)} · rang commun : n = ${n}`;
  });
},
    /* Taylor on the circle: f(t) = (cos t, sin t), a = 0, t = 2. Each term adds one arrow; the end is the Taylor sum of order n. Right: distance to f(2) and the Taylor-Lagrange bound. */
    mpTaylorCercle(lab) {
      const S = 78, tx = x => 180 + x * S, ty = y => 206 - y * S, nx = k => 44 + k * 34, ny = v => 250 - v * 104, goal = [Math.cos(2), Math.sin(2)];
      const step = (k, t) => { let size = 1; for (let i = 1; i <= k; i++) size *= t / i; return [[size, 0], [0, size], [-size, 0], [0, -size]][k % 4]; };
      const sum = (n, t) => { let x = 0, y = 0; for (let k = 0; k <= n; k++) { const [a, b] = step(k, t); x += a; y += b; } return [x, y]; };
      const miss = n => { const [x, y] = sum(n, 2); return Math.hypot(x - goal[0], y - goal[1]); }, bound = n => Math.hypot(...step(n + 1, 2)), three = value => fr(value.toPrecision(3));
      const dot = (x, y, colour, r) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" style="fill:${colour}"/>`;
      slide(lab, n => {
        let steps = '';
        for (let k = 0; k <= n; k++) {
          const [a, b] = k ? sum(k - 1, 2) : [0, 0], [c, d] = sum(k, 2), long = Math.hypot(c - a, d - b) * S;
          steps += long > 16 ? arrow(tx(a), ty(b), tx(c), ty(d), WARM, 3) : `<path d="M${tx(a).toFixed(1)} ${ty(b).toFixed(1)}L${tx(c).toFixed(1)} ${ty(d).toFixed(1)}" style="fill:none;stroke:${WARM};stroke-width:3"/>`;
        }
        lab.querySelector('[data-plot=plane]').innerHTML = `<path class="ax" d="M60 206H330M180 296V10"/><circle cx="180" cy="206" r="${S}" class="dash"/>
          <path class="curve" d="${curve(80, p => { const [x, y] = sum(n, 2 * p); return [tx(x), ty(y)]; })}"/>${steps}${dot(tx(goal[0]), ty(goal[1]), '#121E35', 6)}${label(tx(goal[0]) - 42, ty(goal[1]) - 8, 'f(2)')}
          ${word(286, 60, 'flèches : les')}${word(286, 80, 'termes en t = 2')}${word(286, 112, 'courbe : la')}${word(286, 132, 'somme de Taylor')}`;
        let dots = '';
        for (let k = 0; k < 8; k++) dots += `${dot(nx(k), ny(bound(k)), WARM, k === n ? 8 : 5)}${dot(nx(k), ny(miss(k)), 'var(--tone)', k === n ? 7 : 4)}${word(nx(k), 272, k, 'text-anchor="middle"')}`;
        lab.querySelector('[data-plot=error]').innerHTML = `<path class="ax" d="M24 250H292M24 250V20"/><path class="dash" d="M${nx(n)} 250V84"/>${dots}${dot(170, 34, WARM, 5)}${word(182, 40, 'la borne')}${dot(170, 60, 'var(--tone)', 5)}${word(182, 66, 'l’écart réel')}${label(278, 292, 'n')}`;
        return `n = ${n} · écart ${three(miss(n))}, borne ${three(bound(n))}`;
      });
    },
    /* f = xy on the ellipse x²+4y² = 8, followed by (2√2 cos t, √2 sin t): the level line of f crosses the ellipse until both gradients line up. */
    mpDiffContrainte(lab) {
      const S = 48, X = x => 205 + x * S, Y = y => 150 - y * S, tx = t => 30 + t * 1.4, ty = v => 150 - v * 56;
      const clean = value => fr(Math.round(value * 100) / 100 + 0);
      slide(lab, degrees => {
        const t = degrees * Math.PI / 180, x = 2 * Math.SQRT2 * Math.cos(t), y = Math.SQRT2 * Math.sin(t), value = 2 * Math.sin(2 * t), slope = 4 * Math.cos(2 * t);
        const flat = Math.abs(slope) < 1e-9, axes = Math.abs(value) < 1e-9, right = 4.1, high = 2.95, near = Math.abs(value) / high;
        const branch = sign => `<path class="v" d="${curve(120, p => { const u = near * (right / near) ** p; return [X(sign * u), Y(value / (sign * u))]; })}"/>`;
        const level = axes ? `<path class="v" d="M${X(-right)} 150H${X(right)}M205 ${Y(-high)}V${Y(high)}"/>` : branch(1) + branch(-1);
        lab.querySelector('[data-plot=map]').innerHTML = `<path class="ax" d="M6 150H414M205 294V6"/>${label(402, 172, 'x')}${label(186, 20, 'y')}
          <ellipse cx="205" cy="150" rx="${(2 * Math.SQRT2 * S).toFixed(1)}" ry="${(Math.SQRT2 * S).toFixed(1)}" style="fill:none;stroke:${WARM};stroke-width:3"/>${level}
          ${arrow(X(x), Y(y), X(x) + 10 * x, Y(y) - 40 * y, WARM, 6)}${arrow(X(x), Y(y), X(x) + 34 * y, Y(y) - 34 * x, 'var(--tone)', 3)}<circle cx="${X(x).toFixed(1)}" cy="${Y(y).toFixed(1)}" r="6" fill="#121E35"/>`;
        const run = 26, rise = slope * run * Math.PI / 180;
        lab.querySelector('[data-plot=height]').innerHTML = `<path class="ax" d="M30 150H292M30 286V14"/><path class="dash" d="M30 ${ty(2)}H282M30 ${ty(-2)}H282"/>${word(22, ty(2) + 5, '2', 'text-anchor="end"')}${word(22, ty(-2) + 5, '−2', 'text-anchor="end"')}${word(tx(90) + 7, 142, '90°')}${word(tx(180) + 6, 142, '180°', 'text-anchor="end"')}
          <path class="curve" d="${curve(120, p => [tx(180 * p), ty(2 * Math.sin(2 * Math.PI * p))])}"/><path d="M${tx(degrees - run).toFixed(1)} ${ty(value - rise).toFixed(1)}L${tx(degrees + run).toFixed(1)} ${ty(value + rise).toFixed(1)}" style="fill:none;stroke:#121E35;stroke-width:2.4"/>${point(tx(degrees), ty(value))}`;
        return `t = ${degrees}° · f = ${clean(value)} · ${flat ? 'gradients colinéaires' : slope > 0 ? 'f augmente' : 'f diminue'}`;
      });
    },
    /* Slow sine voltage on a plane capacitor: the Poynting vector comes in through the side, then goes out; stored energy sin², incoming power sin 2ωt. */
    mpPoyntingCondensateur(lab) {
      slide(lab, degrees => {
        const angle = degrees * Math.PI / 180, field = Math.sin(angle), slope = Math.cos(angle), energy = field * field, power = Math.sin(2 * angle);
        const still = degrees % 90 === 0, flat = degrees % 180 === 90;
        const eArrow = x => Math.abs(field) < .01 ? '' : arrow(x, 150 + 44 * field, x, 150 - 44 * field);
        const mark = (x, away) => flat ? '' : `<circle cx="${x}" cy="112" r="11" style="fill:#fff;stroke:#121E35;stroke-width:2"/>${away ? `<path d="M${x - 6.6} 105.4L${x + 6.6} 118.6M${x + 6.6} 105.4L${x - 6.6} 118.6" style="stroke:#121E35;stroke-width:2"/>` : `<circle cx="${x}" cy="112" r="3.2" fill="#121E35"/>`}`;
        const size = 14 + 52 * Math.abs(power), flow = side => {
          if (still) return '';
          const near = 210 + side * 112, far = near + side * size;
          return power > 0 ? arrow(far, 160, near, 160, BLUE, 4) : arrow(near, 160, far, 160, BLUE, 4);
        };
        lab.querySelector('[data-plot=cut]').innerHTML = `<path class="ax" d="M210 20V240"/><rect x="110" y="90" width="200" height="120" fill="#fff"/><rect x="110" y="90" width="200" height="120" style="fill:var(--tone);opacity:${(.04 + .4 * energy).toFixed(3)}"/>
          <rect x="110" y="78" width="200" height="12" fill="#121E35"/><rect x="110" y="210" width="200" height="12" fill="#121E35"/>${label(218, 34, 'z')}
          ${[140, 180, 240, 280].map(eArrow).join('')}${still && !flat ? '' : label(203, 157, 'E')}
          ${mark(80, slope < 0)}${mark(340, slope > 0)}${flat ? '' : label(358, 118, 'B')}${flow(-1)}${flow(1)}
          ${still ? word(210, 262, flat ? 'B = 0 : rien ne passe' : 'E = 0 : rien ne passe', 'text-anchor="middle"') : `<text class="it" x="344" y="192" font-size="20" style="fill:${BLUE}">Π</text>${word(210, 262, power > 0 ? 'l’énergie entre par le côté' : 'l’énergie sort par le côté', 'text-anchor="middle"')}`}`;
        const tx = d => 24 + d * .7, wy = w => 126 - w * 84, py = p => 222 - p * 50;
        lab.querySelector('[data-plot=time]').innerHTML = `<path class="ax" d="M24 30V126H288M24 160V282M24 222H288"/><path class="dash" d="M${tx(degrees).toFixed(1)} 30V126M${tx(degrees).toFixed(1)} 166V282"/>
          <path class="curve is-thin" d="${curve(180, p => [tx(360 * p), wy(Math.sin(2 * Math.PI * p) ** 2)])}"/><path class="curve is-thin" style="stroke:${BLUE}" d="${curve(180, p => [tx(360 * p), py(Math.sin(4 * Math.PI * p))])}"/>
          ${word(32, 24, 'énergie stockée')}${word(32, 158, 'puissance entrante')}${label(280, 144, 't')}${label(280, 240, 't')}${point(tx(degrees), wy(energy))}<circle cx="${tx(degrees).toFixed(1)}" cy="${py(power).toFixed(1)}" r="7" fill="${BLUE}"/>`;
        return `ωt = ${degrees}° · énergie ${Math.round(100 * energy)} % · ${still ? 'flux nul' : power > 0 ? 'elle entre' : 'elle sort'}`;
      });
    },
    /* Stationary state (first excited state of a harmonic well, real φ): Re ψ and Im ψ take turns while |ψ|² stays the same, and the phase factor turns clockwise. */
    mpSchroStationnaire(lab) {
      const shape = x => x * Math.exp((1 - x * x) / 2), tx = x => 210 + x * 50;
      slide(lab, step => {
        const turn = -2 * Math.PI * step / 20, re = Math.cos(turn), im = Math.sin(turn), ex = 150 + 100 * re, ey = 150 - 100 * im;
        const wave = c => curve(120, p => { const x = -3.9 + 7.8 * p; return [tx(x), 106 - 68 * c * shape(x)]; });
        const density = curve(120, p => { const x = -3.9 + 7.8 * p; return [tx(x), 278 - 72 * ((re * shape(x)) ** 2 + (im * shape(x)) ** 2)]; });
        lab.querySelector('[data-plot=wave]').innerHTML = `<path class="ax" d="M12 106H408M12 278H408"/><path class="curve" style="stroke:${BLUE}" d="${wave(im)}"/><path class="curve" d="${wave(re)}"/><path d="${density}Z" style="fill:var(--tone);fill-opacity:.18;stroke:none"/><path class="curve" d="${density}"/><text class="sm" style="font-size:16px;fill:var(--tone)" x="12" y="24">partie réelle</text><text class="sm" style="font-size:16px;fill:${BLUE}" x="408" y="24" text-anchor="end">partie imaginaire</text>${word(12, 214, '|ψ|²')}${label(398, 298, 'x')}`;
        lab.querySelector('[data-plot=phase]').innerHTML = `<path class="ax" d="M20 150H284M150 280V16"/><circle cx="150" cy="150" r="100" style="fill:none;stroke:#627087;stroke-width:1.6;stroke-dasharray:5 5"/>${word(284, 172, 'Re', 'text-anchor="end"')}${word(160, 26, 'Im')}<path d="M150 150H${ex.toFixed(1)}" style="fill:none;stroke:var(--tone);stroke-width:6"/><path d="M150 150V${ey.toFixed(1)}" style="fill:none;stroke:${BLUE};stroke-width:6"/><path class="dash" d="M${ex.toFixed(1)} 150V${ey.toFixed(1)}H150"/>${arrow(150, 150, ex, ey, '#121E35', 3)}`;
        return `t = ${fr(step / 20)} T · phase ${step ? fr(-18 * step) : 0}° · densité fixe`;
      });
    },
/* Infinite well, states 1 and 2 with equal weights: the density sloshes from left to right, and the probability of the left half follows a cosine. */
mpEtatsBattement(lab) {
  const s = (n, u) => Math.sin(n * Math.PI * u), chance = tau => .5 + 4 / (3 * Math.PI) * Math.cos(2 * Math.PI * tau);
  slide(lab, value => {
    const tau = value / 20, c = Math.cos(2 * Math.PI * tau), rho = (u, k) => s(1, u) ** 2 + s(2, u) ** 2 + 2 * s(1, u) * s(2, u) * k;
    const tx = u => 50 + 320 * u, ty = v => 256 - 68 * v, sx = t => 46 + 116 * t, sy = p => 246 - 200 * p;
    lab.querySelector('[data-plot=density]').innerHTML = `<path d="${curve(80, p => [tx(p / 2), ty(rho(p / 2, c))])}L${tx(.5)} 256L${tx(0)} 256Z" fill="var(--tone)" fill-opacity=".2"/><path class="v" style="stroke:#121E35;stroke-width:3" d="M50 24V256H370V24"/><path class="dash" d="M210 256V24"/><path class="dash" style="stroke:${BLUE}" d="${curve(120, p => [tx(p), ty(rho(p, 0))])}"/><path class="curve" d="${curve(160, p => [tx(p), ty(rho(p, c))])}"/>${word(50, 280, '0', 'text-anchor="middle"')}${label(196, 280, 'L/2')}${label(365, 280, 'L')}${word(210, 16, 'pointillés bleus : sans le terme croisé', 'text-anchor="middle"')}`;
    lab.querySelector('[data-plot=left]').innerHTML = `<path class="ax" d="M46 20V246H292"/>${word(38, sy(1) + 5, '1', 'text-anchor="end"')}${word(38, sy(.5) + 5, '0,5', 'text-anchor="end"')}${word(38, 251, '0', 'text-anchor="end"')}<path class="dash" d="M46 ${sy(.5)}H284M46 ${sy(1)}H284"/>${label(sx(1) - 6, 268, 'T')}${label(sx(2) - 14, 268, '2T')}${label(280, 292, 't')}<path class="curve" d="${curve(120, p => [sx(2 * p), sy(chance(2 * p))])}"/>${point(sx(tau), sy(chance(tau)))}`;
    return `t = ${fr(tau)} T · à gauche : ${Math.round(100 * chance(tau))} %`;
  });
},
    /* p positive terms, then q negative ones: (-1)^n/(n+1) tends to ln 2 + ln(p/q)/2, but the summable (-1)^n/(n+1)^2 always tends to π²/12. */
    mpFamillesOrdre(lab) {
      const COUNT = 160, ty = y => 224 - y * 88, three = value => fr(Math.round(value * 1000) / 1000 || 0);
      const sums = (p, q, power) => {
        const out = []; let total = 0, odd = 1, even = 2;
        while (out.length < COUNT) {
          for (let i = 0; i < p; i++, odd += 2) out.push(total += 1 / odd ** power);
          for (let i = 0; i < q; i++, even += 2) out.push(total -= 1 / even ** power);
        }
        return out.slice(0, COUNT);
      };
      const draw = (name, width, p, q, power, usual, limit) => {
        const s = sums(p, q, power), tx = i => 40 + i * (width - 60) / (COUNT - 1), moved = Math.abs(limit - usual) > .01;
        lab.querySelector(`[data-plot=${name}]`).innerHTML = `<path class="ax" d="M40 286V14M40 ${ty(0)}H${width - 6}"/>${[0, 1, 2].map(v => word(30, ty(v) + 6, v, 'text-anchor="end"')).join('')}<path class="dash" d="M40 ${ty(usual).toFixed(1)}H${width - 14}"/>${moved ? `<path class="dash" style="stroke:${WARM};stroke-width:2.4" d="M40 ${ty(limit).toFixed(1)}H${width - 14}"/>` : ''}<path class="curve is-thin" style="stroke-width:2" d="${curve(COUNT - 1, u => { const i = Math.round(u * (COUNT - 1)); return [tx(i), ty(s[i])]; })}"/>${point(tx(0), ty(s[0]))}${word(width - 14, 28, power === 1 ? 'pas sommable' : 'sommable', 'text-anchor="end"')}`;
      };
      slide(lab, value => {
        const p = value > 0 ? value + 1 : 1, q = value < 0 ? 1 - value : 1, limit = Math.log(2) + Math.log(p / q) / 2, fixed = Math.PI ** 2 / 12;
        draw('left', 420, p, q, 1, Math.log(2), limit);
        draw('right', 300, p, q, 2, fixed, fixed);
        return `${p} plus, ${q} moins · à gauche → ${three(limit)} · à droite → ${three(fixed)}`;
      });
    },
    /* Band-pass filter (Q = 10) tuned along the spectrum of a 1 kHz square wave of ±1 V: what comes out, and which lines pass. */
    mpFiltreAccord(lab) {
      const Q = 10, RANKS = Array.from({ length: 30 }, (_, k) => 2 * k + 1), size = n => 4 / Math.PI / n;
      const sx = f => 28 + f * 34, sy = a => 246 - a * 148, tx = t => 24 + t * 372, ty = s => 150 - s * 84;
      slide(lab, f0 => {
        const gap = f => Q * (f / f0 - f0 / f), gain = f => 1 / Math.hypot(1, gap(f));
        const out = t => RANKS.reduce((s, n) => s + size(n) * gain(n) * Math.sin(2 * Math.PI * n * t - Math.atan(gap(n))), 0);
        lab.querySelector('[data-plot=time]').innerHTML = `<path class="ax" d="M24 20V280M24 150H408"/>${label(398, 174, 't')}<path d="M24 ${ty(1)}H${tx(.25)}V${ty(-1)}H${tx(.5)}V${ty(1)}H${tx(.75)}V${ty(-1)}H${tx(1)}V150" style="fill:none;stroke:${BLUE};stroke-width:1.6"/><path class="curve" d="${curve(600, p => [tx(p), ty(out(2 * p))])}"/>`;
        const line = (n, height, colour, width) => `<path d="M${sx(n)} 246V${sy(height).toFixed(1)}" style="fill:none;stroke:${colour};stroke-width:${width}"/>`;
        lab.querySelector('[data-plot=lines]').innerHTML = `<path class="ax" d="M28 20V246H292"/>${[1, 3, 5, 7].map(n => line(n, size(n), '#B9C7EE', 16) + line(n, size(n) * gain(n), 'var(--tone)', 7) + word(sx(n), 268, n, 'text-anchor="middle"')).join('')}${word(292, 290, 'fréquence (kHz)', 'text-anchor="end"')}
          <path class="dash" d="${curve(500, p => { const f = .05 + p * 7.65; return [sx(f), sy(size(1) * gain(f))]; })}"/>${label(sx(f0) - 6, 44, `f${low(up('0'))}`)}`;
        const best = [1, 3, 5, 7].reduce((a, n) => size(n) * gain(n) > size(a) * gain(a) ? n : a), top = size(best) * gain(best);
        return `f₀ = ${fr(f0)} kHz · ${top > .16 ? `sort : ${best} kHz, ${fr(top.toFixed(2))} V` : 'presque rien ne sort'}`;
      });
    },
    /* Leibniz formula on one 3 × 3 matrix: each permutation picks one entry per column (row σ(j) in column j). The six signed terms add up to det = 42. */
    mpDetLeibniz(lab) {
      const A = [[2, 1, 3], [4, 5, 1], [1, 2, 6]], ALL = [[[0, 1, 2], 'id'], [[1, 0, 2], '(1 2)'], [[2, 1, 0], '(1 3)'], [[0, 2, 1], '(2 3)'], [[1, 2, 0], '(1 2 3)'], [[2, 0, 1], '(1 3 2)']];
      const sign = k => k > 0 && k < 4 ? -1 : 1, value = k => sign(k) * ALL[k][0].reduce((product, row, j) => product * A[row][j], 1);
      const signed = v => `${v < 0 ? '−' : '+'}${Math.abs(v)}`, mid = 'text-anchor="middle"';
      const NODES = [[150, 62], [234, 208], [66, 208]];
      slide(lab, k => {
        const [rows, name] = ALL[k], colour = sign(k) < 0 ? WARM : 'var(--tone)', cx = j => 134 + j * 76, cy = i => 62 + i * 58;
        let total = 0;
        for (let i = 0; i <= k; i++) total += value(i);
        const cells = A.map((line, i) => line.map((a, j) => {
          const on = rows[j] === i;
          return `${on ? `<rect x="${cx(j) - 27}" y="${cy(i) - 23}" width="54" height="46" rx="9" style="fill:${colour};fill-opacity:.2;stroke:${colour};stroke-width:2"/>` : ''}<text x="${cx(j)}" y="${cy(i) + 8}" font-size="23" ${mid} style="font-weight:${on ? 800 : 500}">${a}</text>`;
        }).join('')).join('');
        lab.querySelector('[data-plot=mat]').innerHTML = `${[0, 1, 2].map(j => word(cx(j), 26, `j = ${j + 1}`, mid)).join('')}${[0, 1, 2].map(i => word(44, cy(i) + 6, `i = ${i + 1}`, mid)).join('')}<path class="w" d="M88 36V206M332 36V206"/>${cells}
          <text x="210" y="246" font-size="19" ${mid} style="fill:${colour};font-weight:700">${sign(k) < 0 ? '−' : '+'} ${rows.map((row, j) => A[row][j]).join(' × ')} = ${signed(value(k))}</text>
          <text x="210" y="280" font-size="19" ${mid} style="font-weight:700">${k === 5 ? `total : det = ${total}` : `somme jusqu’ici : ${total}`}</text>`;
        const link = (a, b) => { // an arc from a node to its image, stopped at the discs
          const [x1, y1] = NODES[a], [x2, y2] = NODES[b], length = Math.hypot(x2 - x1, y2 - y1), mx = (x1 + x2) / 2 + (y2 - y1) / length * 34, my = (y1 + y2) / 2 - (x2 - x1) / length * 34;
          const stop = (x, y) => { const d = Math.hypot(mx - x, my - y); return [x + (mx - x) * 25 / d, y + (my - y) * 25 / d]; }, [sx, sy] = stop(x1, y1), [ex, ey] = stop(x2, y2);
          return `<path d="M${sx.toFixed(1)} ${sy.toFixed(1)}Q${mx.toFixed(1)} ${my.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}" style="fill:none;stroke:${colour};stroke-width:3"/><path d="M-6 9L0 0L6 9" transform="translate(${ex.toFixed(1)} ${ey.toFixed(1)}) rotate(${(Math.atan2(ex - mx, my - ey) * 180 / Math.PI).toFixed(1)})" style="fill:none;stroke:${colour};stroke-width:3"/>`;
        };
        const nodes = NODES.map(([x, y], j) => `<circle cx="${x}" cy="${y}" r="21" style="fill:#fff;stroke:${rows[j] === j ? '#55637A' : colour};stroke-width:2.4"/><text x="${x}" y="${y + 8}" font-size="22" ${mid}>${j + 1}</text>`).join('');
        lab.querySelector('[data-plot=cyc]').innerHTML = `${rows.map((row, j) => row === j ? '' : link(j, row)).join('')}${nodes}${rows.map((row, j) => row === j ? word(NODES[j][0], NODES[j][1] + (j ? 42 : -30), 'fixe', mid) : '').join('')}${word(150, 286, k === 0 ? 'rien ne bouge' : k < 4 ? 'une transposition' : 'cycle de longueur 3', mid)}`;
        return `σ = ${name} · ε = ${sign(k) < 0 ? '−1' : '+1'} · terme ${signed(value(k))}`;
      });
    },
    /* The group Z/12Z drawn as a clock: the walk 0, k, 2k, … closes after 12/gcd(12, k) steps, the order of k. */
    mpGroupesOrdre(lab) {
      const N = 12, gcd = (a, b) => b ? gcd(b, a % b) : a, order = k => N / gcd(N, k);
      const at = (k, r) => [210 + r * Math.sin(2 * Math.PI * k / N), 150 - r * Math.cos(2 * Math.PI * k / N)];
      slide(lab, k => {
        const d = order(k), inside = x => x % (N / d) === 0, all = Array.from({ length: N }, (_, x) => x);
        const walk = Array.from({ length: d + 1 }, (_, i) => at(i * k % N, 104).map(v => v.toFixed(1)).join(' ')).join('L');
        const dots = all.map(x => { const [a, b] = at(x, 104); return inside(x) ? point(a, b) : `<circle cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="5" style="fill:#fff;stroke:#7F8DA6;stroke-width:2"/>`; }).join('');
        const names = all.map(x => { const [a, b] = at(x, 130); return word(a.toFixed(1), (b + 6).toFixed(1), x, `text-anchor="middle"${inside(x) ? ' font-weight="700"' : ''}`); }).join('');
        const [x0, y0] = at(0, 104), [x1, y1] = at(k, 104), size = Math.hypot(x1 - x0, y1 - y0) || 1, back = 9 / size;
        lab.querySelector('[data-plot=clock]').innerHTML = `<circle class="ax" cx="210" cy="150" r="104" style="fill:none"/><path class="curve is-thin" d="M${walk}"/>${dots}${k ? arrow(x0, y0, x1 - (x1 - x0) * back, y1 - (y1 - y0) * back, WARM, 4) : ''}${names}`;
        const rows = [1, 2, 3, 4, 6, 12].map((o, i) => {
          const y = 66 + i * 42, cells = all.filter(x => order(x) === o).map((x, j) => {
            const cx = 112 + j * 48, now = x === k;
            return `<circle cx="${cx}" cy="${y}" r="16" style="fill:${now ? WARM : inside(x) ? 'var(--tone)' : '#fff'};stroke:${now ? WARM : inside(x) ? 'var(--tone)' : '#B9C3D6'};stroke-width:2"/>${`<text class="sm" style="font-size:16px;fill:${inside(x) ? '#fff' : '#121E35'}" x="${cx}" y="${y + 6}" text-anchor="middle">${x}</text>`}`;
          }).join('');
          return `${o === d ? `<rect x="8" y="${y - 20}" width="284" height="40" rx="9" style="fill:var(--tone-bg)"/>` : ''}${word(44, y + 6, o, 'text-anchor="middle"')}${cells}`;
        }).join('');
        lab.querySelector('[data-plot=orders]').innerHTML = `${word(44, 30, 'ordre', 'text-anchor="middle"')}${word(96, 30, 'classes de cet ordre')}${rows}`;
        return `k = ${k} · ordre ${d}`;
      });
    },
    /* Michelson, air plate of thickness e seen at infinity (600 nm, field of 30°): the rings, and the order p(i) whose whole values are the bright rings. */
    mpMichelsonAnneaux(lab) {
      const EDGE = Math.PI / 6, tx = i => 46 + i / EDGE * 236;
      slide(lab, value => {
        const k = Number(value), centre = k / 6, top = Math.floor(centre) + 1, ty = p => 24 + (top - p) * 32;
        const light = r => Math.cos(Math.PI * centre * Math.cos(Math.atan(r * Math.tan(EDGE)))) ** 2;
        const stops = Array.from({ length: 181 }, (_, n) => { const v = light(n / 180); return `<stop offset="${(n / 180).toFixed(4)}" stop-color="rgb(${Math.round(255 * v)},${Math.round(150 * v)},${Math.round(40 * v)})"/>`; }).join('');
        lab.querySelector('[data-plot=screen]').innerHTML = `<radialGradient id="mpMichelsonRings">${stops}</radialGradient><circle cx="210" cy="136" r="130" fill="url(#mpMichelsonRings)"/><path class="ax" d="M210 282H340M210 276V288M340 276V288"/>${word(202, 288, '0°', 'text-anchor="end"')}${word(348, 288, '30°')}`;
        const lines = [], dots = [];
        for (let m = Math.max(0, top - 7); m <= top; m += 1) {
          lines.push(`<path class="dash" d="M46 ${ty(m)}H282"/>${word(38, ty(m) + 5, m, 'text-anchor="end"')}`);
          if (k && m <= centre && m >= centre * Math.cos(EDGE)) dots.push(point(tx(Math.acos(Math.min(1, m / centre))), ty(m)));
        }
        const rings = dots.length - (k && k % 6 === 0 ? 1 : 0);
        lab.querySelector('[data-plot=order]').innerHTML = `${lines.join('')}<path class="ax" d="M46 14V262H290"/>${label(54, 18, 'p')}${word(46, 284, '0°', 'text-anchor="middle"')}${word(276, 284, '30°', 'text-anchor="middle"')}${label(160, 286, 'i')}<path class="curve" d="${curve(60, q => [tx(EDGE * q), ty(centre * Math.cos(EDGE * q))])}"/>${dots.join('')}`;
        if (!k) return 'e = 0 · contact optique · écran uniforme';
        const state = k % 6 === 0 ? ' (brillant)' : k % 6 === 3 ? ' (sombre)' : '';
        return `e = ${fr(k / 20)} µm · p au centre = ${fr(Number(centre.toFixed(2)))}${state} · ${rings} ${rings > 1 ? 'anneaux brillants' : 'anneau brillant'}`;
      });
    },
    /* Uniformly charged cylinder seen end-on: a small box at distance r (0.4 a deep). Flux in and out in % of the outer flux, then E(r) and div E(r). */
    mpGaussLocal(lab) {
      const X0 = 60, Y0 = 150, S = 100, HALF = 16, field = r => r < 1 ? r : 1 / r, gx = r => 34 + r * 88, ey = e => 124 - e * 84, dy = d => 262 - d * 72;
      const at = (r, angle) => [X0 + S * r * Math.cos(angle * Math.PI / 180), Y0 - S * r * Math.sin(angle * Math.PI / 180)], spot = (r, angle) => at(r, angle).map(v => v.toFixed(1)).join(' ');
      let plus = '';
      for (let i = -1; i <= 3; i++) for (let j = -3; j <= 3; j++) if (Math.hypot(i, j) < 3.2 && (j || i > 0)) plus += `M${X0 + i * 27 - 4} ${Y0 + j * 27}h8m-4 -4v8`;
      slide(lab, value => {
        const near = (value - 2) / 10, far = (value + 2) / 10, r = value / 10, share = tenths => Math.min(tenths, 10) ** 2;
        const flow = (edge, colour) => [-10, 0, 10].map(angle => {
          const size = field(edge) * .36;
          return size < .13 ? '' : arrow(...at(edge, angle), ...at(edge + size, angle), colour, 2.6);
        }).join('');
        lab.querySelector('[data-plot=carte]').innerHTML = `<circle cx="${X0}" cy="${Y0}" r="${S}" style="fill:#EEF1F6;stroke:#9AA6BA;stroke-width:1.6"/><path d="${plus}" style="fill:none;stroke:#7F8DA6;stroke-width:1.6"/><path class="dash" d="M${X0} ${Y0}H412"/>
          <path d="M${spot(near, -HALF)}L${spot(far, -HALF)}A${S * far} ${S * far} 0 0 0 ${spot(far, HALF)}L${spot(near, HALF)}A${S * near} ${S * near} 0 0 1 ${spot(near, -HALF)}Z" style="fill:#fff;fill-opacity:.8;stroke:#121E35;stroke-width:2.4"/>
          ${flow(near, BLUE)}${flow(far, 'var(--tone)')}<circle cx="${X0}" cy="${Y0}" r="4" fill="#121E35"/>${label(X0 - 24, Y0 + 7, 'O')}${label(128, 66, 'a')}${word(170, 286, 'cylindre chargé : ρ &gt; 0', 'text-anchor="start"')}`;
        const band = (top, bottom) => `<rect x="${gx(near).toFixed(1)}" y="${top}" width="${(gx(far) - gx(near)).toFixed(1)}" height="${bottom - top}" style="fill:var(--tone-bg)"/>`;
        lab.querySelector('[data-plot=courbes]').innerHTML = `${band(34, 124)}${band(176, 262)}<path class="ax" d="M34 18V124H290M34 164V262H290"/><path class="dash" d="M${gx(1)} 34V262"/>
          <path class="curve" d="${curve(120, p => [gx(p * 2.7), ey(field(p * 2.7))])}"/><path class="curve" d="M34 ${dy(1)}H${gx(1)}M${gx(1)} ${dy(0)}H${gx(2.7)}"/>
          ${point(gx(r), ey(field(r)))}${label(12, 32, 'E')}${label(4, 158, `${up('div')} E`)}${label(gx(1) - 5, 282, 'a')}${label(282, 282, 'r')}${label(282, 144, 'r')}`;
        return `r = ${fr(r)} a · entre ${share(value - 2)}, sort ${share(value + 2)}`;
      });
    },
    /* Electron of 1 eV on a barrier of 2 eV: exact density around a barrier of width a, and T(a) on a log scale (thin blue: 3 eV barrier). */
mpTunnel(lab) {
  const wave = V => Math.sqrt(2 * 9.109e-31 * V * 1.6022e-19) / 1.0546e-34 / 1e9, k = wave(1);
  const pass = (a, V) => 1 / (1 + V * V * Math.sinh(wave(V - 1) * a) ** 2 / (4 * (V - 1)));
  slide(lab, step => {
    const a = step / 20, q = wave(1), T = pass(a, 2), ch = Math.cosh(q * a), sh = Math.sinh(q * a);
    const density = x => {
      if (x >= a) return T;
      if (x >= 0) return T * (Math.cosh(q * (x - a)) ** 2 + (k / q * Math.sinh(q * (x - a))) ** 2);
      const C = Math.cos(k * x), S = Math.sin(k * x);
      return T * ((ch * C - q / k * sh * S) ** 2 + (-k / q * sh * C + ch * S) ** 2);
    };
    const tx = x => 206 + x * 104, ty = d => 238 - d * 48, sx = v => 56 + v * 220, sy = t => 30 + -Math.log10(t) * 35;
    lab.querySelector('[data-plot=density]').innerHTML = `<rect x="206" y="40" width="${(a * 104).toFixed(1)}" height="198" fill="${BLUE}" opacity=".16"/><path class="ax" d="M20 238H410"/>${label(18, 28, '|φ|²')}<path class="curve" d="${curve(400, p => { const x = -1.78 + 3.7 * p; return [tx(x), ty(density(x))]; })}"/>${a ? word(tx(a / 2), 28, 'barrière', 'text-anchor="middle"') : ''}${word(100, 264, 'les électrons arrivent', 'text-anchor="middle"')}${word(330, 264, 'ils sont passés', 'text-anchor="middle"')}`;
    lab.querySelector('[data-plot=chance]').innerHTML = `<path class="ax" d="M56 16V246H292"/>${label(66, 24, 'T')}${['1', '10⁻²', '10⁻⁴', '10⁻⁶'].map((t, i) => word(50, sy(10 ** (-2 * i)) + 5, t, 'text-anchor="end"')).join('')}${[0, .5, 1].map(v => word(sx(v), 268, fr(v), 'text-anchor="middle"')).join('')}${word(288, 292, 'a en nm', 'text-anchor="end"')}<path class="curve is-thin" style="stroke:${BLUE}" d="${curve(100, p => [sx(p), sy(pass(p, 3))])}"/><path class="curve" d="${curve(100, p => [sx(p), sy(pass(p, 2))])}"/>${word(226, 96, '2 eV')}${word(120, 176, '3 eV')}${point(sx(a), sy(T))}`;
    return `a = ${fr(a)} nm · T = ${fr(Number((100 * T).toPrecision(2)))} %`;
  });
},
    /* One endomorphism of the plane, u of matrix (3 1; 2 2), read in the basis (1, t), (0, 1): the matrix moves, the trace stays 5. */
    mpMatBase(lab) {
      const S = 28, px = x => 150 + S * x, py = y => 200 - S * y;
      const text = (x, y, body, colour = '#121E35', more = '') => `<text class="it" x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-size="19" style="fill:${colour}" paint-order="stroke" stroke="#fff" stroke-width="6" ${more}>${body}</text>`;
      const name = n => `e′${low(up(n))}`;
      slide(lab, k => {
        const t = k / 2, a = 3 + t, c = (2 + t) * (1 - t), d = 2 - t, stay = c === 0;
        const far = Math.min(280 / S, Math.abs(t) > 0 ? (t > 0 ? 185 : 85) / S / Math.abs(t) : 99, 255 / S), back = Math.max(-140 / S, Math.abs(t) > 0 ? -(t > 0 ? 85 : 185) / S / Math.abs(t) : -99);
        const gap = stay ? '' : `<path class="dash" style="stroke:var(--tone)" d="M${px(0)} ${py(0)}L${px(a).toFixed(1)} ${py(a * t).toFixed(1)}"/><path style="fill:none;stroke:var(--tone);stroke-width:4;stroke-dasharray:3 5" d="M${px(a).toFixed(1)} ${py(a * t).toFixed(1)}V${py(a * t + c).toFixed(1)}"/>`;
        lab.querySelector('[data-plot=plane]').innerHTML = `<path class="ax" style="stroke:#D5DCE7" d="M10 ${py(0)}H410M${px(0)} 290V10"/><path class="ax" d="M${px(back).toFixed(1)} ${py(back * t).toFixed(1)}L${px(far).toFixed(1)} ${py(far * t).toFixed(1)}"/>${gap}${arrow(px(0), py(0), px(a), py(a * t + c), WARM, 5)}${arrow(px(0), py(0), px(0), py(1))}${arrow(px(0), py(0), px(1), py(t))}
          ${text(px(0) - 34, py(1) + 4, name(2), 'var(--tone)')}${text(px(1) - (t < -2 ? 60 : t < -1 ? 42 : t > 0 ? -12 : 4), py(t) + (t < -1 ? 0 : 25), name(1), 'var(--tone)')}${text(px(a) + 12, py(a * t + c) + (t === -2 ? 16 : 4), `u(${name(1)}<tspan dx="5" dy="-5">)</tspan>`, WARM)}`;
        const cell = (x, y, value, colour) => `<text x="${x}" y="${y}" font-size="26" text-anchor="middle" style="fill:${colour}">${fr(value)}</text>`;
        lab.querySelector('[data-plot=matrix]').innerHTML = `<rect x="46" y="62" width="84" height="54" rx="9" style="fill:var(--tone);fill-opacity:.14"/><rect x="170" y="132" width="84" height="54" rx="9" style="fill:var(--tone);fill-opacity:.14"/><rect x="46" y="132" width="84" height="54" rx="9" style="fill:${WARM};fill-opacity:${stay ? .28 : .1}"/><path class="w" d="M40 52H30V196H40M260 52H270V196H260"/>
          ${cell(88, 98, a, 'var(--tone)')}${cell(212, 98, 1, '#121E35')}${cell(88, 168, c, WARM)}${cell(212, 168, d, 'var(--tone)')}
          <text x="150" y="246" font-size="20" text-anchor="middle" style="fill:var(--tone)">trace : ${fr(a)} + ${fr(d)} = ${fr(a + d)}</text>`;
        return `t = ${fr(t)} · coin ${fr(c)} · trace ${fr(a + d)}`;
      });
    },
    /* A wheel whose centre goes at 5 m/s, for a chosen Rω: velocities of four rim points and of the contact point, and the path of one rim point (loop, cusp or wave at the ground). */
    mpSolideRoue(lab) {
      const V = 5, R = 78, X = 196, Y = 142, GROUND = Y + R, SCALE = 13;
      slide(lab, spin => {
        const slip = V - spin, ratio = spin / V;
        const speed = (px, py) => { // velocity (to the right, upwards) of the rim point (px, py), in units of R: centre + clockwise rotation
          const vx = V + spin * py, vy = -spin * px;
          return Math.hypot(vx, vy) < .01 ? '' : arrow(X + px * R, Y - py * R, X + px * R + vx * SCALE, Y - py * R - vy * SCALE, BLUE, 2.6);
        };
        const spokes = [0, 45, 90, 135].map(a => { const c = R * Math.cos(a * Math.PI / 180), s = R * Math.sin(a * Math.PI / 180); return `<path class="ax" style="stroke:#D5DCE7" d="M${(X - c).toFixed(1)} ${(Y - s).toFixed(1)}L${(X + c).toFixed(1)} ${(Y + s).toFixed(1)}"/>`; }).join('');
        lab.querySelector('[data-plot=wheel]').innerHTML = `${spokes}<circle class="w" cx="${X}" cy="${Y}" r="${R}"/><path class="w" d="M20 ${GROUND}H404"/>${speed(0, 1)}${speed(1, 0)}${speed(-1, 0)}${arrow(X, Y, X + V * SCALE, Y, '#121E35', 2.6)}<circle cx="${X}" cy="${Y}" r="5" fill="#121E35"/>${label(X - 22, Y + 6, 'C', 20)}
          ${slip ? arrow(X, GROUND, X + slip * SCALE, GROUND, 'var(--tone)', 4) : ''}${point(X, GROUND)}${label(X - 5, GROUND + 28, 'I', 20)}${word(X - 16, GROUND + 28, slip ? 'vitesse de glissement' : 'vitesse nulle', 'font-weight="700" text-anchor="end"')}`;
        const px = s => 22 + s * 20.5, py = h => 214 - h * 44, at = p => { const s = 12 * p; return [px(s - Math.sin(ratio * s)), py(1 - Math.cos(ratio * s))]; };
        lab.querySelector('[data-plot=path]').innerHTML = `<path class="w" d="M12 214H292"/><path class="dash" d="M12 ${py(2)}H292"/><path class="curve is-thin" d="${curve(500, at)}"/>${point(...at(0))}`;
        return `Rω = ${fr(spin)} m/s · ${slip ? `glissement ${slip > 0 ? '+' : '−'}${Math.abs(slip)} m/s` : 'roulement sans glissement'}`;
      });
    },
    /* One wave train of N periods (600 nm, so 2 fs each) and its spectrum sinc² centred on 500 THz: long train, narrow spectrum. */
    mpTrainOndes(lab) {
      slide(lab, n => {
        const time = 2 * n, width = 1000 / time, tx = t => 210 + t * 5.8, sx = f => 30 + (f - 300) * .65, sy = i => 236 - i * 190, sinc = u => Math.abs(u) < 1e-6 ? 1 : Math.sin(Math.PI * u) / (Math.PI * u);
        const start = tx(-n), end = tx(n), left = sx(500 - width / 2), right = sx(500 + width / 2), level = sy(sinc(.5) ** 2);
        const tick = (x, y, turn) => `<path d="M-5 8L0 0L5 8" transform="translate(${x.toFixed(1)} ${y}) rotate(${turn})" style="fill:none;stroke:${BLUE};stroke-width:2.4"/>`;
        lab.querySelector('[data-plot=train]').innerHTML = `<path class="ax" d="M12 130H408"/>${label(14, 34, 's')}<path class="curve is-thin" d="${curve(1200, p => { const t = -34 + 68 * p; return [tx(t), 130 - (Math.abs(t) < n ? 72 * Math.sin(Math.PI * (t + n)) : 0)]; })}"/><path class="dash" d="M${start.toFixed(1)} 50V232M${end.toFixed(1)} 50V232"/><path d="M${start.toFixed(1)} 226H${end.toFixed(1)}" style="fill:none;stroke:${BLUE};stroke-width:2.4"/>${tick(start, 226, -90)}${tick(end, 226, 90)}${label(200, 254, `τ${low('c')}`)}${word(406, 116, 't', 'text-anchor="end"')}${word(210, 290, `${n} oscillations`, 'text-anchor="middle"')}`;
        lab.querySelector('[data-plot=spectre]').innerHTML = `<path class="ax" d="M24 236H294"/>${[400, 500, 600].map(f => `<path class="ax" d="M${sx(f)} 236V242"/>${word(sx(f), 260, f, 'text-anchor="middle"')}`).join('')}${word(292, 290, 'f en THz', 'text-anchor="end"')}<path class="curve" d="${curve(500, p => { const f = 300 + 400 * p; return [sx(f), sy(sinc((f - 500) / width) ** 2)]; })}"/><path d="M${left.toFixed(1)} ${level.toFixed(1)}H${right.toFixed(1)}" style="fill:none;stroke:${BLUE};stroke-width:4"/>${label((right + 10).toFixed(1), (level + 5).toFixed(1), 'Δf')}`;
        return `τc = ${time} fs · Δf = ${Math.round(width)} THz · Δλ = ${Math.round(600 / n)} nm`;
      });
    },
/* Free particle: a Gaussian band of plane waves (centre 10 nm-1, standard deviation dk) gives a packet of standard deviation dx = 1/(2 dk). */
mpLibrePaquet(lab) {
  slide(lab, tenths => {
    const dk = tenths / 10, dx = dk ? 1 / (2 * dk) : Infinity, k0 = 10, tx = x => 216 + x * 32, kx = k => 24 + k * 12.4;
    const shape = x => dk ? Math.exp(-x * x / (4 * dx * dx)) : 1, wave = p => { const x = -5.8 + 11.6 * p; return [tx(x), 84 - 56 * shape(x) * Math.cos(k0 * x)]; }, chance = p => { const x = -5.8 + 11.6 * p; return [tx(x), 262 - 78 * shape(x) ** 2]; };
    const a = tx(-Math.min(dx, 5.8)), b = tx(Math.min(dx, 5.8));
    lab.querySelector('[data-plot=space]').innerHTML = `<path class="ax" d="M24 84H408M24 262H408"/><path d="${curve(900, wave)}" style="fill:none;stroke:${BLUE};stroke-width:1.8"/><path d="${curve(240, chance)}L${tx(5.8).toFixed(1)} 262L${tx(-5.8).toFixed(1)} 262Z" style="fill:var(--tone);opacity:.14;stroke:none"/><path class="curve" d="${curve(240, chance)}"/>${label(26, 22, 'Re Ψ')}${label(26, 176, '|Ψ|²')}${dk && dx < 5.8 ? `<path class="dash" d="M${a.toFixed(1)} 262V206M${b.toFixed(1)} 262V206"/>` : ''}${[-4, -2, 0, 2, 4].map(x => word(tx(x), 282, fr(x), 'text-anchor="middle"')).join('')}${word(410, 180, 'x en nm', 'text-anchor="end"')}`;
    lab.querySelector('[data-plot=band]').innerHTML = `<path class="ax" d="M20 236H290"/>${dk ? `<path d="${curve(240, p => [kx(21 * p), 236 - 180 * Math.exp(-((21 * p - k0) ** 2) / (2 * dk * dk))])}" class="curve"/><path class="dash" d="M${kx(k0 - dk).toFixed(1)} 236V126M${kx(k0 + dk).toFixed(1)} 236V126"/>` : `<path class="curve" d="M${kx(k0)} 236V56"/>`}${[0, 5, 10, 15, 20].map(k => word(kx(k), 258, k, 'text-anchor="middle"')).join('')}${word(290, 282, 'k en nm⁻¹', 'text-anchor="end"')}`;
    if (!dk) return 'Δk = 0 · Δx infini';
    const seen = Number(dx.toFixed(2)), sign = Math.abs(seen - dx) < 1e-9 ? '=' : '≈';
    return `Δk = ${fr(dk)} nm⁻¹ · Δx ${sign} ${fr(seen)} nm`;
  });
},
    /* A = (X+1)(X−1)²(X−2) stays, B = (X−t)²(X−t−1) slides: the roots they share, with the smallest multiplicity, make the gcd. */
    mpPolyPgcd(lab) {
      const ROOTS = [-3, -2, -1, 0, 1, 2, 3, 4], A = r => ({ [-1]: 1, 1: 2, 2: 1 })[r] || 0;
      const tx = x => 210 + (x - .5) * 48, ty = y => 136 - y * 22, factor = (r, m) => `${r ? `(X ${r < 0 ? '+' : '−'} ${Math.abs(r)})` : 'X'}${m > 1 ? '²' : ''}`;
      slide(lab, t => {
        const B = r => r === t ? 2 : r === t + 1 ? 1 : 0, both = r => Math.min(A(r), B(r)), shared = ROOTS.filter(both);
        const degree = shared.reduce((sum, r) => sum + both(r), 0);
        const line = (f, colour) => `<path class="curve" clip-path="url(#mpPolyPgcdClip)" style="stroke:${colour}" d="${curve(420, p => { const x = -3.6 + p * 8.2; return [tx(x), Math.max(-900, Math.min(1200, ty(f(x))))]; })}"/>`;
        lab.querySelector('[data-plot=curves]').innerHTML = `<defs><clipPath id="mpPolyPgcdClip"><rect x="8" y="8" width="404" height="252"/></clipPath></defs><path class="ax" d="M8 136H412"/>
          ${shared.map(r => `<path class="dash" d="M${tx(r)} 136V264"/>`).join('')}${line(x => (x + 1) * (x - 1) ** 2 * (x - 2), 'var(--tone)')}${line(x => (x - t) ** 2 * (x - t - 1), WARM)}
          ${shared.map(r => `<circle cx="${tx(r)}" cy="136" r="9" style="fill:#fff;stroke:#121E35;stroke-width:3"/>`).join('')}${ROOTS.map(r => word(tx(r), 284, fr(r), `text-anchor="middle"${both(r) ? ' font-weight="700"' : ''}`)).join('')}`;
        const cx = r => 24 + (r + 3) * 36, box = (x, floor, colour, full) => `<rect x="${x}" y="${246 - floor * 62}" width="15" height="58" rx="4" style="fill:${full ? colour : '#fff'};stroke:${colour};stroke-width:2"/>`;
        const pile = (r, count, x, colour) => Array.from({ length: count }, (_, i) => box(x, i + 1, colour, i < both(r))).join('');
        lab.querySelector('[data-plot=piles]').innerHTML = `${word(150, 34, `pgcd : degré ${degree}`, 'text-anchor="middle"')}${word(150, 62, `ppcm : degré ${7 - degree}`, 'text-anchor="middle"')}<path class="ax" d="M6 246H294"/>
          ${ROOTS.map(r => pile(r, A(r), cx(r) - 17, 'var(--tone)') + pile(r, B(r), cx(r) + 2, WARM) + word(cx(r), 270, fr(r), `text-anchor="middle"${both(r) ? ' font-weight="700"' : ''}`)).join('')}`;
        const names = shared.map(r => factor(r, both(r))).join('');
        return `t = ${fr(t)} · pgcd = ${shared.length === 1 && degree === 1 ? names.replace(/[()]/g, '') : names || '1'}`;
      });
    },
    /* Wave packet in a plasma at 1.25 times the plasma pulsation: v_phase = 5c/3 and v_group = 3c/5. In a period a crest moves by one wavelength, the envelope by 0.36. */
    mpPaquetPlasma(lab) {
      const RATIO = .36, CREST = 1.24, MIDDLE = 3.8, tx = x => 24 + x * 36, ty = s => 142 - s * 84;
      const sx = t => 46 + t * 28, sy = x => 246 - x * 21;
      slide(lab, quarters => {
        const t = quarters / 4, crest = CREST + t, middle = MIDDLE + RATIO * t, hull = x => Math.exp(-((x - middle) ** 2) / 4.5);
        const edge = sign => `<path class="dash" d="${curve(100, p => [tx(10.6 * p), ty(sign * hull(10.6 * p))])}"/>`;
        lab.querySelector('[data-plot=packet]').innerHTML = `<path class="ax" d="M24 142H410"/>${edge(1)}${edge(-1)}<path class="curve is-thin" d="${curve(420, p => { const x = 10.6 * p; return [tx(x), ty(hull(x) * Math.cos(2 * Math.PI * (x - crest)))]; })}"/><path d="M${tx(middle).toFixed(1)} 34V52" style="fill:none;stroke:var(--tone);stroke-width:4"/>${word(tx(middle), 26, 'centre du paquet', 'text-anchor="middle" font-weight="700"')}<path d="M${tx(crest).toFixed(1)} ${ty(hull(crest)).toFixed(1)}V240" style="fill:none;stroke:${BLUE};stroke-width:2"/><circle cx="${tx(crest).toFixed(1)}" cy="${ty(hull(crest)).toFixed(1)}" r="7" fill="${BLUE}"/>${word(tx(crest), 260, 'une crête', `text-anchor="middle" font-weight="700" fill="${BLUE}"`)}${label(398, 166, 'x')}`;
        const line = (from, speed, colour) => `<path d="M${sx(0)} ${sy(from).toFixed(1)}L${sx(8)} ${sy(from + 8 * speed).toFixed(1)}" style="fill:none;stroke:${colour};stroke-width:3"/>`;
        lab.querySelector('[data-plot=track]').innerHTML = `<path class="ax" d="M46 16V246H290"/>${label(18, 28, 'x')}${[4, 8].map(v => word(sx(v), 270, `${v} T`, 'text-anchor="middle"') + word(38, sy(v) + 5, `${v} λ`, 'text-anchor="end"')).join('')}<path class="dash" d="M${sx(t).toFixed(1)} 246V20"/>${line(CREST, 1, BLUE)}${line(MIDDLE, RATIO, 'var(--tone)')}${word(196, 48, 'crête', `text-anchor="end" font-weight="700" fill="${BLUE}"`)}${word(262, 154, 'centre', 'text-anchor="end" font-weight="700"')}${point(sx(t), sy(middle))}<circle cx="${sx(t).toFixed(1)}" cy="${sy(crest).toFixed(1)}" r="7" fill="${BLUE}"/>`;
        return `t = ${fr(t)} T · crête : ${fr(t)} λ · paquet : ${fr(Number((RATIO * t).toFixed(2)))} λ`;
      });
    },
/* Oscillating dipole: turn around it and compare the field (sin θ) and the power (sin² θ) received at a fixed distance. */
mpIndicatriceDipole(lab) {
  slide(lab, deg => {
    const t = deg * Math.PI / 180, s = Math.sin(t), X = 210, Y = 150, R = 118, far = 132, mx = X + far * s, my = Y - far * Math.cos(t), half = 40 * s;
    const lobe = side => curve(90, p => { const a = Math.PI * p, r = R * Math.sin(a) ** 2; return [X + side * r * Math.sin(a), Y - r * Math.cos(a)]; });
    const sx = d => 44 + d * 1.34, sy = v => 236 - v * 196;
    lab.querySelector('[data-plot=lobe]').innerHTML = `<circle cx="${X}" cy="${Y}" r="${far}" style="fill:none;stroke:#C9D1DE;stroke-width:1.6;stroke-dasharray:5 5"/><path class="dash" d="M${X} 10V290"/><path class="curve" d="${lobe(1)}"/><path class="curve" d="${lobe(-1)}"/><path class="w" d="M${X} ${Y}L${mx.toFixed(1)} ${my.toFixed(1)}"/>${arrow(X, Y + 22, X, Y - 22, '#121E35', 4)}${label(X - 26, Y + 8, 'p')}${half > 1 ? `<path d="M${(mx - half * Math.cos(t)).toFixed(1)} ${(my - half * s).toFixed(1)}L${(mx + half * Math.cos(t)).toFixed(1)} ${(my + half * s).toFixed(1)}" style="fill:none;stroke:${BLUE};stroke-width:4"/>` : ''}<circle cx="${mx.toFixed(1)}" cy="${my.toFixed(1)}" r="5" fill="#121E35"/>${label(mx + 12, my + (deg > 90 ? 22 : -4), 'M')}${point(X + R * s ** 3, Y - R * s * s * Math.cos(t))}<path d="M12 24H36" style="fill:none;stroke:${BLUE};stroke-width:4"/>${word(42, 29, 'champ E')}`;
    lab.querySelector('[data-plot=level]').innerHTML = `<path class="ax" d="M44 20V236H292"/>${word(36, sy(1) + 5, '1', 'text-anchor="end"')}${word(36, 241, '0', 'text-anchor="end"')}<path class="dash" d="M44 ${sy(1)}H286M${sx(deg).toFixed(1)} 236V${sy(s).toFixed(1)}"/><path d="${curve(90, p => [sx(180 * p), sy(Math.sin(Math.PI * p))])}" style="fill:none;stroke:${BLUE};stroke-width:2.4"/><path class="curve" d="${curve(90, p => [sx(180 * p), sy(Math.sin(Math.PI * p) ** 2)])}"/>${[0, 90, 180].map(d => word(sx(d), 258, d + '°', 'text-anchor="middle"')).join('')}${word(288, 284, 'angle θ', 'text-anchor="end"')}<circle cx="${sx(deg).toFixed(1)}" cy="${sy(s).toFixed(1)}" r="6" fill="${BLUE}"/>${point(sx(deg), sy(s * s))}`;
    return `θ = ${deg}° · champ ${Math.round(100 * s)} % · puissance ${Math.round(100 * s * s)} %`;
  });
},
/* Black body: the spectrum for a chosen temperature (peak on the Wien locus) and the total flux (Stefan). */
mpCorpsNoir(lab) {
  const C = 14387.77, W = 2897.8, shape = (l, T) => 1 / (l ** 5 * (Math.exp(C / (l * T)) - 1)), top = shape(W / 6000, 6000);
  const tx = l => 34 + l * 146, ty = v => 250 - 200 * v / top, sx = T => 44 + T * .038, flux = T => 5.67e-14 * T ** 4, sy = f => 250 - f * 2.8;
  slide(lab, T => {
    const peak = W / T, line = curve(240, p => { const l = .12 + 2.38 * p; return [tx(l), ty(shape(l, T))]; });
    lab.querySelector('[data-plot=spectrum]').innerHTML = `<rect x="${tx(.4)}" y="30" width="${(tx(.8) - tx(.4)).toFixed(1)}" height="220" fill="#EEF1F6"/><path d="${line}L${tx(2.5)} 250L${tx(.12).toFixed(1)} 250Z" style="fill:var(--tone);opacity:.14"/><path class="ax" d="M34 16V250H412"/><path class="dash" d="${curve(60, p => { const t = 3200 + 2800 * p; return [tx(W / t), ty(shape(W / t, t))]; })}"/><path class="curve" d="${line}"/><path class="dash" d="M${tx(peak).toFixed(1)} 250V${ty(shape(peak, T)).toFixed(1)}"/>${point(tx(peak), ty(shape(peak, T)))}${label(8, 28, `φ${low('λ')}`)}${[.5, 1, 1.5, 2].map(l => word(tx(l), 270, fr(l), 'text-anchor="middle"')).join('')}${word(408, 294, 'λ en µm', 'text-anchor="end"')}`;
    lab.querySelector('[data-plot=total]').innerHTML = `<path class="ax" d="M44 16V250H290"/>${label(10, 28, 'φ')}${[20, 40, 60].map(f => word(36, sy(f) + 5, f, 'text-anchor="end"')).join('')}${[2000, 4000, 6000].map(t => word(sx(t), 270, t, 'text-anchor="middle"')).join('')}${word(54, 24, 'en MW/m²')}${word(288, 294, 'T en K', 'text-anchor="end"')}<path class="dash" d="M${sx(T).toFixed(1)} 250V${sy(flux(T)).toFixed(1)}H44"/><path class="curve" d="${curve(100, p => [sx(6000 * p), sy(flux(6000 * p))])}"/>${point(sx(T), sy(flux(T)))}`;
    return `T = ${T} K · λm = ${fr(peak.toFixed(2))} µm · φ = ${fr(flux(T).toFixed(1))} MW/m²`;
  });
},
    /* u - 2 id in a basis cut into a nilpotent 4×4 block and an invertible 2×2 block: its powers, next to the growth of dim Ker (u - 2 id)^k. */
    mpReducNoyaux(lab) {
      const BASE = [[0, 1, 0, 1, 0, 0], [0, 0, 0, 1, 0, 0], [0, 0, 0, 1, 0, 0], [0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 1, 1], [0, 0, 0, 0, 0, 1]], LAST = 5;
      const times = (a, b) => a.map(row => row.map((_, j) => row.reduce((sum, value, i) => sum + value * b[i][j], 0)));
      const powers = [BASE.map((row, i) => row.map((_, j) => i === j ? 1 : 0))];
      while (powers.length <= LAST) powers.push(times(powers[powers.length - 1], BASE));
      /* 6 minus the rank, by elimination. */
      const kernel = source => {
        const m = source.map(row => [...row]);
        let rank = 0;
        for (let j = 0; j < 6; j++) {
          const p = m.findIndex((row, i) => i >= rank && Math.abs(row[j]) > 1e-9);
          if (p < 0) continue;
          [m[p], m[rank]] = [m[rank], m[p]];
          for (let i = rank + 1; i < 6; i++) { const f = m[i][j] / m[rank][j]; m[i] = m[i].map((value, c) => value - f * m[rank][c]); }
          rank++;
        }
        return 6 - rank;
      };
      const dims = powers.map(kernel), full = dims[LAST], bx = k => 58 + k * 58, by = d => 252 - d * 46;
      const says = ['noyau nul', 'le sous-espace propre', 'le noyau grandit', 'tout le sous-espace caractéristique', 'plus rien ne bouge', 'plus rien ne bouge'];
      slide(lab, k => {
        lab.querySelector('[data-plot=stairs]').innerHTML = `<path class="ax" d="M36 252H412M36 252V24"/><path class="dash" style="stroke:${WARM}" d="M36 ${by(full)}H412"/>
          <g style="fill:${WARM}">${word(44, by(full) - 28, 'multiplicité de 2 dans χ : 4')}</g>
          ${dims.map((real, i) => [i <= k ? real : 0, i]).map(([d, i]) => `<rect x="${bx(i) - 20}" y="${by(d)}" width="40" height="${252 - by(d)}" style="fill:var(--tone);fill-opacity:${i === k ? .75 : .3}"/><text x="${bx(i)}" y="${by(d) - 7}" font-size="19" text-anchor="middle" style="fill:${i <= k ? 'var(--tone)' : '#7F8DA6'};font-weight:${i === k ? 800 : 400}">${i <= k ? d : '?'}</text>${word(bx(i), 274, i, 'text-anchor="middle"')}`).join('')}${label(398, 274, 'k')}`;
        const cells = powers[k].map((row, i) => row.map((value, j) => {
          const first = i < 4 && j < 4, second = i > 3 && j > 3;
          return first || second ? `<text x="${50 + j * 40}" y="${57 + i * 40}" font-size="${value ? 21 : 17}" text-anchor="middle" style="fill:${value ? first ? 'var(--tone)' : WARM : '#7F8DA6'};font-weight:${value ? 800 : 400}">${value}</text>` : '';
        }).join('')).join('');
        lab.querySelector('[data-plot=matrix]').innerHTML = `<rect x="30" y="30" width="160" height="160" style="fill:var(--tone);fill-opacity:.13"/><rect x="190" y="190" width="80" height="80" style="fill:${WARM};fill-opacity:.13"/>
          ${cells}<text x="230" y="120" font-size="30" text-anchor="middle">0</text><text x="110" y="240" font-size="30" text-anchor="middle">0</text>
          <path class="w" d="M34 22H20V278H34M266 22H280V278H266"/>`;
        return `k = ${k} · dimension ${dims[k]} : ${says[k]}`;
      });
    },
    /* One-dimensional cavity (L = 15 cm, f1 = 1 GHz): E is forced to zero on the left metal; it also vanishes on the right one only for n × f1. */
    mpCaviteModes(lab) {
      const tx = p => 50 + 320 * p, ty = v => 136 - 92 * v, sx = f => 36 + f * 54, sy = v => 136 - 92 * v;
      slide(lab, tenths => {
        const f = tenths / 10, whole = tenths % 10 === 0, edge = whole ? 0 : Math.sin(Math.PI * f), colour = whole ? BLUE : WARM;
        const dot = (x, y, r) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${colour}" stroke="#fff" stroke-width="2"/>`;
        const wave = sign => curve(200, p => [tx(p), ty(sign * Math.sin(Math.PI * f * p))]);
        const nodes = Array.from({ length: Math.floor(f) + 1 }, (_, k) => k / f).filter(p => p < .999).map(p => `<circle cx="${tx(p).toFixed(1)}" cy="136" r="5" fill="#121E35"/>`).join('');
        lab.querySelector('[data-plot=wave]').innerHTML = `<rect x="22" y="30" width="28" height="212" fill="#D5DCE7"/><rect x="370" y="30" width="28" height="212" fill="#D5DCE7"/><path class="ax" d="M50 136H370"/><path class="dash" d="${wave(-1)}"/><path class="curve" d="${wave(1)}"/><path class="w" d="M50 30V242M370 30V242"/>${nodes}${dot(370, ty(edge), 8)}${word(50, 266, 'x = 0', 'text-anchor="middle"')}${word(370, 266, 'x = L', 'text-anchor="middle"')}${word(210, 290, whole ? 'E est nul sur les deux métaux' : 'E n’est pas nul à droite : impossible', 'text-anchor="middle"')}`;
        lab.querySelector('[data-plot=edge]').innerHTML = `<path class="ax" d="M36 242V30M36 136H292"/><path class="curve" d="${curve(200, p => [sx(4.6 * p), sy(Math.sin(Math.PI * 4.6 * p))])}"/>${[1, 2, 3, 4].map(n => `<circle cx="${sx(n)}" cy="136" r="5" fill="${BLUE}"/>${word(sx(n), 266, String(n), 'text-anchor="middle"')}<path class="dash" d="M${sx(n)} 144V248"/>`).join('')}${dot(sx(f), sy(edge), 8)}${word(292, 290, 'f en GHz', 'text-anchor="end"')}${word(46, 28, 'E en x = L')}`;
        return `f = ${fr(f)} GHz · ${whole ? `mode ${f} : L = ${f} × λ/2` : 'interdit entre deux métaux'}`;
      });
    },
/* Congruence modulo n: the integers 0 to 23 in rows of n (one column = one class), next to the table of the relation. */
mpRelCongruence(lab) {
  const text = (x, y, value, colour) => `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-size="16" text-anchor="middle" style="fill:${colour}">${value}</text>`, INK = '#121E35';
  slide(lab, n => {
    const rest = 7 % n, wide = Math.min(56, 400 / n), rows = Math.ceil(24 / n), high = Math.min(40, 284 / rows), left = 210 - wide * n / 2, top = 150 - high * rows / 2;
    let columns = '', table = '';
    for (let r = 0; r < n; r++) columns += `<rect x="${(left + r * wide + 2).toFixed(1)}" y="${top.toFixed(1)}" width="${(wide - 4).toFixed(1)}" height="${(high * rows).toFixed(1)}" rx="8" style="fill:${r === rest ? WARM : 'var(--tone)'};fill-opacity:${r === rest ? 1 : .12}"/>`;
    for (let k = 0; k < 24; k++) columns += text(left + (k % n + .5) * wide, top + (Math.floor(k / n) + .5) * high + 6, k, k % n === rest ? '#fff' : INK);
    lab.querySelector('[data-plot=columns]').innerHTML = columns;
    for (let a = 0; a < 12; a++) {
      table += text(29, 62 + a * 20.6, a, a === 7 ? WARM : INK) + text(52.3 + a * 20.6, 40, a, INK);
      for (let b = 0; b < 12; b++) if ((a - b) % n === 0) table += `<rect x="${(43 + b * 20.6).toFixed(1)}" y="${(47 + a * 20.6).toFixed(1)}" width="18.6" height="18.6" rx="4" style="fill:${a === 7 ? WARM : 'var(--tone)'}"/>`;
    }
    const lines = Array.from({ length: 13 }, (_, k) => `M42 ${(46 + k * 20.6).toFixed(1)}H289.2M${(42 + k * 20.6).toFixed(1)} 46V293.2`).join('');
    lab.querySelector('[data-plot=table]').innerHTML = `${table}<path class="ax" style="stroke:#C3CDDC;stroke-width:1" d="${lines}"/>${label(4, 175, 'a')}${label(161, 20, 'b')}`;
    return `n = ${n} · ${n} classes · 7 ≡ ${rest} [${n}]`;
  });
},
    /* Neumann series of tR, R the rotation of angle π/3: the vectors tⁿRⁿx end to end, and the length of the path. */
    mpNeumann(lab) {
      const VALUES = [.2, .4, .5, .6, .7, .8, .9, 1, 1.1, 1.2], tx = x => 160 + x * 100, ty = y => 256 - y * 100, nx = n => 40 + n * 17, ly = l => 262 - l * 22;
      slide(lab, index => {
        const t = VALUES[index], meets = t < 1, inside = (x, y) => tx(x) > 8 && tx(x) < 412 && ty(y) > 8 && ty(y) < 292;
        let x = 0, y = 0, path = `M${tx(0)} ${ty(0)}`, heads = '';
        for (let n = 0; n < 60 && inside(x, y); n++) {
          const size = t ** n, a = x + size * Math.cos(n * Math.PI / 3), b = y + size * Math.sin(n * Math.PI / 3);
          path += `L${tx(a).toFixed(1)} ${ty(b).toFixed(1)}`;
          if (n < 6 && size > .15) heads += arrow(tx(x), ty(y), tx(a), ty(b));
          x = a; y = b;
        }
        const d = 1 - t + t * t, end = [(1 - t / 2) / d, t * Math.sqrt(3) / 2 / d];
        lab.querySelector('[data-plot=path]').innerHTML = `<path class="ax" d="M10 256H410M160 290V10"/><path d="${path}" style="fill:none;stroke:var(--tone);stroke-width:2.4;stroke-linejoin:round"/>${heads}${label(204, 280, 'x', 20)}
          ${meets ? `<circle cx="${tx(end[0]).toFixed(1)}" cy="${ty(end[1]).toFixed(1)}" r="7" style="fill:${WARM}"/><text class="it" x="${(tx(end[0]) + 11).toFixed(1)}" y="${(ty(end[1]) - 8).toFixed(1)}" font-size="21" style="fill:${WARM};stroke:#fff;stroke-width:4;paint-order:stroke">S</text>` : ''}`;
        let sum = 0, dots = '';
        for (let n = 0; n < 15; n++) { sum += t ** n; if (sum < 10.6) dots += `<circle cx="${nx(n)}" cy="${ly(sum).toFixed(1)}" r="4.5" style="fill:var(--tone)"/>`; }
        const total = 1 / (1 - t);
        lab.querySelector('[data-plot=length]').innerHTML = `<path class="ax" d="M40 20V262H292"/>${[2, 4, 6, 8, 10].map(v => word(32, ly(v) + 5, v, 'text-anchor="end"')).join('')}${meets ? `<path d="M40 ${ly(total).toFixed(1)}H288" style="fill:none;stroke:${WARM};stroke-width:2;stroke-dasharray:6 5"/>` : ''}${dots}${label(278, 284, 'n')}`;
        return `t = ${fr(t)} · ${meets ? `longueur totale ${fr(Math.round(total * 100) / 100)}` : 'la série diverge'}`;
      });
    },
    /* u(x, y) = (x + 2y, x + 2y): a slides along Im u, and the solutions of u(x) = a are Ker u moved; then a leaves Im u and there is none. */
    mpAffineEquation(lab) {
      const PLACES = [[-3, -3], [-2, -2], [-1, -1], [0, 0], [1, 1], [2, 2], [3, 3], [3, 2], [3, 1], [3, 0], [3, -1]];
      const px = x => 210 + x * 45, py = y => 150 - y * 45, qx = x => 150 + x * 38, qy = y => 150 - y * 38;
      const line = s => `M${px(-4.5)} ${py((s + 4.5) / 2).toFixed(1)}L${px(4.5)} ${py((s - 4.5) / 2).toFixed(1)}`;
      const halo = 'paint-order:stroke;stroke:#fff;stroke-width:5;stroke-linejoin:round';
      const text = (x, y, words, colour, end) => `<text class="it" x="${x}" y="${y}" font-size="18" text-anchor="${end ? 'end' : 'start'}" style="fill:${colour};${halo}">${words}</text>`;
      slide(lab, index => {
        const [a, b] = PLACES[index], solved = a === b, back = a < 0, right = a === 1 ? 320 : 296, zero = low(up('0'));
        const ker = back ? text(330, 196, `${up('Ker')} u`, WARM) : text(330, 236, `${up('Ker')} u`, WARM, true);
        const at = x => py((a - (x - 210) / 45) / 2), name = `x${zero}<tspan dy="-5"> + </tspan>${up('Ker')} u`;
        lab.querySelector('[data-plot=depart]').innerHTML = `<path class="ax" d="M8 150H412M210 292V8"/><path class="w" style="stroke:${WARM};stroke-width:3;stroke-dasharray:${solved ? 'none' : '7 6'}" d="${line(0)}"/>
          ${solved && a ? `<path class="curve" d="${line(a)}"/>${arrow(210, 150, px(a) - Math.sign(a) * 8, 150, '#121E35', 2.4)}${point(px(a), 150)}${back || a === 1 ? text(px(a) + 6, 138, `x${zero}`, '#121E35') : text(px(a) - 8, 174, `x${zero}`, '#121E35', true)}${back ? text(226, Math.round(at(226) + 24), name, 'var(--tone)', true) : text(right, Math.round(at(right) - 10), name, 'var(--tone)')}` : ''}${ker}
          ${solved ? '' : word(404, 34, 'aucune solution', 'text-anchor="end" font-weight="700"')}`;
        lab.querySelector('[data-plot=arrivee]').innerHTML = `<path class="ax" d="M8 150H292M150 292V8"/><path class="w" style="stroke:var(--tone);stroke-width:3" d="M${qx(-3.7)} ${qy(-3.7)}L${qx(3.7)} ${qy(3.7)}"/>${text(74, 268, `${up('Im')} u`, 'var(--tone)')}
          ${solved ? point(qx(a), qy(b)) : `<circle cx="${qx(a)}" cy="${qy(b)}" r="7" style="fill:${WARM}"/>`}${text(qx(a) + 10, qy(b) + (solved ? 20 : -10), 'a', solved ? '#121E35' : WARM)}`;
        return `a = (${fr(a)} ; ${fr(b)}) · ${solved ? a ? 'une droite parallèle' : 'le noyau' : 'aucune solution'}`;
      });
    },
    /* A square wave rebuilt from its first N lines (odd ranks): the slope of its edge is N times that of the fundamental. */
    mpSpectreSynthese(lab) {
      const tx = p => 24 + p * 372, ty = y => 150 - y * 86, lx = n => 34 + n * 8.4;
      slide(lab, count => {
        const ranks = Array.from({ length: 15 }, (_, i) => 2 * i + 1), last = 2 * count - 1;
        const sum = p => ranks.slice(0, count).reduce((total, n) => total + 4 / (Math.PI * n) * Math.sin(4 * Math.PI * n * p), 0);
        lab.querySelector('[data-plot=time]').innerHTML = `<path class="ax" d="M24 20V280M24 150H408"/>${label(4, ty(1) + 6, 'A')}${label(398, 172, 't')}<path class="v" style="stroke:${BLUE};stroke-width:1.6" d="M24 150V${ty(1)}H${tx(.25)}V${ty(-1)}H${tx(.5)}V${ty(1)}H${tx(.75)}V${ty(-1)}H${tx(1)}V150"/><path class="curve is-thin" d="${curve(900, p => [tx(p), ty(sum(p))])}"/>`;
        lab.querySelector('[data-plot=lines]').innerHTML = `<path class="ax" d="M26 30V250H294"/>${word(34, 28, 'amplitude')}${ranks.map(n => `<path class="curve" style="stroke:${n <= last ? 'var(--tone)' : '#B9C3D6'};stroke-width:7;stroke-linecap:butt" d="M${lx(n).toFixed(1)} 250V${(250 - 200 / n).toFixed(1)}"/>`).join('')}${[1, 9, 19, 29].map(n => label(lx(n) - (n > 1 ? 12 : 4), 274, `${n > 1 ? up(n) : ''}f`)).join('')}`;
        return `${count === 1 ? 'Fondamental seul' : `Rangs 1 à ${last}`} · pente du front × ${count}`;
      });
    },
    /* The morphism z → z^k on the twelfth roots of unity: its kernel, the points with the same image as ω, and its image. */
    mpNoyauRacines(lab) {
      const N = 12, gcd = (a, b) => b ? gcd(b, a % b) : a, all = Array.from({ length: N }, (_, x) => x);
      const at = (cx, x, r) => [cx + r * Math.cos(2 * Math.PI * x / N), 150 - r * Math.sin(2 * Math.PI * x / N)];
      const hollow = (x, y) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5" style="fill:#fff;stroke:#7F8DA6;stroke-width:2"/>`;
      const diamond = (x, y) => `<path d="M0 -10L10 0L0 10L-10 0Z" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})" fill="${WARM}"/>`;
      const full = (x, y) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="7" fill="#121E35"/>`;
      const names = cx => all.map(x => {
        const [a, b] = at(cx, x, 130), power = x > 1 ? `<tspan font-size="70%" dy="-6">${up(x)}</tspan>` : '';
        return `<text class="it" x="${a.toFixed(1)}" y="${(b + 6).toFixed(1)}" font-size="18" text-anchor="middle">${x ? `ω${power}` : up(1)}</text>`;
      }).join('');
      const draw = (cx, mark) => `<circle class="ax" cx="${cx}" cy="150" r="104" style="fill:none"/>${all.map(x => mark(x)(...at(cx, x, 104))).join('')}${names(cx)}`;
      slide(lab, k => {
        const d = gcd(N, k);
        lab.querySelector('[data-plot=from]').innerHTML = draw(210, x => x * k % N === 0 ? point : (x - 1) * k % N === 0 ? diamond : hollow);
        lab.querySelector('[data-plot=to]').innerHTML = draw(150, x => x === 0 ? point : x === k % N ? diamond : x % d === 0 ? full : hollow);
        return `k = ${k} · noyau : ${d} · image : ${N / d}${d === 1 ? ' · injectif' : ''}`;
      });
    },
    /* x'' + 0.4x' + 1.04x = 0 (roots -0.2 ± i): x1 starts from (1,0), x2 from (0,1). Their Wronskian e^(-0.4t) is the area of a parallelogram that never goes flat. */
    mpSystWronskien(lab) {
      const one = t => [Math.exp(-.2 * t) * (Math.cos(t) + .2 * Math.sin(t)), -1.04 * Math.exp(-.2 * t) * Math.sin(t)];
      const two = t => [Math.exp(-.2 * t) * Math.sin(t), Math.exp(-.2 * t) * (Math.cos(t) - .2 * Math.sin(t))];
      const area = t => Math.exp(-.4 * t), tx = t => 40 + t * 44, ty = v => 170 - v * 130, px = v => 118 + v * 120, py = v => 150 - v * 120;
      const line = (at, style) => `<path class="curve is-thin" style="${style}" d="${curve(160, p => at(p * 8))}"/>`;
      const dot = (x, y, colour) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="7" fill="${colour}"/>`;
      slide(lab, t => {
        const u = one(t), v = two(t), w = area(t), spot = (a, b) => `${px(a).toFixed(1)} ${py(b).toFixed(1)}`;
        lab.querySelector('[data-plot=time]').innerHTML = `<path class="ax" d="M40 285V16M40 170H412"/><path class="dash" d="M${tx(t).toFixed(1)} 270V30"/>
          ${line(s => [tx(s), ty(one(s)[0])], 'stroke:var(--tone)')}${line(s => [tx(s), ty(two(s)[0])], `stroke:${WARM}`)}${line(s => [tx(s), ty(area(s))], 'stroke:#121E35;stroke-dasharray:3 7')}
          ${dot(tx(t), ty(u[0]), 'var(--tone)')}${dot(tx(t), ty(v[0]), WARM)}${dot(tx(t), ty(w), '#121E35')}
          ${label(170, 262, `x${low(up('1'))}`, 20)}${label(290, 262, `x${low(up('2'))}`, 20)}${label(248, 104, 'W', 20)}${label(402, 192, 't', 20)}${word(28, ty(1) + 6, '1', 'text-anchor="end"')}${word(28, 176, '0', 'text-anchor="end"')}`;
        lab.querySelector('[data-plot=plane]').innerHTML = `<path class="ax" d="M10 150H292M118 288V12"/>
          <path style="fill:var(--tone);fill-opacity:.16;stroke:var(--tone);stroke-width:1.4" d="M${spot(0, 0)}L${spot(...u)}L${spot(u[0] + v[0], u[1] + v[1])}L${spot(...v)}Z"/>
          <path class="dash" d="${curve(160, p => { const s = one(p * 8); return [px(s[0]), py(s[1])]; })}"/><path class="dash" style="stroke:${WARM}" d="${curve(160, p => { const s = two(p * 8); return [px(s[0]), py(s[1])]; })}"/>
          ${arrow(118, 150, px(u[0]), py(u[1]), 'var(--tone)', 4)}${arrow(118, 150, px(v[0]), py(v[1]), WARM, 4)}${label(280, 172, 'x', 20)}${label(92, 24, 'x′', 20)}`;
        return `t = ${fr(t)} · W = ${fr(w.toFixed(2))}`;
      });
    },
    /* Two levels -e and +e: where 100 particles sit, then the mean energy and the heat capacity against kT/e. */
mpDeuxNiveaux(lab) {
  const high = x => 1 / (1 + Math.exp(2 / x)), mean = x => -Math.tanh(1 / x), heat = x => (1 / x / Math.cosh(1 / x)) ** 2;
  const sx = x => 48 + x * 58, sy = v => 32 - v * 96, cy = v => 252 - v * 180;
  slide(lab, tenths => {
    const x = tenths / 10, top = Math.round(100 * high(x)), kT = `k${low('B')}<tspan dy="-5">T</tspan>`;
    const dots = (count, base, colour) => Array.from({ length: count }, (_, k) => `<circle cx="${70 + (k % 20) * 17}" cy="${base - 12 - Math.floor(k / 20) * 17}" r="6" fill="${colour}"/>`).join('');
    lab.querySelector('[data-plot=levels]').innerHTML = `<path class="v" d="M58 104H406M58 252H406" style="stroke:#121E35;stroke-width:2.4"/>${label(10, 110, '+ε')}${label(10, 258, '−ε')}${dots(top, 104, BLUE)}${dots(100 - top, 252, 'var(--tone)')}${word(232, 128, `${top} en haut`, 'text-anchor="middle"')}${word(232, 278, `${100 - top} en bas`, 'text-anchor="middle"')}`;
    lab.querySelector('[data-plot=curves]').innerHTML = `<path class="ax" d="M48 32H290M48 14V138M48 252H290M48 160V252"/>${word(40, 37, '0', 'text-anchor="end"')}${word(40, 133, '−1', 'text-anchor="end"')}${word(270, 122, 'énergie moyenne / ε', 'text-anchor="end"')}${word(40, 257, '0', 'text-anchor="end"')}${word(40, cy(.44) + 5, '0,44', 'text-anchor="end"')}${word(270, 170, `C / N k${low('B')}`, 'text-anchor="end"')}<path class="dash" d="M48 ${cy(.44).toFixed(1)}H${sx(.83).toFixed(1)}"/>${[1, 2, 3, 4].map(v => word(sx(v), 268, v, 'text-anchor="middle"')).join('')}${label(226, 288, `${kT} / ε`, 16)}<path class="curve" d="${curve(160, p => [sx(.04 + 3.96 * p), sy(mean(.04 + 3.96 * p))])}"/><path class="curve" style="stroke:${BLUE}" d="${curve(160, p => [sx(.04 + 3.96 * p), cy(heat(.04 + 3.96 * p))])}"/><path class="dash" d="M${sx(x).toFixed(1)} 32V252"/>${point(sx(x), sy(mean(x)))}<circle cx="${sx(x).toFixed(1)}" cy="${cy(heat(x)).toFixed(1)}" r="7" fill="${BLUE}"/>`;
    return `kBT = ${fr(x)} ε · ${top} sur 100 en haut · énergie moyenne = ${fr(Number(mean(x).toFixed(2)))} ε`;
  });
},
/* Subordinate norm: x runs on the unit circle, u(x) on an ellipse. Its greatest length, 4, is |||u|||. Matrix (3 2 ; -2 0). */
mpNormeOperateur(lab) {
  const S = 44, X0 = 210, Y0 = 150, gx = d => 44 + d * .66, gy = v => 254 - v * 50, rad = d => d * Math.PI / 180;
  const image = d => { const c = Math.cos(rad(d)), s = Math.sin(rad(d)); return [3 * c + 2 * s, -2 * c]; };
  const size = d => Math.hypot(...image(d)), at = (x, y) => [X0 + S * x, Y0 - S * y];
  slide(lab, d => {
    const [u, v] = image(d), long = size(d), [ux, uy] = at(u, v), [x, y] = at(Math.cos(rad(d)), Math.sin(rad(d)));
    const far = 1 + 24 / (S * long), [lx, ly] = at(u * far, v * far);
    lab.querySelector('[data-plot=plan]').innerHTML = `<path class="ax" d="M14 ${Y0}H406M${X0} 14V286"/><circle class="dash" cx="${X0}" cy="${Y0}" r="${S}" style="stroke:${WARM};stroke-width:2"/><path class="curve is-thin" style="stroke-opacity:.45" d="${curve(180, p => at(...image(p * 360)))}"/>${arrow(X0, Y0, ux, uy)}${arrow(X0, Y0, x, y, WARM)}<text class="it" x="${lx.toFixed(1)}" y="${(ly + 6).toFixed(1)}" font-size="18" text-anchor="middle" style="fill:var(--tone)">u${up('(')}x${up(')')}</text>${word(406, 32, 'x : cercle unité', 'text-anchor="end"').replace('font-size:16px', `font-size:16px;fill:${WARM}`)}${word(406, 54, 'u(x) : ellipse', 'text-anchor="end"').replace('font-size:16px', 'font-size:16px;fill:var(--tone)')}`;
    lab.querySelector('[data-plot=longueur]').innerHTML = `<path class="ax" d="M44 22V254H292"/><path class="dash" style="stroke:${WARM};stroke-width:2" d="M44 ${gy(4)}H284"/>${word(164, gy(4) - 12, `${up('|||')}<tspan class="it">u</tspan>${up('||| = 4')}`, 'text-anchor="middle"')}${[1, 4].map(k => word(34, gy(k) + 6, k, 'text-anchor="end"')).join('')}${word(34, 260, '0', 'text-anchor="end"')}${[0, 180, 360].map(k => word(gx(k), 277, `${k}°`, 'text-anchor="middle"')).join('')}<path class="curve" d="${curve(180, p => [gx(p * 360), gy(size(p * 360))])}"/><path class="dash" d="M${gx(d).toFixed(1)} 254V${gy(long).toFixed(1)}"/>${point(gx(d), gy(long))}`;
    return `θ = ${d}° · ‖u(x)‖ ≈ ${fr(long.toFixed(2))}`;
  });
}
  };
  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- The page ----------------------------------------------------------------------------- */
  function mount(subject, chapter) {
    const page = document.querySelector('#page'), pieces = piecesOf(chapter);
    const lesson = !view.revision && courseOf(chapter).tutor;
    if (lesson) {
      const opened = view;
      page.innerHTML = `<div class="in-page co tone-${subjectStyle(subject.name).tone}">
        <div class="co-top"><div><button type="button" class="co-back" data-course-close aria-label="Retour à Informatique">${icon('left', 18)}<span>Informatique</span></button><div class="co-steps"></div></div></div>
        <div class="co-wrap"><p role="status">Chargement du cours…</p></div>
      </div>`;
      opened.root = page.firstElementChild;
      import('/python-tutor.js?v=1').then(module => {
        if (view === opened) return module.mount(opened.root, lesson);
      }).catch(() => {
        if (view === opened) $('.co-wrap').textContent = 'Le cours ne se charge pas. Vérifie ta connexion et rouvre le cours.';
      });
      return;
    }
    page.innerHTML = `<div class="in-page co tone-${subjectStyle(subject.name).tone}">
      <div class="co-top"><div>
        <button type="button" class="co-back" data-course-close aria-label="Retour à ${esc(subject.name)}">${icon('left', 18)}<span>${esc(subject.name)}</span></button>
        <div class="co-steps" role="group" aria-label="Étapes du chapitre">${LEARNING_STEPS.map(step => `<button type="button" class="co-step" data-course-part="${step.key}"></button>`).join('')}</div>
      </div></div>
      <div class="co-wrap"><div class="co-main"><header><h1>${esc(chapter.name)}</h1>${pieces.length > 1 ? `<div class="co-pieces" role="group" aria-label="Les ${pieces.length} parties du chapitre">${pieces.map((piece, i) => `<button type="button" data-course-piece="${i}"><small>Partie ${i + 1}</small>${esc(piece.title)}</button>`).join('')}</div>` : ''}</header><div class="co-body"></div></div></div>
    </div>`;
    view.root = page.firstElementChild;
    $('h1').tabIndex = -1;
    void load();
  }

  function addMathsMethods(body, slug) {
    const source = body.querySelector('section[data-title="La méthode"]');
    if (!source) return;
    const summary = $('.co-step[data-course-part="summary"]');
    if (!$('.co-step[data-course-part="methods"]')) {
      summary.insertAdjacentHTML('afterend', `<button type="button" class="co-step" data-course-part="methods">${PARTS.methods.tab}</button>`);
    }
    const panel = document.createElement('div');
    panel.dataset.coursePanel = 'methods';
    panel.hidden = true;
    const method = source.cloneNode(true);
    method.removeAttribute('data-title');
    panel.append(method);

    const advice = window.PrepagoMathsTips?.[slug];
    if (advice) {
      const tip = document.createElement('div');
      tip.className = 'co-tip';
      tip.innerHTML = '<h2>Astuce</h2><p></p><h3>Exemple</h3><div></div>';
      tip.querySelector('p').textContent = advice[0];
      tip.lastElementChild.textContent = advice[1];
      panel.append(tip);
    }
    const traps = [...body.querySelectorAll('[data-course-panel="course"] aside b.is-trap')]
      .filter(label => !source.contains(label));
    if (traps.length) {
      const details = document.createElement('details');
      details.innerHTML = '<summary>Pièges à éviter</summary><ul></ul>';
      for (const label of traps) {
        const item = document.createElement('li');
        const copy = label.parentElement.cloneNode(true);
        copy.querySelector('b.is-trap').remove();
        item.append(...copy.childNodes);
        details.lastElementChild.append(item);
      }
      panel.append(details);
    }
    panel.insertAdjacentHTML('beforeend', '<footer class="co-end"><button type="button" class="in-primary" data-course-part="easy">Passer aux exercices</button></footer>');
    body.append(panel);
  }

  function resizeTools(root, user) {
    const panel = root.querySelector('.ct-panel');
    const grip = document.createElement('div');
    grip.className = 'ct-grip';
    grip.tabIndex = 0;
    grip.setAttribute('role','separator');
    grip.setAttribute('aria-label','Largeur des outils');
    grip.setAttribute('aria-orientation','vertical');
    grip.setAttribute('aria-valuemin','300');
    grip.setAttribute('aria-valuemax','470');
    panel.prepend(grip);
    const key = 'prepago:tools-width:' + user;
    let width = 336;
    function set(value) {
      width = Math.max(300, Math.min(470, Math.round(value)));
      root.style.setProperty('--tools-width', width + 'px');
      grip.setAttribute('aria-valuenow', width);
    }
    function saveWidth() { try { localStorage.setItem(key, width); } catch {} }
    try { set(Number(localStorage.getItem(key)) || width); } catch { set(width); }
    grip.onpointerdown = e => {
      if (e.button !== 0) return;
      grip.setPointerCapture(e.pointerId);
      const start = e.clientX, initial = panel.offsetWidth;
      grip.onpointermove = event => set(initial + start - event.clientX);
    };
    grip.onlostpointercapture = () => { grip.onpointermove = null; saveWidth(); };
    grip.onkeydown = event => {
      if (!['ArrowRight','ArrowLeft'].includes(event.key)) return;
      event.preventDefault();
      set(width + (event.key === 'ArrowLeft' ? 16 : -16));
      saveWidth();
    };
  }

  // One local result per sheet. Neither completion nor XP counts as a correct answer.
  function recallKey(chapter, piece) {
    const user = window.PrepagoAccount?.userId;
    return user && 'prepago.recall.v1.' + user + '.' + chapter.curriculumId + '.' + piece.file;
  }
  function recallResult(chapter, piece) {
    const key = recallKey(chapter, piece);
    if (!key) return null;
    try {
      const result = JSON.parse(localStorage.getItem(key));
      if ([0, 1, 2, 3].includes(result?.score) && Number.isFinite(result.time)) return result;
    } catch {}
    return null;
  }
  function recallLabel(chapter) {
    if (!courseOf(chapter)) return '';
    const pieces = piecesOf(chapter);
    const last = pieces.map((piece, i) => ({ ...recallResult(chapter, piece), part: i + 1 }))
      .filter(item => item.time).sort((a, b) => b.time - a.time)[0];
    return last ? `Dernier QCM${pieces.length > 1 ? ' (partie ' + last.part + ')' : ''} · ${last.score}/3` : '';
  }

  // Pair each prompt with the answer printed on this sheet. Take the alternatives
  // from other rows of the same sheet, before KaTeX has typeset the formulas.
  function mountRecall(sheet, chapter, piece) {
    const cards = [], prompts = new Set(), answers = new Set();
    for (const row of sheet.querySelectorAll('.co-rows > div, details')) {
      const cue = row.querySelector('summary') || row.querySelector('.co-formula')?.previousElementSibling;
      const answer = row.querySelector('.co-formula, p');
      if (!cue || !answer || prompts.has(cue.textContent) || answers.has(answer.textContent)) continue;
      prompts.add(cue.textContent);
      answers.add(answer.textContent);
      cards.push({ cue: cue.innerHTML, answer: answer.innerHTML });
    }
    if (cards.length < 3) return;
    const key = recallKey(chapter, piece), box = document.createElement('div');
    box.className = 'co-recall';
    sheet.prepend(box);
    function draw(html, move = true) {
      box.innerHTML = html;
      if (move) {
        typeset(box.firstElementChild);
        box.querySelector('[tabindex], button').focus();
      }
    }
    function intro(move) {
      const result = recallResult(chapter, piece);
      sheet.classList.remove('is-testing');
      draw(`<div><strong tabindex="-1">Rappel · 3 questions</strong>
        <p>Les étapes et les XP reflètent ton travail déclaré. Ce QCM vérifie trois points de la fiche.</p>
        ${result ? `<p>Dernier QCM sur cet appareil · ${result.score}/3</p>` : ''}
        <button type="button" class="in-button" data-recall-start>Tester ma mémoire</button></div>`, move);
      box.querySelector('[data-recall-start]').onclick = start;
    }
    function shuffle(list) {
      for (let i = list.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [list[i], list[j]] = [list[j], list[i]];
      }
      return list;
    }
    function start() {
      sheet.classList.add('is-testing');
      const questions = shuffle(cards.slice()).slice(0, 3);
      let score = 0;
      function question(index) {
        const card = questions[index];
        const choices = shuffle([card, ...shuffle(cards.filter(c => c !== card)).slice(0, 2)]);
        draw(`<div><div tabindex="-1">Question ${index + 1}/3 · Retrouve la réponse de tête, puis choisis-la.</div>
          <div class="co-cue">${card.cue}</div>
          <button type="button" class="in-button" data-recall-show>Voir les choix</button>
          <div hidden>${choices.map(c => `<button type="button" class="co-choice">${c.answer}</button>`).join('')}</div>
          <button type="button" class="co-link" data-recall-exit>Retour à la fiche</button></div>`);
        box.querySelector('[data-recall-exit]').onclick = () => intro(true);
        const show = box.querySelector('[data-recall-show]');
        show.onclick = () => {
          show.hidden = true;
          show.nextElementSibling.hidden = false;
          box.querySelector('.co-choice').focus();
        };
        box.querySelectorAll('.co-choice').forEach((button, i) => {
          button.onclick = () => {
            const correct = choices[i] === card;
            if (correct) score++;
            let result = '';
            if (index === 2) {
              let saved = false;
              if (key && key === recallKey(chapter, piece)) {
                try {
                  localStorage.setItem(key, JSON.stringify({score, time: Date.now()}));
                  saved = true;
                } catch {}
              }
              result = `<p>Résultat du QCM · ${score}/3 · ${saved ? 'Enregistré sur cet appareil' : 'Non enregistré'}</p>`;
            }
            draw(`<div><strong tabindex="-1">${correct ? 'Bonne réponse' : 'À revoir'} · ${score}/${index + 1}</strong>
              <div class="co-cue">${card.cue}</div><p>Réponse de la fiche<br>${card.answer}</p>${result}
              <button type="button" class="in-button" data-recall-next>${index === 2 ? 'Retour à la fiche' : 'Question suivante'}</button></div>`);
            box.querySelector('[data-recall-next]').onclick = () => index === 2 ? intro(true) : question(index + 1);
          };
        });
      }
      question(0);
    }
    intro(false);
  }

  async function load() {
    const opened = view, body = $('.co-body'), { chapter } = find(view.subjectId, view.chapterId), pieces = piecesOf(chapter), number = view.piece;
    const current = () => view === opened && opened.piece === number;
    opened.ready = false;
    $('header [data-course-lead]')?.remove();
    $('.co-print')?.remove();
    $('.co-toc')?.remove();
    $('.ct-panel')?.remove();
    opened.root.classList.remove('ct-ready','ct-closed');
    $$('.co-pieces button').forEach((button, i) => button.setAttribute('aria-pressed', String(i === number)));
    body.innerHTML = '<p class="in-muted" role="status">Chargement du cours…</p>';
    try {
      const [html, , visual] = await Promise.all([file(pieces[number].file), math(),
        pieces[number].computing && import('/cours/informatique/declic.js?v=2').catch(error => console.error(error))]);
      if (!current()) return;
      body.innerHTML = html;
      if (visual) {
        try {
          visual.mount(body.querySelector('[data-course-panel="course"]'), pieces[number].file.split('/').pop().split('.')[0]);
        } catch (error) {
          console.error(error);
          body.innerHTML = html;
        }
      }
    } catch {
      if (current()) body.innerHTML = '<div class="in-empty"><strong>Le cours ne s’est pas chargé</strong><p>Vérifie ta connexion, puis réessaie.</p><button type="button" class="in-button" data-course-retry>Réessayer</button></div>';
      return;
    }
    // Capture the original statement while its formulas are still plain LaTeX.
    const exercises = body.querySelectorAll('.co-exo, .it-content:is([data-course-panel="easy"], [data-course-panel="advanced"]) > section');
    for (const exercise of exercises) {
      window.PrepagoVoltExercises?.attach(exercise, chapter.curriculumId, typeset);
    }
    if (!pieces[number].computing) {
      for (const level of ['easy', 'advanced']) {
        $(`[data-course-panel="${level}"]`)?.insertAdjacentHTML('beforeend', `
          <aside class="plan-exercises">
            <span><strong>Exercices supplémentaires</strong> · Bientôt disponible</span>
            <a href="/tarifs/#essai">Débloquer avec Prépa ↗</a>
          </aside>`);
      }
    }
    const plan = $$('section[data-title]');
    $('.co-main').insertAdjacentHTML('beforebegin', `<nav class="co-toc" aria-label="Plan du cours"><strong>Dans ce cours</strong>${plan.map((section, i) => `<button type="button" data-course-jump="${i}">${section.dataset.title}</button>`).join('')}</nav>`);
    $('.co-main>header').append($('[data-course-lead]'));
    /* The one-page PDF of the chapter, made by tools/fiches.py. */
    const slug = /([\w-]+)\.html/.exec(pieces[number].file)[1];
    if (pieces[number].file.startsWith('/cours/maths/')) addMathsMethods(body, slug);
    if (!pieces[number].computing) $('.co-main>header').insertAdjacentHTML('beforeend', `<a class="in-button co-print" href="/cours/fiches/Prepago-fiche-${slug}.pdf" target="_blank" rel="noopener">${icon('file', 18)}Imprimer la fiche</a>`);
    const ids = `data-subject-id="${esc(view.subjectId)}" data-chapter-id="${esc(view.chapterId)}"`;
    const following = pieces[number + 1];
    LEARNING_STEPS.forEach((step, i) => {
      /* A step belongs to the whole chapter: when it has parts, only the last one can finish the step. */
      if (following) {
        $(`[data-course-panel="${step.key}"]`).insertAdjacentHTML('beforeend', `<footer class="co-end">
          <button type="button" class="in-primary" data-course-piece="${number + 1}">Partie ${number + 2} : ${esc(following.title)}${icon('right', 18)}</button>
          <button type="button" class="co-link is-quiet" data-course-report>Signaler une erreur</button></footer>`);
        return;
      }
      const next = LEARNING_STEPS[i + 1];
      $(`[data-course-panel="${step.key}"]`).insertAdjacentHTML('beforeend', `<footer class="co-end">
        <button type="button" class="in-primary" data-learning-step="${step.key}" ${ids}></button>
        ${next ? `<button type="button" class="co-link" data-course-part="${next.key}">Étape suivante : ${PARTS[step.key].next}${icon('right', 18)}</button>` : `<button type="button" class="in-primary" data-chapter-finish ${ids}></button>`}
        <button type="button" class="co-link is-quiet" data-course-report>Signaler une erreur</button></footer>`);
    });
    const user = window.PrepagoAccount?.userId;
    mountRecall($('[data-course-panel="summary"]'), chapter, pieces[number]);
    if (pieces[number].computing) {
      window.PrepagoITReview?.(body, user && 'prepago.cards.v1.' + user + '.' + slug);
      if (!$('.co-step[data-course-part="methods"]')) {
        $('.co-step[data-course-part="course"]').insertAdjacentHTML('afterend',
          '<button type="button" class="co-step" data-course-part="methods">Méthode guidée</button>');
      }
      const panel = document.createElement('div');
      panel.dataset.coursePanel = 'methods';
      panel.className = 'im-guide';
      panel.hidden = true;
      body.append(panel);
      panel.textContent = 'Préparation de la méthode…';
      const start = async () => {
        try {
          const guide = await import('/cours/informatique/guide.js?v=1');
          await guide.mount(panel, slug, chapter.curriculumId, user, typeset);
        } catch (error) {
          console.error(error);
          panel.innerHTML = '<button type="button" class="it-btn">Réessayer de charger la méthode</button>';
          panel.firstChild.onclick = start;
        }
      };
      void start();
    }
    if (user && !pieces[number].computing && window.PrepagoCourseTools) {
      const root = opened.root;
      window.PrepagoCourseTools({root, slug, chapter:chapter.curriculumId, typeset, user});
      resizeTools(root, user);
    }
    opened.ready = true;
    showPart(opened.part);
    if (opened.target != null) {
      const task = body.querySelectorAll('.it-content[data-course-panel="' + opened.part + '"] > section')[opened.target];
      opened.target = null;
      if (task) {
        task.tabIndex = -1;
        task.focus({preventScroll:true});
        window.scrollTo({top:under(task),behavior:'instant'});
      }
    }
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
    if (view.root.querySelector('.co-toc [aria-current]')?.dataset.courseJump === String(now)) return;
    $$('.co-toc button').forEach((item, i) => { if (i === now) item.setAttribute('aria-current', 'true'); else item.removeAttribute('aria-current'); });
    view.root.oncoursemark?.();
  }
  window.addEventListener('scroll', () => { if (view?.root?.isConnected) mark(); }, { passive: true });

  /* Another part of the same chapter, at the same step. */
  function openPiece(number) {
    view.piece = number;
    if (history.state?.prepagoCourse) history.replaceState({ ...history.state, prepagoCourse: { ...history.state.prepagoCourse, piece: number } }, '');
    void load();
    window.scrollTo({ top: 0, behavior: 'instant' });
    $(`.co-pieces [data-course-piece="${number}"]`).focus({ preventScroll: true });
  }

  function showPart(part, move = false) {
    if (view.ready && part === 'methods' && !$('[data-course-panel="methods"]')) part = 'course';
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
    if (!chapter || (!view.revision && courseOf(chapter)?.tutor)) return;
    $('.co-step[data-course-part="methods"]')?.setAttribute('aria-pressed', String(view.part === 'methods'));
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
      last.innerHTML = chapter.done ? `${icon('check', 18)}Chapitre terminé` : 'Terminer le chapitre · 25 XP';
    }
  }

  /* ---- Opening and closing -------------------------------------------------------------------- */
  function open(subjectId, chapterId, { part = 'course', piece = 0, target, revision = true, push = true } = {}) {
    const { subject, chapter } = find(subjectId, chapterId);
    if (!courseOf(chapter)) return;
    if (currentPage !== 'subjects') navigate('subjects');
    if (learningSubjectId !== subjectId) openLearningChapter(subjectId, chapterId);
    view = { target, subjectId, chapterId, revision, part: PARTS[part] ? part : 'course', piece: piecesOf(chapter)[piece] ? piece : 0, root: null, ready: false };
    if (push) { // opened by the student, not brought back by the browser
      if (revision || !courseOf(chapter).tutor) {
        state.lastStudy = { subject: subject.id, chapter: chapter.id };
        save();
      }
      /* The address stays the same; this entry lets the Back button of a phone return to the chapters. */
      history.pushState({ ...history.state, prepagoCourse: { subjectId, chapterId, revision, part: view.part, piece: view.piece } }, '');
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
    if (wanted) { if (view?.chapterId !== wanted.chapterId) open(wanted.subjectId, wanted.chapterId, { revision: wanted.revision, part: wanted.part, piece: wanted.piece, push: false }); }
    else if (view?.root?.isConnected) close();
  });
  /* Phones reload a tab left in the background: the course that was open comes back, until the student does something else. */
  let reopen = history.state?.prepagoCourse || null;
  const forget = () => { reopen = null; };
  window.addEventListener('pointerdown', forget, { once: true, capture: true });
  window.addEventListener('keydown', forget, { once: true, capture: true });
  window.addEventListener('prepago:state-replaced', () => setTimeout(() => {
    if (reopen && !view) open(reopen.subjectId, reopen.chapterId, { revision: reopen.revision, part: reopen.part, piece: reopen.piece, push: false });
  }));

  document.addEventListener('click', event => {
    const at = selector => event.target.closest(selector);
    const tutor = at('[data-it-tutor]');
    if (tutor) { open(tutor.dataset.subjectId, tutor.dataset.itTutor, {revision:false}); return; }
    const entry = at('[data-course-open]');
    if (entry) { open(entry.dataset.subjectId, entry.dataset.courseOpen, {revision:true}); return; }
    if (!view?.root?.contains(event.target)) return;
    if (at('[data-course-close]')) { if (history.state?.prepagoCourse) history.back(); else close(); return; }
    const part = at('[data-course-part]');
    if (part) { showPart(part.dataset.coursePart, true); return; }
    const piece = at('[data-course-piece]');
    if (piece) { openPiece(Number(piece.dataset.coursePiece)); return; }
    const jump = at('[data-course-jump]');
    if (jump) { window.scrollTo({ top: under($$('section[data-title]')[jump.dataset.courseJump]), behavior: still() ? 'instant' : 'smooth' }); return; }
    if (at('[data-course-retry]')) { void load(); return; }
    if (at('[data-course-report]')) {
      const { subject, chapter } = find(view.subjectId, view.chapterId), pieces = piecesOf(chapter);
      void window.PrepagoSupport?.open({ kind: 'content', title: `${PARTS[view.part].tab.replace(/<\/?em>/g, '')} · ${pieces.length > 1 ? `Partie ${view.piece + 1} · ` : ''}${chapter.name}`.slice(0, 100), context: { filiere: state.curriculum?.activeTrack, subject: subject.name } });
      return;
    }
    const formula = at('.co-formula'), all = at('[data-course-hide]');
    if (!formula && !all) return;
    const formulas = $$('.co-formula'), hidden = item => item.getAttribute('aria-pressed') === 'true', some = formulas.some(hidden);
    if (formula) formula.setAttribute('aria-pressed', String(!hidden(formula)));
    else formulas.forEach(item => item.setAttribute('aria-pressed', String(!some)));
    $('[data-course-hide]').textContent = formulas.some(hidden) ? 'Tout montrer' : 'Tout cacher';
  });

  window.PrepagoCourse = Object.freeze({ recallLabel, files: chapter => piecesOf(chapter).map(p => p?.file?.split('?')[0]), hasTutor: chapter => Boolean(courseOf(chapter)?.tutor && courseOf(chapter)?.computing), has: chapter => Boolean(courseOf(chapter)), extra: chapter => courseOf(chapter)?.extra || '', open, show });
})();

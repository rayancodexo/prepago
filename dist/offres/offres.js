/* /offres/. Students pay by bank transfer and an admin turns the offer on by hand
   (Administration > Étudiants > Gérer l’accès > Offre Prépa). */
(() => {
  /* TO FILL IN before selling: the bank account that receives the transfers. */
  const TRANSFER = { holder: '', bank: '', rib: '' };

  const all = selector => document.querySelectorAll(selector), one = selector => document.querySelector(selector);

  /* Volt's four characters: name, line under it, answer to the same mistake, colour. */
  const CHARACTERS = [
    ['Le Mentor', 'Patient et rassurant. Pour toi si tu doutes beaucoup.', 'Tu es tout près. Un temps se mesure en secondes. Et R / C ?', '#A9F3EB'],
    ['Le Coach', 'Motivant et direct. Pour toi si tu as du mal à t’y mettre.', 'Allez, on ne lâche rien ! Vérifie l’unité de R / C, puis recommence.', '#FFC27A'],
    ['Le Prof', 'Exigeant et précis. Pour toi si tu vises la rigueur de la copie.', 'Résultat non homogène. Écris l’unité de R, celle de C, puis conclus.', '#FFE98A'],
    ['Le Pote', 'Détendu et drôle. Pour toi si tu en as marre des cours sérieux.', 'Aïe, ton temps n’est même pas en secondes ! Reprends les unités.', '#DEBEFF'],
  ];
  function character(i) {
    const [name, line, answer, colour] = CHARACTERS[i];
    all('.nm').forEach(e => { e.textContent = name; });
    one('.pd').textContent = line;
    one('.pb').textContent = one('.dyn').textContent = answer;
    one('.A').style.setProperty('--pc', colour);
    one('.big use').setAttribute('href', `#w${i}`);
    all('.A .pv use').forEach(use => use.setAttribute('href', `#v${i}`));
  }
  all('[name=p]').forEach(input => input.addEventListener('change', () => character(Number(input.value))));
  character(Number(one('[name=p]:checked').value));

  /* MP or PSI. The blocks marked data-f are switched by the stylesheet. */
  const tracks = [...all('[name=f]')];
  const track = () => {
    const key = tracks.find(input => input.checked).value;
    all('[data-mp]').forEach(e => { e.textContent = e.dataset[key]; });
  };
  if (location.hash === '#psi') tracks[1].checked = true;
  tracks.forEach(input => input.addEventListener('change', track));
  track();

  /* The transfer. While the RIB is empty, the steps show but nobody can say they paid. */
  const pay = one('.pay'), open = Boolean(TRANSFER.rib && TRANSFER.holder);
  Object.entries(TRANSFER).forEach(([key, value]) => { if (value) one(`[data-bank=${key}]`).textContent = value; });
  if (open) {
    one('[data-copy]').hidden = false;
    one('[data-sent]').disabled = false;
    one('.pn').textContent = '';
  }
  all('[data-p]').forEach(button => button.addEventListener('click', () => pay.showModal()));
  one('[data-close]').addEventListener('click', () => pay.close());
  pay.addEventListener('click', event => { if (event.target === pay) pay.close(); });
  one('[data-copy]').addEventListener('click', async event => {
    try { await navigator.clipboard.writeText(TRANSFER.rib); event.target.textContent = 'RIB copié'; }
    catch { event.target.textContent = 'Copie impossible, recopie le RIB'; }
  });
  /* support.js reads this after login and opens the message to send. */
  one('[data-sent]').addEventListener('click', () => {
    try { sessionStorage.setItem('prepago-transfer', '1'); } catch { /* the student can still write from Aide */ }
    location.assign('/#connexion');
  });
  all('.sec').forEach(button => button.addEventListener('click', () => { button.textContent = 'Pas encore ouvert'; }));

  /* On a phone, the price bar shows once the first button has scrolled away. */
  new IntersectionObserver(([entry]) => {
    one('.bar').classList.toggle('on', !entry.isIntersecting && entry.boundingClientRect.top < 0);
  }).observe(one('.cta'));
})();

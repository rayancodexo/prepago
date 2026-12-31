/* Paying Prépa by bank transfer. An admin then turns the offer on by hand (Administration > Étudiants > Gérer l’accès > Offre Prépa).
   Nothing changes on the page until the RIB is filled in here AND COURSE_PASS_OPEN is true in plans-config.js. */
(() => {
  /* TO FILL IN before selling: the bank account that receives the transfers. */
  const TRANSFER = { holder: '', bank: '', rib: '' }
  const open = Boolean(TRANSFER.holder && TRANSFER.bank && TRANSFER.rib) && window.PrepagoPlans.coursePassOpen()
  window.PrepagoTransfer = { open }
  if (!open) return

  const one = selector => document.querySelector(selector), price = window.PrepagoPlans.PRICES.prepa
  document.body.insertAdjacentHTML('beforeend', `<dialog class="pay" aria-labelledby="payTitle">
    <div class="pay-top"><h2 id="payTitle">Offre Prépa, ${price} DH pour un mois</h2><button type="button" data-close aria-label="Fermer">×</button></div>
    <ol>
      <li><b>Fais un virement de ${price} DH</b><dl><div><dt>Titulaire</dt><dd data-bank="holder"></dd></div><div><dt>Banque</dt><dd data-bank="bank"></dd></div><div><dt>RIB</dt><dd data-bank="rib"></dd></div></dl><button type="button" data-copy>Copier le RIB</button></li>
      <li><b>Mets ton nom dans le motif</b><p>Écris « Prepago » puis ton nom complet, comme sur ton compte.</p></li>
      <li><b>Dis-nous que c’est fait</b><p>On vérifie le virement, puis on active ton offre à la main.</p></li>
    </ol>
    <button type="button" class="pay-sent" data-sent>J’ai fait le virement</button></dialog>`)
  const pay = one('.pay'), action = one('.paid .action')
  for (const [key, value] of Object.entries(TRANSFER)) one(`[data-bank=${key}]`).textContent = value
  one('.paid .tag').remove()
  one('.paid .note').textContent = 'Tarif de lancement · 1ʳᵉ année'
  action.textContent = 'Payer par virement'
  action.setAttribute('role', 'button')
  action.href = '#virement'
  action.addEventListener('click', event => { event.preventDefault(); pay.showModal() })
  one('#faqPrice').textContent = 'C’est le tarif de la première année de Prépa. L’organisation, les premiers chapitres et les sujets du CNC restent gratuits.'
  one('#faqWait').textContent = 'Non. L’offre Prépa est ouverte. Prépa + IA est en préparation.'
  one('[data-close]').addEventListener('click', () => pay.close())
  pay.addEventListener('click', event => { if (event.target === pay) pay.close() })
  one('[data-copy]').addEventListener('click', async event => {
    try { await navigator.clipboard.writeText(TRANSFER.rib); event.target.textContent = 'RIB copié' }
    catch { event.target.textContent = 'Copie impossible, recopie le RIB' }
  })
  /* support.js reads this after login and opens the message to send. */
  one('[data-sent]').addEventListener('click', () => {
    try { sessionStorage.setItem('prepago-transfer', '1') } catch { /* the student can still write from Aide */ }
    location.assign('/#connexion')
  })
})()

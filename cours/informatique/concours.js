(() => {
  const escape = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
  let papers
  document.addEventListener('click', async event => {
    if (!event.target.closest('[data-it-exams]') || document.querySelector('dialog.it-dialog')) return
    const box = document.createElement('dialog')
    box.className = 'it-dialog'
    box.setAttribute('aria-label','Entraînement CNC Informatique')
    box.innerHTML = '<header><strong>Informatique · CNC</strong><button type="button" class="it-btn">Fermer</button></header><div class="it-paper">Chargement…</div>'
    document.body.append(box)
    const body = box.lastElementChild
    let timer, active = false
    function close(){
      if (!active || confirm('Quitter cette épreuve ? Tes réponses et le chrono seront effacés.')) box.close()
    }
    box.querySelector('button').onclick = close
    box.oncancel = e => { e.preventDefault(); close() }
    box.onclose = () => {clearInterval(timer); box.remove()}
    box.showModal()
    try {
      papers ||= window.previewPapers || await fetch('/cours/informatique/sujets.json?v=1').then(r=>{if(!r.ok) throw Error();return r.json()})
      if (!box.open) return
      body.innerHTML = '<h2>Sujets blancs</h2><p>Créations Prepago · Barème sur 20. Rédige sur papier ou dans les champs proposés. Corrige ensuite ta copie avec le barème. Tes réponses restent dans cette fenêtre.</p>'
      papers.forEach((p,i)=>{
        const b=document.createElement('button')
        b.className='it-choice'
        b.innerHTML='<small>SUJET 0'+(i+1)+' · '+p.minutes+' MIN</small><strong>'+escape(p.title)+'</strong><span>'+p.questions.length+' questions · Démarrer →</span>'
        b.onclick=()=>start(p)
        body.append(b)
      })
    } catch {body.textContent='Sujets indisponibles. Ferme cette fenêtre et réessaie.'}
    function start(p){
      active=true
      body.innerHTML='<div class="it-time"><strong></strong><button class="it-btn">Voir le corrigé</button></div><h2>'+escape(p.title)+'</h2><p>'+escape(p.intro)+'</p>'
      const clock=body.querySelector('.it-time strong'), action=body.querySelector('.it-time button')
      const end=Date.now()+p.minutes*60000
      function tick(){
        const t=Math.max(0,Math.ceil((end-Date.now())/1000))
        clock.textContent=t?Math.floor(t/60)+':'+String(t%60).padStart(2,'0'):'Temps écoulé'
        if (!t) clearInterval(timer)
      }
      timer=setInterval(tick,1000);tick()
      p.questions.forEach((q,i)=>{
        const s=document.createElement('section')
        s.innerHTML='<h3>'+(i+1)+'. '+escape(q.title)+' · '+q.points+' pts</h3><p>'+escape(q.q)+'</p><textarea spellcheck="false" aria-label="Réponse '+(i+1)+'" placeholder="Ta réponse ou ton code…" rows="4"></textarea><details><summary>Indice</summary><p>'+escape(q.hint)+'</p></details><div class="it-key" hidden><b>Corrigé</b><p>'+escape(q.solution)+'</p>'+(q.code?'<pre class="it-code"><code>'+escape(q.code)+'</code></pre>':'')+'<label>Ma note <select aria-label="Points pour la question '+(i+1)+'">'+Array.from({length:2*q.points+1},(_,j)=>'<option>'+j/2+'</option>').join('')+'</select> / '+q.points+'</label></div>'
        body.append(s)
      })
      box.scrollTop=0
      action.onclick=()=>{
        if(!confirm('Arrêter le chrono et afficher tous les corrigés ?')) return
        clearInterval(timer)
        body.querySelectorAll('.it-key').forEach(x=>x.hidden=false)
        body.querySelectorAll('textarea').forEach(x=>x.readOnly=true)
        const scores=[...body.querySelectorAll('select')]
        body.onchange=()=>{clock.textContent='Note : '+scores.reduce((s,v)=>s+Number(v.value),0)+' / 20'}
        body.onchange()
        action.textContent='Terminer'
        action.onclick=close
        box.scrollTop=0
      }
    }
  })
})()

document.addEventListener('click',async event=>{
  const button=event.target.closest('.it-content button')
  if(!button)return
  const trace=button.closest('.it-trace')
  if(trace){
    const tabs=[...trace.querySelectorAll('[data-it-step]')]
    const index=button.hasAttribute('data-it-next')?(tabs.findIndex(el=>el.getAttribute('aria-pressed')==='true')+1)%tabs.length:tabs.indexOf(button)
    tabs.forEach((tab,i)=>{
      tab.setAttribute('aria-pressed',String(i===index))
      trace.querySelector('.it-result').children[i].hidden=i!==index
    })
    trace.querySelector('[data-it-next]').textContent=index===tabs.length-1?'↺ Revoir les étapes':'Étape suivante →'
  }
  if(button.hasAttribute('data-it-answer')){
    const quiz=button.closest('.it-quiz')
    quiz.querySelectorAll('button').forEach((tab,i)=>{
      tab.setAttribute('aria-pressed',String(tab===button))
      quiz.querySelectorAll('.it-feedback')[i].hidden=tab!==button
    })
    quiz.classList.toggle('it-success',button.dataset.itAnswer==='true')
  }
  if(button.hasAttribute('data-it-copy')){
    const code=button.closest('.it-editor').querySelector('code')
    try{
      await navigator.clipboard.writeText(code.textContent)
      button.textContent='Copié ✓'
    }catch{
      const range=document.createRange()
      range.selectNodeContents(code)
      getSelection().removeAllRanges()
      getSelection().addRange(range)
      button.textContent='Texte sélectionné'
    }
    setTimeout(()=>button.textContent='Copier',2400)
  }
})

// The existing revision sheet remains available under the practice deck.
window.PrepagoITReview = function (body, key) {
  const sheet = body.querySelector('[data-course-panel="summary"]')
  const cards = [...sheet.querySelectorAll('details')].map(item => ({
    question: item.querySelector('summary').textContent.replace(/^Repère \d+ · /, ''),
    answer: item.querySelector('p').textContent
  }))
  if (!cards.length) return
  const deck = document.createElement('div')
  deck.className = 'it-deck'
  deck.innerHTML = `<div class="it-kicker">Rappel actif</div>
    <div aria-live="polite" aria-atomic="true">
      <small></small><progress aria-label="Cartes retenues"></progress>
      <strong></strong><p></p>
    </div>
    <div class="it-controls">
      <button type="button" class="it-btn" data-card="show">Voir la réponse</button>
      <button type="button" class="it-btn" data-card="retry">À revoir</button>
      <button type="button" class="it-btn" data-card="known">Je savais</button>
      <button type="button" class="it-btn" data-card="reset">Recommencer</button>
      <button type="button" class="it-btn" data-course-part="easy">Passer aux exercices →</button>
    </div>`
  sheet.querySelector('h2').after(deck)
  const meter = deck.querySelector('progress')
  meter.max = cards.length
  const all = cards.map((_, i) => i)
  let queue = all.slice()
  if (key) {
    try {
      const saved = JSON.parse(localStorage.getItem(key))
      if (saved?.day === new Date().toDateString() && Array.isArray(saved.queue) &&
          saved.queue.every(i => all.includes(i)) && new Set(saved.queue).size === saved.queue.length)
        queue = saved.queue
    } catch {}
  }
  function paint(reveal = false) {
    const card = cards[queue[0]]
    meter.value = cards.length - queue.length
    deck.querySelector('small').textContent = meter.value + ' / ' + cards.length + ' retenues'
    deck.querySelector('strong').textContent = card ? card.question : 'Toutes les cartes sont retenues pour aujourd’hui.'
    const answer = deck.querySelector('p')
    answer.hidden = card && !reveal
    answer.textContent = !card ? 'Reviens demain pour les revoir de mémoire.' : reveal ? card.answer : ''
    for (const button of deck.querySelectorAll('button')) {
      const action = button.dataset.card
      button.hidden = card ? (reveal ? !['retry','known'].includes(action) : action !== 'show') : Boolean(action && action !== 'reset')
    }
  }
  deck.addEventListener('click', event => {
    const action = event.target.dataset.card
    if (!action) return
    if (action === 'reset') queue = all.slice()
    if (action === 'known') queue.shift()
    if (action === 'retry') queue.push(queue.shift())
    if (key) {
      try { localStorage.setItem(key, JSON.stringify({day:new Date().toDateString(), queue})) } catch {}
    }
    paint(action === 'show')
    deck.querySelector('button:not([hidden])').focus({preventScroll:true})
  })
  paint()
}

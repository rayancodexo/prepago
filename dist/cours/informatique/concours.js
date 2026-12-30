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

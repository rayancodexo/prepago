const escape = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
let library
async function methods() {
  library ||= fetch('/cours/informatique/methodes.json?v=1').then(response => {
    if (!response.ok) throw Error('Méthodes indisponibles')
    return response.json()
  }).catch(error => { library = null; throw error })
  return library
}

export async function mount(panel, slug, chapter, user, typeset) {
  const [title, problem, steps] = (await methods())[slug]
  if (!panel.isConnected) return
  const key = user && 'prepago.method.v1.' + user + '.' + slug
  // Each entry records a resolved step and whether help was used.
  let done = []
  if (key) {
    try {
      const saved = JSON.parse(localStorage.getItem(key))
      if (Array.isArray(saved) && saved.length <= steps.length && saved.every(x => x === null || typeof x === 'boolean')) done = saved
    } catch {}
  }
  function save() {
    if (key) try { localStorage.setItem(key, JSON.stringify(done)) } catch {}
  }
  const find = selector => panel.querySelector(selector)
  const button = (action, text, primary = false) =>
    `<button type="button" data-im="${action}" class="${primary?'im-primary':''}">${text}</button>`
  function draw(focus = false) {
    const pending = steps.findIndex((_,j) => done[j] == null)
    const i = pending < 0 ? steps.length : pending
    const step = steps[i]
    const [label, cells, prompt, choices, correct, hint, why] = step || []
    const canAsk = window.PrepagoAICore?.hasWorkspaceAccess(window.PrepagoAccount)
    const score = done.filter(independent => independent).length
    panel.innerHTML = `
      <div class="im-head"><span>Atelier guidé</span><b>${step?'Étape '+(i+1)+' sur '+steps.length:'Terminé'}</b></div>
      <h2 tabindex="-1">${escape(title)}</h2>
      <p>${escape(problem)}</p>
      <div class="im-path">${steps.map(([name],j)=>`<div class="${done[j]!=null?'passed':j===i?'current':''}" ${j===i?'aria-current="step"':''}><b>${done[j]!=null?'✓':j+1}</b>${escape(name)}</div>`).join('')}</div>
      ${step ? `
        <div class="im-board" aria-label="État à cette étape">${cells.map(cell=>`<span class="${cell.startsWith('*')?'focus':''}">${escape(cell.replace(/^\*/,''))}</span>`).join('')}</div>
        <div class="im-coach"><span aria-hidden="true"></span><div><small>Volt · Étape ${i+1}</small><strong>${escape(prompt)}</strong></div></div>
        <div class="im-choices">${choices.map((choice,j)=>button(j,`<b>${'ABC'[j]}</b>${escape(choice)}`)).join('')}</div>
        <div class="im-feedback" role="status"></div>
        <div class="im-actions">${button('hint','Un indice')}${canAsk?button('ask','Question à Volt · IA'):''}</div>
        <form hidden><label>Où bloques-tu ?<textarea required maxlength="800" rows="2"></textarea></label>
          <button type="submit" class="im-primary">Envoyer à Volt</button><div role="status"></div></form>
      ` : `
        <div class="im-coach"><span aria-hidden="true"></span><div><small>Bilan de la méthode</small><strong>${score} / ${steps.length} sans aide</strong></div></div>
        ${steps.map(([name,,,,,,reason],j)=>`<details ${done[j]?'':'open'}><summary>${escape(name)} · ${done[j]?'Réussi':'À consolider'}</summary><p>${escape(reason)}</p></details>`).join('')}
        <div class="im-actions">${score<steps.length?button('review','Revoir les étapes avec aide',true):''}<button type="button" class="im-primary" data-course-part="easy">Appliquer en exercice →</button>${button('reset','Refaire la méthode')}</div>
      `}`
    if (focus) find('h2').focus()
    if (!step) {
      if (score < steps.length) find('[data-im=review]').onclick = () => {
        done = done.map(value => value || null)
        save()
        draw(true)
      }
      find('[data-im=reset]').onclick = () => { done = []; save(); draw(true) }
      return
    }
    const feedback = find('.im-feedback')
    const answers = [...panel.querySelectorAll('.im-choices button')]
    const actions = find('.im-actions')
    let helped = false
    const showHint = () => {
      helped = true
      feedback.textContent = hint
      find('[data-im=hint]').hidden = true
    }
    find('[data-im=hint]').onclick = showHint
    answers.forEach((answer,j) => answer.onclick = () => {
      answer.disabled = true
      if (j !== correct) {
        answer.classList.add('miss')
        showHint()
        feedback.textContent = 'Essaie encore. ' + hint
        answers.find(b=>!b.disabled).focus({preventScroll:true})
        return
      }
      done[i] = !helped
      save()
      answers.forEach(b=>b.disabled=true)
      answer.classList.add('right')
      feedback.classList.add('right')
      feedback.textContent = 'Exact ! ' + why
      actions.innerHTML = button('next',steps.every((_,j)=>done[j]!=null)?'Voir mon bilan →':'Étape suivante →',true)
      actions.firstChild.onclick = () => draw(true)
      actions.firstChild.focus()
    })
    if (canAsk) {
      const form = find('form')
      const input = find('textarea')
      find('[data-im=ask]').onclick = () => { form.hidden = false; input.focus() }
      form.onsubmit = async event => {
        event.preventDefault()
        const send = form.querySelector('button')
        if (!input.value.trim() || send.disabled) return
        const reply = form.querySelector('[role=status]')
        send.disabled = true
        reply.textContent = 'Volt réfléchit…'
        try {
          const context = [title,problem,label,cells.map(c=>c.replace(/^\*/, '')).join(' | '),prompt,choices.join(' / ')].join('\n')
          const ask = window.PrepagoVoltExercises.tutorFor(chapter,context)
          const result = document.createElement('div')
          result.textContent = await ask(input.value.trim())
          helped = true
          reply.replaceChildren(result)
          typeset(result)
        } catch (error) { reply.textContent = error.message }
        finally { send.disabled = false }
      }
    }
  }
  draw()
}

import lessons from './explications.js?v=2'

function goTo(element) {
  element.focus({preventScroll:true})
  element.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
}

function visual({title,intro,frames}, code) {
  const section = document.createElement('section')
  section.className = 'dc-story'
  section.dataset.title = 'Déclic visuel'
  section.innerHTML = `
    <div class="dc-header"><span>Déclic visuel</span><span class="dc-count"></span></div>
    <h2></h2><p></p>
    <div class="dc-board">
      <div class="dc-cells"></div><span class="dc-arrow" aria-hidden="true">→</span>
      <div class="dc-result"></div>
    </div>
    <div class="dc-voice" aria-live="polite" aria-atomic="true">
      <span aria-hidden="true"></span><div><strong></strong><p></p></div>
    </div>
    <div class="dc-controls">
      <button type="button" data-dc-prev>← Retour</button>
      <div class="dc-progress" aria-hidden="true"></div>
      <button type="button" class="dc-next"></button>
    </div>`
  const get = s => section.querySelector(s)
  get('h2').textContent = title
  get('h2').tabIndex = -1
  get('p').textContent = intro
  let index = 0
  const next = get('.dc-next')
  const prev = get('[data-dc-prev]')
  function draw() {
    const [heading,explanation,cells,result] = frames[index]
    get('.dc-count').textContent = 'Étape '+(index+1)+' sur '+frames.length
    get('.dc-cells').replaceChildren(...cells.map(cell=>{
      const tile = document.createElement('span')
      tile.textContent = cell.replace(/^\*/, '')
      if (cell.startsWith('*')) tile.className = 'dc-focus'
      return tile
    }))
    get('.dc-result').textContent = result
    get('.dc-voice strong').textContent = heading
    get('.dc-voice p').textContent = explanation
    get('.dc-progress').replaceChildren(...frames.map((_,i)=>{
      const dot = document.createElement('i')
      if (i===index) dot.className = 'active'
      return dot
    }))
    prev.disabled = index===0
    next.textContent = index===frames.length-1 ? 'Voir le code ↓' : 'Étape suivante →'
  }
  prev.onclick = () => { index--; draw() }
  next.onclick = () => {
    if (index===frames.length-1) goTo(code.querySelector('h2'))
    else { index++; draw() }
  }
  draw()
  return section
}

function reader(course,{blocks,darija,first=0}) {
  const section = document.createElement('section')
  section.dataset.title = 'Code expliqué'
  section.className = 'dc-code'
  section.innerHTML = `
    <h2 tabindex="-1">Code expliqué</h2>
    <div class="dc-tabs"></div>
    <div class="dc-pair">
      <div class="dc-source">
        <div class="dc-file"><span></span><button type="button">Copier le code</button></div>
        <div class="dc-lines" role="group" aria-label="Choisir une ligne à expliquer"></div>
        <button type="button" class="dc-expand" aria-expanded="false">Afficher tout le code</button>
      </div>
      <div class="dc-side">
        <div class="dc-language" role="group" aria-label="Langue de l’explication">
          <button type="button" lang="fr">Français</button>
          <button type="button" lang="ary" dir="rtl">الدارجة</button>
        </div>
        <div aria-live="polite" aria-atomic="true">
          <div class="dc-header"></div>
          <div class="dc-current" dir="ltr"></div>
          <p></p>
        </div>
        <div class="dc-controls">
          <button type="button" aria-label="Ligne précédente">←</button>
          <button class="dc-next" type="button">Ligne suivante →</button>
        </div>
      </div>
    </div>`
  const get = s=>section.querySelector(s)
  const next = get('.dc-next')
  const prev = get('.dc-controls button')
  const copy = get('.dc-file button')
  const expand = get('.dc-expand')
  function full(value) {
    expand.setAttribute('aria-expanded', String(value))
    expand.textContent=value?'Recentrer sur la ligne':'Afficher tout le code'
    get('.dc-lines').classList.toggle('dc-full',value)
  }
  expand.onclick=()=>full(expand.getAttribute('aria-expanded')!=='true')
  const examples = [...course.querySelectorAll('.it-editor')].map((editor,i)=>{
    const heading = editor.closest('section').querySelector('h2').textContent.replace(/^Exemple (guidé )?· /,'')
    const code = editor.querySelector('code')
    const source = code.textContent
    const lines = code.innerHTML.split(/\r?\n/).map((html,j)=>({html,n:j+1})).filter(row=>row.html.trim())
    if (lines.length!==blocks[i].length) throw Error('Décalage des explications dans '+heading)
    const tab = document.createElement('button')
    tab.type='button'
    tab.textContent=heading
    tab.onclick=()=>select(i)
    const link=document.createElement('button')
    link.className='dc-return'
    link.type='button'
    link.textContent='↑ Revoir le code expliqué'
    link.onclick=()=>{select(i);goTo(get('h2'))}
    editor.replaceWith(link)
    return {heading,source,lines,tab,lang:editor.querySelector('b').textContent}
  })
  // Lead with the example introduced by the visual, then offer the others.
  const order=examples.map((_,i)=>i)
  order.unshift(...order.splice(first,1))
  if (blocks.length>1) order.forEach(i=>get('.dc-tabs').append(examples[i].tab))
  let active=0, current=0, buttons
  const user=window.PrepagoAccount?.userId
  const key=user && 'prepago.codeLanguage.'+user
  let language='fr'
  if (key) {
    try { if (localStorage.getItem(key)==='ary') language='ary' } catch {}
  }
  const languages=section.querySelectorAll('.dc-language button')
  for (const button of languages) {
    button.onclick=()=>{
      language=button.lang
      if (key) try { localStorage.setItem(key,language) } catch {}
      translate()
    }
  }
  function translate() {
    const paragraph=get('.dc-side p')
    const moroccan=language==='ary'
    languages.forEach(b=>b.setAttribute('aria-pressed',String(b.lang===language)))
    paragraph.lang=language
    paragraph.dir=moroccan?'rtl':'ltr'
    if (!moroccan) {
      paragraph.textContent=blocks[active][current]
      return
    }
    // Keep operators, parentheses and variable names in source order inside RTL prose.
    paragraph.replaceChildren(...darija[active][current].split('`').map((part,i)=>{
      if (i%2===0) return part
      const token=document.createElement('bdi')
      token.dir='ltr'
      token.textContent=part
      return token
    }))
  }
  function select(i) {
    active=i
    const {heading,lines,lang}=examples[i]
    full(false)
    expand.hidden=lines.length<=4
    copy.textContent='Copier le code'
    get('.dc-file span').textContent=lang+' · '+heading
    examples.forEach((example,j)=>example.tab.setAttribute('aria-pressed',String(i===j)))
    buttons = lines.map(({html,n},j)=>{
      const button=document.createElement('button')
      button.type='button'
      // The trusted course fragment already contains syntax highlighting.
      button.innerHTML='<small>'+n+'</small><span>'+html+'</span>'
      button.onclick=()=>{
        explain(j)
        if (expand.getAttribute('aria-expanded')==='true' && expand.offsetWidth) {
          full(false)
          button.scrollIntoView({block:'center'})
        }
      }
      return button
    })
    get('.dc-lines').replaceChildren(...buttons)
    explain(0)
  }
  function explain(j) {
    current=j
    const start=Math.max(0,Math.min(j-1,buttons.length-4))
    buttons.forEach((b,k)=>{
      b.setAttribute('aria-pressed',String(k===j))
      b.classList.toggle('dc-away',k<start||k>=start+4)
    })
    const row=examples[active].lines[j]
    get('.dc-side .dc-header').textContent='Ligne '+row.n+' sur '+examples[active].lines.at(-1).n
    get('.dc-current').textContent=buttons[j].lastElementChild.textContent.trim()
    translate()
    prev.disabled=j===0 && active===first
    next.textContent=j<buttons.length-1?'Ligne suivante →':active!==order.at(-1)?'Autre exemple →':'Revoir le code ↺'
  }
  function move(delta) {
    const pos=order.indexOf(active)
    if (current+delta===buttons.length) select(order[(pos+1)%blocks.length])
    else if (current+delta<0) { select(order[pos-1]); explain(buttons.length-1) }
    else explain(current+delta)
  }
  prev.onclick=()=>move(-1)
  next.onclick=()=>move(1)
  copy.onclick=async()=>{
    const item=examples[active]
    try {
      await navigator.clipboard.writeText(item.source)
      if (item===examples[active]) copy.textContent='Copié ✓'
    } catch {
      const field=document.createElement('textarea')
      field.value=item.source
      field.readOnly=true
      field.setAttribute('aria-label','Code à copier')
      get('.dc-file').after(field)
      field.select()
      field.onblur=()=>field.remove()
    }
  }
  select(first)
  return section
}

export function mount(course,slug) {
  const lesson=lessons[slug]
  const code=reader(course,lesson)
  const story=visual(lesson,code)
  const trace=course.querySelector('.it-trace')
  const lead=course.querySelector('[data-course-lead]')
  // Keep the original worked trace and theory as further reading.
  const context=document.createElement('p')
  context.textContent=lead.textContent
  trace.before(context)
  lead.textContent=''
  course.prepend(story,code)
}

(() => {
  const area = document.querySelector('.pg-try')
  const get = selector => area.querySelector(selector)
  const questions = [
    {
      subject:'Maths · Arithmétique', duration:'5 min', title:'Ranger des livres',
      text:'Une bibliothèque a moins de 500 livres. Par paquets de 8, il en reste 3. Par paquets de 9, il en reste 2. Par paquets de 5, il en reste 4. Combien de livres y a-t-il ?',
      answer:299, placeholder:'Nombre de livres',
      hint:'Traduis les trois restes en congruences. Commence par chercher une solution commune modulo 8 et 9.',
      solution:'Les deux premières conditions donnent N = 11 + 72k. Modulo 5, on trouve 1 + 2k ≡ 4, donc k ≡ 4. Seul k = 4 convient entre 0 et 500 livres, soit 299 livres.',
      diagram:'<div class="try-equations">'+[[8,3],[9,2],[5,4]].map(([size,count])=>
        '<div><b>Par '+size+'</b><i></i><i></i><i></i><span>…</span>'+'<em></em>'.repeat(count)+'</div>').join('')+'</div>'
    },
    {
      subject:'Physique · Électrocinétique', duration:'2 min', title:'La charge du condensateur',
      text:'Un condensateur de capacité C = 100 μF se charge à travers une résistance R = 2 kΩ. Quelle est la constante de temps τ du circuit, en secondes ?',
      answer:0.2, placeholder:'Ta réponse en secondes',
      hint:'Convertis R en ohms et C en farads. Quel produit de ces deux grandeurs a la dimension d’un temps ?',
      solution:'τ = RC = 2 000 × 100 × 10⁻⁶ s = 0,2 s.',
      diagram:'<svg class="try-circuit" viewBox="0 0 280 100" fill="none" stroke="#2451c6" stroke-width="2.6"><path d="M25 37V19H106V8H164V30H106V19M164 19H242V46M221 46H263M221 55H263M242 55V86H25V67"/><circle cx="25" cy="52" r="15"/><path d="M19 47h12m-6-6v12m-6 6h12"/><g fill="#2451c6" stroke="none" font-size="14"><text x="130" y="51">R</text><text x="202" y="56">C</text></g></svg>'
    }
  ]
  let index = 0
  let track = 'MP'
  const input = get('input')
  const help = get('.try-help')
  const result = get('.try-result')
  function showHelp(kind) {
    for(const id of ['hint','solution']) {
      const button=get('[data-try="'+id+'"]')
      button.setAttribute('aria-expanded',kind===id)
      button.textContent=(id==='hint'?'Indice':'Correction')+(kind===id?' −':' +')
    }
    help.hidden=!kind
    help.textContent=questions[index][kind] || ''
  }
  function showExercise(next) {
    index=next
    const exercise=questions[index]
    get('.try-top span:first-child').textContent=track+' · '+exercise.subject
    get('.try-top span:last-child').textContent=exercise.duration
    get('h3').textContent=exercise.title
    get('.try-question').textContent=exercise.text
    get('.try-diagram').innerHTML=exercise.diagram
    input.placeholder=exercise.placeholder
    input.value=''
    result.textContent=''
    showHelp(null)
  }
  get('.try-entry').onsubmit=event=>{
    event.preventDefault()
    const normalized=input.value.trim().replace(',','.').replace(index===1?/\s*s$/i:/\s*livres?$/i,'')
    const correct=/^\d+(?:\.\d+)?$/.test(normalized) && Number(normalized)===questions[index].answer
    result.classList.toggle('correct',correct)
    result.textContent=correct?'✓ Bravo, tu as trouvé !':'Essaie encore ou ouvre l’indice.'
  }
  input.oninput=()=>{result.textContent=''}
  get('.try-links').onclick=event=>{
    const button=event.target.closest('[data-try]')
    if(!button)return
    if(button.dataset.try==='next')showExercise(1-index)
    else showHelp(button.getAttribute('aria-expanded')==='true'?null:button.dataset.try)
  }
  window.setExerciseTrack=value=>{
    track=value==='PSI'?'PSI':'MP'
    showExercise(track==='PSI'?1:0)
  }
  window.setExerciseTrack('MP')
})()

;(() => {


const find = selector => document.querySelector(selector)
function trackChange(track) {
  const mp = track === 'MP'
  document.querySelectorAll('.switch button').forEach(button=>button.setAttribute('aria-pressed',button.textContent===track))
  find('#track').textContent = mp?'MPSI et MP':'PSI'
  find('#courses').innerHTML = (mp?['92 cours de maths et de physique','92 fiches à imprimer','744 exercices avec indices et corrigés']:['Cours de maths et de physique','Fiches à imprimer','Exercices avec indices et corrigés']).map(item=>`<li>${item}</li>`).join('') + '<li>Corrigés du CNC <small>Bientôt</small></li>'
  find('#faqTrack').textContent = mp?'Les 92 cours couvrent les maths et la physique en MPSI et en MP.':'Tu retrouves les cours, fiches et exercices de maths et de physique en PSI.'
  window.setExerciseTrack(track)
}
function comparePlans() {
  find('#comparison').open=true
  find('#comparison').scrollIntoView({block:'center'})
}
const replies=[
  ['#bdf5ee','0 0','Le Mentor','On cherche une durée. Est-ce que R divisé par C te donne des secondes ?','Essaie de multiplier les unités de R et de C. Que donne Ω × F ?'],
  ['#ffdbb4','100% 0','Le Coach','Défi express ! Teste les unités de R / C et de R × C. Laquelle donne des secondes ?','Prends R = 1 kΩ et C = 1 mF. Convertis les deux valeurs avant de calculer.'],
  ['#fff0b2','0 100%','Le Prof','Écris la loi des mailles et remplace i par C du/dt. Quel terme multiplie la dérivée ?','Dans E = RC du/dt + u, repère le coefficient de du/dt et vérifie sa dimension.'],
  ['#e2ccff','100% 100%','Le Pote','Bchwiya 3lik ! Avant de valider, regarde les unités. Tu cherches des secondes, yak ?','Un ohm, c’est V/A. Un farad, c’est A·s/V. Essaie de les multiplier.']
]
let selected=0,second=false
function selectStyle(i) {
  selected=i
  second=false
  const [tint,pose,title,answer]=replies[i]
  find('#volt').style.setProperty('--tint',tint)
  find('#volt').style.setProperty('--pose',pose)
  document.querySelectorAll('.options button').forEach((button,k)=>button.setAttribute('aria-pressed',i===k))
  find('#speaker').textContent='Volt · '+title
  find('#answerVolt').textContent=answer
  find('#hintVolt').textContent='Un autre indice →'
}
function nextHint(){
  if(second)return selectStyle(selected)
  find('#answerVolt').textContent=replies[selected][4]
  find('#hintVolt').textContent='Revoir le premier indice'
  second=true
}
document.querySelectorAll('.options button').forEach((button,i)=>button.onclick=()=>selectStyle(i))
find('.jump').addEventListener('click',comparePlans)
find('#hintVolt').addEventListener('click',nextHint)
let chosenTrack=false
document.querySelectorAll('.switch button').forEach(button => {
  button.addEventListener('click', () => {
    chosenTrack=true
    trackChange(button.textContent.trim())
  })
})
trackChange('MP')
selectStyle(0)

// Read only the signed-in student's pricing context. Trying another track
// here must never change their programme or overwrite an exercise in progress.
function connectAccount() {
  if (!window.supabase) return
  const client=window.supabase.createClient(
    'https://szrrrqqpmjourdbckojw.supabase.co',
    'sb_publishable_sHZmN-PcQfQSomxWKJo3IA_BrvYYbh-',
    {auth:{detectSessionInUrl:false}}
  )
  const header=find('header a'),closing=find('.closing a'),free=find('.free .action')
  const guestLinks=[header,closing,free].map(link=>[link,link.getAttribute('href'),link.textContent])
  const description=find('.closing p'),guestDescription=description.textContent
  let currentId=null
  async function loadProfile(id) {
    const {data}=await client.from('profiles')
      .select('filiere,subscription_plan,subscription_status,subscription_ends_at')
      .eq('id',id).single()
    if (!data || currentId!==id) return
    const track=window.PrepagoCurriculum?.normalizeTrack(data.filiere)
    if (track==='PSI' && !chosenTrack && !find('.try-entry input').value) trackChange(track)
    if (data.subscription_status==='cancelled') return
    window.PrepagoMembership.profile(data)
    if (data.subscription_plan==='ai_plus' && data.subscription_status==='active' &&
        (!data.subscription_ends_at || Date.parse(data.subscription_ends_at)>Date.now())) {
      description.textContent='Ton offre actuelle · Prepago AI+'
      return
    }
    free.removeAttribute('href')
    free.textContent='Ton offre actuelle'
  }
  client.auth.onAuthStateChange((event,session)=>{
    const id=session?.user?.id || null
    if (id===currentId) return
    currentId=id
    chosenTrack=false
    trackChange('MP')
    for(const [link,href,label] of guestLinks) {
      link.href=id?'/':href
      link.textContent=id?'Retour à mon espace':label
    }
    description.textContent=id?'Retrouve tes révisions et tes annales dans ton espace.':guestDescription
    // The auth callback must release its session lock before querying Supabase.
    window.PrepagoMembership.reset()
    if (id) setTimeout(async () => {
      if (currentId!==id) return
      await loadProfile(id)
      if (currentId===id) window.PrepagoMembership.show(client,id)
    },0)
  })
}
connectAccount()

})()

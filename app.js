const STORAGE_KEY = 'prepaflow-v2';
let activeStorageKey = STORAGE_KEY;
let cloudSaveHandler = null;
const COLORS = ['#6558df','#3b82f6','#f59e0b','#22a06b','#ec4899','#8b5cf6'];
const defaultState = {
  subjects:[
    {id:'s1',name:'Mathématiques',symbol:'∑',color:'#6558df',chapters:[{id:'c1',name:'Algèbre linéaire',done:false},{id:'c2',name:'Analyse',done:false},{id:'c3',name:'Probabilités',done:false}]},
    {id:'s2',name:'Physique',symbol:'⚛',color:'#3b82f6',chapters:[{id:'c4',name:'Mécanique',done:false},{id:'c5',name:'Électromagnétisme',done:false},{id:'c6',name:'Thermodynamique',done:false}]},
    {id:'s3',name:'Sciences industrielles',symbol:'⚙',color:'#f59e0b',chapters:[{id:'c7',name:'Automatique',done:false},{id:'c8',name:'Mécanique des systèmes',done:false}]}
  ],
  tasks:[], events:[], focusSessions:[], xp:0, profileName:'Préparationnaire'
};
let state = loadState();
let currentPage = 'overview';
let calendarDate = new Date();
let timer = {duration:25*60,left:25*60,running:false,interval:null};

function loadState(key=activeStorageKey){try{return {...structuredClone(defaultState),...JSON.parse(sessionStorage.getItem(key)||'{}')}}catch{return structuredClone(defaultState)}}
function save(){try{sessionStorage.setItem(activeStorageKey,JSON.stringify(state))}catch{showToast('Stockage local indisponible. Gardez cette page ouverte pendant la synchronisation.')}updateSidebar();cloudSaveHandler?.(structuredClone(state))}
window.PrepagoState={
  snapshot:()=>structuredClone(state),
  legacyKey:STORAGE_KEY,
  useUser(userId){cloudSaveHandler=null;activeStorageKey=`prepago-user-${userId}`;let cached=null;try{if(sessionStorage.getItem(activeStorageKey))cached=loadState(activeStorageKey)}catch{}state=cached||structuredClone(defaultState);window.dispatchEvent(new Event('prepago:state-replaced'));return cached},
  replace(next){state={...structuredClone(defaultState),...(next||{})};try{sessionStorage.setItem(activeStorageKey,JSON.stringify(state))}catch{}window.dispatchEvent(new Event('prepago:state-replaced'));render()},
  refresh(next){
    state={...structuredClone(defaultState),...(next||{})};
    // An idle cloud update is not an account switch: preserve navigation and selections.
    if(typeof restoreRuntimeState==='function')restoreRuntimeState({preserveView:true});
    if(typeof learningSubjectId==='string'&&!state.subjects.some(subject=>subject.id===learningSubjectId))resetLearningSelection();
    window.PrepagoFocus?.refreshMirror?.();
    try{sessionStorage.setItem(activeStorageKey,JSON.stringify(state))}catch{}
    render();
  },
  reset(){cloudSaveHandler=null;activeStorageKey=STORAGE_KEY;state=structuredClone(defaultState);window.dispatchEvent(new Event('prepago:state-replaced'));render()},
  onSave(handler){cloudSaveHandler=handler}
};
function uid(prefix){return prefix+Date.now().toString(36)+Math.random().toString(36).slice(2,6)}
function esc(value){return String(value??'').replace(/[&<>'"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]))}
function allChapters(){return state.subjects.flatMap(s=>s.chapters||[])}
function doneChapters(){return allChapters().filter(c=>c.done).length}
function completedTasks(){return state.tasks.filter(t=>t.done).length}
function level(){return Math.floor(state.xp/500)+1}
function progressPercent(){const total=allChapters().length;return total?Math.round(doneChapters()/total*100):0}
function todayISO(){const d=new Date();return localISO(d)}
function localISO(d){return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`}
function formatDate(date=new Date()){return new Intl.DateTimeFormat('fr-FR',{weekday:'long',day:'numeric',month:'long'}).format(date).replace(/^./,c=>c.toUpperCase())}
function formatShort(iso){return new Intl.DateTimeFormat('fr-FR',{day:'numeric',month:'short'}).format(new Date(iso+'T12:00:00'))}
function showToast(message){const t=document.querySelector('#toast');t.textContent=message;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2200)}
function updateSidebar(){document.querySelector('#sideLevel').textContent=`Niveau ${level()}`;document.querySelector('#sideXp').textContent=`${state.xp} XP au total`}

const pageNames={overview:'Vue d’ensemble',subjects:'Mes matières',tasks:'Tâches quotidiennes',focus:'Concentration',progress:'Ma progression'};
function navigate(page){currentPage=page;document.querySelectorAll('.nav-item').forEach(b=>b.classList.toggle('active',b.dataset.page===page));document.querySelector('#breadcrumb').textContent=pageNames[page];document.querySelector('#sidebar').classList.remove('open');render()}
// The pages themselves: home.js, inside.js, calendar-workspace.js and focus-workspace.js.
let renderSubjects,renderTasks,renderProgress,renderTaskWorkspaceResults,taskWorkspaceRow,filterChapters,renderCalendar,renderFocus,renderOverview;
function render(){({overview:renderOverview,subjects:renderSubjects,tasks:renderTasks,focus:renderFocus,progress:renderProgress}[currentPage]||renderOverview)();updateSidebar()}

function header(title,subtitle,action=''){return `<header class="section-head page-header"><div><span class="eyebrow">MON ESPACE PRÉPA</span><h1>${title}</h1><p>${subtitle}</p></div>${action}</header>`}

function timeText(seconds){return `${String(Math.floor(seconds/60)).padStart(2,'0')}:${String(seconds%60).padStart(2,'0')}`}
function startTimer(){if(timer.running)return;timer.running=true;document.querySelector('#toggleTimer').textContent='Pause';timer.interval=setInterval(()=>{timer.left--;updateTimerUI();if(timer.left<=0)completeFocus()},1000)}
function pauseTimer(){timer.running=false;clearInterval(timer.interval);timer.interval=null;const b=document.querySelector('#toggleTimer');if(b)b.textContent='Démarrer'}
function resetTimer(){pauseTimer();timer.left=timer.duration;updateTimerUI()}
function updateTimerUI(){const display=document.querySelector('#timerDisplay'),ring=document.querySelector('#timerRing');if(display)display.textContent=timeText(Math.max(timer.left,0));if(ring)ring.style.setProperty('--timer-progress',`${(1-timer.left/timer.duration)*100}%`)}
function completeFocus(){pauseTimer();const minutes=Math.round(timer.duration/60);state.focusSessions.push({id:uid('f'),date:todayISO(),minutes});state.xp+=minutes*2;save();showToast(`Session terminée : +${minutes*2} XP`);timer.left=timer.duration;renderFocus()}

function achievement(icon,title,text,unlocked){return `<div class="achievement ${unlocked?'':'locked'}"><span class="achievement-icon">${icon}</span><div><strong>${title}</strong><small>${unlocked?'Débloqué':text}</small></div></div>`}

function openModal(title,fields,onSubmit){const back=document.querySelector('#modalBackdrop'),form=document.querySelector('#modalForm');document.querySelector('#modalTitle').textContent=title;form.innerHTML=fields+`<div class="form-actions"><button type="button" class="secondary-btn" id="cancelModal">Annuler</button><button class="primary-btn" type="submit">Enregistrer</button></div>`;back.hidden=false;setTimeout(()=>form.querySelector('input,select,textarea')?.focus(),30);document.querySelector('#cancelModal').onclick=closeModal;form.onsubmit=e=>{e.preventDefault();const data=Object.fromEntries(new FormData(form));onSubmit(data);closeModal();save();render();showToast('Enregistré')};}
function closeModal(){document.querySelector('#modalBackdrop').hidden=true}
function field(label,name,type='text',extra=''){return `<div class="field"><label for="${name}">${label}</label><input id="${name}" name="${name}" type="${type}" ${extra} required></div>`}
function subjectOptions(){return `<option value="">Aucune</option>${state.subjects.map(s=>`<option>${esc(s.name)}</option>`).join('')}`}

document.addEventListener('click',e=>{
  const go=e.target.closest('[data-go]');if(go)return navigate(go.dataset.go);
  const nav=e.target.closest('.nav-item');if(nav)return navigate(nav.dataset.page);
  if(e.target.id==='menuBtn')return document.querySelector('#sidebar').classList.toggle('open');
  if(e.target.id==='modalClose'||e.target.id==='modalBackdrop')return closeModal();
  if(e.target.id==='addSubject')return openModal('Ajouter une matière',field('Nom de la matière','name','text','maxlength="100" placeholder="Ex. Économie"'),d=>state.subjects.push({id:uid('s'),name:d.name,symbol:'•',color:COLORS[state.subjects.length%COLORS.length],chapters:[]}));
  const addCh=e.target.closest('[data-add-chapter]');if(addCh)return editLearningChapter(addCh.dataset.addChapter);
  const delS=e.target.closest('[data-delete-subject]');if(delS&&confirm('Supprimer cette matière et tous ses chapitres ?')){const subject=state.subjects.find(s=>s.id===delS.dataset.deleteSubject);if(typeof chapterEarnedXp==='function')state.xp=Math.max(0,state.xp-(subject?.chapters||[]).reduce((sum,c)=>sum+chapterEarnedXp(c),0));window.PrepagoCurriculum?.dismissSubject(state,subject);state.subjects=state.subjects.filter(s=>s.id!==delS.dataset.deleteSubject);save();render()}
  const delC=e.target.closest('[data-delete-chapter]');if(delC){const s=state.subjects.find(s=>s.id===delC.dataset.subject);s.chapters=s.chapters.filter(c=>c.id!==delC.dataset.deleteChapter);save();render()}
  if(e.target.id==='addTask')return openModal('Nouvelle tâche',field('Titre','title')+field('Date','date','date',`value="${todayISO()}"`)+field('Heure','time','time')+`<div class="field"><label for="subject">Matière</label><select name="subject" id="subject">${subjectOptions()}</select></div><div class="field"><label for="priority">Priorité</label><select name="priority" id="priority"><option value="high">Prioritaire</option><option value="medium" selected>Normale</option><option value="low">Flexible</option></select></div>`,d=>state.tasks.push({id:uid('t'),...d,done:false}));
  if(e.target.id==='addEvent')return openModal('Ajouter au planning',field('Titre','title')+field('Date','date','date',`value="${todayISO()}"`)+field('Heure','time','time')+`<div class="field"><label for="color">Couleur</label><input id="color" name="color" type="color" value="#6558df"></div>`,d=>state.events.push({id:uid('e'),...d}));
  const cal=e.target.closest('[data-cal]');if(cal){calendarDate.setMonth(calendarDate.getMonth()+(cal.dataset.cal==='next'?1:-1));renderTasks()}
  const dur=e.target.closest('[data-duration]');if(dur&&!timer.running){timer.duration=Number(dur.dataset.duration)*60;timer.left=timer.duration;renderFocus()}
  if(e.target.id==='toggleTimer')return timer.running?pauseTimer():startTimer();
  if(e.target.id==='resetTimer')return resetTimer();
});
document.addEventListener('change',e=>{
  if(e.target.matches('[data-chapter][data-subject]')){const s=state.subjects.find(s=>s.id===e.target.dataset.subject),c=s.chapters.find(c=>c.id===e.target.dataset.chapter);if(c){c.done=e.target.checked;state.xp=Math.max(0,state.xp+(c.done?50:-50));save();render();showToast(c.done?'+50 XP':'Chapitre rouvert')}}
  if(e.target.matches('[data-task]')){const t=state.tasks.find(t=>t.id===e.target.dataset.task);if(t){t.done=e.target.checked;t.completedAt=t.done?todayISO():null;state.xp=Math.max(0,state.xp+(t.done?25:-25));save();render();showToast(t.done?'+25 XP':'Tâche rouverte')}}
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!document.querySelector('.studio-popover'))closeModal()}); // the first Escape only closes an open list
document.querySelector('#modalBackdrop').addEventListener('click',e=>{if(e.target.id==='modalBackdrop')closeModal()});
updateSidebar();
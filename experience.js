// Small, connected workflows built on the existing per-account study state.
const eventCategories={study:'Révisions',class:'Cours',exam:'Examen',sport:'Sport',personal:'Personnel'};
let calendarView='month',chapterFilter='all',historyView='today',revisionDraft=[];
const eventEditorBeforeExperience=eventEditor;
eventEditor=function(id){
 eventEditorBeforeExperience(id);
 const form=document.querySelector('#modalForm'),event=state.events.find(e=>e.id===id);
 form.querySelector('.form-actions').insertAdjacentHTML('beforebegin',`<div class="field"><label for="eventCategory">Catégorie</label><select id="eventCategory" name="category">${Object.entries(eventCategories).map(([key,label])=>`<option value="${key}" ${event?.category===key?'selected':''}>${label}</option>`).join('')}</select></div>`);
};
function weekDates(date){const start=new Date(date+'T12:00:00');start.setDate(start.getDate()-(start.getDay()+6)%7);return Array.from({length:7},(_,i)=>{const d=new Date(start);d.setDate(d.getDate()+i);return localISO(d)})}
function prepareFocus(task){
 if(focusRun.running||focusRun.left<focusRun.duration){navigate('focus');showToast('Une session est déjà en cours. Termine-la avant de changer d’objectif.');return}
 const duration=Math.min(180,Math.max(1,Number(task.minutes)||25));
 Object.assign(state.focusSettings,{work:duration,subject:task.subject||'',objective:task.title});
 Object.assign(focusRun,{mode:'work',duration:duration*60,left:duration*60,subject:task.subject||'',objective:task.title,segments:{},taskId:task.id});persistFocus();navigate('focus');showToast('Session prête. Démarre quand tu veux.');
}
// Deterministic planner: suggested tasks are reviewed before any are saved.
function makeRevisionPlan(subjects,tasks,{start,days,daily,session}){
 const candidates=subjects.flatMap(s=>s.chapters.filter(c=>!c.done).map(c=>({subject:s.name,chapter:c.id,subjectId:s.id,title:`${LEARNING_STEPS.find(step=>!c.steps?.[step.key])?.label||'Valider le chapitre'} · ${c.name}`,units:chapterUnits(c)}))).sort((a,b)=>a.units-b.units||a.subject.localeCompare(b.subject,'fr'));
 const plan=[];let cursor=0;
 for(let day=0;day<days;day++){
  const d=new Date(start+'T12:00:00');d.setDate(d.getDate()+day);const date=localISO(d);
  let remaining=Math.max(0,daily-tasks.filter(t=>!t.done&&t.date===date).reduce((n,t)=>n+(Number(t.minutes)||0),0));
  while(remaining>=session&&cursor<candidates.length){const candidate=candidates[cursor++];if(tasks.some(t=>!t.done&&t.revisionChapter===candidate.chapter))continue;plan.push({...candidate,date,minutes:session});remaining-=session}
 }
 return plan;
}
renderAI=function(){
 document.querySelector('#page').innerHTML=header('Plan de révision','Transforme les chapitres à travailler en tâches concrètes.')+`<section class="planner-intro"><span class="planner-icon">${uiIcon('calendar')}</span><div><h2>Une semaine qui tient dans ton agenda.</h2><p>Les chapitres les moins avancés passent en premier. Le temps de tes tâches déjà prévues est déduit du budget quotidien.</p></div></section><div class="planner-layout"><section class="activity-panel"><h2>Ton rythme</h2><form id="revisionForm">${field('Commencer le','start','date',`value="${todayISO()}"`)}<div class="settings-grid">${field('Nombre de jours','days','number','min="1" max="14" value="7"')}${field('Budget quotidien (min)','daily','number','min="15" max="480" step="5" value="60"')}</div><div class="field"><label for="revisionSession">Durée d’une tâche</label><select id="revisionSession" name="session"><option value="25">25 min</option><option value="30" selected>30 min</option><option value="45">45 min</option><option value="60">60 min</option></select></div><button class="primary-btn" type="submit">Préparer mon plan</button></form><p class="helper">Planification selon ta progression, sans IA. Les recommandations AI+ restent en préparation.</p></section><section class="activity-panel" id="revisionResults" aria-live="polite"><div class="agenda-empty">${uiIcon('subjects')}<h2>Prévisualise avant d’ajouter</h2><p>Choisis ton rythme pour voir les tâches proposées. Tu pourras retirer celles qui ne te conviennent pas.</p><button class="link-btn" data-go="subjects">Gérer mes chapitres</button></div></section></div>`;
 document.querySelector('#revisionForm').onsubmit=e=>{e.preventDefault();const data=Object.fromEntries(new FormData(e.target));if(Number(data.daily)<Number(data.session)){showToast('Le budget quotidien doit couvrir au moins une tâche.');return}revisionDraft=makeRevisionPlan(state.subjects,state.tasks,{start:data.start,days:Number(data.days),daily:Number(data.daily),session:Number(data.session)});renderRevisionDraft()};
};
function renderRevisionDraft(){const target=document.querySelector('#revisionResults');target.innerHTML=`<div class="section-title-row"><h2>Ton plan proposé</h2><span>${revisionDraft.length} tâches</span></div>${revisionDraft.length?`<p class="helper">${revisionDraft.reduce((n,t)=>n+t.minutes,0)} minutes de révision · les créneaux horaires restent libres.</p><div class="revision-list">${revisionDraft.map((t,i)=>`<div class="revision-row"><div><span>${formatShort(t.date)} · ${t.minutes} min · ${esc(t.subject)}</span><strong>${esc(t.title)}</strong></div><button class="icon-btn" data-revision-remove="${i}" aria-label="Retirer ${esc(t.title)}">${uiIcon('close')}</button></div>`).join('')}</div><button class="primary-btn" data-revision-save>Ajouter ${revisionDraft.length} tâches à mon agenda</button>`:'<div class="agenda-empty"><h3>Aucune nouvelle tâche à proposer</h3><p>Ajoute des chapitres à travailler ou augmente ton budget quotidien. Les chapitres déjà planifiés ne sont pas ajoutés une seconde fois.</p><button class="secondary-btn" data-go="subjects">Voir mes matières</button></div>'}`}
const accountBeforeExperience=renderAccount;
renderAccount=function(){accountBeforeExperience();document.querySelector('#page').insertAdjacentHTML('beforeend',`<section class="activity-panel account-help"><h2>Bien utiliser Prepago</h2><div class="help-grid"><details><summary>Comment est calculée ma progression ?</summary><p>Chaque chapitre comporte cinq étapes. Tes validations, tâches terminées et sessions enregistrées alimentent tes résultats.</p></details><details><summary>Où retrouver mes notes ?</summary><p>Ouvre une matière, puis « Notes & ressource » sous un chapitre. Les notes d’annales se trouvent dans chaque épreuve CNC.</p></details><details><summary>Comment organiser mes révisions ?</summary><p>Prépare un plan de révision, ajuste les tâches et lance une session de concentration depuis le menu d’une tâche.</p></details><details><summary>Comment reprendre mon chrono ?</summary><p>Tu peux changer de page pendant une session. Retrouve-la dans Concentration pour la mettre en pause ou enregistrer ton travail.</p></details></div><div class="account-resources"><a class="secondary-btn" href="/methode/" target="_blank" rel="noopener">Découvrir la méthode</a><a class="link-btn" href="/confidentialite/" target="_blank" rel="noopener">Politique de confidentialité</a><a class="link-btn" href="/conditions/" target="_blank" rel="noopener">Conditions d’utilisation</a></div></section>`)};
pageNames.ai='Plan de révision';document.querySelector('[data-page="ai"]').innerHTML='<span class="icon"></span>Plan de révision';
document.addEventListener('input',e=>{if(e.target.id==='chapterQuery')filterChapters()});
document.addEventListener('change',e=>{
 if(e.target.id==='chapterFilter'){chapterFilter=e.target.value;filterChapters()}
 if(e.target.id==='calendarJump'&&e.target.value){selectedDay=e.target.value;calendarDate=new Date(selectedDay+'T12:00:00');render()}
 if(e.target.id==='historyView'){historyView=e.target.value;render()}
});
document.addEventListener('click',e=>{
 const view=e.target.closest('[data-calendar-view]');if(view){calendarView=view.dataset.calendarView;render()}
 const week=e.target.closest('[data-week]');if(week){const d=new Date(selectedDay+'T12:00:00');if(week.dataset.week==='today')selectedDay=todayISO();else{d.setDate(d.getDate()+7*Number(week.dataset.week));selectedDay=localISO(d)}calendarDate=new Date(selectedDay+'T12:00:00');render()}
 const focus=e.target.closest('[data-task-focus]');if(focus){const t=state.tasks.find(t=>t.id===focus.dataset.taskFocus);if(t)prepareFocus(t)}
 const duplicate=e.target.closest('[data-task-duplicate]');if(duplicate){const t=state.tasks.find(t=>t.id===duplicate.dataset.taskDuplicate);if(t){state.tasks.push({...t,id:uid('t'),title:t.title+' (copie)',done:false,completedAt:null,revisionChapter:null,date:todayISO()});save();render();showToast('Copie ajoutée pour aujourd’hui')}}
 const chapter=e.target.closest('[data-chapter-focus]');if(chapter){const s=state.subjects.find(s=>s.id===learningSubjectId),c=s?.chapters.find(c=>c.id===chapter.dataset.chapterFocus);if(c)prepareFocus({subject:s.name,title:c.name,minutes:state.focusSettings.work})}
 const subject=e.target.closest('[data-progress-subject]');if(subject){currentPage='subjects';resetLearningSelection(subject.dataset.progressSubject);render();window.scrollTo(0,0)}
 const remove=e.target.closest('[data-revision-remove]');if(remove){revisionDraft.splice(Number(remove.dataset.revisionRemove),1);renderRevisionDraft()}
 if(e.target.closest('[data-revision-save]')&&revisionDraft.length){const rows=revisionDraft.filter(r=>!state.tasks.some(t=>!t.done&&t.revisionChapter===r.chapter));state.tasks.push(...rows.map(r=>({id:uid('t'),title:r.title,subject:r.subject,date:r.date,minutes:r.minutes,time:'',priority:'medium',done:false,revisionChapter:r.chapter})));revisionDraft=[];taskView='all';taskQuery=taskSubjectFilter=taskPriorityFilter='';save();navigate('tasks');showToast(`${rows.length} tâches ajoutées. Tu peux ajuster leurs dates et durées.`)}
});
window.addEventListener('prepago:state-replaced',()=>{revisionDraft=[];chapterFilter='all';historyView='today'});
// Opening a new section always starts at its heading, including from long plans.
const navigateBeforeExperience=navigate;
navigate=function(page){const changed=currentPage!==page;const result=navigateBeforeExperience(page);if(changed)window.scrollTo({top:0,behavior:'instant'});return result};

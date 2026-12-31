// Prepago's shared study workspace. Existing storage keys and learning records are retained.
pageNames.overview='Aujourd’hui';pageNames.tasks='Tâches';pageNames.progress='Progression';
// Branding is defined in the shared HTML and brand stylesheet.
document.querySelectorAll('.nav-item').forEach(el=>{el.innerHTML=`<span class="icon"></span>${el.dataset.page==='overview'?'Vue d’ensemble':pageNames[el.dataset.page]}`});
const iconFiles={overview:'house',subjects:'book-open',tasks:'square-check',calendar:'calendar-days',focus:'timer',progress:'chart-no-axes-column-increasing',bolt:'zap',shield:'chart-no-axes-column-increasing',close:'x',plus:'plus',left:'chevron-left',right:'arrow-right',down:'chevron-down',play:'play',pause:'pause',menu:'menu',cnc:'files',note:'notebook-pen',check:'check',link:'link',math:'sigma',location:'map-pin'};
uiIcon=function(name){return `<img class="icon-svg" src="icons/${iconFiles[name]||'book-open'}.svg" alt="" aria-hidden="true">`};
let taskView='all';
header=function(title,subtitle,action=''){return `<div class="section-head"><div><h1>${esc(title)}</h1>${subtitle?`<p>${esc(subtitle)}</p>`:''}</div>${action}</div>`};
function subjectBadge(name){const s=state.subjects.find(s=>s.name===name);return name?`<span class="subject-label" style="--subject-color:${s?.color||'#1356de'}">${esc(name)}</span>`:''}
function taskRow(t,editable=false){return `<div class="desk-task ${t.done?'is-done':''}"><input type="checkbox" data-task="${esc(t.id)}" ${t.done?'checked':''} aria-label="Terminer : ${esc(t.title)}"><div class="task-copy"><strong>${esc(t.title)}</strong><div class="task-meta">${subjectBadge(t.subject)}${editable?`<span>${formatShort(t.date)}${t.time?' · '+esc(t.time):''}</span>`:''}${!t.done&&t.date<todayISO()?'<span class="overdue">En retard</span>':''}</div></div>${t.minutes?`<span class="task-duration">≈ ${Number(t.minutes)} min</span>`:''}${editable?`<button class="link-btn" data-task-edit="${esc(t.id)}">Modifier</button><button class="icon-btn" data-task-remove="${esc(t.id)}" aria-label="Supprimer : ${esc(t.title)}">${uiIcon('close')}</button>`:''}</div>`}
function nextStudy(){ensureLearningModel();let pair;const last=state.lastStudy;if(last){const s=state.subjects.find(s=>s.id===last.subject);const c=s?.chapters.find(c=>c.id===last.chapter&&!c.done);if(c)pair={s,c}}if(!pair)for(const s of state.subjects){const c=s.chapters.find(c=>!c.done);if(c){pair={s,c};break}}return pair}

let dashboardChartRange='week';
let dashboardDay=null;
function dashboardSelectedDay(){return dashboardDay||todayISO()}
function focusMinutesOn(date){
 const positive=value=>Number.isFinite(Number(value))?Math.max(0,Number(value)):0;
 const recorded=state.focusSessions.filter(session=>session.date===date).reduce((sum,session)=>sum+positive(session.minutes),0);
 const running=focusRun.mode==='work'?positive(focusRun.segments?.[date])/60:0;
 return recorded+running;
}
function dashboardPeriodDates(range){
 const now=new Date();
 if(range==='month')return Array.from({length:new Date(now.getFullYear(),now.getMonth()+1,0).getDate()},(_,index)=>localISO(new Date(now.getFullYear(),now.getMonth(),index+1)));
 const monday=new Date(now);monday.setDate(now.getDate()-((now.getDay()+6)%7));
 return Array.from({length:7},(_,index)=>{const date=new Date(monday);date.setDate(monday.getDate()+index);return localISO(date)});
}

function taskEditor(id,date=todayISO()){const t=state.tasks.find(t=>t.id===id)||{title:'',date,time:'',subject:'',priority:'medium',minutes:30};openModal(id?'Modifier la tâche':'Nouvelle tâche',field('Titre','title','text',`maxlength="180" value="${esc(t.title)}"`)+`<div class="settings-grid">${field('Date','date','date',`value="${esc(t.date)}"`)}${field('Durée estimée (min)','minutes','number',`min="1" max="600" value="${Number(t.minutes)||30}"`)}</div>`+field('Heure (facultative)','time','time',`value="${esc(t.time||'')}"`)+`<div class="field"><label for="subject">Matière</label><select name="subject" id="subject">${subjectOptions()}</select></div><div class="field"><label for="priority">Priorité</label><select name="priority" id="priority"><option value="high">Prioritaire</option><option value="medium">Normale</option><option value="low">Flexible</option></select></div>`,d=>{d.minutes=Number(d.minutes);if(id)Object.assign(t,d);else state.tasks.push({id:uid('t'),...d,done:false})});const f=document.querySelector('#modalForm');f.elements.time.required=false;f.elements.subject.value=t.subject;f.elements.priority.value=t.priority}
const renderPrevious=render;
render=function(){document.body.dataset.page=currentPage;renderPrevious();document.querySelectorAll('.nav-item').forEach(n=>{if(n.dataset.page===currentPage)n.setAttribute('aria-current','page');else n.removeAttribute('aria-current')})};
const previousFocusDisplay=updateFocusDisplay;
updateFocusDisplay=function(){previousFocusDisplay();const el=document.querySelector('#deskClock');if(el)el.textContent=timeText(Math.ceil(focusRun.left))};
const previousFinishFocus=finishFocus;
finishFocus=function(){previousFinishFocus();if(currentPage==='overview')render()};
document.addEventListener('click',e=>{const resume=e.target.closest('[data-resume-subject]');if(resume){currentPage='subjects';openLearningChapter(resume.dataset.resumeSubject,resume.dataset.resumeChapter);state.lastStudy={subject:learningSubjectId,chapter:resume.dataset.resumeChapter};save();document.querySelectorAll('.nav-item').forEach(n=>n.classList.toggle('active',n.dataset.page==='subjects'));render();document.querySelector(`[data-chapter-card="${resume.dataset.resumeChapter}"]`)?.scrollIntoView({block:'center',behavior:'smooth'})}const createTask=e.target.closest('[data-task-new]');if(createTask)taskEditor(undefined,createTask.dataset.taskDate||todayISO());const edit=e.target.closest('[data-task-edit]');if(edit)taskEditor(edit.dataset.taskEdit);const remove=e.target.closest('[data-task-remove]');if(remove&&confirm('Supprimer cette tâche ?')){const t=state.tasks.find(t=>t.id===remove.dataset.taskRemove);if(t?.done)state.xp=Math.max(0,state.xp-25);state.tasks=state.tasks.filter(t=>t.id!==remove.dataset.taskRemove);save();render()}const filter=e.target.closest('[data-task-view]');if(filter){taskView=filter.dataset.taskView;render()}const step=e.target.closest('[data-learning-step]');if(step){state.lastStudy={subject:step.dataset.subjectId,chapter:step.dataset.chapterId};save()}if(e.target.closest('#menuBtn'))document.querySelector('#menuBtn').setAttribute('aria-expanded',document.querySelector('#sidebar').classList.contains('open'))});
document.addEventListener('input',e=>{const el=e.target;if(el.matches('[data-chapter-notes],[data-chapter-resource]')){const c=state.subjects.find(s=>s.id===el.dataset.sid)?.chapters.find(c=>c.id===(el.dataset.chapterNotes||el.dataset.chapterResource));if(c){c[el.dataset.chapterNotes?'notes':'resource']=el.value;save()}}});
document.addEventListener('change',e=>{if(e.target.matches('[data-chapter-resource]'))render()});
document.addEventListener('click',event=>{
 const range=event.target.closest('[data-chart-range]');
 if(!range||!['week','month'].includes(range.dataset.chartRange))return;
 dashboardChartRange=range.dataset.chartRange;
 if(currentPage==='overview'){
  render();
  document.querySelector(`[data-chart-range="${dashboardChartRange}"]`)?.focus({preventScroll:true});
 }
});
document.addEventListener('click',event=>{
 const shift=event.target.closest('[data-dashboard-day]'),reset=event.target.closest('[data-dashboard-today]');
 if((!shift&&!reset)||currentPage!=='overview')return;
 if(reset)dashboardDay=null;
 else {const day=new Date(`${dashboardSelectedDay()}T12:00:00`);day.setDate(day.getDate()+Number(shift.dataset.dashboardDay));dashboardDay=localISO(day);}
 render();
 document.querySelector(reset?'[data-dashboard-today]':`[data-dashboard-day="${shift.dataset.dashboardDay}"]`)?.focus({preventScroll:true});
});
document.addEventListener('click',event=>{if(event.target.closest('[data-dashboard-new-event]')&&currentPage==='overview'){selectedDay=dashboardSelectedDay();eventEditor();}});
window.addEventListener('prepago:state-replaced',()=>{dashboardDay=null});
// Keep keyboard focus inside the active dialog and restore it on close.
let modalOpener;const baseOpenModal=openModal,baseCloseModal=closeModal;
openModal=function(...args){modalOpener=document.activeElement;baseOpenModal(...args)};
closeModal=function(){baseCloseModal();modalOpener?.focus()};
document.addEventListener('keydown',e=>{const back=document.querySelector('#modalBackdrop');if(e.key==='Tab'&&!back.hidden){const items=[...back.querySelectorAll('button,input,select,textarea,a[href]')].filter(n=>!n.disabled);const first=items[0],last=items.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}});
function syncMobileMenu(){const sidebar=document.querySelector('#sidebar');const mobile=matchMedia('(max-width:820px)').matches;sidebar.inert=mobile&&!sidebar.classList.contains('open');document.querySelector('#menuBtn').setAttribute('aria-expanded',sidebar.classList.contains('open'))}
window.addEventListener('resize',syncMobileMenu);
document.addEventListener('click',e=>{const sidebar=document.querySelector('#sidebar');if(sidebar.classList.contains('open')&&!e.target.closest('#sidebar,#menuBtn'))sidebar.classList.remove('open');syncMobileMenu()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){document.querySelector('#sidebar').classList.remove('open');syncMobileMenu()}});
syncMobileMenu();

// Sidebar progression mirrors the compact reference layout.
const updateSidebarBase=updateSidebar;
updateSidebar=function(){
 updateSidebarBase();
 const withinLevel=state.xp%500;
 const fill=document.querySelector('#sideXpFill');
 const ratio=document.querySelector('#sideXpRatio');
 const name=document.querySelector('#sideProfileName');
 const avatar=document.querySelector('.sidebar-avatar');
 if(fill)fill.style.width=`${withinLevel/5}%`;
 if(ratio)ratio.textContent=`${Math.round(withinLevel/5)} / 100`;
 const profile=state.profileName&&state.profileName!=='Préparationnaire'?state.profileName:'Lucas';
 if(name)name.textContent=profile;
 if(avatar)avatar.textContent=profile.split(/\s+/).map(part=>part[0]).join('').slice(0,2).toUpperCase();
 const topName=document.querySelector('#topbarProfileName');
 const topAvatar=document.querySelector('#topbarAvatar');
 if(topName)topName.textContent=profile.split(/\s+/)[0];
 if(topAvatar)topAvatar.textContent=profile[0].toUpperCase();
};
updateSidebar();

const topbarDate=document.querySelector('#topbarDate');
if(topbarDate){
 const now=new Date();
 topbarDate.dateTime=localISO(now);
 topbarDate.textContent=`${formatDate(now)} ${now.getFullYear()}`;
}

const topSearch=document.querySelector('#topSearch');
const topSearchResults=document.querySelector('#topSearchResults');
function searchStudyContent(query){
 const value=query.trim().toLocaleLowerCase('fr');
 if(!value)return [];
 const normalize=text=>text.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
 const words=normalize(value).split(/\s+/);
 const matches=text=>words.every(word=>normalize(text).includes(word));
 const courses=[], exercises=[];
 const regular=state.subjects.flatMap(subject=>{
  for(const chapter of subject.chapters||[]){
   const id=window.PrepagoIT?.[chapter.curriculumId], title=window.PrepagoITExtensions?.[id];
   if(!title)continue;
   if(matches(title))courses.push({subject,chapter,title,part:'course'});
   window.PrepagoITTasks[id].forEach((prompt,i)=>{
    if(matches(title+' '+prompt))exercises.push({subject,chapter,title:title+' · Exercice '+(i+1),part:i?'advanced':'easy',target:i?i-1:0});
   });
  }
  const subjectMatch=subject.name.toLocaleLowerCase('fr').includes(value)?[{subject,chapter:null}]:[];
  const chapters=(subject.chapters||[]).filter(chapter=>chapter.name.toLocaleLowerCase('fr').includes(value)).map(chapter=>({subject,chapter}));
  return [...subjectMatch,...chapters];
 });
 return [...regular,...courses,...exercises].slice(0,6);
}
function showSearchResults(){
 const results=searchStudyContent(topSearch.value);
 if(!topSearch.value.trim()){topSearchResults.hidden=true;return}
 topSearchResults.innerHTML=results.length?results.map(({subject,chapter,title,part,target})=>`<button type="button" data-search-subject="${subject.id}" ${chapter?`data-search-chapter="${chapter.id}"`:''} ${part?`data-part="${part}" data-target="${target??''}"`:''}><span>${uiIcon(chapter?'note':'subjects')}</span><span><strong>${esc(title||chapter?.name||subject.name)}</strong>${chapter?`<small>${esc(subject.name)}</small>`:'<small>Matière</small>'}</span></button>`).join(''):'<p>Aucun résultat</p>';
 topSearchResults.hidden=false;
}
topSearch?.addEventListener('input',showSearchResults);
topSearch?.addEventListener('keydown',event=>{if(event.key==='Enter'){event.preventDefault();topSearchResults.querySelector('button')?.click()}if(event.key==='Escape'){topSearchResults.hidden=true;topSearch.blur()}});

document.addEventListener('click',event=>{
 const result=event.target.closest('[data-search-subject]');
 if(result){
  currentPage='subjects';openLearningChapter(result.dataset.searchSubject,result.dataset.searchChapter);
  if(result.dataset.searchChapter)state.lastStudy={subject:learningSubjectId,chapter:result.dataset.searchChapter};
  document.querySelectorAll('.nav-item').forEach(item=>item.classList.toggle('active',item.dataset.page==='subjects'));
  topSearchResults.hidden=true;topSearch.value='';
  if(result.dataset.part){
   const {searchSubject,searchChapter,part,target}=result.dataset;
   window.PrepagoCourse.open(searchSubject,searchChapter,{piece:1,part,revision:true,target:target===''?undefined:Number(target)});
   return;
  }
  render();
  if(result.dataset.searchChapter)document.querySelector(`[data-chapter-card="${result.dataset.searchChapter}"]`)?.scrollIntoView({block:'center',behavior:'smooth'});
  return;
 }
 const notificationButton=event.target.closest('#notificationBtn');
 const notificationPanel=document.querySelector('#notificationPanel');
 if(notificationButton){const opening=notificationPanel.hidden;notificationPanel.hidden=!opening;notificationButton.setAttribute('aria-expanded',opening);return}
 if(!event.target.closest('.notification-wrap')){notificationPanel.hidden=true;document.querySelector('#notificationBtn')?.setAttribute('aria-expanded','false')}
 if(!event.target.closest('.topbar-search'))topSearchResults.hidden=true;
 const trigger=event.target.closest('[data-action="profile"]');
 if(!trigger)return;
 const profile=state.profileName&&state.profileName!=='Préparationnaire'?state.profileName:'Lucas';
 openModal('Profil étudiant',field('Nom complet','name','text',`value="${esc(profile)}"`),data=>{state.profileName=data.name.trim()||'Lucas'});
});

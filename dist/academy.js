// Chapter mastery and CNC archives workspace. Data is stored with the existing PrépaFlow profile.
iconPaths.cnc='<path d="M7 3h8l4 4v14H7Z"/><path d="M15 3v5h5M10 12h6m-6 4h6M4 7H2v14h12"/>';
iconPaths.note='<path d="M5 3h14v18H5Z"/><path d="M8 8h8m-8 4h8m-8 4h5"/>';
iconPaths.check='<path d="m5 12 4 4L19 6"/>';
iconPaths.link='<path d="M10 13a5 5 0 0 0 7.1.1l2-2a5 5 0 0 0-7.1-7.1l-1.1 1.1M14 11a5 5 0 0 0-7.1-.1l-2 2A5 5 0 0 0 12 20l1.1-1.1"/>';
pageNames.cnc='Concours';

const LEARNING_STEPS=[
 {key:'course',label:'Cours',xp:10},
 {key:'summary',label:'Résumé',xp:15},
 {key:'easy',label:'Exercices faciles',xp:20},
 {key:'advanced',label:'Exercices avancés',xp:30}
];
const FULL_CHAPTER_XP=100;
function ensureLearningModel(){
 let changed=false,legacyFinished=0;
 state.subjects.forEach(subject=>{
  const organizationType=PrepagoSubjectOrganization.isPhysics(subject)?'physics':'standard';
  if(subject.organizationType!==organizationType){
   subject.organizationType=organizationType;changed=true;
  }
  (subject.chapters||[]).forEach(chapter=>{
   if(!chapter.steps){
    chapter.steps={course:!!chapter.done,summary:!!chapter.done,easy:!!chapter.done,advanced:!!chapter.done};
    if(chapter.done)legacyFinished++;
    changed=true;
   }
   if(typeof chapter.done!=='boolean'){chapter.done=false;changed=true}
  });
 });
 if(!state.learningSystemV2){state.xp+=legacyFinished*50;state.learningSystemV2=true;changed=true}
 if(changed)save();
}
function chapterUnits(chapter){return LEARNING_STEPS.filter(step=>chapter.steps?.[step.key]).length+(chapter.done?1:0)}
function subjectMastery(subject){const total=(subject.chapters||[]).length*5,done=(subject.chapters||[]).reduce((sum,c)=>sum+chapterUnits(c),0);return total?Math.round(done/total*100):0}
ensureLearningModel();

const CNC_SUBJECTS={
 MP:['Mathématiques I','Mathématiques II','Physique I','Physique II','Chimie','Informatique','Sciences industrielles','Culture arabe et traduction','Français','Anglais'],
 PSI:['Mathématiques I','Mathématiques II','Physique I','Physique II','Chimie','Sciences industrielles','Informatique','Culture arabe et traduction','Français','Anglais'],
 TSI:['Mathématiques I','Mathématiques II','Physique I','Physique II','Chimie','Informatique','Génie électrique','Génie mécanique','Culture arabe et traduction','Français','Anglais'],
 ECT:['Mathématiques','Économie et droit','Gestion et management','Culture générale','Français','Anglais','Culture arabe et traduction'],
 ECS:['Mathématiques I','Mathématiques II','Culture générale','Géopolitique','Économie','Français','Anglais'],
 EST:['Mathématiques','Physique','Chimie','Sciences industrielles','Informatique','Français','Anglais']
};
function cncContest(filiere){return ['ECS','ECT'].includes(filiere)?'CNAEM':'CNC'}
const FILIERE_NAMES={MP:'Mathématiques–Physique',PSI:'Physique–Sciences de l’ingénieur',TSI:'Technologie et sciences industrielles',ECS:'Économique et commerciale, option scientifique',ECT:'Économique et commerciale, option technologique',EST:'Économie, sciences et technologie (ancienne catégorie)'};
state.cnc={papers:{},...state.cnc};state.cnc.papers=state.cnc.papers||{};
const CNC_FILIERE_TONES={MP:'blue',PSI:'violet',TSI:'amber',ECS:'green',ECT:'rose',EST:'slate'};
function cncDuration(paper){const d=Number(paper?.timerDuration);return Number.isFinite(d)&&d>=300?Math.min(d,8*3600):4*3600}
let cncView={screen:'filieres',filiere:null,subject:null,year:null};
let cncTimer=state.cnc.timer||{paperId:null,duration:4*3600,left:4*3600,running:false,stamp:0};
function paperId(filiere,subject,year){return `${filiere}:${subject}:${year}`}
function getPaper(filiere,subject,year){const id=paperId(filiere,subject,year);return state.cnc.papers[id]||(state.cnc.papers[id]={id,filiere,subject,year,url:'',notes:'',score:'',done:false,timerLeft:4*3600})}
// Every year of a subject. Reading the list does not create empty papers in the student's workspace.
function cncPapers(filiere,subject){
 const now=new Date().getFullYear(),years=subject==='Mathématiques (sujet unique)'?[2020]:[...new Set([...Array.from({length:10},(_,i)=>now-i),...(window.PrepagoCncLibrary?.years(filiere,subject)||[])])].sort((a,b)=>b-a);
 return years.map(year=>state.cnc.papers[paperId(filiere,subject,year)]||{id:paperId(filiere,subject,year),filiere,subject,year,url:'',score:'',done:false});
}
function cncHasDocument(paper){return Boolean(window.PrepagoCncLibrary?.find(paper)||paper.url)}
function openPaper(filiere,subject,year){settleCncTimer();const paper=getPaper(filiere,subject,year);if(cncTimer.paperId!==paper.id){const d=cncDuration(paper);cncTimer={paperId:paper.id,duration:d,left:Number.isFinite(Number(paper.timerLeft))?Math.min(d,Math.max(0,Number(paper.timerLeft))):d,running:false,stamp:0}}cncView={screen:'paper',filiere,subject,year};persistCnc();render()}
function persistCnc(){state.cnc.timer=cncTimer;save()}
// These competitions are not part of the shared CNC/CNAEM catalogue.
const FRENCH_CONCOURS=['X-ENS','Mines-Ponts','Centrale-Supélec','CCINP','e3a-Polytech'];
function cncOwnFiliere(){const id=window.PrepagoCurriculum?.normalizeTrack?.(window.PrepagoAccount?.profile?.filiere);return CNC_SUBJECTS[id]?id:null}
function cncCrumbs(){
 const {icon}=window.PrepagoInside,items=[`<button type="button" data-cnc-home>${icon('left',16)}Concours</button>`];
 if(cncView.subject)items.push(`<button type="button" data-cnc-filiere="${cncView.filiere}">${cncContest(cncView.filiere)} ${cncView.filiere}</button>`);
 if(cncView.year)items.push(`<button type="button" data-cnc-subject>${esc(cncView.subject)}</button>`);
 return items.join('<i aria-hidden="true">/</i>');
}
function cncSubjectCards(filiere){
 const {icon,subjectStyle,plural}=window.PrepagoInside;
 return `<div class="in-exams">${CNC_SUBJECTS[filiere].map(subject=>{
  const {tone,icon:symbol}=subjectStyle(subject),papers=cncPapers(filiere,subject),done=papers.filter(p=>p.done).length;
  const published=papers.filter(p=>window.PrepagoCncLibrary?.find(p)).length,personal=papers.filter(p=>p.url&&!window.PrepagoCncLibrary?.find(p)).length;
  const status=published?plural(published,'sujet'):window.PrepagoCncLibrary?.availability?.()||'Catalogue en attente';
  return `<button type="button" class="in-exam tone-${tone}" data-cnc-open-subject="${filiere}|${esc(subject)}"><i>${icon(symbol,24)}</i><span><strong>${esc(subject)}</strong><small>${status}${personal?` · ${plural(personal,'lien privé','liens privés')}`:''}${done?` · ${plural(done,'fait')}`:''}</small></span>${icon('right',20)}</button>`;
 }).join('')}</div>`;
}
function cncFiliereCards(list){
 return `<div class="in-tracks">${list.map(f=>`<button type="button" class="in-track tone-${CNC_FILIERE_TONES[f]||'blue'}" data-cnc-filiere="${f}"><b>${f}</b><span><strong>${FILIERE_NAMES[f]}</strong><small>${cncContest(f)} · ${CNC_SUBJECTS[f].length} matières</small></span></button>`).join('')}</div>`;
}
function cncHomeScreen(){
 const own=cncOwnFiliere(),others=Object.keys(CNC_SUBJECTS).filter(f=>f!==own);
 return `${window.PrepagoInside.head({title:'Concours',meta:['Annales du CNC et du CNAEM','Avec ton chrono et tes notes']})}
 <div data-cnc-filters></div>
 <div class="in-cnc-home">${own?`<section class="in-own"><h2>Ta filière, ${own}</h2><p>${cncContest(own)} · ${FILIERE_NAMES[own]}</p>${cncSubjectCards(own)}</section>`:''}
 <section class="in-others"><h2>${own?'Les autres filières':'Choisis ta filière'}</h2>${cncFiliereCards(others)}</section>
 <section class="in-french"><h2>Concours français</h2><p>Aucun sujet ni corrigé disponible ici pour ces concours.</p><ul>${FRENCH_CONCOURS.map(name=>`<li>${name}</li>`).join('')}</ul></section></div>
 <div data-cnc-note></div>`;
}
function cncSubjectsScreen(){
 const f=cncView.filiere;
 return `${window.PrepagoInside.head({title:`Filière ${f}`,meta:[cncContest(f),FILIERE_NAMES[f]],crumbs:cncCrumbs()})}<div data-cnc-note></div>${cncSubjectCards(f)}`;
}
function cncYearsScreen(){
 const {icon,head,subjectStyle,plural}=window.PrepagoInside,{filiere,subject}=cncView,{tone,icon:symbol}=subjectStyle(subject),papers=cncPapers(filiere,subject),done=papers.filter(p=>p.done).length;
 const published=papers.filter(p=>window.PrepagoCncLibrary?.find(p)).length;
 const availability=published?plural(published,'sujet publié','sujets publiés'):window.PrepagoCncLibrary?.availability?.()||'Catalogue en attente';
 const row=p=>{const record=window.PrepagoCncLibrary?.find(p),ready=cncHasDocument(p),corrected=!!(record?.correction_path||record?.correction_url);
  return `<button type="button" class="in-paper${ready?'':' is-empty'}" data-cnc-year="${p.year}"><b>${p.year}</b><span><strong>${record?corrected?'Sujet et corrigé':'Sujet sans corrigé':ready?'Lien privé':'Sujet à ajouter'}</strong><small>${ready?'':'Ajoute le lien de ton PDF'}</small></span>${p.score!==''?`<em>${esc(p.score)}/20</em>`:''}${p.done?`<span class="in-state is-done">${icon('check',14)}Terminé</span>`:''}${icon('right',20)}</button>`};
 return `<div class="in-tone tone-${tone}">${head({title:`<span class="in-title-icon">${icon(symbol,28)}</span>${esc(subject)}`,meta:[`${cncContest(filiere)} ${filiere}`,availability,done?plural(done,'terminé'):''],crumbs:cncCrumbs()})}<div data-cnc-note></div>${!published?'<p class="in-muted">Choisis une année pour ajouter ton lien privé, utiliser le chrono ou retrouver tes notes.</p>':''}<section class="in-card in-papers">${papers.map(row).join('')}</section></div>`;
}
function renderCnc(){
 const screen={filieres:cncHomeScreen,subjects:cncSubjectsScreen,years:cncYearsScreen,paper:renderPaperWorkspace}[cncView.screen];
 document.querySelector('#page').innerHTML=`<div class="in-page" data-cnc>${screen()}</div>`;refreshIcons();updateCncClock();
}
function renderPaperWorkspace(){
 const {icon,head,subjectStyle}=window.PrepagoInside,paper=getPaper(cncView.filiere,cncView.subject,cncView.year),{tone,icon:symbol}=subjectStyle(paper.subject),name=`${cncContest(paper.filiere)} ${esc(paper.subject)} ${paper.year}`;
 const safeUrl=/^https?:\/\//i.test(paper.url)?esc(paper.url):'';
 const viewer=safeUrl?`<div class="in-paper-tools"><button type="button" class="in-primary" data-open-paper>${icon('external',16)}Ouvrir le sujet</button><button type="button" class="in-button" data-edit-paper-link>Modifier le lien</button></div><iframe class="paper-frame" src="${safeUrl}" title="Sujet ${name}"></iframe>`
  :`<div class="in-empty"><strong>Sujet à ajouter</strong><p>Ajoute le lien du PDF quand tu l’as. Ton chrono et tes notes sont déjà prêts.</p><button type="button" class="in-primary" data-edit-paper-link>Ajouter le lien du sujet</button></div>`;
 return `<div class="in-tone tone-${tone}">${head({title:`<span class="in-title-icon">${icon(symbol,28)}</span>${esc(paper.subject)} ${paper.year}`,meta:[`${cncContest(paper.filiere)} ${paper.filiere}`,paper.done?'Épreuve terminée':''],crumbs:cncCrumbs()})}<div data-cnc-note></div>
 <div class="in-cols in-paper-cols"><section class="in-card paper-viewer">${viewer}</section><aside class="in-side">
 <section class="in-card in-chrono"><h2>Chrono d’épreuve</h2><div class="exam-clock" id="cncClock" role="timer" aria-label="Temps restant">${formatCncTime(cncTimer.left)}</div>${cncDurationPicker()}<div class="in-chrono-actions"><button type="button" class="in-primary" data-cnc-timer="toggle">${cncTimer.running?`${uiIcon('pause')}Pause`:`${icon('play',16,true)}Démarrer`}</button><button type="button" class="in-button" data-cnc-timer="reset">Réinitialiser</button></div></section>
 <section class="in-card in-attempt"><h2>Ton résultat</h2><label class="score-line"><input id="paperScore" type="number" min="0" max="20" step="0.25" value="${esc(paper.score)}" placeholder="—" aria-label="Note sur 20"><span>/ 20</span></label><button type="button" class="${paper.done?'in-button is-complete':'in-primary'}" data-complete-paper>${paper.done?`${icon('check',16)}Épreuve terminée`:'Marquer comme terminée · 150 XP'}</button></section>
 <section class="in-card in-notes"><h2>Tes notes</h2><textarea class="cnc-notes" id="cncNotes" rows="6" aria-label="Notes sur cette épreuve" placeholder="Méthodes à retenir, erreurs, questions à revoir…">${esc(paper.notes)}</textarea><p class="in-muted">Enregistré automatiquement.</p></section></aside></div></div>`;
}

function cncDurationPicker(){const d=cncTimer.duration||4*3600,h=Math.floor(d/3600),m=Math.round(d%3600/60),lock=cncTimer.running?'disabled':'';return `<div class="exam-duration" role="group" aria-label="Durée de l’épreuve"><span class="exam-duration-label">Durée</span><div class="exam-duration-presets">${[2,3,4].map(x=>`<button type="button" class="${d===x*3600?'active':''}" data-cnc-duration="${x*3600}" aria-pressed="${d===x*3600}" ${lock}>${x} h</button>`).join('')}</div><div class="exam-duration-custom"><label><input type="number" id="cncDurH" min="0" max="8" value="${h}" inputmode="numeric" aria-label="Heures" ${lock}><span>h</span></label><label><input type="number" id="cncDurM" min="0" max="59" step="5" value="${m}" inputmode="numeric" aria-label="Minutes" ${lock}><span>min</span></label></div></div>`}
function setCncDuration(seconds){seconds=Math.round(Math.min(8*3600,Math.max(300,Number(seconds)||0)));settleCncTimer();cncTimer.duration=seconds;cncTimer.left=seconds;cncTimer.running=false;const paper=state.cnc.papers[cncTimer.paperId];if(paper){paper.timerDuration=seconds;paper.timerLeft=seconds}persistCnc();
 // Update in place so focus stays in the hours/minutes fields.
 updateCncClock();document.querySelectorAll('[data-cnc-duration]').forEach(b=>{const on=Number(b.dataset.cncDuration)===seconds;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on))});const h=document.querySelector('#cncDurH'),m=document.querySelector('#cncDurM');if(h&&document.activeElement!==h)h.value=Math.floor(seconds/3600);if(m&&document.activeElement!==m)m.value=Math.round(seconds%3600/60)}
function formatCncTime(seconds){const s=Math.max(0,Math.ceil(seconds));return `${String(Math.floor(s/3600)).padStart(2,'0')}:${String(Math.floor(s%3600/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`}
let lastCncCheckpoint=0;
function settleCncTimer(now=Date.now()){if(!cncTimer.running)return;const elapsed=Math.max(0,(now-cncTimer.stamp)/1000);cncTimer.left=Math.max(0,cncTimer.left-elapsed);cncTimer.stamp=now;const paper=state.cnc.papers[cncTimer.paperId];if(paper)paper.timerLeft=cncTimer.left;if(cncTimer.left<=0){cncTimer.running=false;showToast('Temps écoulé — l’épreuve reste ouverte');persistCnc()}else if(now-lastCncCheckpoint>=15000){lastCncCheckpoint=now;persistCnc()}}
function updateCncClock(){const el=document.querySelector('#cncClock');if(el)el.textContent=formatCncTime(cncTimer.left)}
function editPaperLink(){const paper=getPaper(cncView.filiere,cncView.subject,cncView.year);openModal('Ajouter le sujet '+cncContest(paper.filiere),field('Lien du PDF ou document','url','url',`placeholder="https://…" value="${esc(paper.url)}"`),d=>{if(!/^https?:\/\//i.test(d.url))return;paper.url=d.url});}

const renderWithProductivity=render;
render=function(){if(currentPage==='cnc')renderCnc();else renderWithProductivity();refreshIcons()};
document.addEventListener('click',e=>{
 const toggle=e.target.closest('[data-toggle-subject]');if(toggle){state.openSubject=state.openSubject===toggle.dataset.toggleSubject?'none':toggle.dataset.toggleSubject;save();render()}
 const stepButton=e.target.closest('[data-learning-step]');if(stepButton){const subject=state.subjects.find(s=>s.id===stepButton.dataset.subjectId),chapter=subject?.chapters.find(c=>c.id===stepButton.dataset.chapterId);if(chapter){const step=LEARNING_STEPS.find(s=>s.key===stepButton.dataset.learningStep),next=!chapter.steps[step.key];chapter.steps[step.key]=next;if(!next&&chapter.done){chapter.done=false;chapter.completedAt=null;state.xp=Math.max(0,state.xp-25)}state.xp=Math.max(0,state.xp+(next?step.xp:-step.xp));save();render();showToast(next?`+${step.xp} XP · ${step.label}`:'Étape rouverte')}}
 const finish=e.target.closest('[data-chapter-finish]');if(finish&&!finish.disabled){const subject=state.subjects.find(s=>s.id===finish.dataset.subjectId),chapter=subject?.chapters.find(c=>c.id===finish.dataset.chapterId);if(chapter){chapter.done=!chapter.done;state.xp=Math.max(0,state.xp+(chapter.done?25:-25));save();render();showToast(chapter.done?`Chapitre terminé · ${FULL_CHAPTER_XP} XP au total`:'Chapitre rouvert')}}
 if(e.target.closest('[data-cnc-home]')){cncView={screen:'filieres',filiere:null,subject:null,year:null};render()}
 const filiere=e.target.closest('[data-cnc-filiere]');if(filiere){cncView={screen:'subjects',filiere:filiere.dataset.cncFiliere,subject:null,year:null};render()}
 const subject=e.target.closest('[data-cnc-open-subject]');if(subject){const [f,name]=subject.dataset.cncOpenSubject.split('|');cncView={screen:'years',filiere:f,subject:name,year:null};render();window.scrollTo(0,0)}
 if(e.target.closest('[data-cnc-subject]')){cncView.screen='years';cncView.year=null;render()}
 const year=e.target.closest('[data-cnc-year]');if(year)openPaper(cncView.filiere,cncView.subject,Number(year.dataset.cncYear));
 if(e.target.closest('[data-edit-paper-link]'))editPaperLink();
 if(e.target.closest('[data-open-paper]')){const paper=getPaper(cncView.filiere,cncView.subject,cncView.year);if(/^https?:\/\//i.test(paper.url))window.open(paper.url,'_blank','noopener')}
 const durationButton=e.target.closest('[data-cnc-duration]');if(durationButton&&!cncTimer.running)setCncDuration(durationButton.dataset.cncDuration);
 const timerButton=e.target.closest('[data-cnc-timer]');if(timerButton){settleCncTimer();if(timerButton.dataset.cncTimer==='reset'){cncTimer.left=cncTimer.duration;cncTimer.running=false}else{cncTimer.running=!cncTimer.running;cncTimer.stamp=Date.now()}const paper=state.cnc.papers[cncTimer.paperId];if(paper)paper.timerLeft=cncTimer.left;persistCnc();render()}
 if(e.target.closest('[data-complete-paper]')){const paper=getPaper(cncView.filiere,cncView.subject,cncView.year);paper.done=!paper.done;paper.completedAt=paper.done?todayISO():null;state.xp=Math.max(0,state.xp+(paper.done?150:-150));save();render();showToast(paper.done?'+150 XP · Épreuve terminée':'Épreuve rouverte')}
});
document.addEventListener('change',e=>{if((e.target.id==='cncDurH'||e.target.id==='cncDurM')&&!cncTimer.running){const h=Math.max(0,Number(document.querySelector('#cncDurH')?.value)||0),m=Math.max(0,Number(document.querySelector('#cncDurM')?.value)||0);setCncDuration(h*3600+m*60)}});
document.addEventListener('input',e=>{if(e.target.id==='cncNotes'){const paper=getPaper(cncView.filiere,cncView.subject,cncView.year);paper.notes=e.target.value;save()}if(e.target.id==='paperScore'){const paper=getPaper(cncView.filiere,cncView.subject,cncView.year);paper.score=e.target.value;save()}});
setInterval(()=>{settleCncTimer();updateCncClock()},1000);window.addEventListener('pagehide',()=>{settleCncTimer();persistCnc()});

let learningSubjectId=null,learningSubjectLevel=null,learningPhysicsTheme=null;
const subjectOrganization=PrepagoSubjectOrganization;
function chapterEarnedXp(chapter){return LEARNING_STEPS.reduce((total,step)=>total+(chapter.steps?.[step.key]?step.xp:0),0)+(chapter.done?25:0)}
let subjectOverviewFilter='all',subjectOverviewSort='name',subjectOverviewView='grid';
const navigateWithSubjectHub=navigate;
navigate=function(page){if(page==='subjects')resetLearningSelection();return navigateWithSubjectHub(page)};
document.addEventListener('click',e=>{
 const filter=e.target.closest('[data-subject-filter]');if(filter){subjectOverviewFilter=filter.dataset.subjectFilter;render();return}
 const view=e.target.closest('[data-subject-view]');if(view){subjectOverviewView=view.dataset.subjectView;render();return}
 const open=e.target.closest('[data-open-learning-subject]');if(open){resetLearningSelection(open.dataset.openLearningSubject);render()}
 if(e.target.closest('[data-back-to-subjects]')){resetLearningSelection();render()}
 const remove=e.target.closest('[data-remove-learning-chapter]');if(remove){const subject=state.subjects.find(item=>item.id===remove.dataset.subjectId),chapter=subject?.chapters.find(item=>item.id===remove.dataset.removeLearningChapter);if(subject&&chapter&&confirm(`Supprimer le chapitre « ${chapter.name} » ?`)){state.xp=Math.max(0,state.xp-chapterEarnedXp(chapter));window.PrepagoCurriculum?.dismissChapter(state,chapter);subject.chapters=subject.chapters.filter(item=>item.id!==chapter.id);save();render();showToast('Chapitre supprimé')}}
});
document.addEventListener('change',e=>{if(e.target.matches('[data-subject-sort]')){subjectOverviewSort=e.target.value;render()}});

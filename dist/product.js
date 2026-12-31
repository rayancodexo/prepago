// Product improvements extend the existing workspace without replacing its data model.
pageNames.overview='Dashboard'; pageNames.subjects='Matières'; pageNames.account='Mon compte'; pageNames.ai='AI Planner';
iconFiles.ai='zap';
const aiNav=document.createElement('button');
aiNav.className='nav-item'; aiNav.dataset.page='ai';
aiNav.innerHTML='<span class="icon"></span>AI Planner';
document.querySelector('#mainNav').append(aiNav);
document.querySelectorAll('.nav-item').forEach(n=>n.innerHTML=`<span class="icon"></span>${pageNames[n.dataset.page]}`);
document.querySelectorAll('[data-action="profile"]').forEach(n=>{n.removeAttribute('data-action');n.dataset.go='account'});
document.querySelector('.notification-dot')?.remove();
document.querySelector('#notificationBtn').addEventListener('click',()=>{
 const due=state.tasks.filter(t=>!t.done&&t.date<=todayISO()).slice(0,5);
 document.querySelector('#notificationPanel').innerHTML='<strong>Échéances à suivre</strong>'+ (due.length?due.map(t=>`<p>${esc(t.title)} · ${t.date<todayISO()?'En retard':'Aujourd’hui'}</p>`).join('')+'<button class="link-btn" data-go="tasks">Voir mes tâches</button>':'<p>Aucune tâche en retard ou à terminer aujourd’hui.</p>');
});
const productOpenModal=openModal;
openModal=function(...args){productOpenModal(...args);document.querySelectorAll('#modalForm input[type="text"][required]').forEach(input=>{input.pattern='.*\\S.*';input.title='Saisissez au moins un caractère autre qu’un espace.'})};

function restoreRuntimeState(options={}){
 state.focusSettings={work:25,break:5,goal:4,subject:'',objective:'',...state.focusSettings};
 focusRun={mode:'work',duration:state.focusSettings.work*60,left:state.focusSettings.work*60,running:false,stamp:0,segments:{},subject:'',...state.focusRun};
 focusRun.segments||={};
 state.cnc={papers:{},...state.cnc}; state.cnc.papers||={};
 cncTimer={paperId:null,duration:14400,left:14400,running:false,stamp:0,...state.cnc.timer};
 if(!options.preserveView){
  cncView={screen:'filieres',filiere:null,subject:null,year:null};
  resetLearningSelection(); currentPage='overview'; selectedDay=todayISO();
 }
}
window.addEventListener('prepago:state-replaced',restoreRuntimeState);
window.addEventListener('prepago:pause-timers',()=>{
 settleFocus(); focusRun.running=false; persistFocus();
 settleCncTimer(); cncTimer.running=false; persistCnc();
});
restoreRuntimeState();
const settleFocusBase=settleFocus,settleCncBase=settleCncTimer;
settleFocus=function(...args){if(!document.body.classList.contains('auth-pending'))settleFocusBase(...args)};
settleCncTimer=function(...args){if(!document.body.classList.contains('auth-pending'))settleCncBase(...args)};
const persistFocusBase=persistFocus,persistCncBase=persistCnc;
persistFocus=function(){if(!document.body.classList.contains('auth-pending'))persistFocusBase()};
persistCnc=function(){if(!document.body.classList.contains('auth-pending'))persistCncBase()};

progressPercent=function(){const chapters=allChapters();return chapters.length?Math.round(chapters.reduce((n,c)=>n+chapterUnits(c),0)/(chapters.length*5)*100):0};
function cleanDisplayName(value){return String(value||'').trim().replace(/\s+/g,' ').replace(/(^|[\s'-])\p{L}/gu,letter=>letter.toUpperCase())}
const updateSidebarProductBase=updateSidebar;
updateSidebar=function(){updateSidebarProductBase();if(!state.profileName||state.profileName==='Préparationnaire'){document.querySelector('#sideProfileName').textContent='Mon compte';document.querySelector('#topbarProfileName').textContent='Mon compte';document.querySelector('.sidebar-avatar').textContent='P';document.querySelector('#topbarAvatar').textContent='P'}};

taskRow=function(t,editable=false){const priority={high:'Priorité haute',medium:'Priorité moyenne',low:'Priorité basse'}[t.priority]||'Priorité moyenne';return `<div class="desk-task ${t.done?'is-done':''}"><input type="checkbox" data-task="${esc(t.id)}" ${t.done?'checked':''} aria-label="Terminer : ${esc(t.title)}"><div class="task-copy"><strong>${esc(t.title)}</strong><div class="task-meta">${subjectBadge(t.subject)}${editable?`<span>${t.date===todayISO()?'Aujourd’hui':formatShort(t.date)}${t.time?' · '+esc(t.time):''}</span><span class="task-priority">${priority}</span>`:''}${!t.done&&t.date<todayISO()?'<span class="overdue">En retard</span>':''}</div></div>${t.minutes?`<span class="task-duration">≈ ${Number(t.minutes)} min</span>`:''}${editable?`<details class="action-menu"><summary aria-label="Actions pour ${esc(t.title)}">•••</summary><div><button type="button" data-task-edit="${esc(t.id)}">Modifier</button><button type="button" class="danger-action" data-task-remove="${esc(t.id)}">Supprimer</button></div></details>`:''}</div>`};
const finishFocusProductBase=finishFocus;
finishFocus=function(){const before=state.focusSessions.length,objective=focusRun.objective||state.focusSettings.objective||'';finishFocusProductBase();state.focusSessions.slice(before).forEach(s=>s.objective=objective);save();if(currentPage==='focus')render()};

function activityDates(){return new Set([...state.focusSessions.filter(s=>s.minutes>0).map(s=>s.date),...state.tasks.filter(t=>t.done).map(t=>t.completedAt),...allChapters().map(c=>c.completedAt)].filter(Boolean))}
function currentStreak(){const dates=activityDates();let d=new Date(),n=0;if(!dates.has(localISO(d)))d.setDate(d.getDate()-1);while(dates.has(localISO(d))){n++;d.setDate(d.getDate()-1)}return n}
let progressRange='week';
function renderAccount(){
 const account=window.PrepagoAccount,p=account?.profile||{};
 const expires=p.subscription_status==='trial'?p.trial_ends_at:p.subscription_ends_at;
 const expiry=expires?new Intl.DateTimeFormat('fr-FR',{dateStyle:'long'}).format(new Date(expires)):'Sans date renseignée';
 document.querySelector('#page').innerHTML=header('Mon compte','Ton profil et ton accès à Prepago.')+`<div class="account-grid"><section class="activity-panel"><h2>Profil étudiant</h2><form id="accountForm"><div class="field"><label for="accountName">Nom complet</label><input id="accountName" name="full_name" maxlength="100" required value="${esc(p.full_name||state.profileName)}"></div><div class="field"><label for="accountEmail">Adresse e-mail</label><input id="accountEmail" type="email" readonly value="${esc(account?.email||'')}"></div><div class="field"><label for="accountFiliere">Filière</label><select id="accountFiliere" name="filiere" required>${!window.PrepagoCurriculum.normalizeTrack(p.filiere)?'<option value="" disabled selected>Choisir une filière CPGE</option>':''}${window.PrepagoCurriculum.tracks.map(track=>`<option value="${track.id}" ${window.PrepagoCurriculum.normalizeTrack(p.filiere)===track.id?'selected':''}>${track.label}</option>`).join('')}</select><p class="helper">Les deux années sont incluses. Ton travail reste conservé pour chaque filière.</p></div><div class="field" data-account-prepa></div><button class="primary-btn" type="submit">Enregistrer le profil</button><p id="accountMessage" role="status"></p></form></section><section class="activity-panel"><h2>Abonnement</h2><dl class="account-details"><dt>Formule</dt><dd>${p.subscription_plan==='ai_plus'?'Prepago AI+':'Prepago'}</dd><dt>Statut</dt><dd>${esc(account?.statusLabel(p)||'Inactif')}</dd><dt>Fin de l’accès</dt><dd>${esc(expiry)}</dd>${window.PrepagoPlans?.coursePassOpen()?`<dt>Offre Prépa</dt><dd>${window.PrepagoPlans.hasCoursePass(p)?`Jusqu’au ${new Intl.DateTimeFormat('fr-FR',{dateStyle:'long'}).format(new Date(p.course_pass_ends_at))}`:'Non'}</dd>`:''}<dt>Accès promo</dt><dd>${p.subscription_status==='promo'?'Activé':'Non'}</dd></dl><p class="helper">Tes données restent conservées après l’expiration de ton accès.</p><button class="secondary-btn" data-account-logout>Se déconnecter</button></section><section class="activity-panel"><h2>Modifier mon mot de passe</h2><form id="accountPasswordForm"><div class="field"><label for="accountCurrentPassword">Mot de passe actuel</label><input id="accountCurrentPassword" name="current_password" type="password" autocomplete="current-password" required></div><div class="field"><label for="accountNewPassword">Nouveau mot de passe</label><input id="accountNewPassword" name="password" type="password" autocomplete="new-password" minlength="8" required></div><div class="field"><label for="accountConfirmPassword">Confirmer le nouveau mot de passe</label><input id="accountConfirmPassword" name="confirmation" type="password" autocomplete="new-password" minlength="8" required></div><button class="primary-btn" type="submit">Enregistrer le mot de passe</button><p id="accountPasswordStatus" role="status"></p></form></section></div>`;
 window.PrepagoPrepa?.mount(document.querySelector('[data-account-prepa]'),{value:p.prepa||'',label:'Ta prépa'});
 document.querySelector('#accountForm').onsubmit=async e=>{e.preventDefault();const b=e.target.querySelector('button'),msg=document.querySelector('#accountMessage');b.disabled=true;msg.textContent='Enregistrement…';try{await account.update(Object.fromEntries(new FormData(e.target)));navigate('account');document.querySelector('#accountMessage').textContent='Profil enregistré.'}catch{msg.textContent='Impossible d’enregistrer le profil. Vérifie ta connexion.'}finally{b.disabled=false}};
 document.querySelector('#accountPasswordForm').onsubmit=async e=>{e.preventDefault();const button=e.target.querySelector('button'),status=document.querySelector('#accountPasswordStatus');if(button.disabled)return;const values=Object.fromEntries(new FormData(e.target));if(values.password!==values.confirmation){status.textContent='Les deux mots de passe ne correspondent pas.';return}button.disabled=true;status.textContent='Enregistrement…';try{await account.changePassword(values);e.target.reset();status.textContent='Mot de passe mis à jour.'}catch(error){status.textContent=account.friendlyError(error)}finally{button.disabled=false}};
 window.PrepagoPromos?.controls();
}
function renderAI(){document.querySelector('#page').innerHTML=header('AI Planner','Ton futur assistant de révision.')+`<section class="activity-panel ai-placeholder"><span class="tag">Bientôt</span><span class="ai-mark">${uiIcon('bolt')}</span><h2>Prepago AI+ arrive bientôt.</h2><p>Des plans d’étude personnalisés et des recommandations adaptées à ta progression sont en préparation.</p><p>Aucun service d’IA n’est encore connecté et aucune facturation AI+ n’est effectuée.</p><button class="secondary-btn" data-go="account">Voir mon abonnement</button></section>`}
const renderProductBase=render;
render=function(){if(currentPage==='account')renderAccount();else if(currentPage==='ai')renderAI();else renderProductBase();document.body.dataset.page=currentPage;document.querySelectorAll('.nav-item').forEach(n=>{const active=n.dataset.page===currentPage;n.classList.toggle('active',active);if(active)n.setAttribute('aria-current','page');else n.removeAttribute('aria-current')});refreshIcons();updateSidebar()};
document.addEventListener('click',e=>{
 const rename=e.target.closest('[data-rename-subject]');if(rename){const s=state.subjects.find(s=>s.id===rename.dataset.renameSubject);openModal('Renommer la matière',field('Nom','name','text',`maxlength="100" value="${esc(s.name)}"`),d=>{const old=s.name;s.name=d.name.trim();state.tasks.forEach(t=>{if(t.subject===old)t.subject=s.name});state.focusSessions.forEach(t=>{if(t.subject===old)t.subject=s.name});if(state.focusSettings.subject===old)state.focusSettings.subject=s.name;if(focusRun.subject===old)focusRun.subject=s.name})}
 const chapter=e.target.closest('[data-rename-chapter]');if(chapter){const c=allChapters().find(c=>c.id===chapter.dataset.renameChapter);openModal('Renommer le chapitre',field('Nom','name','text',`maxlength="150" value="${esc(c.name)}"`),d=>c.name=d.name.trim())}
 const range=e.target.closest('[data-progress-range]');if(range){progressRange=range.dataset.progressRange;render()}
 if(e.target.closest('[data-account-logout]'))window.PrepagoAccount?.signOut();
 const finished=e.target.closest('[data-chapter-finish]');if(finished){const c=allChapters().find(c=>c.id===finished.dataset.chapterId);if(c){c.completedAt=c.done?todayISO():null;save()}}
});
document.addEventListener('input',e=>{if(e.target.id==='sessionObjective'){state.focusSettings.objective=e.target.value;focusRun.objective=e.target.value;persistFocus()}});
// Score input must not silently store values outside /20.
document.addEventListener('input',e=>{if(e.target.id==='paperScore'){const p=getPaper(cncView.filiere,cncView.subject,cncView.year);if(!e.target.checkValidity()){p.score='';e.target.setAttribute('aria-invalid','true');showToast('La note doit être comprise entre 0 et 20.')}else e.target.removeAttribute('aria-invalid');save()}});
setInterval(()=>{if(!document.body.classList.contains('auth-pending')&&['overview','progress'].includes(currentPage)&&focusRun.running&&document.querySelector('#modalBackdrop').hidden)render()},15000);

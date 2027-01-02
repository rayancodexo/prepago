/* Concentration only. Supabase timestamps are authoritative; the focus room (focus-studio.js) merely
   projects them. The page is the room itself; statistics and the session history live in Progression. */
(()=>{
 const D=window.FocusData;
 const defaults={work:25,break:5,cycles:4,dailyHours:4,streakMinutes:30,sound:true,subjectId:'',chapterId:'',goal:'',notes:'',preset:'pomodoro',projectId:'',taskId:'',eventId:''};
 let api=null,user=null,rows=[],settings={...defaults},active=null,ready=false,loading=false,busy=false,error='',offset=0,generation=0,historyRange='week',historySubject='',historyChapter='',historyStart=todayISO(),historyEnd=todayISO(),historyLimit=20,pendingStart=null,lastPoll=0,transitioning=false,breakSkipped=false,lastSettleAttempt=0;
 const now=()=>Date.now()+offset;
 // The initial null is unknown, not evidence that the student has no session.
 const sessionState=()=>ready?(active?.status||'empty'):error?'error':'loading';
 const remaining=()=>active?Math.max(0,(active.kind==='work'?active.focus_duration:active.break_duration)-D.seconds(active,now())):settings.work*60;
 let queuedTask=null,revision=0,cancelLoad=null;
 function showStartup(){
  if(currentPage==='focus')renderFocus();
  window.dispatchEvent(new Event('prepago:focus-startup'));
 }
 const safeSettings=s=>({...defaults,...s,work:Math.max(1,Math.min(180,Number(s.work)||25)),break:Math.max(1,Math.min(60,Number(s.break)||5)),cycles:Math.max(1,Math.min(12,Number(s.cycles)||1)),dailyHours:Math.max(.5,Math.min(16,Number(s.dailyHours)||4)),streakMinutes:Math.max(1,Math.min(240,Number(s.streakMinutes)||30))});
 const isLive=r=>r&&!r.deleted_at&&['active','paused'].includes(r.status);
 const latest=()=>rows.filter(r=>!r.deleted_at&&!r.legacy_key).sort((a,b)=>Date.parse(b.started_at)-Date.parse(a.started_at))[0];
 function continuation(){const last=latest();if(active||breakSkipped||!last||last.kind!=='work'||last.status!=='completed'||D.iso(new Date(last.ended_at))!==todayISO()||now()-Date.parse(last.ended_at)>1800000||Date.parse(last.ended_at)>now())return null;return last}
 function nextWorkPrevious(){const r=latest();return !breakSkipped&&r?.kind==='break'&&r.cycle_index<r.cycles&&now()-Date.parse(r.ended_at)<1800000&&r.focus_duration===settings.work*60&&r.break_duration===settings.break*60&&r.cycles===settings.cycles&&(r.subject_id||'')===settings.subjectId&&(r.chapter_id||'')===settings.chapterId&&r.session_goal===settings.goal&&r.notes===settings.notes&&(r.project_id||'')===settings.projectId&&(r.task_id||'')===settings.taskId&&(r.event_id||'')===settings.eventId?r:null}
 function currentConfig(){const last=continuation();return active||last?{...settings,work:(active||last).focus_duration/60,break:(active||last).break_duration/60,cycles:(active||last).cycles,subjectId:(active||last).subject_id||'',chapterId:(active||last).chapter_id||'',goal:(active||last).session_goal,notes:(active||last).notes,projectId:(active||last).project_id||'',taskId:(active||last).task_id||'',eventId:(active||last).event_id||''}:settings}
 function applyMirror(){
  const before=JSON.stringify(state.focusSessions);
  state.focusSessions=rows.flatMap(r=>Object.entries(D.parts(r)).map(([date,seconds])=>({id:r.legacy_key||`focus:${r.id}:${date}`,source:'focus_v2',group:r.id,date,minutes:seconds/60,subject:r.subject_name,objective:r.session_goal,chapter:r.chapter_name,status:r.status,projectId:r.project_id||'',taskId:r.task_id||'',eventId:r.event_id||''})));
  state.focusSettings={...state.focusSettings,work:settings.work,break:settings.break,goal:settings.dailyHours,subject:state.subjects.find(s=>s.id===settings.subjectId)?.name||'',objective:settings.goal};
  focusRun={mode:active?.kind||'work',duration:active?(active.kind==='work'?active.focus_duration:active.break_duration):settings.work*60,left:remaining(),running:active?.status==='active',stamp:now(),segments:{},subject:active?.subject_name||'',objective:active?.session_goal||''};
  // Compatibility snapshot keeps existing dashboard/progression totals in sync.
  if(before!==JSON.stringify(state.focusSessions))save();
  window.dispatchEvent(new Event('prepago:study-changed'));
 }
 function updateResult(result){if(result.server_now)offset=Date.parse(result.server_now)-Date.now();if(result.session){const at=rows.findIndex(r=>r.id===result.session.id);if(at<0)rows.push(result.session);else rows[at]=result.session}active=rows.find(isLive)||null;applyMirror()}
 async function load(poll=false){
  if(!api||loading||busy)return;
  loading=true;
  const gen=generation,request=++revision;
  if(!ready){error='';showStartup()}
  let timeout;
  try{
   const deadline=new Promise((_,reject)=>{
    cancelLoad=()=>reject(Error('disconnected'));
    timeout=setTimeout(()=>reject(Error('timeout')),30000);
   });
   const result=await Promise.race([api.load(),deadline]);
   if(gen!==generation||request!==revision)return;
   if(!Array.isArray(result.rows))throw Error('invalid_sessions');
   const changed=!poll||JSON.stringify(rows)!==JSON.stringify(result.rows);
   rows=result.rows;
   if(!poll)settings=safeSettings(result.config||{});
   if(Number.isFinite(Date.parse(result.server_now)))offset=Date.parse(result.server_now)-(result.syncedAt??Date.now());
   active=rows.find(isLive)||null;ready=true;lastPoll=Date.now();
   if(!poll)error='';
   if(!changed)return;
   const task=queuedTask;queuedTask=null;
   applyMirror();
   if(currentPage==='focus'){
    if(task&&!active)prepareFocus(task);
    else renderFocus();
   }
   await settle();
  }catch(e){
   if(gen!==generation||request!==revision||poll)return;
   error='Impossible de charger tes sessions. Vérifie ta connexion puis réessaie.';
   if(!ready)showStartup();
   else if(currentPage==='focus')renderFocus();
  }finally{clearTimeout(timeout);if(gen===generation){loading=false;cancelLoad=null}}
 }
 function makeAdapter(client,id){return {
  async load(){
   const boot=await client.rpc('study_bootstrap');
   if(boot.error)throw boot.error;
   // Anchor this timestamp before the settings and paginated history requests.
   const syncedAt=Date.now();
   const pref=await client.from('study_settings').select('config').eq('user_id',id).single();
   if(pref.error)throw pref.error;
   const all=[];
   for(let start=0;;start+=1000){
    const q=await client.from('study_sessions').select('*').eq('user_id',id).order('started_at',{ascending:false}).order('id').range(start,start+999);
    if(q.error)throw q.error;
    all.push(...q.data);if(q.data.length<1000)break;
   }
   return {rows:all,config:pref.data.config,server_now:boot.data.server_now,syncedAt}
  },
  async action(action,row,payload){const q=await client.rpc('study_action',{p_action:action,p_id:row.id,p_revision:row.revision??null,p_payload:payload||{}});if(q.error)throw q.error;return q.data},
  async settings(config){const q=await client.from('study_settings').update({config,updated_at:new Date().toISOString()}).eq('user_id',id);if(q.error)throw q.error}
 }}
 async function persistSettings(){if(!api||!ready)throw Error('not_connected');const gen=generation;await api.settings(settings);if(gen!==generation)return;state.focusSettings.goal=settings.dailyHours;save()}
 async function act(action,row=active,payload){if(busy||!ready||!api)return false;busy=true;revision++;error='';refreshControls();const gen=generation;try{const result=await api.action(action,row,payload);if(gen!==generation)return false;updateResult(result);if(result.conflict)showToast('Session actualisée depuis un autre onglet.');else if(action==='finish')showToast('Temps étudié enregistré.');else if(action==='delete')showToast('Session retirée de ton historique.');return !result.conflict}catch(e){if(gen===generation){error='Action non enregistrée. Vérifie ta connexion puis réessaie. Le chrono reste basé sur la dernière confirmation.';showToast('Connexion nécessaire pour enregistrer cette action.')}return false}finally{if(gen===generation){busy=false;if(currentPage==='focus')renderFocus()}}}
 async function settle(){if(!active||active.status!=='active'||busy||transitioning||Date.now()-lastSettleAttempt<15000)return;const cap=active.kind==='work'?active.focus_duration:active.break_duration;if(D.seconds(active,now())<cap)return;transitioning=true;lastSettleAttempt=Date.now();const kind=active.kind;const ok=await act('settle');transitioning=false;if(ok){if(settings.sound){unlockFocusSound();focusChime()}showToast(kind==='work'?'Session terminée. Prends une pause.':'Pause terminée. Prêt pour la suite ?')}}
 async function start(kind='work',previous=null){
  if(busy||!ready)return;const gen=generation;
  try{try{await window.PrepagoSync?.flush()}catch{await window.PrepagoSync?.flush()}await persistSettings()}catch{error='Réglages non enregistrés. Réessaie quand la connexion est rétablie.';renderFocus();return}
  if(gen!==generation)return;if(!state.tasks.some(t=>t.id===settings.taskId))settings.taskId='';if(!state.events.some(t=>t.id===settings.eventId))settings.eventId='';lastSettleAttempt=0;const payload=previous?{...settings,work:previous.focus_duration/60,break:previous.break_duration/60,cycles:previous.cycles,subjectId:previous.subject_id||'',chapterId:previous.chapter_id||'',goal:previous.session_goal,notes:previous.notes,projectId:previous.project_id||'',taskId:previous.task_id||'',eventId:previous.event_id||'',kind,cycleIndex:kind==='break'?previous.cycle_index:previous.cycle_index<previous.cycles?previous.cycle_index+1:1}:{...settings,kind,cycleIndex:1};
  pendingStart||={id:crypto.randomUUID?crypto.randomUUID(): '10000000-1000-4000-8000-100000000000'.replace(/[018]/g,c=>(Number(c)^crypto.getRandomValues(new Uint8Array(1))[0]&15>>Number(c)/4).toString(16))};unlockFocusSound();const ok=await act('start',pendingStart,payload);if(ok){pendingStart=null;breakSkipped=false}
 }
 async function deleteSession(id){const row=rows.find(r=>r.id===id);if(!row)return;openModal('Retirer cette session ?',`<p>Les statistiques seront recalculées. Cette session sera masquée, sans effacer les données historiques.</p>`,()=>{});const form=document.querySelector('#modalForm');form.querySelector('[type="submit"]').textContent='Retirer la session';form.onsubmit=async e=>{e.preventDefault();const ok=await act('delete',row);if(ok){closeModal();redraw()}}}
 function range(){const today=todayISO();if(historyRange==='today')return [today,today];if(historyRange==='month')return [today.slice(0,8)+'01',today];if(historyRange==='custom')return [historyStart,historyEnd];return [D.monday(),today]}
 const subjectOptionsHtml=(value,all=false)=>`<option value="">${all?'Toutes les matières':'Étude libre'}</option>`+state.subjects.map(s=>`<option value="${esc(s.id)}" ${s.id===value?'selected':''}>${esc(s.name)}</option>`).join('');
 function chapterOptions(subject,value,all=false){return `<option value="">${all?'Tous les chapitres':'Sans chapitre'}</option>`+(state.subjects.find(s=>s.id===subject)?.chapters||[]).map(c=>`<option value="${esc(c.id)}" ${c.id===value?'selected':''}>${esc(c.name)}</option>`).join('')}
 // The page on screen decides what to redraw: the room, or the page that shows the history and the goal.
 function redraw(){if(currentPage==='focus')renderFocus();else if(currentPage==='progress')render()}
 function history(){
  const [from,to]=range(),stats=D.totals(rows,from,to,historySubject,historyChapter),empty=!rows.some(r=>Object.keys(D.parts(r)).length);
  const choices=[['today','Aujourd’hui'],['week','Cette semaine'],['month','Ce mois'],['custom','Dates personnalisées']];
  const when=r=>r.legacy_date?`${formatShort(r.legacy_date)} · ancien historique`:new Intl.DateTimeFormat('fr-FR',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}).format(new Date(r.started_at));
  const row=r=>`<article class="in-session"><div><strong>${esc(r.subject_name||'Étude libre')}</strong><small>${[r.chapter_name,r.session_goal].filter(Boolean).map(esc).join(' · ')||'Sans chapitre'}</small>${r.notes?`<details><summary>Note de session</summary><p>${esc(r.notes)}</p></details>`:''}</div><time>${when(r)}${r.status==='completed'?'':' · interrompue'}</time><b>${D.duration(r.duration_seconds)}</b><button type="button" data-fc-delete="${esc(r.id)}" aria-label="Retirer la session de ${esc(r.subject_name||'travail')} du ${esc(r.legacy_date||r.started_at)}">${uiIcon('close')}</button></article>`;
  return `<div class="fc-history"><div class="in-filters"><select id="fcHistoryRange" aria-label="Période des sessions">${choices.map(([v,l])=>`<option value="${v}" ${v===historyRange?'selected':''}>${l}</option>`).join('')}</select><select id="fcHistorySubject" aria-label="Filtrer les sessions par matière">${subjectOptionsHtml(historySubject,true)}</select><select id="fcHistoryChapter" aria-label="Filtrer les sessions par chapitre" ${!historySubject?'disabled':''}>${chapterOptions(historySubject,historyChapter,true)}</select>${historyRange==='custom'?`<label>Du <input type="date" id="fcHistoryStart" value="${historyStart}" max="${historyEnd}"></label><label>Au <input type="date" id="fcHistoryEnd" value="${historyEnd}" min="${historyStart}"></label>`:''}</div>
   <p class="in-history-sum"><strong>${D.duration(stats.total)}</strong> en ${stats.count} session${stats.count>1?'s':''}${stats.count?`, ${D.duration(stats.average)} en moyenne, ${D.duration(stats.longest)} pour la plus longue`:''}. Pauses exclues.</p>
   ${stats.rows.length?`<div class="in-sessions">${stats.rows.slice(0,historyLimit).map(row).join('')}</div>${stats.count>historyLimit?'<button type="button" class="in-button" data-fc-action="more">Afficher plus de sessions</button>':''}`:`<div class="in-empty"><p>${empty?'Termine ta première session de concentration : elle apparaîtra ici.':'Aucune session ne correspond à ces filtres.'}</p>${empty?'<button type="button" class="in-button" data-go="focus">Démarrer une session</button>':'<button type="button" class="in-button" data-fc-action="reset-filters">Réinitialiser les filtres</button>'}</div>`}</div>`;
 }
 function studioModel(){if(!ready)return {state:sessionState(),notice:error};const c=currentConfig(),last=continuation(),rest=active?.kind==='break'||!!last,status=active?.status,subjectRow=state.subjects.find(s=>s.id===c.subjectId),subject=active?.subject_name||last?.subject_name||subjectRow?.name||'',chapter=active?.chapter_name||last?.chapter_name||subjectRow?.chapters.find(ch=>ch.id===c.chapterId)?.name||'',cycle=active?.cycle_index||last?.cycle_index||(nextWorkPrevious()?nextWorkPrevious().cycle_index+1:1),next=nextWorkPrevious();
  const left=last?c.break*60:remaining();
  const primary=active?(status==='active'?{action:'pause',label:'Pause',icon:'pause'}:{action:'resume',label:'Reprendre',icon:'play'}):last?{action:'break',label:'Commencer la pause',icon:'play'}:{action:'start',label:next?'Session suivante':'Démarrer',icon:'play'};
  const secondary=active?(rest?{action:'finish',label:'Passer la pause',icon:'skip'}:{action:'finish',label:'Terminer la session',icon:'stop'}):last?{action:'next',label:'Passer la pause',icon:'skip'}:null;
  return {state:sessionState(),left,rest,running:status==='active',paused:status==='paused',locked:!!active||!!last,busy:busy||!ready,work:c.work,preset:c.preset,mode:(rest?'Pause':'Concentration')+(c.cycles>1?` · Cycle ${cycle} / ${c.cycles}`:''),title:rest?'Souffle un peu.':subject||(c.projectId?'TIPE':'Étude libre'),detail:rest?'':[chapter,c.goal].filter(Boolean).join(' · '),subjectId:c.subjectId,chapterId:c.chapterId,endSound:c.sound,notice:error,primary,secondary}}
 // What the student can work on: every subject, its chapters, and the one to continue first.
 function studyChoices(){return state.subjects.filter(s=>!/^\s*tipe\b/i.test(s.name||'')).map(s=>({id:s.id,name:s.name,chapters:s.chapters.map(c=>({id:c.id,name:c.name,done:!!c.done,started:!c.done&&chapterUnits(c)>0}))}))}
 async function changeSettings(values){if(active)return;breakSkipped=true;Object.assign(settings,values);settings=safeSettings(settings);renderFocus();try{await persistSettings();error=''}catch{error='Réglages non synchronisés.'}renderFocus()}
 const studioHandlers={action:a=>runAction(a),preset:p=>choosePreset(p),duration:minutes=>changeSettings({preset:'custom',work:minutes}),
  subjects:studyChoices,subject:(subjectId,chapterId='')=>changeSettings({subjectId,chapterId,goal:'',notes:'',projectId:'',taskId:'',eventId:''}),
  endSound:on=>{settings.sound=on;persistSettings().catch(()=>showToast('Réglage audio non enregistré.'))}};
 // The room stays in place while the page is open: later renders only refresh what it shows.
 renderFocus=function(){
  const page=document.querySelector('#page');let host=page.querySelector('.focus-room');
  if(!host){window.PrepagoFocusStudio?.close();page.innerHTML='<div class="focus-room"></div>';host=page.firstElementChild}
  window.PrepagoFocusStudio?.open(studioModel(),studioHandlers,host);tick();
 };
 function refreshControls(){if(window.PrepagoFocusStudio?.isOpen())window.PrepagoFocusStudio.update(studioModel())}
 function tick(){if(!ready)return;if(active){const left=remaining();window.PrepagoFocusStudio?.tick(left);focusRun.left=left;focusRun.running=active.status==='active'}settle()}
 function goalModal(){openModal('Mes objectifs d’étude',`<div class="field"><label for="dailyHours">Objectif quotidien (heures)</label><input id="dailyHours" name="dailyHours" type="number" min="0.5" max="16" step="0.5" value="${settings.dailyHours}" required></div><div class="field"><label for="streakMinutes">Minimum pour la série (min / jour)</label><input id="streakMinutes" name="streakMinutes" type="number" min="1" max="240" value="${settings.streakMinutes}" required></div><p>La série compte uniquement le temps des sessions terminées, jamais les pauses.</p>`,()=>{});document.querySelector('#modalForm').onsubmit=async e=>{e.preventDefault();const previous={...settings};settings=safeSettings({...settings,...Object.fromEntries(new FormData(e.target))});try{await persistSettings();closeModal();redraw();showToast('Objectifs enregistrés')}catch{settings=previous;showToast('Objectifs non enregistrés. Réessaie.')}}}
 document.addEventListener('click',async e=>{
  if(e.target.closest('#pgStudio'))return;
  const del=e.target.closest('[data-fc-delete]');if(del){await deleteSession(del.dataset.fcDelete);return}
  const b=e.target.closest('[data-fc-action]');if(!b||b.disabled)return;await runAction(b.dataset.fcAction);
 });
 async function choosePreset(choice){const v={pomodoro:[25,5],deep:[50,10],long:[90,15]}[choice];if(v)await changeSettings({preset:choice,work:v[0],break:v[1]})}
 async function runAction(a){
  if(a==='start'){await start('work',nextWorkPrevious())}
  if(a==='break')await start('break',continuation());
  if(a==='next'){const prev=continuation();breakSkipped=true;await start('work',prev)}
  if(a==='pause'||a==='resume'){unlockFocusSound();await act(a)}
  if(a==='finish'){const previous=active;await act('finish');if(previous?.kind==='break'){breakSkipped=false;renderFocus()}}
  if(a==='retry')await load();if(a==='goal')goalModal();
  if(a==='more'){historyLimit+=20;renderHistory()}
  if(a==='reset-filters'){historyRange='week';historySubject=historyChapter='';renderHistory()}
 }
 function renderHistory(){const node=document.querySelector('.fc-history');if(node)node.outerHTML=history()}
 document.addEventListener('change',async e=>{
  const id=e.target.id;
  if(id==='fcHistoryRange')historyRange=e.target.value;else if(id==='fcHistorySubject'){historySubject=e.target.value;historyChapter=''}else if(id==='fcHistoryChapter')historyChapter=e.target.value;else if(id==='fcHistoryStart')historyStart=e.target.value||todayISO();else if(id==='fcHistoryEnd')historyEnd=e.target.value||todayISO();else return;historyLimit=20;renderHistory();
 });
 const previousRender=render;render=function(){if(currentPage!=='focus'){queuedTask=null;window.PrepagoFocusStudio?.close()}return previousRender()};
 // Retire the old accounting loop; keep its public display hooks safe for other pages.
 settleFocus=function(){};finishFocus=function(){if(active)act('finish')};updateFocusDisplay=function(){};persistFocus=function(){};
 prepareFocus=function(task){if(!ready){queuedTask=task;navigate('focus');return}if(active){navigate('focus');showToast('Termine ou reprends ta session en cours.');return}settings={...settings,subjectId:state.subjects.find(s=>s.name===task.subject)?.id||'',chapterId:task.revisionChapter||task.chapterId||'',projectId:task.projectId||'',taskId:state.tasks.some(t=>t.id===task.id)?task.id:'',eventId:task.eventId||'',goal:task.title,work:Math.min(180,Math.max(1,Number(task.minutes)||settings.work)),preset:'custom'};navigate('focus');if(api&&ready)persistSettings().catch(()=>{})};
 window.PrepagoFocus={
  sessionState,remaining,retry:load,
  refreshMirror(){if(ready)applyMirror();},
  history,
  leaveImmersive(){window.PrepagoFocusStudio?.close()},
  snapshot(){return structuredClone({rows,active,ready,settings})},
  async connect(client,id){if(user===id&&api)return;this.clear();user=id;api=makeAdapter(client,id);await load()},
  async connectAdapter(adapter,id){this.clear();user=id;api=adapter;await load()},
  clear(){generation++;cancelLoad?.();cancelLoad=null;queuedTask=null;api=null;user=null;rows=[];active=null;ready=false;loading=false;busy=false;error='';settings={...defaults};pendingStart=null;offset=0;historyRange='week';historySubject=historyChapter='';historyStart=historyEnd=todayISO();historyLimit=20;lastPoll=lastSettleAttempt=0;transitioning=breakSkipped=false;window.PrepagoFocusStudio?.close()},
  async pauseForSignOut(){if(active?.status==='active')await act('pause')}
 };
 setInterval(()=>{tick();if(api&&ready&&!busy&&!loading&&!document.hidden&&Date.now()-lastPoll>15000){lastPoll=Date.now();load(true)}},1000);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&api&&!busy)load()});
})();

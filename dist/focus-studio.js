/* The focus room: the whole Concentration page (scenery, timer, subject, ambient sound, full screen).
   It owns no timer. focus-workspace.js gives it a model to show and receives its actions,
   so the Supabase session stays the only source of truth. */
(()=>{'use strict';

/* ---- Ambient sound: two original instrumental loops and two noises, made in the browser. ---- */
const sound=(()=>{
 let ctx,output,suspendTimer;const layers={},rate=22050;
 const unit=n=>Math.min(1,Math.max(0,Number(n)||0));
 function noise(rain){
  const size=rate*13,buffer=ctx.createBuffer(2,size,rate);
  for(let ch=0;ch<2;ch++){
   const data=buffer.getChannelData(ch);let bass=0,mid=0,low=0;
   for(let i=0;i<size;i++){const white=Math.random()*2-1;bass=.993*bass+.021*white;mid+=.54*(white-mid);low+=.09*(mid-low);data[i]=rain?(.23*mid+.38*low)*(.85+.13*Math.sin(i*12.566/size+ch)):bass}
   if(rain){for(let j=0;j<1350;j++){const start=Math.floor(Math.random()*size),freq=.24+Math.random()*1.1,amp=.015+Math.random()**4*.16;for(let i=0,a=amp;i<800;i++,a*=.994)data[(start+i)%size]+=a*(Math.random()-.5+.55*Math.sin(i*freq+i*i*.00015))}}
   const delta=data[0]-data[size-1];for(let i=0;i<500;i++)data[size-1-i]+=delta*(1-i/500);
  }
  return buffer;
 }
 function music(guitar){
  const beat=60/(guitar?72:62),size=Math.round(beat*64*rate),buffer=ctx.createBuffer(2,size,rate),parts=[buffer.getChannelData(0),buffer.getChannelData(1)],cache=new Map();
  function sample(key){
   if(cache.has(key))return cache.get(key);
   const pitch=440*2**((key-69)/12),period=Math.PI*2*pitch/rate,data=new Float32Array(rate*(guitar?4:7));
   const ratios=guitar?[1,2.001,3,4.01,5.01]:[1,1.0018,2.0008,3.003,4.01],amps=guitar?[.72,.41,.2,.105,.065]:[.55,.35,.25,.058,.036];
   ratios.forEach((ratio,k)=>{const angle=ratio*period;let last=0,current=Math.sin(angle),v=amps[k];const twice=2*Math.cos(angle),decay=Math.exp(-((guitar?1.53:.8)+k*k*(guitar?.43:.17))*(1+(key-57)*.011)/rate);for(let i=0;i<data.length;i++){data[i]+=current*v;const next=twice*current-last;last=current;current=next;v*=decay}});
   const attack=guitar?82:320;for(let i=0;i<attack;i++)data[i]*=i/attack;for(let i=0;i<2100;i++)data[data.length-1-i]*=i/2100;
   cache.set(key,data);return data;
  }
  function play(key,beatIndex,strength,position){const note=sample(key),start=Math.floor(beatIndex*beat*rate);parts.forEach((channel,side)=>{const gain=strength*(1+position*(side?1:-1));let j=start%size;for(let i=0;i<note.length;i++){channel[j]+=note[i]*gain;if(++j===size)j=0}})}
  const chords=guitar?[[40,47,54,55,62],[36,48,52,59,64],[43,50,55,59,62],[38,50,54,57,64],[45,52,55,60,64],[40,47,55,59,62],[36,48,52,55,59],[38,50,55,57,62]]:[[41,48,57,60,64],[40,47,55,59,62],[38,45,53,60,64],[43,50,57,59,62],[36,48,55,59,64],[45,52,55,60,64],[41,48,57,60,67],[43,50,55,59,62]];
  const tune=guitar?[[71,67],[64,67,69],[71,74],[69],[72,71],[67,64],[67,71,69],[66]]:[[72,69],[67,71,67],[65,69],[67],[71,72,76],[74,72],[69,67,65],[62]];
  for(let bar=0;bar<16;bar++){
   const chord=chords[bar%8],offset=bar*4,pattern=guitar?[0,2,3,4,1,3,2,3]:[0,1,2,4,3,2];
   pattern.forEach((n,i)=>{if(bar===15&&i>3)return;const delay=guitar?.5*i:[0,.52,1.03,1.58,2.53,3.06][i];play(chord[n],offset+delay,[.23,.135,.155,.11,.115,.12,.09,.085][i],(n-2)*.09)});
   const melody=tune[bar%8].slice();if(bar>=8)melody.reverse();melody.forEach((note,i)=>play(note,offset+[bar>=8?.51:.035,1.53,2.55][i],.164-.021*i,.105));
  }
  for(let side=0;side<2;side++){const data=parts[side],dry=data.slice();for(const [s,gain] of [[.059+.019*side,.13],[.126-.017*side,.1],[.75*beat,.17],[1.5*beat,.08],[2.25*beat,.04]]){let j=size-Math.round(s*rate);for(let i=0;i<size;i++){data[i]+=dry[j]*gain;if(++j===size)j=0}}}
  return buffer;
 }
 function change(name,level){
  if(level&&!layers[name]){const src=ctx.createBufferSource(),gain=ctx.createGain();src.buffer=name==='brown'||name==='rain'?noise(name==='rain'):music(name==='guitar');gain.gain.value=0;src.loop=true;src.connect(gain).connect(output);src.start();layers[name]=gain}
  if(layers[name])layers[name].gain.setTargetAtTime(level,ctx.currentTime,.085);
 }
 function stop(){if(!ctx)return;clearTimeout(suspendTimer);output.gain.setTargetAtTime(0,ctx.currentTime,.038);suspendTimer=setTimeout(()=>ctx.suspend(),290)}
 function set(track,musicVolume,brownVolume,rainVolume){
  const Ctx=window.AudioContext||window.webkitAudioContext;if(!Ctx)return;
  if(!ctx){ctx=new Ctx();output=ctx.createGain();output.gain.value=0;const ceiling=ctx.createDynamicsCompressor();ceiling.threshold.value=-10;ceiling.knee.value=5;ceiling.ratio.value=8;output.connect(ceiling).connect(ctx.destination)}
  clearTimeout(suspendTimer);if(ctx.state!=='running')ctx.resume();
  change('piano',track==='piano'?unit(musicVolume):0);change('guitar',track==='guitar'?unit(musicVolume):0);change('brown',.9*unit(brownVolume));change('rain',.65*unit(rainVolume));
  output.gain.setTargetAtTime(.83,ctx.currentTime,.075);
 }
 return {set,stop};
})();

/* ---- The room ---- */
const VIEWS=[['cedres','Cèdres de l’Atlas'],['essaouira','Essaouira'],['kyoto','Kyoto'],['medina','Médina']];
const PRESETS=[['pomodoro',25],['deep',50],['long',90]];
const icons={tasks:'M3 6l2 2 4-5M12 6h9M3 13l2 2 4-5M12 13h9M4 20h3M12 20h9',close:'M6 6L18 18M6 18L18 6',full:'M4 9V4H9M15 4H20V9M20 15V20H15M9 20H4V15',exit:'M4 9H9V4M15 4V9H20M20 15H15V20M9 20V15H4',zen:'M2 12Q12 -3 22 12Q12 27 2 12M12 9a3 3 0 1 0 .01 0',play:'M7 4L20 12L7 20Z',pause:'M8 5V19M16 5V19',stop:'M6 6H18V18H6Z',skip:'M5 5L15 12L5 19ZM19 5V19',sound:'M3 9H7L12 5V19L7 15H3ZM16 9Q19 12 16 15M19 5Q25 12 19 19',mute:'M3 9H7L12 5V19L7 15H3ZM16 9L22 15M22 9L16 15',mix:'M3 7H8M12 7H21M3 17H12M16 17H21M10 5a2 2 0 1 0 .01 0M14 15a2 2 0 1 0 .01 0',scene:'M3 4H21V20H3ZM3 16L9 10L14 15L17 12L21 16M15 8h1',down:'M6 9L12 15L18 9',minus:'M5 12H19',plus:'M5 12H19M12 5V19',check:'M20 6L9 17L4 12'};
const icon=(k,size=21)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" stroke="currentColor" fill="${k==='play'?'currentColor':'none'}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[k]}"/></svg>`;
const button=(id,k,title,label='')=>`<button type="button" data-action="${id}" title="${title}" aria-label="${title}">${icon(k)}${label}</button>`;
const clockText=s=>[Math.floor(s/60),s%60].map(x=>String(x).padStart(2,'0')).join(':');

let portal=true,dim=20,size=100;
let view=0,track='piano',volumes=[35,0,0],muted=true;
try{const pref=JSON.parse(localStorage.getItem('pgRoomSettings'));if(pref){portal=pref.portal!==false;if(Number.isFinite(pref.dim))dim=Math.max(0,Math.min(80,pref.dim));if(Number.isFinite(pref.size))size=Math.max(70,Math.min(110,pref.size));if(VIEWS[pref.view])view=pref.view;if(['piano','guitar'].includes(pref.track))track=pref.track;if(Array.isArray(pref.volumes)&&pref.volumes.length===3)volumes=pref.volumes.map(n=>Math.min(100,Math.max(0,Number(n)||0)))}}catch{}
function remember(){try{localStorage.setItem('pgRoomSettings',JSON.stringify({view,track,volumes,portal,dim,size}))}catch{}}

let el=null,handlers=null,model=null,zen=false,wide=false,wasRunning=false,custom=0;
const find=q=>el?.querySelector(q),act=k=>find(`[data-action="${k}"]`);

// Warm only the selected landscape, without delaying the session or the landing page.
const landscape=()=>`/media/focus/${VIEWS[view][0]}.webp`;
const preview=new Image();
preview.fetchPriority='low';preview.src=landscape();
function setImage(){remember();find('.fsBackdrop').style.backgroundImage=`url("${landscape()}")`;act('scenes').querySelector('span').textContent=VIEWS[view][1];act('scenes').setAttribute('aria-label','Personnaliser la salle · '+VIEWS[view][1]);el.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.view===view))}
function appearance(){
 el.style.setProperty('--room-shade',dim/100);
 el.style.setProperty('--room-scale',size/100);
 for(const [name,value] of Object.entries({dim,size})){
  const input=find('[data-room="'+name+'"]');
  input.value=value;input.nextElementSibling.textContent=value+' %';
 }
 find('[data-room="portal"]').checked=portal;
 remember();
}
function setVolume(i,v){volumes[i]=v;const input=find(`[data-layer="${i}"]`);if(input){input.value=v;input.nextElementSibling.textContent=v+' %'}}
function applySound(){remember();if(!el)return;const txt=muted?'Activer le son':'Couper le son';act('audio').innerHTML=icon(muted?'mute':'sound');act('audio').title=txt;act('audio').setAttribute('aria-label',txt);act('listen').textContent=txt;el.querySelectorAll('[data-track]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.track===track));if(muted)sound.stop();else sound.set(track,...volumes.map(n=>n/100))}
function hidePanels(){
 if(!el)return;
 el.querySelectorAll('.fsPanel').forEach(n=>n.hidden=true);
 act('tasks').setAttribute('aria-expanded','false');
}
function dismissPanel(){
 const trigger=!find('.fsTasks').hidden?find('.fsTasks').dataset.opener:!find('.fsViews').hidden?'scenes':null;
 hidePanels();
 if(trigger)act(trigger).focus({preventScroll:true});
}

// The standard data-task change handler owns completion, XP and persistence.
// Keep rows in place while the checklist is open, including after a check.
function paintTasks(newId){
 const list=find('.fsTaskList'),today=todayISO();
 const order=new Map([...list.querySelectorAll('[data-task]')].map((n,i)=>[n.dataset.task,i]));
 const tasks=state.tasks.slice().sort((a,b)=>
  Number(b.id===newId)-Number(a.id===newId) ||
  (order.get(a.id)??order.size)-(order.get(b.id)??order.size) ||
  Number(Boolean(a.done))-Number(Boolean(b.done)) ||
  (a.date||'9999').localeCompare(b.date||'9999') ||
  (a.time||'99').localeCompare(b.time||'99'));
 const left=tasks.filter(t=>!t.done).length;
 find('.fsTaskCount').textContent=tasks.length ? (left ? left+' à faire' : 'Tout est fait') : '';
 const focused=document.activeElement?.dataset.task;
 list.innerHTML=tasks.map(t=>{
  const date=t.date===today?'Aujourd’hui':t.date && Number.isFinite(Date.parse(t.date))?formatShort(t.date):'';
  const details=[t.subject,date,t.time,Number(t.minutes)>0?t.minutes+' min':''].filter(Boolean).join(' · ');
  return `<label><input type="checkbox" data-task="${esc(t.id)}" ${t.done?'checked':''}><span>${esc(t.title)}${details?' <small>'+esc(details)+'</small>':''}</span></label>`;
 }).join('')||'<p>Aucune tâche pour le moment. Ajoute ta première tâche ci-dessus.</p>';
 if(focused)list.querySelectorAll('[data-task]').forEach(n=>{if(n.dataset.task===focused)n.focus({preventScroll:true})});
}
function togglePanel(name){const panel=find(name),open=panel.hidden;hidePanels();panel.hidden=!open;return open}
function zenMode(on){hidePanels();zen=on;el.classList.toggle('fsZen',zen);act('zen').title=zen?'Afficher les commandes':'Masquer les commandes';act('zen').setAttribute('aria-label',act('zen').title)}
/* Full screen covers the menu as well. Where the browser has no full screen (iPhone), the room still fills the window. */
function setWide(on){wide=on;if(!el)return;el.classList.toggle('fsWide',wide);act('full').innerHTML=icon(wide?'exit':'full');act('full').title=wide?'Quitter le plein écran':'Plein écran';act('full').setAttribute('aria-label',act('full').title)}
function syncFull(){if(!document.fullscreenElement&&wide)setWide(false)}
async function fullscreen(){
 if(wide){setWide(false);if(document.fullscreenElement)await document.exitFullscreen().catch(()=>{});return}
 setWide(true);try{await document.documentElement.requestFullscreen()}catch{}
}

/* ---- What to work on: a subject, then a chapter if the student wants one ---- */
function paintSubjects(){
 const list=handlers?.subjects?.()||[],subject=list.find(s=>s.id===model.subjectId);
 const chip=(id,name)=>`<button type="button" data-subject="${esc(id)}" aria-pressed="${id===(model.subjectId||'')}">${esc(name)}</button>`;
 const row=c=>`<button type="button" data-chapter="${esc(c.id)}" aria-pressed="${c.id===(model.chapterId||'')}"><span>${esc(c.name)}</span>${c.id===(model.chapterId||'')?icon('check',18):c.started?'<small>En cours</small>':c.done?'<small>Terminé</small>':''}</button>`;
 const order=c=>c.started?0:c.done?2:1;
 find('.fsSubjectList').innerHTML=chip('','Étude libre')+list.map(s=>chip(s.id,s.name)).join('');
 const chapters=find('.fsChapterList');chapters.hidden=!subject;
 chapters.innerHTML=subject?row({id:'',name:'Toute la matière'})+subject.chapters.slice().sort((a,b)=>order(a)-order(b)).map(row).join(''):'';
}

function keys(e){
 if(e.key!=='Escape'||!el||document.querySelector('dialog[open],#modalBackdrop:not([hidden])'))return;
 if(find('.fsPanel:not([hidden])'))dismissPanel();
 else if(custom){custom=0;paintTimes()}
 else if(zen)zenMode(false);
 else if(wide)void fullscreen();
 else return;
 e.preventDefault();e.stopImmediatePropagation();
}

function build(){
 el=document.createElement('section');el.id='pgStudio';el.setAttribute('aria-label','Salle de concentration');
 el.innerHTML=`<div class="fsBackdrop"></div><div class="fsStartup" hidden><p role="status"></p><button type="button" data-action="retry">Réessayer</button></div><div class="fsTop">${button("home","close","Retour à l’accueil")}<div><button type="button" data-action="tasks" aria-expanded="false" aria-haspopup="dialog" aria-controls="fsTasks" aria-label="Mes tâches" title="Mes tâches">${icon('tasks')}<span>Tâches</span></button><button type="button" data-action="add-task" aria-label="Ajouter une tâche" title="Ajouter une tâche" aria-haspopup="dialog" aria-controls="fsTasks">${icon('plus',18)}</button>${button('zen','zen','Masquer les commandes')}${button('full','full','Plein écran')}</div></div>`+
 `<div class="fsCenter"><h1 class="fsMode"></h1><button type="button" class="fsTitle" data-action="subject" aria-haspopup="dialog"><span></span>${icon('down',20)}</button><p class="fsDetail"></p><div class="fsClock" role="timer" aria-label="Temps restant"></div><div class="fsTimes" role="group" aria-label="Durée de la session"></div><div class="fsPlay">${button('primary','play','Démarrer')}${button('secondary','stop','Terminer')}</div></div>`+
 `<div class="fsDock">${button('scenes','scene','Personnaliser la salle','<span></span>')}<div>${button('audio','mute','Activer le son')}${button('mix','mix','Ambiance sonore','<span>Ambiance</span>')}</div></div>`+
 `<div class="fsPanel fsTasks" id="fsTasks" role="dialog" aria-label="Mes tâches" hidden><div class="fsHeader">Mes tâches<small class="fsTaskCount" role="status"></small>${button('dismiss','close','Fermer')}</div><form class="fsTaskAdd"><input name="title" placeholder="À faire aujourd’hui…" aria-label="Nouvelle tâche pour aujourd’hui" maxlength="180" autocomplete="off" required><button type="submit">Ajouter</button></form><div class="fsTaskList"></div></div>`+
 `<div class="fsPanel fsSubjects" role="dialog" aria-label="Choisir une matière" hidden><div class="fsHeader">Tu travailles sur quoi ?${button('dismiss','close','Fermer')}</div><div class="fsSubjectList"></div><div class="fsChapterList" hidden></div></div>`+
 `<div class="fsPanel fsViews" role="dialog" aria-label="Choisir un paysage" hidden><div class="fsHeader">Ma salle${button('dismiss','close','Fermer')}</div><div class="fsPrefs"><label>Entrée portail en plein écran<input type="checkbox" data-room="portal"></label><label>Ombre<input type="range" min="0" max="80" step="5" data-room="dim"><output></output></label><label>Chrono<input type="range" min="70" max="110" step="5" data-room="size"><output></output></label></div><div class="fsChoices">${VIEWS.map(([file,name],i)=>`<button type="button" data-view="${i}"><img src="/media/focus/${file}-thumb.webp" alt="" loading="lazy" width="160" height="85">${name}</button>`).join('')}</div></div>`+
 `<div class="fsPanel fsSounds" role="dialog" aria-label="Ambiance sonore" hidden><div class="fsHeader">Ambiance sonore${button('dismiss','close','Fermer')}</div><div class="fsTracks"><button type="button" data-track="piano">Piano doux</button><button type="button" data-track="guitar">Guitare</button></div>${['Musique','Bruit brun','Pluie'].map((n,i)=>`<label>${n}<input type="range" min="0" max="100" step="1" data-layer="${i}" value="${volumes[i]}"><output>${volumes[i]} %</output></label>`).join('')}<label class="fsBell"><input type="checkbox" data-end-sound>Son à la fin de la session</label><button type="button" data-action="listen"></button></div><div class="fsNotice" role="status" hidden><span></span><button type="button" data-action="retry">Réessayer</button></div>`;
 find('.fsTaskAdd').onsubmit=event=>{
  event.preventDefault();
  const input=event.currentTarget.elements.title,title=input.value.trim();
  if(!title){input.value='';input.reportValidity();return}
  // Same defaults and save path as the quick add in Tâches. Leave the session untouched.
  const id=uid('t');
  state.tasks.push({id,title,date:todayISO(),time:'',subject:'',priority:'medium',minutes:0,done:false});
  save();
  input.value='';
  paintTasks(id);
  find('.fsTaskList').scrollTop=0;
  input.focus({preventScroll:true});
 };
 el.addEventListener('input',e=>{const b=e.target;if(b.dataset.room){
   if(b.dataset.room==='portal')portal=b.checked;
   if(b.dataset.room==='dim')dim=+b.value;
   if(b.dataset.room==='size')size=+b.value;
   appearance();return;
  }
  if(!b.hasAttribute('data-layer'))return;volumes[+b.dataset.layer]=+b.value;b.nextElementSibling.textContent=b.value+' %';muted=!volumes.some(Boolean);applySound()});
 el.addEventListener('change',e=>{if(e.target.hasAttribute('data-end-sound'))handlers?.endSound(e.target.checked)});
 el.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b){if(!e.target.closest('.fsPanel')){hidePanels();if(zen)zenMode(false)}return}
  if(b.disabled)return;
  if(b.dataset.view){view=+b.dataset.view;setImage();hidePanels();act('scenes').focus();return}
  if(b.dataset.track){track=b.dataset.track;muted=false;if(!volumes[0])setVolume(0,35);applySound();return}
  if('subject' in b.dataset){handlers?.subject(b.dataset.subject);if(!b.dataset.subject)hidePanels();return}
  if('chapter' in b.dataset){handlers?.subject(model.subjectId,b.dataset.chapter);hidePanels();act('primary').focus({preventScroll:true});return}
  if(b.dataset.preset){custom=0;if(b.getAttribute('aria-pressed')!=='true')handlers?.preset(b.dataset.preset);return}
  if(b.dataset.step){custom=Math.min(180,Math.max(5,custom+Number(b.dataset.step)));paintTimes();find(`[data-step="${b.dataset.step}"]`)?.focus();return}
  switch(b.dataset.action){
   case 'home':navigate('overview');break;
   case 'full':void fullscreen();break;
   case 'tasks':
   case 'add-task':{
    const adding=b.dataset.action==='add-task',panel=find('.fsTasks');
    if(panel.hidden || !adding){
     if(!togglePanel('.fsTasks'))break;
     act('tasks').setAttribute('aria-expanded','true');
     find('.fsTaskList').replaceChildren();
     paintTasks();
    }
    panel.dataset.opener=b.dataset.action;
    find(adding?'.fsTaskAdd input':'.fsTasks [data-action=dismiss]').focus({preventScroll:true});
    break;
   }
   case 'zen':zenMode(!zen);break;
   case 'retry':handlers?.action('retry');break;
   case 'primary':case 'secondary':{const a=b.dataset.fcAction;hidePanels();if(a)handlers?.action(a);break}
   case 'custom':custom=Math.min(180,Math.max(5,model.work));paintTimes();find('[data-step="5"]')?.focus();break;
   case 'keep':{const n=custom;custom=0;handlers?.duration(n);break}
   case 'subject':if(togglePanel('.fsSubjects')){paintSubjects();find('.fsSubjectList [aria-pressed=true]')?.focus({preventScroll:true})}break;
   case 'mix':togglePanel('.fsSounds');break;
   case 'scenes':if(togglePanel('.fsViews'))find('[data-room=portal]').focus();break;
   case 'listen':case 'audio':muted=!muted;if(!muted&&!volumes.some(Boolean))setVolume(0,35);applySound();break;
   case 'dismiss':dismissPanel();break;
  }
 });
}

/* 25, 50 or 90 minutes, or any other length in steps of five. */
function paintTimes(){
 const times=find('.fsTimes'),other=!PRESETS.some(([,n])=>n===model.work);
 tick(custom?custom*60:model.left);
 times.hidden=!!model.locked;
 times.classList.toggle('fsStepper',!!custom);
 times.innerHTML=custom?`<button type="button" data-step="-5" aria-label="5 minutes de moins">${icon('minus')}</button><output aria-live="polite">${custom} min</output><button type="button" data-step="5" aria-label="5 minutes de plus">${icon('plus')}</button><button type="button" data-action="keep" aria-pressed="true">Valider</button>`
  :PRESETS.map(([key,n])=>`<button type="button" data-preset="${key}" aria-pressed="${n===model.work}">${n} min</button>`).join('')+`<button type="button" data-action="custom" aria-pressed="${other}">${other?model.work+' min':'Autre'}</button>`;
}

function paint(){
 if(!el||!model)return;const m=model;
 el.dataset.focusState=m.state;
 const startup=find('.fsStartup'),pending=m.state==='loading'||m.state==='error';
 startup.hidden=!pending;
 find('.fsTop>div').hidden=pending;
 for(const selector of ['.fsCenter','.fsDock'])find(selector).hidden=pending;
 if(pending){
  startup.querySelector('p').textContent=m.notice||'Chargement de ta session…';
  startup.querySelector('button').hidden=!m.notice;
  return;
 }
 if(!find('.fsTasks').hidden)paintTasks();
 el.classList.toggle('fsBreak',!!m.rest);
 find('.fsMode').textContent=m.mode;
 const title=find('.fsTitle');title.firstElementChild.textContent=m.title;title.disabled=!!m.locked;title.title=m.locked?'':'Changer de matière ou de chapitre';
 const detail=find('.fsDetail');detail.textContent=m.detail||'';detail.hidden=!m.detail;
 if(m.locked)custom=0;
 paintTimes();
 if(!find('.fsSubjects').hidden){if(m.locked)hidePanels();else paintSubjects()}
 find('[data-end-sound]').checked=!!m.endSound;
 const notice=find('.fsNotice');notice.hidden=!m.notice;notice.firstElementChild.textContent=m.notice||'';
 const p=act('primary'),s=act('secondary'),label=m.primary.label;
 p.dataset.fcAction=m.primary.action;p.innerHTML=icon(m.primary.icon)+label;p.title=label;p.setAttribute('aria-label',label);p.disabled=!!m.busy;
 s.hidden=!m.secondary;if(m.secondary){s.dataset.fcAction=m.secondary.action;s.innerHTML=icon(m.secondary.icon);s.title=m.secondary.label;s.setAttribute('aria-label',m.secondary.label);s.disabled=!!m.busy}
 // A work session that just ended: quiet the room and bring the controls back.
 if(wasRunning&&!m.running&&!m.paused){muted=true;applySound();if(zen)zenMode(false)}
 wasRunning=!!m.running&&!m.rest;
}
function tick(left){const c=find('.fsClock');if(!c)return;const t=clockText(Math.max(0,Math.ceil(left)));if(c.textContent!==t)c.textContent=t}

window.PrepagoFocusStudio={
 isOpen:()=>!!el,
 open(next,h,host){
  handlers=h;model=next;
  if(el&&el.parentNode===host){paint();return}
  if(el)this.close();
  handlers=h;model=next;build();
  const wait=document.createElement('div');
  wait.className='fsWait';
  wait.innerHTML='<span role="status">Ouverture de la salle…</span><button type="button">Retour à l’accueil</button><button type="button">Réessayer</button>';
  wait.children[1].onclick=()=>navigate('overview');
  wait.children[2].onclick=()=>{
   const sheet=document.querySelector('link[data-href^="/focus-studio.css"]');
   if(sheet)sheet.href=sheet.dataset.href+'&retry='+Date.now();
  };
  host.replaceChildren(wait,el);
  appearance();
  setWide(portal);
  if(portal && !matchMedia('(prefers-reduced-motion: reduce)').matches){
   el.classList.add('fsEnter');
   el.addEventListener('animationend',event=>{
    if(event.animationName==='roomPortal')event.currentTarget.classList.remove('fsEnter');
   });
  }
  document.addEventListener('keydown',keys,true);document.addEventListener('fullscreenchange',syncFull);
  zen=false;custom=0;wasRunning=!!next.running&&!next.rest;
  setImage();paint();applySound();
 },
 update(next){model=next;paint()},
 tick(left){if(el)tick(left)},
 close(){
  if(!el)return;
  if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
  muted=true;applySound();
  document.removeEventListener('keydown',keys,true);document.removeEventListener('fullscreenchange',syncFull);
  el.parentNode?.querySelector('.fsWait')?.remove();el.remove();el=null;model=null;zen=wide=false;custom=0;
 }
};
})();

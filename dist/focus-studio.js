/* Focus studio: the full-screen "Mode concentration" (scenery, ambient sound, zen, full screen).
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

/* ---- The studio screen ---- */
const VIEWS=[['cedres','Cèdres de l’Atlas'],['essaouira','Essaouira'],['kyoto','Kyoto'],['medina','Médina']];
const PRESETS=[['pomodoro',25],['deep',50],['long',90]];
const icons={stats:'M4 20V10M10 20V4M16 20v-7M21 20H3',close:'M6 6L18 18M6 18L18 6',full:'M4 9V4H9M15 4H20V9M20 15V20H15M9 20H4V15',exit:'M4 9H9V4M15 4V9H20M20 15H15V20M9 20V15H4',zen:'M2 12Q12 -3 22 12Q12 27 2 12M12 9a3 3 0 1 0 .01 0',play:'M7 4L20 12L7 20Z',pause:'M8 5V19M16 5V19',stop:'M6 6H18V18H6Z',skip:'M5 5L15 12L5 19ZM19 5V19',sound:'M3 9H7L12 5V19L7 15H3ZM16 9Q19 12 16 15M19 5Q25 12 19 19',mute:'M3 9H7L12 5V19L7 15H3ZM16 9L22 15M22 9L16 15',mix:'M3 7H8M12 7H21M3 17H12M16 17H21M10 5a2 2 0 1 0 .01 0M14 15a2 2 0 1 0 .01 0',scene:'M3 4H21V20H3ZM3 16L9 10L14 15L17 12L21 16M15 8h1'};
const icon=k=>`<svg width="21" height="21" viewBox="0 0 24 24" stroke="currentColor" fill="${k==='play'?'currentColor':'none'}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[k]}"/></svg>`;
const button=(id,k,title,label='')=>`<button type="button" data-action="${id}" title="${title}" aria-label="${title}">${icon(k)}${label}</button>`;
const clockText=s=>[Math.floor(s/60),s%60].map(x=>String(x).padStart(2,'0')).join(':');

let view=0,track='piano',volumes=[35,0,0],muted=true;
try{const pref=JSON.parse(localStorage.getItem('pgRoomSettings'));if(pref){if(VIEWS[pref.view])view=pref.view;if(['piano','guitar'].includes(pref.track))track=pref.track;if(Array.isArray(pref.volumes)&&pref.volumes.length===3)volumes=pref.volumes.map(n=>Math.min(100,Math.max(0,Number(n)||0)))}}catch{}
function remember(){try{localStorage.setItem('pgRoomSettings',JSON.stringify({view,track,volumes}))}catch{}}

let oldRoot='',el=null,handlers=null,model=null,zen=false,prev=null,oldOverflow='',hidden=[],wasRunning=false;
const find=q=>el?.querySelector(q),act=k=>find(`[data-action="${k}"]`);
function cssOnce(){if(document.querySelector('link[data-focus-studio]'))return;const l=document.createElement('link');l.rel='stylesheet';l.href='/focus-studio.css?v=1';l.dataset.focusStudio='';document.head.append(l)}

function setImage(){remember();find('.fsBackdrop').style.backgroundImage=`url("/media/focus/${VIEWS[view][0]}.webp")`;act('scenes').querySelector('span').textContent=VIEWS[view][1];el.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.view===view))}
function setVolume(i,v){volumes[i]=v;const input=find(`[data-layer="${i}"]`);if(input){input.value=v;input.nextElementSibling.textContent=v+' %'}}
function applySound(){remember();if(!el)return;const txt=muted?'Activer le son':'Couper le son';act('audio').innerHTML=icon(muted?'mute':'sound');act('audio').title=txt;act('audio').setAttribute('aria-label',txt);act('listen').textContent=txt;el.querySelectorAll('[data-track]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.track===track));if(muted)sound.stop();else sound.set(track,...volumes.map(n=>n/100))}
function hidePanels(){el?.querySelectorAll('.fsPanel').forEach(n=>n.hidden=true)}
function zenMode(on){hidePanels();zen=on;el.classList.toggle('fsZen',zen);act('zen').title=zen?'Afficher les commandes':'Mode zen';act('zen').setAttribute('aria-label',act('zen').title)}
function syncFull(){if(!el)return;const full=!!document.fullscreenElement;act('full').innerHTML=icon(full?'exit':'full');act('full').title=full?'Quitter le plein écran':'Plein écran';act('full').setAttribute('aria-label',act('full').title)}
async function fullscreen(){try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();syncFull()}catch{flash('Plein écran indisponible ici. Utilise la vue ordinateur.')}}
function flash(text){const s=find('.fsStatus');if(!s)return;s.textContent=text;setTimeout(()=>{if(s.textContent===text)s.textContent=''},4500)}

function keys(e){
 if(!el||document.querySelector('dialog[open],#modalBackdrop:not([hidden])'))return;
 if(e.key==='Escape'){
  // Panels and zen close first; only then does Escape leave the studio (focus-workspace handles that).
  if(find('.fsPanel:not([hidden])')){hidePanels();e.stopImmediatePropagation();e.preventDefault()}
  else if(zen){zenMode(false);e.stopImmediatePropagation();e.preventDefault()}
  else if(document.fullscreenElement){e.stopImmediatePropagation()}
  return;
 }
 if(e.key==='Tab'){const items=[...el.querySelectorAll('button,input')].filter(n=>n.offsetWidth&&!n.disabled&&getComputedStyle(n).visibility!=='hidden');if(!items.length)return;if(e.shiftKey&&document.activeElement===items[0]){e.preventDefault();items.at(-1).focus()}else if(!e.shiftKey&&document.activeElement===items.at(-1)){e.preventDefault();items[0].focus()}else if(!el.contains(document.activeElement)){e.preventDefault();items[0].focus()}}
}

function build(){
 el=document.createElement('section');el.id='pgStudio';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','Mode concentration');
 el.innerHTML=`<div class="fsBackdrop"></div><div class="fsTop">${button('back','stats','Voir mes statistiques et réglages','<span>Statistiques</span>')}<div>${button('zen','zen','Mode zen')}${button('full','full','Plein écran')}</div></div>`+
 `<div class="fsCenter"><div class="fsMode"></div><div class="fsTitle"></div><div class="fsClock" role="timer" aria-label="Temps restant"></div><div class="fsTimes" role="group" aria-label="Durée de la session"></div><div class="fsPlay">${button('primary','play','Démarrer')}${button('secondary','stop','Terminer')}</div><div class="fsGoal"></div></div>`+
 `<div class="fsDock">${button('scenes','scene','Choisir un paysage','<span></span>')}<div>${button('audio','mute','Activer le son')}${button('mix','mix','Ambiance sonore','<span>Ambiance</span>')}</div></div>`+
 `<div class="fsPanel fsViews" hidden><div class="fsHeader">Paysage${button('dismiss','close','Fermer')}</div><div class="fsChoices">${VIEWS.map(([file,name],i)=>`<button type="button" data-view="${i}"><img src="/media/focus/${file}-thumb.webp" alt="" loading="lazy" width="160" height="85">${name}</button>`).join('')}</div></div>`+
 `<div class="fsPanel fsSounds" hidden><div class="fsHeader">Ambiance sonore${button('dismiss','close','Fermer')}</div><div class="fsTracks"><button type="button" data-track="piano">Piano doux</button><button type="button" data-track="guitar">Guitare</button></div>${['Musique','Bruit brun','Pluie'].map((n,i)=>`<label>${n}<input type="range" min="0" max="100" step="1" data-layer="${i}" value="${volumes[i]}"><output>${volumes[i]} %</output></label>`).join('')}<button type="button" data-action="listen"></button></div><div class="fsStatus" role="status"></div>`;
 el.addEventListener('input',e=>{const b=e.target;if(!b.hasAttribute('data-layer'))return;volumes[+b.dataset.layer]=+b.value;b.nextElementSibling.textContent=b.value+' %';muted=!volumes.some(Boolean);applySound()});
 el.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b){if(!e.target.closest('.fsPanel')){hidePanels();if(zen)zenMode(false)}return}
  if(b.disabled)return;
  if(b.dataset.view){view=+b.dataset.view;setImage();hidePanels();return}
  if(b.dataset.track){track=b.dataset.track;muted=false;if(!volumes[0])setVolume(0,35);applySound();return}
  if(b.dataset.preset){if(b.getAttribute('aria-pressed')!=='true')handlers?.preset(b.dataset.preset);return}
  switch(b.dataset.action){
   case 'back':handlers?.close();break;
   case 'full':fullscreen();break;
   case 'zen':zenMode(!zen);break;
   case 'primary':case 'secondary':{const a=b.dataset.fcAction;if(a)handlers?.action(a);break}
   case 'mix':case 'scenes':{const panel=find(b.dataset.action==='mix'?'.fsSounds':'.fsViews'),open=panel.hidden;hidePanels();panel.hidden=!open;break}
   case 'listen':case 'audio':muted=!muted;if(!muted&&!volumes.some(Boolean))setVolume(0,35);applySound();break;
   case 'dismiss':hidePanels();break;
  }
 });
}

function paint(){
 if(!el||!model)return;const m=model;
 el.classList.toggle('fsBreak',!!m.rest);
 find('.fsMode').textContent=m.mode;
 find('.fsTitle').textContent=m.title;
 const goal=find('.fsGoal');goal.textContent=m.goal||'';goal.hidden=!m.goal;
 tick(m.left);
 const times=find('.fsTimes'),custom=!PRESETS.some(([,n])=>n===m.work);
 times.innerHTML=PRESETS.map(([key,n])=>`<button type="button" data-preset="${key}" aria-pressed="${n===m.work}" ${m.locked?'disabled':''}>${n} min</button>`).join('')+(custom?`<button type="button" aria-pressed="true" disabled>${m.work} min</button>`:'');
 times.hidden=!!m.rest;
 const p=act('primary'),s=act('secondary');
 p.dataset.fcAction=m.primary.action;p.innerHTML=icon(m.primary.icon)+m.primary.label;p.title=m.primary.label;p.setAttribute('aria-label',m.primary.label);p.disabled=!!m.busy;
 s.hidden=!m.secondary;if(m.secondary){s.dataset.fcAction=m.secondary.action;s.innerHTML=icon(m.secondary.icon);s.title=m.secondary.label;s.setAttribute('aria-label',m.secondary.label);s.disabled=!!m.busy}
 // A work session that just ended: quiet the room and bring the controls back.
 if(wasRunning&&!m.running&&!m.paused){muted=true;applySound();if(zen)zenMode(false)}
 wasRunning=!!m.running&&!m.rest;
}
function tick(left){const c=find('.fsClock');if(!c)return;const t=clockText(Math.max(0,Math.ceil(left)));if(c.textContent!==t)c.textContent=t}

window.PrepagoFocusStudio={
 isOpen:()=>!!el,
 open(next,h){
  handlers=h;model=next;
  if(el){paint();return}
  cssOnce();build();prev=document.activeElement;oldOverflow=document.body.style.overflow;oldRoot=document.documentElement.style.overflow;document.documentElement.style.overflow='hidden';
  document.body.append(el);document.body.style.overflow='hidden';
  hidden=[...document.body.children].filter(n=>n!==el&&!n.inert&&!['SCRIPT','STYLE','LINK'].includes(n.tagName)&&!n.matches('#modalBackdrop,#toast,dialog'));hidden.forEach(n=>n.inert=true);
  document.addEventListener('keydown',keys,true);document.addEventListener('fullscreenchange',syncFull);
  zen=false;wasRunning=!!next.running&&!next.rest;
  setImage();paint();applySound();syncFull();act('primary').focus({preventScroll:true});
 },
 update(next){model=next;paint()},
 tick(left){if(el)tick(left)},
 close(){
  if(!el)return;
  if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
  muted=true;applySound();
  document.removeEventListener('keydown',keys,true);document.removeEventListener('fullscreenchange',syncFull);
  el.remove();el=null;model=null;zen=false;document.body.style.overflow=oldOverflow;document.documentElement.style.overflow=oldRoot;hidden.forEach(n=>n.inert=false);hidden=[];
  const back=document.querySelector('[data-fc-action="immersive"]');(back||prev)?.focus?.({preventScroll:true});
 }
};
})();

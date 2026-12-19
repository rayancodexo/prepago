// The public home and the authenticated application share one document.
(() => {
'use strict';
const landing=document.getElementById('prepagoLanding');
if (!landing || !('IntersectionObserver' in window) || !Element.prototype.animate) return;
const $=s=>landing.querySelector(s), all=s=>[...landing.querySelectorAll(s)];
const root=landing, device=$('.atlas-device'), rail=$('.runway'), intro=$('.atlas-intro'), sky=$('.sky'), cam=$('.camera'), spot=$('.lightbox'), panel=$('.chapters'), auto=$('#atlas-auto');
const pref=matchMedia('(prefers-reduced-motion:reduce)'), clamp=x=>Math.min(1,Math.max(0,x)), ease=x=>x*x*(3-2*x), mix=(x,y,p)=>x+(y-x)*p;
let stage=-1,topY=0,travel=0,pin=90,frame=0,playing=false,observer,viewH,reduce=pref.matches,opening=[],t0=0;
const cards=[
 [94,85,478,64,-.29,-.48,-5],
 [178,209,376,66,-.48,.12,-7],
 [178,291,376,66,-.58,.45,5],
 [178,373,376,66,-.42,.63,-4],
 [178,455,376,66,-.24,.93,6],
 [584,86,289,202,.57,-.2,7],
 [584,299,289,127,.68,.23,-5],
 [584,437,289,101,.49,.76,6]
];
const tiles=cards.map(([x,y,w,h],j)=>{
 const blank=document.createElement('div'),tile=document.createElement('div');
 blank.className='blank';tile.className='tile';
 const pos={left:x/9+'%',top:y/562.5*100+'%',width:w/9+'%',height:h/562.5*100+'%'};
 Object.assign(blank.style,pos,{background:j>=1&&j<=4?'#fff':'#f6f8fa'});
 Object.assign(tile.style,pos,{backgroundSize:90000/w+'% '+56250/h+'%',backgroundPosition:100*x/(900-w)+'% '+100*y/(562.5-h)+'%'});
 $('.pieces').append(blank);return tile;
});
$('.pieces').append(...tiles);
const labels=['Première séance de maths terminée.','25 minutes d’anglais, en accéléré.','Ta progression, matière par matière.'];
const screenEl=$('.screen'), pieces=$('.pieces'), timerFace=$('.timeface'), arc=$('.timeface circle'), timeText=$('.timeface strong'), task=$('.checkmark'), focusLabel=$('.session-label'), bars=$('.performance'), barRows=all('.performance div'), steps=all('.steps button:not(#atlas-auto)'), glow=$('.glow'), nav=$('.public-nav'), tourStart=$('.tour-start');
const range=(v,a,b)=>ease(clamp((v-a)/(b-a)));
const fmt=n=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
let assembled=false, last=-1;
const day=$('.day'), sceneNames=['08:30  ·  Mathématiques','14:00  ·  Anglais','Bilan de la journée'];
function measure(){
 if(!document.body.classList.contains("landing-view"))return;
 viewH=innerHeight;
 const short=viewH<=550&&innerWidth>viewH;
 rail.style.setProperty('--vh',viewH+'px');
 device.style.maxWidth=Math.max(210,(viewH-(short?160:272))*1.53)+'px';
 pin=Math.max(nav.offsetHeight+10,Math.round((viewH-device.offsetHeight-(short?56:138)+nav.offsetHeight)/2));
 rail.style.setProperty('--top',pin+'px');
 topY=rail.getBoundingClientRect().top+scrollY;
 travel=rail.offsetHeight-$('.pin').offsetHeight;
 last=-1;draw();
}
function assemble(p){
 const done=p>=1;
 if(assembled!==done||last===-1){
  pieces.style.visibility=done?'hidden':'visible';
  screenEl.classList.toggle('inset',done);
  assembled=done;
 }
 if(done)return;
 tiles.forEach((el,j)=>{
 const [,,,,dx,dy,r]=cards[j],v=1-range(p,[0,.06,.13,.21,.29,.04,.19,.32][j],[.62,.66,.73,.83,.95,.78,.89,1][j]);
 const width=innerWidth<760?48:87;
 el.style.transform='translate3d('+dx*v*width+'%,'+dy*v*107+'%,0) rotate('+r*v+'deg) scale('+(1+.071*v)+')';
 el.style.boxShadow='0 '+v*14+'px '+v*32+'px rgba(17,35,72,'+v*.2+')';
 });
}
const stops=[[0,1,0,0],[.065,1,0,0],[.18,1.39,-.014,-.36],[.30,1.39,-.014,-.36],[.43,2.2,-1.195,-.21],[.56,2.2,-1.195,-.21],[.69,2.37,-1.36,-1.025],[.835,2.37,-1.36,-1.025],[.965,1,0,0],[1,1,0,0]];
function camera(t){
 let j=1;while(j<stops.length-1&&t>stops[j][0])j++;
 const a=stops[j-1],b=stops[j],p=range(t,a[0],b[0]);
 const [_,scale,x,y]=a.map((v,i)=>mix(v,b[i],p));
 cam.style.transform='translate3d('+x*100+'%,'+y*100+'%,0) scale('+scale+')';
 const i=t<.365?0:t<.625?1:2;
 if(i!==stage){
 stage=i;day.firstChild.textContent=sceneNames[i];
 const [l,u,w,h]=[[10.8,28.4,52.6,66.8],[65,15.4,31.8,35.6],[65,53.4,31.8,22.1]][i];
 Object.assign(spot.style,{left:l+'%',top:u+'%',width:w+'%',height:h+'%'});
 steps.forEach((el,k)=>el.setAttribute('aria-pressed',i===k));
 panel.querySelector('p').textContent=labels[i];
 }
 const lo=[.065,.365,.625][i],hi=[.365,.625,.965][i];
 steps[i].style.setProperty('--fraction',clamp((t-lo)/(hi-lo)));
 spot.style.opacity=range(t,lo,lo+.09)*(1-range(t,hi-.08,hi));
 day.style.opacity=range(t,lo,lo+.07)*(1-range(t,hi-.06,hi));
 panel.querySelector('p').style.opacity=range(t,i===0?.19:lo,i===0?.24:lo+.05)*(1-range(t,hi-.06,hi));
 const checked=range(t,.205,.24);
 task.style.opacity=checked*(1-range(t,.31,.36));
 task.style.transform='scale('+(checked+.24*Math.sin(checked*Math.PI))+')';
 const focus=clamp((t-.418)/.152),fIn=range(t,.385,.425)*(1-range(t,.565,.61));
 timerFace.style.opacity=fIn;focusLabel.style.opacity=fIn;
 focusLabel.textContent=focus===1?'Terminée':'En cours';
 const secs=Math.round(1500*(1-focus));
 if(timeText.textContent!==fmt(secs))timeText.textContent=fmt(secs);
 arc.style.strokeDashoffset=focus;
 bars.style.opacity=range(t,.625,.68)*(1-range(t,.86,.925));
 barRows.forEach((el,k)=>{
 const percent=Math.round([72,58,45][k]*range(t,.666+.022*k,.76+.022*k));
 el.firstChild.firstChild.style.transform='scaleX('+percent/100+')';
 if(el.lastChild.textContent!==percent+' %')el.lastChild.textContent=percent+' %';
 });
}
function draw(){
 frame=0;
 if(!document.body.classList.contains("landing-view"))return;
 const y=scrollY;
 root.style.setProperty('--read',clamp(y/Math.max(1,document.documentElement.scrollHeight-viewH)));
 if(reduce||y===last||y>topY+travel+viewH+500)return;
 const t=clamp((y-topY+pin)/Math.max(1,travel)),p=clamp(y/Math.max(1,topY-pin+.056*travel));
 assemble(p);camera(t);
 const fade=range(t,.89,1);
 panel.style.opacity=range(p,.4,1)*(1-fade);
 panel.style.visibility=p<.41||fade>=.999?'hidden':'visible';
 rail.style.setProperty('--veil',range(t,0,.19)*(1-fade));
 sky.style.transform='translateY('+p*6+'%) scale('+(1+.105*p)+')';
 glow.style.opacity=.14+.74*Math.sin(p*Math.PI);
 intro.style.transform='translateY('+p*(innerWidth<=760?-22:12)+'px)';
 intro.style.opacity=1-range(p,.55,1);
 tourStart.style.opacity=1-range(p,.8,1);
 device.style.transform='perspective(1600px) rotateX('+(1-p)*5+'deg) scale('+(1-.025*(1-p))+')';
 last=y;
}
function animate(el,from,delay=0,duration=750){
 if(!el||reduce)return;
 opening.push(el.animate([from,{transform:'none',opacity:1,filter:'none'}],{duration,delay,easing:'cubic-bezier(.18,.76,.22,1)',fill:'backwards'}))
}
function count(ms,fn){
 const start=performance.now();
 function update(now){const v=reduce?1:clamp((now-start)/ms);fn(v);if(v<1)requestAnimationFrame(update)}
 requestAnimationFrame(update)
}
function levelUp(){
 const level=$('.xp-level'),orb=$('.xp-orb'),line=$('.xp-level-bar i'),foot=all('.xp-level-foot span'),title=$('.xp-level-head strong'),xp=$('.xp-level-head div span');
 const reward=document.createElement('span');reward.className='reward';reward.textContent='+50 XP';level.append(reward);
 let fired=false;
 count(1950,v=>{
  const total=465+Math.round(ease(v)*50),n=total>=500?2:1;
  if(n===2&&!fired){
   fired=true;
   if(!reduce){
    orb.animate([{transform:'scale(.8)'},{transform:'scale(1.22)'},{transform:'scale(1)'}],{duration:460});
    reward.animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,offset:.2},{opacity:1,offset:.76},{opacity:0,transform:'translateY(-10px)'}],{duration:1800});
    for(let k=0;k<16;k++){
     const spark=document.createElement('i');spark.className='spark';orb.append(spark);
     spark.style.background=['#315fe9','#ffc461','#52c0ef','#967ae8'][k%4];
     const angle=k*22.5;
     spark.animate([{transform:'rotate('+angle+'deg) translateY(22px)'},{opacity:0,transform:'rotate('+angle+'deg) translateY('+(48+k%3*10)+'px) scale(.4)'}],{duration:700,easing:'ease-out'}).onfinish=()=>spark.remove();
    }
   }
  }
  orb.firstChild.nodeValue=String(n);title.textContent='Niveau '+n;xp.textContent=total+' XP au total';
  line.style.width=total%500/5+'%';foot[0].textContent=500*(n-1);foot[1].textContent=(500*n-total)+' XP avant le niveau '+(n+1);foot[2].textContent=n===2?'1 000':'500'
 })
}
function reveal(){
 observer=new IntersectionObserver(entries=>{
 for(const {target:el,isIntersecting} of entries)if(isIntersecting){
 observer.unobserve(el);
 const i=Array.from(el.parentNode.children).indexOf(el);
 animate(el,{opacity:0,transform:'translateY(28px)'},i%2*65);
 el.querySelectorAll('.bento-week b,.bento-annales-ui>div,.xp-top li,.studio-cnc-rows>div').forEach((node,k)=>animate(node,{opacity:0,transform:'translateY(14px)'},150+k*95));
 el.querySelectorAll('.bento-progress-ui>div').forEach((row,k)=>{
  const b=row.querySelector('b'),max=parseInt(b.textContent),fill=row.querySelector('em');
  count(1500,v=>{const p=range(v,k*.09,k*.09+.72);fill.style.transform='scaleX('+p+')';b.textContent=Math.round(max*p)+'%'})
 });
 if(el.classList.contains('home-xp-visual'))levelUp();
 if(!reduce)el.querySelector('.bento-ring .v')?.animate([{strokeDashoffset:352},{strokeDashoffset:70}],{duration:1250,easing:'ease-out'});
 }
 },{threshold:.12});
 all('.section-head,.bento-tile,.home-xp-copy,.home-xp-visual,.studio-cnc-example,.studio-cnc-copy,.how-card,.price-card,.faq details,.final-cta').forEach(el=>observer.observe(el))
}
function init(){
 root.dataset.atlasMotion=reduce?'0':'2';
 opening.forEach(a=>a.cancel());opening=[];
 [sky,glow,intro,device,cam,panel,pieces,tourStart].forEach(n=>n.removeAttribute('style'));
 measure();if(reduce)return;
 all('.atlas h1>span').forEach((el,i)=>animate(el,{opacity:0,transform:'translateY(22px)',filter:'blur(5px)'},60+i*160,800));
 animate($('.atlas-intro p:first-child'),{opacity:0,transform:'translateY(9px)'});
 animate($('.atlas-intro p:last-of-type'),{opacity:0,transform:'translateY(13px)'},290);
 animate($('.atlas-actions'),{opacity:0,transform:'translateY(13px)'},345);
 animate($('.play-tour'),{opacity:0,transform:'translateY(10px)'},390);
 tiles.forEach((el,i)=>opening.push(el.animate([{opacity:0,translate:(cards[i][4]*125)+'px 70px'},{opacity:1,translate:'0px 0px'}],{duration:840,delay:175+i*58,fill:'backwards',easing:'cubic-bezier(.18,.76,.22,1)'})));
}
function stop(){
 playing=false;auto.classList.remove('playing');auto.querySelector('path').setAttribute('d','M6 4l13 8-13 8z');auto.title='Lire la démo';auto.setAttribute('aria-label',auto.title);
 $('.play-tour').lastChild.nodeValue='Voir la démo'
}
function autoplay(){
 if(playing){stop();return}
 const start=scrollY;
 if(start<topY-pin+travel*.1)stage=-1;
 const points=[[0,start]];
 const add=(ms,pos)=>{let last=points.at(-1);if(pos>last[1])points.push([last[0]+ms,pos])};
 add(2400,topY-pin+travel*.055);
 for(const [ms,v] of [[2800,.26],[3950,.567],[3750,.817],[2400,1]])add(ms,topY-pin+travel*v);
 const end=$('#organisation').getBoundingClientRect().top+scrollY-nav.offsetHeight;
 add(2400,end);
 playing=true;auto.classList.add('playing');auto.title='Pause';auto.setAttribute('aria-label','Pause');auto.querySelector('path').setAttribute('d','M6 5h3v14H6zM15 5h3v14h-3z');
 $('.play-tour').lastChild.nodeValue='Pause';
 const token=t0=performance.now();
 function move(now){
 if(!playing||t0!==token||!document.body.classList.contains('landing-view'))return;
 const elapsed=Math.max(0,now-token);
 let i=1;while(i<points.length&&elapsed>=points[i][0])i++;
 if(i===points.length){scrollTo({top:end,behavior:'instant'});stop();return}
 const [a,x]=points[i-1],[b,y]=points[i];
 scrollTo({top:mix(x,y,ease((elapsed-a)/(b-a))),behavior:'instant'});requestAnimationFrame(move)
 }
 requestAnimationFrame(move)
}
auto.onclick=$('.play-tour').onclick=autoplay;
steps.forEach((b,i)=>b.onclick=()=>{stop();scrollTo({top:topY-pin+travel*[.255,.505,.832][i],behavior:'smooth'})});
for(let event of ['wheel','touchstart','keydown','pointerdown'])addEventListener(event,e=>{if(playing&&(!e.target.closest?.('#atlas-auto,.play-tour')||event==='wheel'||e.key==='Escape'))stop()},{passive:true});
addEventListener('scroll',()=>{if(document.body.classList.contains('landing-view')&&!frame)frame=requestAnimationFrame(draw)},{passive:true});
addEventListener('resize',measure);
pref.onchange=()=>{stop();reduce=pref.matches;if(mounted)init()};
$('.skip').onclick=e=>{
  e.preventDefault();
  stop();
  const features=$('#organisation');
  features.setAttribute('tabindex','-1');
  features.focus({preventScroll:true});
  features.scrollIntoView({behavior:reduce?'instant':'smooth'});
};
const timer=$('.bento-timer-ui button');
let sec=3000,interval;
timer.onclick=()=>{
 if(interval){clearInterval(interval);interval=null;timer.textContent='Reprendre';return}
 if(!sec)sec=3000;timer.textContent='Pause';$('.bento-ring strong').textContent=fmt(sec);
 interval=setInterval(()=>{sec--;$('.bento-ring strong').textContent=String(Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0');if(!sec){clearInterval(interval);interval=null;timer.textContent='Démarrer'}},1000)
};
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
// Do not measure a hidden dashboard, load the animation or move a signed-in user's scroll position.
let mounted=false;
function syncLanding(){
 if(!document.body.classList.contains('landing-view')){
  if(mounted)stop();
  if(interval){clearInterval(interval);interval=null;timer.textContent='Reprendre'}
  return;
 }
 if(!mounted){mounted=true;init();reveal();document.fonts.ready.then(measure)}
 else measure();
}
new MutationObserver(records=>{
 const visible=document.body.classList.contains('landing-view');
 if(records.some(r=>(r.oldValue||'').split(/\s+/).includes('landing-view')!==visible))syncLanding();
}).observe(document.body,{attributes:true,attributeFilter:['class'],attributeOldValue:true});
syncLanding();
})();

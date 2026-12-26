/* Prepago Instagram — GitHub is the persistent source, the publisher retains the Meta secret. */
(()=>{
 'use strict';
 const API='https://api.github.com/repos/rayancodexo/prepago', REPO='https://github.com/rayancodexo/prepago';
 const url=p=>'/instagram/'+encodeURIComponent(p.id)+'/'+encodeURIComponent(p.images[0]);
 const html=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const date=x=>new Intl.DateTimeFormat('fr-FR',{dateStyle:'medium',timeStyle:'short',timeZone:'Africa/Casablanca'}).format(new Date(x));
 const decode=s=>new TextDecoder().decode(Uint8Array.from(atob(s),c=>c.charCodeAt(0)));
 let root=null,posts=[],refs=new Set(),runs=[],loaded=false,loading=false,busy=false,epoch=0,error='',filter='all',month=new Date(),editing=null;
 const labels={published:'Publié',reserved:'À vérifier',draft:'Brouillon',due:'Prêt à publier',scheduled:'Programmé'};
 function state(p){if(refs.has('published/'+p.id))return 'published';if(refs.has('reserved/'+p.id))return 'reserved';if(p.publish_at==='draft')return 'draft';return p.publish_at==='on_enable'||Date.parse(p.publish_at)<=Date.now()?'due':'scheduled'}
 function when(p){return p.publish_at==='draft'?'Non planifié':p.publish_at==='on_enable'?'Prochain passage':date(p.publish_at)}
 function active(){return root?.isConnected}
 async function api(path){
  const res=await fetch(API+path,{method:'GET',cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',redirect:'error'});
  if(!res.ok){const e=new Error('GitHub HTTP '+res.status+(res.status===401?' — connexion expirée.':res.status===403?' — droits insuffisants ou limite API.':res.status===409||res.status===422?' — conflit, actualise avant de réessayer.':''));e.status=res.status;throw e}
  return res.status===204?null:res.json();
 }
 async function ledger(){return new Set((await api('/git/matching-refs/tags/instagram/')).map(r=>r.ref.replace('refs/tags/instagram/','')))}
 async function read(){
  if(loading)return;loading=true;error='';const g=epoch;render();
  try{
   const [q,t,r]=await Promise.all([api('/contents/instagram/queue.json?ref=main'),ledger(),api('/actions/workflows/instagram.yml/runs?per_page=8')]);
   if(g!==epoch)return;posts=JSON.parse(decode(q.content));refs=t;runs=r.workflow_runs||[];loaded=true;

  }catch(e){if(g===epoch)error=e.message}
  finally{if(g===epoch){loading=false;render()}}
 }
 function lock(){epoch++;root=null;posts=[];refs=new Set();runs=[];loaded=false;loading=false;busy=false;error='';editing=null;filter='all'}
 function mount(el){root=el;render();if(!loaded&&!loading)void read()}
 function badge(s){return '<span class="ig-pill ig-'+s+'">'+labels[s]+'</span>'}
 function summary(){const counts=[['À venir',posts.filter(p=>['scheduled','due'].includes(state(p))).length,'scheduled'],['Publiés',refs.size?Array.from(refs).filter(r=>r.startsWith('published/')).length:0,'published'],['Brouillons',posts.filter(p=>state(p)==='draft').length,'draft'],['À vérifier',posts.filter(p=>state(p)==='reserved').length,'reserved']];return '<div class="ig-stats">'+counts.map(([label,n,s])=>'<button data-ig-filter="'+s+'" class="ig-stat"><span>'+label+'</span><strong>'+n+'</strong></button>').join('')+'</div>'}
 function calendar(){
  const y=month.getFullYear(),m=month.getMonth(),start=(new Date(y,m,1).getDay()+6)%7,count=new Date(y,m+1,0).getDate();
  let out='<section class="ig-panel"><div class="ig-panel-head"><div><h2>Calendrier</h2><small>Heure du Maroc · dates planifiées</small></div><div class="ig-arrows"><button data-ig-month="-1" aria-label="Mois précédent">‹</button><strong>'+html(new Intl.DateTimeFormat('fr-FR',{month:'long',year:'numeric'}).format(month))+'</strong><button data-ig-month="1" aria-label="Mois suivant">›</button></div></div><div class="ig-calendar">'+['L','M','M','J','V','S','D'].map(d=>'<span class="ig-weekday">'+d+'</span>').join('');
  for(let n=0;n<start;n++)out+='<span class="ig-empty"></span>';
  for(let d=1;d<=count;d++){const key=y+'-'+String(m+1).padStart(2,'0')+'-'+String(d).padStart(2,'0');const list=posts.filter(p=>!['draft','on_enable'].includes(p.publish_at)&&new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Casablanca',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(p.publish_at))===key);out+='<div class="ig-day"><span>'+d+'</span>'+list.map(p=>'<button title="'+html(p.id)+'" data-ig-preview="'+html(p.id)+'" class="ig-calpost '+state(p)+'">'+html(p.id)+'</button>').join('')+'</div>'}
  return out+'</div></section>';
 }
 function history(){const names={success:'Réussi',failure:'Échec',cancelled:'Annulé',skipped:'Ignoré'};return '<section class="ig-panel"><div class="ig-panel-head"><div><h2>Activité du moteur</h2><small>Dernières exécutions GitHub Actions</small></div><a href="'+REPO+'/actions/workflows/instagram.yml" target="_blank" rel="noopener noreferrer">Historique ↗</a></div><div class="ig-runs">'+(runs.length?runs.map(r=>'<a href="'+REPO+'/actions/runs/'+Number(r.id)+'" target="_blank" rel="noopener noreferrer"><span class="ig-run-dot '+html(r.conclusion||'pending')+'"></span><span><strong>#'+Number(r.run_number)+' · '+html(r.event==='schedule'?'Automatique':r.event==='workflow_dispatch'?'Manuel':'Validation')+'</strong><small>'+date(r.created_at)+'</small></span><span>'+html(names[r.conclusion]|| (r.status==='completed'?'Terminé':'En cours'))+'</span></a>').join(''):'<p>Aucune exécution disponible.</p>')+'</div></section>'}
 function list(){let shown=posts.filter(p=>filter==='all'||(filter==='scheduled'?['scheduled','due'].includes(state(p)):state(p)===filter));return '<section class="ig-panel"><div class="ig-panel-head"><div><h2>Publications</h2><small>'+shown.length+' sur '+posts.length+' dans la file</small></div><select aria-label="Filtre des publications" data-ig-select>'+[['all','Toutes'],['scheduled','À venir'],['published','Publiées'],['draft','Brouillons'],['reserved','À vérifier']].map(([k,v])=>'<option value="'+k+'" '+(filter===k?'selected':'')+'>'+v+'</option>').join('')+'</select></div><div class="ig-posts">'+(shown.length?shown.map(p=>'<article class="ig-post"><button class="ig-thumb" data-ig-preview="'+html(p.id)+'"><img src="'+url(p)+'" loading="lazy" alt="Aperçu '+html(p.id)+'"><span>'+p.images.length+' photo'+(p.images.length>1?'s':'')+'</span></button><div class="ig-post-info">'+badge(state(p))+'<h3>'+html(p.id)+'</h3><p>'+html(p.caption)+'</p><small>'+html(when(p))+'</small><div class="ig-post-buttons"><button class="secondary-btn" data-ig-preview="'+html(p.id)+'">Aperçu</button>'+(!['published','reserved'].includes(state(p))?'<button class="secondary-btn" data-ig-edit="'+html(p.id)+'" >Modifier</button>':'')+'</div></div></article>').join(''):'<div class="ig-empty-state">Aucune publication dans cette catégorie.</div>')+'</div></section>'}
 function editor(){const p=editing&&posts.find(x=>x.id===editing);return '<section class="ig-panel ig-editor"><div class="ig-panel-head"><h2>'+(p?'Modifier la publication':'Nouvelle publication')+'</h2><button class="secondary-btn" data-ig-cancel>Annuler</button></div><form data-ig-form><label>Identifiant<input name="id" required pattern="[a-z0-9][a-z0-9\\-]{0,62}" maxlength="63" '+(p?'readonly value="'+html(p.id)+'"':'placeholder="ex. cnc-maths-02"')+'></label><label>Légende<textarea name="caption" required maxlength="2200" rows="5">'+html(p?.caption||'')+'</textarea></label>'+(!p?'<label>Photos JPEG (1 à 10, même format, ordre de sélection)<input type="file" name="images" multiple accept="image/jpeg,.jpg,.jpeg" required></label><div data-ig-files class="ig-files"></div>':'<small>'+p.images.length+' photos existantes · l’ordre reste inchangé.</small>')+'<label>Publication<select name="mode"><option value="draft" '+(!p||p.publish_at==='draft'?'selected':'')+'>Brouillon</option><option value="date" '+(p&&!['draft','on_enable'].includes(p.publish_at)?'selected':'')+'>Programmer une date</option><option value="on_enable" '+(p?.publish_at==='on_enable'?'selected':'')+'>Prochain passage automatique</option></select></label><label>Date et heure (UTC)<input type="datetime-local" name="when" value="'+(p&&!['draft','on_enable'].includes(p.publish_at)?new Date(p.publish_at).toISOString().slice(0,16):'')+'"></label><p class="ig-help">Les contenus et images enregistrés seront publics dans le dépôt. Prévois au moins 15 minutes avant une publication programmée.</p><button class="primary-btn" type="submit" '+(busy?'disabled':'')+'>Préparer pour GitHub</button><div data-transfer></div></form></section>'}
 function render(){if(!active())return;
  root.innerHTML='<div class="ig-dashboard"><div class="ig-hero"><div class="ig-account"><span class="ig-account-icon">◎</span><div><span>INSTAGRAM STUDIO</span><h2>@prepago.ma</h2><p>Prépare les publications ici et confirme les changements sur GitHub.</p></div></div><div class="ig-hero-actions"><span class="ig-connection">Lecture publique</span><button class="secondary-btn" data-ig-refresh '+(loading||busy?'disabled':'')+'>Actualiser</button><a href="https://www.instagram.com/prepago.ma/" target="_blank" rel="noopener noreferrer">Voir le profil ↗</a></div></div>'+
  '<div class="ig-toolbar"><button class="primary-btn" data-ig-new '+(!loaded?'disabled':'')+'>+ Préparer une publication</button>'+[['/actions/workflows/instagram.yml','Vérifier ou publier'],['/settings/variables/actions/IG_AUTOPUBLISH','Activer ou suspendre'],['/edit/main/instagram/queue.json','Modifier la file']].map(([p,label])=>'<a class="secondary-btn" target="_blank" rel="noopener noreferrer" href="'+REPO+p+'">'+label+' ↗</a>').join('')+'</div>'+

  '<p class="ig-message '+(error?'ig-error':'')+'" role="status">'+html(error|| (loading?'Actualisation des données…':busy?'Opération en cours…':''))+'</p>'+
  (loaded?summary()+(editing!==null?editor():'')+'<div class="ig-layout">'+list()+ '<div class="ig-side">'+calendar()+history()+'</div></div>':loading?'<p>Chargement de la file de publication…</p>':'<p>Les données sont indisponibles. Actualise pour réessayer.</p>')+
  '<div data-ig-preview-panel></div></div>';
 }
 function preview(id){const p=posts.find(x=>x.id===id);if(!p)return;const el=root.querySelector('[data-ig-preview-panel]');el.innerHTML='<section class="ig-preview" role="region" aria-label="Aperçu de publication"><div class="ig-panel-head"><h2>'+html(p.id)+'</h2><button class="secondary-btn" data-ig-close-preview>Fermer</button></div><div class="ig-preview-images">'+p.images.map((f,i)=>'<img src="/instagram/'+encodeURIComponent(p.id)+'/'+encodeURIComponent(f)+'" alt="Photo '+(i+1)+'">').join('')+'</div><p>'+html(p.caption).replace(/\n/g,'<br>')+'</p>'+badge(state(p))+'</section>';el.scrollIntoView({behavior:'smooth',block:'nearest'})}

 async function jpeg(file){if(file.size>8000000)throw new Error('Chaque JPEG doit peser moins de 8 Mo.');const bytes=new Uint8Array(await file.arrayBuffer());if(bytes[0]!==255||bytes[1]!==216||bytes.at(-2)!==255||bytes.at(-1)!==217)throw new Error('Sélectionne des fichiers JPEG valides.');let i=2;while(i+10<bytes.length&&bytes[i]===255){const marker=bytes[i+1],size=bytes[i+2]*256+bytes[i+3];if(size<2||i+size+2>bytes.length)break;if(marker===192||marker===194){const h=bytes[i+5]*256+bytes[i+6],w=bytes[i+7]*256+bytes[i+8];if(bytes[i+9]!==3||w<320||w>1440||!h||w/h<0.8||w/h>1.91)break;return {bytes,w,h}}i+=2+size}throw new Error('JPEG RGB, largeur 320–1440 px, ratio 0,8–1,91 requis.')}

 async function save(form){
  const values=new FormData(form),id=String(values.get('id')),caption=String(values.get('caption')).trim(),mode=values.get('mode'),old=editing&&posts.find(p=>p.id===editing);
  if(!/^[a-z0-9][a-z0-9-]{0,62}$/.test(id)||!caption||Array.from(caption).length>2200)throw new Error('Identifiant ou légende invalide.');
  const at=mode==='date'?new Date(String(values.get('when'))+'Z'):null;
  if(at&&(!Number.isFinite(+at)||+at<Date.now()+15*60000))throw new Error('Choisis une date UTC au moins 15 minutes dans le futur.');
  const publish_at=at?at.toISOString():mode;
  if(!['draft','on_enable','date'].includes(mode))throw new Error('Mode invalide.');





  const fresh=posts;if(refs.has('reserved/'+id)||refs.has('published/'+id)||(!old&&posts.some(p=>p.id===id)))throw Error('Identifiant déjà utilisé.');let images=old?.images;
  if(!old){const files=Array.from(form.elements.images.files);if(files.length<1||files.length>10)throw new Error('Sélectionne 1 à 10 JPEG.');const data=await Promise.all(files.map(jpeg));if(data.some(x=>x.w!==data[0].w||x.h!==data[0].h))throw new Error('Les photos doivent avoir les mêmes dimensions.');images=data.map((_,i)=>files[i].name);if(new Set(images).size!==images.length||images.some(n=>!/^[-a-zA-Z0-9_]+\.jpg$/.test(n)))throw Error('Utilise des noms distincts comme 01.jpg, 02.jpg.');}
  const entry={id,publish_at,images,caption};
  const out=form.querySelector('[data-transfer]');
  out.innerHTML=(old?'':'<p>1. Dépose les JPEG dans dist/instagram/'+html(id)+'/ sur GitHub et attends leur déploiement. <a target="_blank" rel="noopener noreferrer" href="'+REPO+'/upload/main/dist/instagram">Ouvrir les images ↗</a></p>')+'<p>Vérifie la file sur GitHub et ajoute uniquement cet objet au tableau JSON ou remplace son ancienne version. Rien n’est envoyé automatiquement.</p><textarea readonly rows="8" aria-label="Objet JSON"></textarea><a target="_blank" rel="noopener noreferrer" href="'+REPO+'/edit/main/instagram/queue.json">Ouvrir la file GitHub ↗</a>';
  out.querySelector('textarea').value=JSON.stringify(entry,null,2);


 }
 document.addEventListener('click',e=>{if(!active()||!root.contains(e.target)||busy)return;const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset;
  if('igRefresh'in d){void read();return}

  if('igNew'in d){editing='';render();return}
  if('igCancel'in d){editing=null;render();return}
  if('igEdit'in d){editing=d.igEdit;render();return}
  if('igFilter'in d){filter=d.igFilter;render();return}
  if('igMonth'in d){month=new Date(month.getFullYear(),month.getMonth()+Number(d.igMonth),1);render();return}
  if('igPreview'in d){preview(d.igPreview);return}
  if('igClosePreview'in d){root.querySelector('[data-ig-preview-panel]').innerHTML='';return}


 });
 document.addEventListener('change',e=>{if(!active()||!root.contains(e.target))return;if(e.target.matches('[data-ig-select]')){filter=e.target.value;render()}if(e.target.name==='images'){const el=root.querySelector('[data-ig-files]');el.textContent=Array.from(e.target.files).map((f,i)=>(i+1)+'. '+f.name).join(' · ')}});
 document.addEventListener('submit',async e=>{if(!active()||!root.contains(e.target)||busy)return;const f=e.target;

  if(f.matches('[data-ig-form]')){e.preventDefault();const out=f.querySelector('[data-transfer]');out.textContent='';try{await save(f)}catch(err){out.textContent=err.message}}});
 window.PrepagoInstagram={mount,lock,refresh:read};
})();
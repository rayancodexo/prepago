const labels={overview:'Accueil',subjects:'Matières',tasks:'Agenda',calendar:'Calendrier',focus:'Concentration',cnc:'Annales',epreuve:'Mode Épreuve',colle:'Colle',tipe:'TIPE',ranking:'Classement',ai:'Prepago AI',progress:'Progression'}
const metrics={
 total:['Étudiants','Profils hors administration à la fin de la période.'],
 registrations:['Inscriptions','Nouveaux profils sur la période.'],
 today:['Inscrits du jour','Dernier jour sélectionné.'],week:['Inscrits sur 7 j','Sept jours glissants à la date de fin.'],
 dau:['Actifs du jour','Dernier jour sélectionné.'],wau:['Actifs sur 7 j','Étudiants distincts sur sept jours.'],mau:['Actifs sur 30 j','Étudiants distincts sur trente jours.'],
 activation:['Activation','Part des nouveaux inscrits ayant étudié pendant la période.',' %'],
 retained:['Rétention J+7','Activité exactement sept jours après inscription, parmi les cohortes observables.',' %'],
 minutes:['Révision moyenne','Temps cumulé par étudiant ayant fini au moins une session.',' min'],
 sessions:['Concentrations','Sessions de travail terminées, hors pauses.'],
 chapters:['Chapitres terminés','Validations datées toujours présentes dans la progression.'],
 exams:['Épreuves réalisées','Tentatives enregistrées en mode Épreuve.']
}
const fmt=n=>n==null?'—':Number(n).toLocaleString('fr-FR',{maximumFractionDigits:1})
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const date=d=>d.split('-').reverse().join('/')
const day=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Africa/Casablanca'}).format(new Date())
function shift(d,n){const t=new Date(d+'T12:00Z');t.setUTCDate(t.getUTCDate()+n);return t.toISOString().slice(0,10)}
function download(rows){
 const csv=rows.map(row=>row.map(v=>'"'+String(v??'').replace(/^[\s]*[=+@-]/,"'$&").replaceAll('"','""')+'"').join(';')).join('\r\n')
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}))
 link.download='Prepago-'+day()+'.csv';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000)
}
function chart(days,key,title,unit=''){
 const max=Math.max(1,...days.map(x=>x[key]))
 return '<section><h3>'+esc(title)+'</h3><div class="bars" tabindex="0" aria-label="'+esc(title)+'">'+days.map(x=>{
  const tip=date(x.day)+' · '+fmt(x[key])+unit
  return '<span tabindex="0" aria-label="'+tip+'" title="'+tip+'" style="--v:'+100*x[key]/max+'%"></span>'
 }).join('')+'</div><small>'+date(days[0].day)+' — '+date(days.at(-1).day)+'</small></section>'
}
function list(title,values,unit=''){
 const items=Object.entries(values||{}).sort((a,b)=>b[1]-a[1])
 return '<section><h3>'+title+'</h3>'+ (items.map(([k,v])=>'<div class="row"><span>'+esc(k)+'</span><b>'+fmt(v)+unit+'</b></div><progress value="'+v+'" max="'+(items[0][1]||1)+'"></progress>').join('')||'Aucune donnée disponible.')+'</section>'
}
function render(data,root){
 const [p,prev]=data.periods,days=data.days
 const rows=[['Indicateur','Du','Au','Valeur']]
 for(const x of data.periods)x.activation=x.registrations?100*x.activated/x.registrations:null
 const series={registrations:'Inscriptions',dau:'Actifs quotidiens',wau:'Actifs sur 7 jours',mau:'Actifs sur 30 jours',minutes:'Temps total en minutes',sessions:'Sessions terminées',chapters:'Chapitres validés',exams:'Épreuves réalisées'}
 const cards=Object.entries(metrics).map(([k,[label,info,unit='']])=>{
   const v=p[k],old=prev[k],delta=old&&v!=null?(v-old)/old*100:null
   for(const x of data.periods)rows.push([label+unit,x.lo,x.hi,x[k]])
   const trend=series[k]&&k!=='minutes'&&days.length>1?days.slice(-30).map(x=>x[k]):[]
   const max=Math.max(1,...trend)
   return '<section><details><summary>'+label+'</summary>'+info+'</details><strong>'+fmt(v)+(v==null?'':unit)+'</strong><small>Avant '+fmt(old)+(delta==null?'':' · '+(delta>0?'+':'')+fmt(delta)+' %')+'</small><div class="spark">'+trend.map(n=>'<i style="height:'+100*n/max+'%"></i>').join('')+'</div></section>'
 }).join('')
 let charts=''
 for(const [k,label] of Object.entries(series)){
  charts+=chart(days,k,label,k==='minutes'?' min':'')
  for(const x of days)rows.push([label,x.day,x.day,x[k]])
 }
 const areas=Object.entries(data.adoption||{}).sort((a,b)=>b[1]-a[1])
 const usage=Object.fromEntries(areas.map(([k,n])=>[labels[k]+' · '+n,100*n/p.total]))
 const groups={'Activité selon l’inscription':{'Nouveaux actifs':p.activated,'Inscrits avant la période et actifs':p.existing},'Sessions par matière':data.subjects,'Effectif par filière':data.tracks,'Prépas de 5 étudiants ou plus':data.schools}
 for(const [name,values] of Object.entries(groups)){
   charts+=list(name,values)
   for(const [k,v] of Object.entries(values||{}))rows.push([name+' · '+k,p.lo,p.hi,v])
 }
 const heat=data.heat||[],peak=Math.max(1,...heat.map(x=>x.n))
 const grid=['Lun','Mar','Mer','Jeu','Ven','Sam','Dim'].map((name,i)=>'<div>'+name+'</div>'+Array.from({length:24},(_,h)=>{
   const n=heat.find(x=>x.weekday===i+1&&x.h===h)?.n||0,tip=name+' '+h+' h · '+n+' activité(s)'
   rows.push([name+' '+h+' h',p.lo,p.hi,n])
   return '<i title="'+tip+'" aria-label="'+tip+'" tabindex="0" style="background:rgb(0 91 230 / '+(.06+.94*n/peak)+')"></i>'
 }).join('')).join('')
 const cohorts=(data.cohorts||[]).map(c=>{
   rows.push(['Rétention J+'+c.n+' · '+c.month,p.lo,p.hi,100*c.returned/c.eligible])
   return '<tr><td>'+c.month+'</td><td>J+'+c.n+'</td><td>'+c.returned+' / '+c.eligible+'</td><td>'+fmt(100*c.returned/c.eligible)+' %</td></tr>'
 }).join('')
 const health={'Sujets sans fichier ni lien':data.health.papers,'Corrigés sans fichier ni lien':data.health.solutions,'Diagnostics partagés':data.diagnostics.errors,'Dont synchronisation':data.diagnostics.sync}
 for(const [k,n] of areas)rows.push([labels[k]+' · utilisateurs',p.lo,p.hi,n])
 for(const x of data.features||[])rows.push([labels[x.area],x.day,x.day,x.users])
 root.innerHTML=`<p>Du ${date(p.lo)} au ${date(p.hi)} · Comparaison du ${date(prev.lo)} au ${date(prev.hi)}. Heure de Casablanca.</p>
 <p>Un actif a terminé une concentration, validé un chapitre ou enregistré une épreuve ou une colle. Le jour en cours reste partiel. Un tiret indique une donnée indisponible.</p>
 <div class="kpis">${cards}</div><h2>Habitudes de travail</h2>
 <div class="plots">${charts}</div>
 <section><h3>Activité par heure · de 0 h à 23 h</h3><p>Sessions, colles et épreuves terminées. Les chapitres ne disposent pas d’heure.</p><div class="heat">${grid}</div></section>
 <div class="plots"><section><h3>Parcours des inscrits</h3><p>${p.registrations} inscriptions → ${p.activated} nouveaux actifs.</p><p>Source, campagnes et conversion des visiteurs inconnues. Aucun suivi public.</p><h3>Rétention par mois d’inscription</h3>
 ${cohorts?'<table><thead><tr><th>Mois</th><th>Jour</th><th>Retours</th><th>Taux</th></tr></thead><tbody>'+cohorts+'</tbody></table>':'Pas encore de cohorte observable.'}</section>
 ${list('Utilisateurs par section · part des profils',usage,' %')}</div>
 <p>Interactions volontaires depuis le 26/12/2026, sur les 90 derniers jours au maximum. Les sections sans mesure sont omises.</p>
 <div class="plots">${areas.map(([k])=>chart(days.filter(x=>x.day>=shift(day(),-89)&&x.day>='2026-12-26').map(x=>({...x,n:data.features.find(f=>f.area===k&&f.day===x.day)?.users||0})),'n',labels[k])).join('')}</div>
 ${list('État du service',health)}<p>Catalogue actuel et diagnostics volontaires sur la période. Les liens externes, les cours et les requêtes réseau ne sont pas surveillés en continu.</p>`
 return rows
}
export function mount(root,client){
 const today=day()
 root.innerHTML=`<form><label>Période<select><option value="1">Aujourd’hui</option><option value="7">7 jours</option><option value="30" selected>30 jours</option><option value="90">90 jours</option><option value="all">Tout l’historique</option><option value="custom">Dates au choix</option></select></label>
 <label hidden>Du<input type="date" required disabled min="2026-01-01" max="${today}" value="${shift(today,-29)}"></label><label hidden>Au<input type="date" required disabled max="${today}" value="${today}"></label>
 <button class="primary-btn">Actualiser les chiffres</button><button type="button" class="secondary-btn" disabled>Exporter en CSV</button></form>
 <p role="status"></p><div class="results"></div>`
 const form=root.querySelector('form'),[period,from,to,refresh,csv]=form.elements,status=root.querySelector('[role=status]'),body=root.querySelector('.results')
 let request=0
 async function update(){
  const id=++request,custom=period.value==='custom'
  const a=custom?from.value:period.value==='all'?null:shift(day(),1-Number(period.value)),b=custom?to.value:day()
  csv.disabled=true;csv.onclick=null;body.replaceChildren()
  if(custom&&(!a||!b||a>b||!form.checkValidity())){status.textContent='Vérifie les dates de début et de fin.';return}
  status.textContent='Chargement des statistiques…'
  try{
   const {data,error}=await client.rpc('study_metrics',{date_from:a,date_to:b})
   if(!root.isConnected||request!==id)return
   if(error||!data)throw Error()
   const rows=render(data,body)
   csv.disabled=false;csv.onclick=()=>download(rows)
   status.textContent='Actualisé à '+new Date().toLocaleTimeString('fr-FR',{timeZone:'Africa/Casablanca'})
  }catch{if(request===id)status.textContent='Statistiques indisponibles. Vérifie ta connexion et réessaie.'}
 }
 form.onsubmit=e=>{e.preventDefault();update()}
 period.onchange=()=>{for(const field of [from,to])field.parentElement.hidden=field.disabled=period.value!=='custom';update()}
 from.onchange=to.onchange=update
 update()
}

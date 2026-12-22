/* Planned and recorded work share one 24-hour calendar. Recorded time is read-only. */
(() => {
  const core=window.PrepagoCalendarCore;
  let view=innerWidth<=767?'day':'week',mode='planned',category='all',tipeOnly=false;
  const categories={study:'Révisions',class:'Cours',exam:'Examens',sport:'Sport',personal:'Personnel',task:'Tâches'};
  const shortDate=day=>new Intl.DateTimeFormat('fr-FR',{day:'numeric',month:'short'}).format(new Date(day+'T12:00:00'));
  const weekday=day=>new Intl.DateTimeFormat('fr-FR',{weekday:'short'}).format(new Date(day+'T12:00:00'));
  const snapshot=()=>window.PrepagoFocus?.snapshot() || {rows:[],ready:false,active:null};
  const ids=()=>window.PrepagoTipeCore.ids(state);
  const opts=()=>({category,tipe:tipeOnly,ids:ids()});
  const rows=day=>mode==='real'?core.recorded(snapshot().rows,day,opts()):core.planned(state,day,opts());
  const title=row=>row.kind==='session'?row.item.session_goal || row.item.subject_name || 'Étude libre':row.item.title;
  const linked=row=>ids().has(row.kind==='session'?row.item.project_id:row.item.projectId);
  const total=values=>values.reduce((n,r)=>n+(r.seconds || 0),0);
  const unique=values=>Array.from(new Map(values.map(r=>[r.kind==='session'?'session:'+r.item.id:r.key,r])).values());
  const {icon,subjectStyle,minutesText,head}=window.PrepagoInside;
  const HOUR=56,SHORTEST=34,TONES={study:'blue',class:'teal',exam:'rose',sport:'green',personal:'slate',task:'slate'};
  function actionAttrs(row) {return row.kind==='session'?`data-cal-session="${esc(row.item.id)}" data-cal-session-day="${row.day}"`:row.item.kind==='task'?`data-task-edit="${esc(row.item.id)}"`:`data-edit-event="${esc(row.item.id)}"`;}
  function timeLabel(row) {return row.allDay?(row.unknownTime?'Horaire non renseigné':'Sans horaire'):`${core.clock(row.startMinute)}${row.endKnown?' – '+core.clock(row.endMinute):''}`;}
  // One colour per subject, as on every page. Without a subject, the colour of the category.
  const subjectOf=row=>(row.kind==='session'?row.item.subject_name:row.item.subject) || '';
  // "Cours de maths", "TP de physique": the title of a class or a revision often names its subject.
  const namedIn=row=>row.category==='class' || row.category==='study'?/math|physi|chimi|arabe|anglais|fran[cç]ais|philo|informatique|ing[ée]nieur/i.exec(title(row))?.[0]:'';
  const tone=row=>subjectOf(row) || namedIn(row)?subjectStyle(subjectOf(row) || namedIn(row)).tone:linked(row)?'green':row.kind==='session'?'slate':TONES[row.category] || 'blue';
  const heightOf=row=>Math.max(SHORTEST,(row.endMinute-row.startMinute)*HOUR/60-3);
  function eventButton(row) {
    // The title takes every line that fits; the hours are written only when there is room left for them.
    const height=heightOf(row),short=height<72,lines=Math.max(1,Math.floor(short?(height-6)/15:(height-28)/17));
    const place=`style="top:${row.top+1}px;height:${height}px;left:calc(${row.column/row.columns*100}% + 3px);width:calc(${100/row.columns}% - 6px);--lines:${lines};--day-lines:${Math.max(1,Math.floor((height-2)/18))}"`;
    return `<button type="button" class="ic-event tone-${tone(row)}${row.item.done?' is-done':''}${short?' is-short':''}${row.endKnown?'':' is-open'}" ${actionAttrs(row)} ${place} title="${esc(title(row))}" aria-label="${esc(title(row))}, ${esc(timeLabel(row))}${linked(row)?', TIPE':''}"><strong>${esc(title(row))}</strong><span>${esc(timeLabel(row))}</span></button>`;
  }
  function timeline(days) {
    const currentDay=todayISO(), now=new Date(), minute=now.getHours()*60+now.getMinutes();
    // Nights are hidden unless something is planned there, so the agenda opens on the useful hours and scrolls with the page.
    const early=days.flatMap(day=>rows(day).filter(r=>!r.allDay).map(r=>r.startMinute)),startHour=Math.max(0,Math.min(7,...early.map(m=>Math.floor(m/60)))),top=m=>(m/60-startHour)*HOUR;
    // The day view keeps the week in its header, to move from one day to the next.
    const strip=view==='day'?weekDates(selectedDay):days;
    return `<div class="ic-days${view==='day'?' is-strip':''}" style="--days:${strip.length}">${view==='day'?'':'<span aria-hidden="true"></span>'}${strip.map(day=>`<button type="button" data-cal-date="${day}" class="ic-day${day===selectedDay?' is-selected':''}${day===currentDay?' is-today':''}" aria-pressed="${day===selectedDay}" aria-label="${formatDate(new Date(day+'T12:00:00'))}"><span>${weekday(day)}</span><strong>${Number(day.slice(-2))}</strong></button>`).join('')}</div>
      <div class="ic-grid${view==='day'?' is-day':''}" style="--days:${days.length};--hour:${HOUR}px;height:${(24-startHour)*HOUR}px" aria-label="Agenda de ${String(startHour).padStart(2,'0')} h à 24 h"><div class="ic-hours">${Array.from({length:24-startHour},(_,i)=>`<span style="top:${i*HOUR}px">${String(startHour+i).padStart(2,'0')}:00</span>`).join('')}</div>${days.map(day=>{
        const laidOut=core.layout(rows(day),SHORTEST*60/HOUR);
        return `<div class="ic-column${day===selectedDay?' is-selected':''}">${Array.from({length:24-startHour},(_,i)=>startHour+i).map(hour=>`<button type="button" class="ic-slot" data-cal-slot="${day}" data-cal-minute="${hour*60}" style="top:${top(hour*60)}px" aria-label="${mode==='planned'?'Planifier':'Voir'} le ${shortDate(day)} à ${String(hour).padStart(2,'0')}:00"></button>`).join('')}
          ${laidOut.map(r=>eventButton({...r,top:top(r.startMinute)})).join('')}
          ${day===currentDay&&minute>=startHour*60?`<div class="ic-now" data-cal-now-day="${day}" data-cal-now-start="${startHour}" aria-hidden="true" style="top:${top(minute)}px"></div>`:''}</div>`;
      }).join('')}</div>`;
  }
  function month() {
    return `<div class="ic-week-names" aria-hidden="true">${['Lun','Mar','Mer','Jeu','Ven','Sam','Dim'].map(l=>`<span>${l}</span>`).join('')}</div><div class="ic-month">${core.monthDays(selectedDay).map(day=>{
      const list=unique(rows(day)),outside=day.slice(0,7)!==selectedDay.slice(0,7);
      return `<button type="button" class="ic-cell${outside?' is-outside':''}${day===selectedDay?' is-selected':''}${day===todayISO()?' is-today':''}" data-cal-date="${day}" aria-label="${formatDate(new Date(day+'T12:00:00'))}, ${list.length} élément${list.length===1?'':'s'}" aria-pressed="${day===selectedDay}"><strong>${Number(day.slice(-2))}</strong>${list.slice(0,list.length>3?2:3).map(r=>`<span class="ic-chip tone-${tone(r)}${r.item.done?' is-done':''}">${esc(title(r))}</span>`).join('')}${list.length>3?`<small>+ ${list.length-2} autres</small>`:''}</button>`;
    }).join('')}</div>`;
  }
  function dayItem(row,dayRows) {
    const id=esc(row.item.id),name=esc(title(row));
    if(row.kind==='session') {
      const segments=dayRows.filter(r=>r.item.id===row.item.id),seconds=segments.reduce((n,r)=>n+r.seconds,0);
      return `<article class="ic-item tone-${tone(row)}" id="cal-session-${id}"><time>${row.allDay?'—':core.clock(row.startMinute)}</time><div class="ic-item-copy"><strong>${name}</strong><small>${[linked(row)?'TIPE':'',esc(subjectOf(row) || 'Étude libre'),minutesText(seconds/60),row.item.status==='completed'?'':'interrompue'].filter(Boolean).join(' · ')}</small></div></article>`;
    }
    const task=row.item.kind==='task',length=row.endKnown&&!row.allDay?minutesText(row.endMinute-row.startMinute):row.seconds?minutesText(row.seconds/60):'';
    const facts=[linked(row)?'TIPE':'',esc(subjectOf(row) || categories[row.category]),length].filter(Boolean).join(' · ');
    return `<article class="ic-item tone-${tone(row)}${row.item.done?' is-done':''}"><time>${row.allDay?'—':core.clock(row.startMinute)}</time><button type="button" class="ic-item-copy" ${actionAttrs(row)} aria-label="Modifier : ${name}"><strong>${name}</strong><small>${facts}</small></button>
      ${row.item.done?'':`<button type="button" class="in-round" ${task?`data-task-focus="${id}"`:`data-event-focus="${id}"`} aria-label="Démarrer une session : ${name}" title="Démarrer une session">${icon('play',15,true)}</button>`}
      ${task?`<input type="checkbox" class="in-check" data-task="${id}" ${row.item.done?'checked':''} aria-label="${row.item.done?'Rouvrir':'Terminer'} : ${name}">`:`<button type="button" class="ic-retire" data-cal-retire="${id}" aria-label="Retirer ${name}" title="Retirer du calendrier">${uiIcon('close')}</button>`}</article>`;
  }
  function agenda() {
    const list=unique(rows(selectedDay)), dayRows=rows(selectedDay),real=mode==='real';
    const plannedRows=core.planned(state,selectedDay,opts()),realRows=core.recorded(snapshot().rows,selectedDay,opts()),hasLive=snapshot().active?.kind==='work';
    const ordered=[...list.filter(r=>!r.allDay),...list.filter(r=>r.allDay)];
    return `<aside class="in-card ic-agenda" aria-label="Programme du jour"><header><h2>${formatDate(new Date(selectedDay+'T12:00:00'))}</h2><p><b>${minutesText(total(plannedRows)/60)}</b> prévues <i aria-hidden="true">/</i> <b>${minutesText(total(realRows)/60)}</b> étudiées</p></header>
      ${real&&!snapshot().ready?'<p role="status" class="in-muted">Chargement des sessions…</p>':ordered.map(row=>dayItem(row,dayRows)).join('') || `<div class="ic-free"><strong>${real?'Aucun temps enregistré':'La journée est libre'}</strong><p>${real?'Tes sessions de concentration apparaissent ici, sans les pauses.':'Planifie un cours, une révision ou du sport.'}</p></div>`}
      ${real?`<button type="button" class="in-button" data-go="focus">${hasLive?'Reprendre la session':'Démarrer une session'}</button>`:`<button type="button" class="in-button" data-cal-add-task>${icon('plus',18)}Ajouter une tâche ce jour</button>`}${state.calendarTrash?.length ? `<details class="ic-trash"><summary>Créneaux retirés (${state.calendarTrash.length})</summary>${state.calendarTrash.map(item=>`<div><span>${esc(item.title)} · ${shortDate(item.date)}</span><button type="button" data-cal-restore="${esc(item.id)}">Restaurer</button></div>`).join('')}</details>` : ''}</aside>`;
  }
  function render() {
    const days=view==='week'?weekDates(selectedDay):[selectedDay],chosen=new Date(selectedDay+'T12:00:00');
    const monthName=new Intl.DateTimeFormat('fr-FR',{month:'long',year:'numeric'}).format(chosen).replace(/^./,c=>c.toUpperCase());
    const range=view==='month'?monthName:view==='week'?`${days[0].slice(0,7)===days[6].slice(0,7)?Number(days[0].slice(-2)):shortDate(days[0])} – ${shortDate(days[6])}`:formatDate(chosen);
    // Phones get a shorter period: "Déc. 2026", "Mar. 22 déc."
    const brief=view==='week'?range:new Intl.DateTimeFormat('fr-FR',view==='month'?{month:'short',year:'numeric'}:{weekday:'short',day:'numeric',month:'short'}).format(chosen).replace(/^./,c=>c.toUpperCase());
    const segment=(attribute,choices,current)=>choices.map(([k,l])=>`<button type="button" ${attribute}="${k}" aria-pressed="${current===k}">${l}</button>`).join('');
    const chip=(attrs,label,on)=>`<button type="button" ${attrs} aria-pressed="${on}">${label}</button>`;
    document.querySelector('#page').innerHTML=`<div class="in-page in-calendar">${head({title:'Calendrier',meta:[mode==='real'?'Ton temps étudié, aux vraies heures':'Tes cours, tes révisions et ton TIPE'],actions:`<button type="button" class="in-primary" data-cal-create>${icon('plus',18)}Planifier</button>`})}
      <div class="in-bar-row"><div class="ic-range"><button type="button" class="ic-shift" data-cal-shift="-1" aria-label="Période précédente">${icon('left',20)}</button><button type="button" class="ic-shift" data-cal-shift="1" aria-label="Période suivante">${icon('right',20)}</button><h2><span class="is-long">${range}</span><span class="is-brief" aria-hidden="true">${brief}</span></h2><button type="button" class="in-button" data-cal-today>Aujourd’hui</button><label class="ic-jump"><input type="date" value="${selectedDay}" aria-label="Aller à une date" id="calDateJump"></label></div>
        <div class="in-tools"><div class="in-tabs" role="group" aria-label="Calendrier prévu ou réel">${segment('data-cal-mode',[['planned','Prévu'],['real','Réel']],mode)}</div><div class="in-tabs" role="group" aria-label="Affichage du calendrier">${segment('data-cal-view',[['day','Jour'],['week','Semaine'],['month','Mois']],view)}</div></div></div>
      <div class="in-chips" role="group" aria-label="Filtrer le calendrier">${mode==='real'?'':chip('data-cal-category="all"','Tout',category==='all'&&!tipeOnly)+Object.entries(categories).map(([k,l])=>chip(`data-cal-category="${k}"`,l,category===k)).join('')}${chip('data-cal-tipe','TIPE',tipeOnly)}</div>
      <div class="ic-cols"><section class="in-card ic-surface" aria-label="${view==='month'?'Calendrier du mois':'Agenda'}">${view==='month'?month():timeline(days)}</section>${agenda()}</div></div>`;
    document.body.dataset.page='calendar';
  }
  renderCalendar=render;
  eventEditor=function(id) {
    const existing=state.events.find(e=>e.id===id);if(id&&!existing)return;
    const event=existing || {date:selectedDay,endDate:selectedDay,time:'09:00',end:'10:00',title:'',category:'study',projectId:tipeOnly?window.PrepagoTipe.ensure().id:''};
    const field=(label,name,value,type='text',extra='')=>`<div class="tipe-field"><label for="calEvent-${name}">${label}</label><input id="calEvent-${name}" type="${type}" name="${name}" value="${esc(value || '')}" ${extra}></div>`;
    openModal(id?'Modifier le créneau':'Planifier un créneau',field('Titre','title',event.title,'text','required maxlength="180" pattern=".*\\S.*"')
      + `<div class="tipe-form-grid">${field('Date','date',event.date,'date','required')}${field('Date de fin','endDate',event.endDate || event.date,'date','required')}</div>
      <label class="cal-all-day"><input type="checkbox" name="allDay" ${event.allDay || !event.time?'checked':''}>Sans horaire / toute la journée</label><div class="tipe-form-grid" id="calTimeFields">${field('Début','time',event.time,'time')}${field('Fin (facultative)','end',event.end,'time')}</div>
      <div class="tipe-field"><label for="calEvent-category">Catégorie</label><select id="calEvent-category" name="category">${Object.entries(categories).filter(([k])=>k!=='task').map(([k,l])=>`<option value="${k}" ${event.category===k?'selected':''}>${l}</option>`).join('')}</select></div>${window.PrepagoConnections.projectField(event.projectId || '')}`,values=>{
        const data={...values,title:values.title.trim(),allDay:values.allDay==='on'};
        if(data.allDay){data.time='';data.end='';}
        if(existing?.tipeMilestone&&ids().has(existing.projectId)){
          const p=window.PrepagoTipeCore.primary(state),meta=window.PrepagoTipeCore.data(p);
          p.tipeData={...meta,deadlines:{...meta.deadlines,[existing.tipeMilestone]:ids().has(data.projectId)?data.date:''}};
        }
        if(existing)Object.assign(existing,data);else state.events.push({id:uid('e'),...data});
        selectedDay=data.date;calendarDate=new Date(data.date+'T12:00:00');
      });
    const form=document.querySelector('#modalForm');let autoEndDate=true;
    const dateSpan=Math.max(0,Math.round((Date.parse((event.endDate || event.date)+'T00:00:00Z')-Date.parse(event.date+'T00:00:00Z'))/86400000));
    const validate=()=>{
      const fields=form.elements;if(!fields.allDay)return true;/* the modal form now holds another form */const allDay=fields.allDay.checked;
      document.querySelector('#calTimeFields').hidden=allDay;fields.time.required=!allDay;
      fields.time.disabled=fields.end.disabled=allDay;
      fields.endDate.min=fields.date.value;
      fields.endDate.setCustomValidity(fields.endDate.value<fields.date.value?'La date de fin doit suivre la date de début.':'');
      fields.end.setCustomValidity(!allDay&&fields.end.value&&core.at(fields.endDate.value,fields.end.value)<=core.at(fields.date.value,fields.time.value)?'La fin doit être après le début.':'');
    };
    form.addEventListener('input',e=>{if(e.target.name==='date'&&autoEndDate&&form.elements.date.value){const finish=new Date(form.elements.date.value+'T12:00:00');finish.setDate(finish.getDate()+dateSpan);form.elements.endDate.value=core.iso(finish);}if(e.target.name==='endDate')autoEndDate=false;validate();});form.addEventListener('change',validate);validate();
  };
  document.addEventListener('change',e=>{
    if(e.target.id==='calDateJump'&&e.target.value){selectedDay=e.target.value;calendarDate=new Date(selectedDay+'T12:00:00');render();}
  });
  document.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b)return;const d=b.dataset;
    if('calCreate' in d)eventEditor();
    if(d.calRetire&&core.retireEvent(state,d.calRetire)){save();render();showToast('Créneau retiré. Il reste restaurable dans le calendrier.');}
    if(d.calRestore&&core.restoreEvent(state,d.calRestore)){save();render();showToast('Créneau restauré');}
    if(d.calMode){mode=d.calMode;category='all';render();}
    if(d.calView){view=d.calView;render();}
    if(d.calShift){selectedDay=core.shift(selectedDay,view,Number(d.calShift));calendarDate=new Date(selectedDay+'T12:00:00');render();}
    if('calToday' in d){selectedDay=todayISO();calendarDate=new Date();render();}
    if(d.calCategory){category=d.calCategory;if(category==='all')tipeOnly=false;render();}
    if('calTipe' in d){tipeOnly=!tipeOnly;render();}
    if(d.calDate){selectedDay=d.calDate;calendarDate=new Date(selectedDay+'T12:00:00');render();}
    if(d.calSlot){selectedDay=d.calSlot;render();if(mode==='real')return;eventEditor();const form=document.querySelector('#modalForm'),minute=Number(d.calMinute);form.elements.time.value=core.clock(minute);form.elements.end.value=core.clock(Math.min(1439,minute+60));if(tipeOnly)form.elements.projectId.value=window.PrepagoTipe.ensure().id;}
    if('calAddTask' in d){taskEditor();const form=document.querySelector('#modalForm');form.elements.date.value=selectedDay;if(tipeOnly)form.elements.projectId.value=window.PrepagoTipe.ensure().id;}
    if(d.calSession){if(d.calSessionDay&&selectedDay!==d.calSessionDay){selectedDay=d.calSessionDay;render();}const detail=document.getElementById('cal-session-'+d.calSession);if(detail){detail.scrollIntoView({block:'nearest',behavior:'smooth'});detail.classList.add('is-found');setTimeout(()=>detail.classList.remove('is-found'),1500);}}
  });
  window.addEventListener('prepago:state-replaced',()=>{view=innerWidth<=767?'day':'week';mode='planned';category='all';tipeOnly=false;selectedDay=todayISO();calendarDate=new Date();});
  setInterval(()=>{if(currentPage!=='calendar')return;const now=new Date();document.querySelectorAll('.ic-now').forEach(line=>{line.hidden=line.dataset.calNowDay!==todayISO();line.style.top=((now.getHours()*60+now.getMinutes())/60-Number(line.dataset.calNowStart))*HOUR+'px';});},60000);
  window.PrepagoCalendar={open(options={}){mode=options.mode || 'planned';tipeOnly=!!options.tipe;category='all';selectedDay=options.day || todayISO();calendarDate=new Date(selectedDay+'T12:00:00');navigate('calendar');},render};
})();

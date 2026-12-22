// Subject -> school year -> physics theme -> chapter workspace.
function resetLearningSelection(subjectId=null){
 learningSubjectId=subjectId;learningSubjectLevel=null;learningPhysicsTheme=null;
}
function openLearningChapter(subjectId,chapterId){
 resetLearningSelection(subjectId);
 const subject=state.subjects.find(item=>item.id===subjectId),chapter=subject?.chapters.find(item=>item.id===chapterId);
 if(chapter){const route=subjectOrganization.routeFor(subject,chapter);learningSubjectLevel=route.level;learningPhysicsTheme=route.theme}
}
function learningClassificationFields(subject,level,theme){
 const select=(label,name,placeholder,items,value)=>`<div class="field"><label for="${name}">${label}</label><select id="${name}" name="${name}" required><option value="" disabled ${!items.some(item=>item.id===value)?'selected':''}>${placeholder}</option>${items.map(item=>`<option value="${item.id}" ${item.id===value?'selected':''}>${item.name}${name==='studyLevel'&&programmeYearName(item.id)?' · '+esc(programmeYearName(item.id)):''}${item.year?' · '+item.year:''}</option>`).join('')}</select></div>`;
 return select('Année','studyLevel','Choisir Sup ou Spé',subjectOrganization.levels,level)+(subjectOrganization.isPhysics(subject)?select('Grand chapitre de physique','physicsTheme','Choisir un thème',subjectOrganization.themes,theme):'');
}
function editLearningChapter(subjectId,chapterId=null){
 const subject=state.subjects.find(item=>item.id===subjectId),chapter=subject?.chapters.find(item=>item.id===chapterId);
 if(!subject||(chapterId&&!chapter))return;
 const level=chapter?chapter.studyLevel:learningSubjectId===subjectId?learningSubjectLevel:null;
 const theme=chapter?chapter.physicsTheme:learningSubjectId===subjectId?learningPhysicsTheme:null;
 const fields=(chapter?`<p class="helper">${esc(chapter.name)} · tes notes, tes étapes et ton XP sont conservés.</p>`:field('Nom du chapitre','name','text','maxlength="150"'))+learningClassificationFields(subject,level,theme);
 openModal(chapter?'Classer le chapitre':'Ajouter un chapitre',fields,values=>{
  const item=chapter||{id:uid('c'),name:values.name.trim(),done:false};
  subjectOrganization.classify(subject,item,values);
  if(!chapter)subject.chapters.push(item);
  openLearningChapter(subjectId,item.id);
 });
}
document.addEventListener('click',event=>{
 const back=event.target.closest('[data-back-learning-levels]');if(back){resetLearningSelection(learningSubjectId);render();return}
 const level=event.target.closest('[data-learning-level]');
 if(level&&(subjectOrganization.isLevel(level.dataset.learningLevel)||level.dataset.learningLevel==='unclassified')){learningSubjectLevel=level.dataset.learningLevel;learningPhysicsTheme=null;render();return}
 const theme=event.target.closest('[data-learning-theme]');
 if(theme&&subjectOrganization.isLevel(learningSubjectLevel)&&(subjectOrganization.isTheme(theme.dataset.learningTheme)||theme.dataset.learningTheme==='unclassified')){learningPhysicsTheme=theme.dataset.learningTheme;render();return}
 const organize=event.target.closest('[data-organize-chapter]');if(organize)editLearningChapter(organize.dataset.subjectId,organize.dataset.organizeChapter);
});

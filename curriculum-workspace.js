function activeCurriculum(){
 const id=state.curriculum?.activeTrack;
 return id&&window.PrepagoCurriculumCatalog?.tracks[id]||null;
}
function programmeYearName(level){
 const programme=activeCurriculum();
 return programme?(level==='sup'?programme.supName:programme.speName):'';
}
function programmeSubjectNote(subject){
 if(['french','english','arabic'].includes(subject.curriculumKey))return '<p class="programme-subject-note">Les langues sont organisées par compétences et méthodes. Précise les œuvres et thèmes annuels avec ton professeur.</p>';
 if(subject.curriculumKey==='tipe')return '<p class="programme-subject-note">Une trame pour préparer ton TIPE. Adapte les étapes à ton sujet et au thème annuel.</p>';
 return '';
}

iconFiles.search='search';
// Task and focus surfaces share the existing account state and action handlers.
let taskQuery='',taskSubjectFilter='',taskPriorityFilter='',taskSortOrder='date';
const taskPriorityNames={high:'Prioritaire',medium:'Normale',low:'Flexible'};
function taskMatchesView(t,view=taskView){
 const today=todayISO();
 return view==='today'?t.date===today:view==='upcoming'?!t.done&&t.date>today:view==='overdue'?!t.done&&t.date&&t.date<today:view==='open'?!t.done:view==='done'?t.done:true;
}
let focusAudioContext;
function focusChime(){
 if(!focusAudioContext)return;
 try{focusAudioContext.resume();const volume=Math.min(.4,Math.max(0,Number(state.focusSettings.soundVolume??40)/250));[660,880].forEach((hz,i)=>{const oscillator=focusAudioContext.createOscillator(),gain=focusAudioContext.createGain(),at=focusAudioContext.currentTime+i*.22;oscillator.frequency.value=hz;gain.gain.setValueAtTime(0,at);gain.gain.linearRampToValueAtTime(volume,at+.015);gain.gain.exponentialRampToValueAtTime(.001,at+.55);oscillator.connect(gain);gain.connect(focusAudioContext.destination);oscillator.start(at);oscillator.stop(at+.6)})}catch{}
}
function unlockFocusSound(){try{const Audio=window.AudioContext||window.webkitAudioContext;if(Audio){focusAudioContext||=new Audio();focusAudioContext.resume()}}catch{}}
const finishBeforeRefinement=finishFocus;
finishFocus=function(){const naturallyFinished=focusRun.left<=0;if(naturallyFinished&&state.focusSettings.endSound)focusChime();return finishBeforeRefinement()};
document.addEventListener('input',e=>{if(e.target.id==='taskQuery'){taskQuery=e.target.value;renderTaskWorkspaceResults()}});
document.addEventListener('change',e=>{if(e.target.id==='taskSubjectFilter')taskSubjectFilter=e.target.value;else if(e.target.id==='taskPriorityFilter')taskPriorityFilter=e.target.value;else if(e.target.id==='taskSortOrder')taskSortOrder=e.target.value;else return;renderTaskWorkspaceResults()});
document.addEventListener('click',e=>{
 if(e.target.closest('[data-task-clear]')){taskQuery=taskSubjectFilter=taskPriorityFilter='';taskView='all';render()}
 const tomorrow=e.target.closest('[data-task-tomorrow]');if(tomorrow){const task=state.tasks.find(t=>t.id===tomorrow.dataset.taskTomorrow);if(task){const date=new Date();date.setDate(date.getDate()+1);task.date=localISO(date);save();render();showToast('Tâche reportée à demain')}}
});

document.addEventListener('load',function(e){if(e.target?.matches?.('link[data-app-style]'))e.target.media='all'},true);
document.addEventListener('submit',function(e){if(e.target.matches('#authForm,#recoveryForm,#resetRequestForm,#trackForm'))e.preventDefault()},true);
if(location.protocol==='http:'&&/(^|\.)prepago\.site$/.test(location.hostname))location.replace('https://'+location.host+location.pathname+location.search+location.hash);

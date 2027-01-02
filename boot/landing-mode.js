if (!/(access_token|refresh_token|type=recovery|recovery=1|auth=forgot|error=|code=|token_hash=)/.test(location.hash + location.search) && !['#connexion','#inscription','#dashboard'].includes(location.hash)) document.body.classList.add('landing-view');
// Keep the public home indexable. A callback or workspace must not be a search result.
(() => {
  const robots = document.createElement('meta');
  robots.name = 'robots';
  robots.content = 'noindex, nofollow';
  function update() {
    if (document.body.classList.contains('landing-view')) robots.remove();
    else if (!robots.isConnected) document.head.append(robots);
  }
  new MutationObserver(update).observe(document.body,{attributes:true,attributeFilter:['class']});
  update();
})();

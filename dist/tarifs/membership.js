(() => {
  const panel = document.querySelector('#membership')
  const free = document.querySelector('.free .action')
  const launchLinks = [...document.querySelectorAll('.premium .action, #volt .action')]
  const socialLinks = launchLinks.map(link => link.cloneNode(true))
  const names = {prepa: 'Prépa', prepa_ai: 'Prépa + IA'}
  let generation = 0
  let profile = null

  function reset() {
    generation++
    profile = null
    panel.hidden = true
    panel.replaceChildren()
    launchLinks.forEach((link,index) => {
      link.href = socialLinks[index].href
      link.textContent = socialLinks[index].textContent
    })
  }

  async function show(client, userId) {
    const version = ++generation
    panel.hidden = false
    launchLinks.forEach(link => {
      link.href = '#membership'
      link.textContent = 'Voir les listes d’attente'
    })
    panel.innerHTML = `
      <div><h2>Mon abonnement</h2><p class="current-plan">Chargement…</p></div>
      <div class="launch-lists">
        <h3>Listes d’attente</h3>
        <p>Rejoins une liste pour recevoir un e-mail au lancement. C’est gratuit et sans engagement.</p>
        <div class="launch-actions"></div>
        <p role="status"></p>
      </div>`
    const current = panel.querySelector('.current-plan')
    const actions = panel.querySelector('.launch-actions')
    const status = panel.querySelector('[role=status]')
    const [subscription, requests] = await Promise.all([
      client.from('plan_subscriptions').select('plan,paid_until,auto_renew').eq('user_id',userId).maybeSingle(),
      client.from('plan_launch_requests').select('plan').eq('user_id',userId)
    ])
    if (version !== generation) return

    const active = subscription.data
    const legacyAI = profile?.subscription_plan === 'ai_plus' &&
      profile.subscription_status === 'active' &&
      (!profile.subscription_ends_at || Date.parse(profile.subscription_ends_at) > Date.now())
    if (active) {
      const date = new Date(active.paid_until).toLocaleDateString('fr-FR',{dateStyle:'long',timeZone:'Africa/Casablanca'})
      current.textContent = names[active.plan] + (active.auto_renew ? ' · Renouvellement le ' : ' · Accès jusqu’au ') + date
      free.removeAttribute('href')
      free.textContent = 'Inclus dans ton offre'
    } else if (subscription.error || !profile) {
      current.textContent = 'Impossible de vérifier ton accès.'
    } else {
      current.textContent = legacyAI ? 'Prepago AI+' : 'Accès gratuit'
    }
    if (requests.error || subscription.error || !profile) {
      const retry = document.createElement('button')
      retry.textContent = 'Réessayer'
      retry.onclick = () => location.reload()
      status.textContent = 'Chargement incomplet. Réessaie dans un instant.'
      actions.append(retry)
      return
    }

    for (const [plan, name] of Object.entries(names)) {
      if (plan === 'prepa' && window.PrepagoTransfer?.open) continue // on sale: nothing to wait for
      if (plan === active?.plan || (legacyAI && plan === 'prepa_ai')) continue
      const button = document.createElement('button')
      let joined = requests.data.some(row => row.plan === plan)
      function update() {
        button.textContent = (joined ? 'Quitter la liste ' : 'Rejoindre la liste ') + name
        button.classList.toggle('joined',joined)
        button.disabled = false
      }
      update()
      actions.append(button)
      button.onclick = async () => {
        button.disabled = true
        status.textContent = 'Enregistrement…'
        const table = client.from('plan_launch_requests')
        const result = joined
          ? await table.delete().eq('user_id',userId).eq('plan',plan)
          : await table.insert({plan})
        if (generation !== version) return
        if (result.error && (joined || result.error.code !== '23505')) {
          status.textContent = 'Enregistrement impossible. Réessaie dans un instant.'
        } else {
          joined = !joined
          status.textContent = joined ? 'Tu es sur la liste ' + name + '.' : 'Tu as quitté la liste ' + name + '.'
        }
        update()
      }
    }
    if (!actions.childElementCount) panel.querySelector('.launch-lists').hidden = true
  }

  window.PrepagoMembership = {reset, show, profile(data) { profile = data }}
})()

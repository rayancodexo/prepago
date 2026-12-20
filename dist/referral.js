/* Referral codes ("Invite tes amis").
   - A visit to prepago.site/?ref=CODE keeps CODE on this device, then cleans the address.
   - Sign-up sends the code with the account; Google sign-ups claim it once logged in.
   - Mon compte shows the student's own link, a copy and a WhatsApp button, and how many
     friends joined with it. Loaded on every page: it is small and has no dependencies. */
(() => {
  const KEY = 'prepago_ref';
  const GOAL = 3;
  const valid = code => /^[A-Z0-9]{6}$/.test(code || '');
  const norm = code => String(code || '').trim().toUpperCase();

  function read() { try { const c = localStorage.getItem(KEY); return valid(c) ? c : ''; } catch (_) { return ''; } }
  function clear() { try { localStorage.removeItem(KEY); } catch (_) {} }

  // Keep the code from the address, then remove it so a shared screenshot or copy does not carry it.
  try {
    const url = new URL(location.href);
    const code = norm(url.searchParams.get('ref'));
    if (url.searchParams.has('ref')) {
      if (valid(code)) localStorage.setItem(KEY, code);
      url.searchParams.delete('ref');
      history.replaceState(history.state, '', url.pathname + url.search + (url.hash || (valid(code) ? '#inscription' : '')));
    }
  } catch (_) { /* private mode or old browser: no referral */ }

  let client = null, profile = null, count = null;

  function link(code) { return `https://prepago.site/?ref=${encodeURIComponent(code)}`; }
  function message(code) {
    return `Je m’organise pour la prépa avec Prepago : planning, sessions de travail, annales du CNC. C’est gratuit. Crée ton compte avec mon lien : ${link(code)}`;
  }

  async function loadCount() {
    if (!client) return;
    try {
      const { data, error } = await client.rpc('my_referral_count');
      if (!error && typeof data === 'number') { count = data; render(); }
    } catch (_) { /* the card still works without the number */ }
  }

  async function connect(supabase, userId) {
    client = supabase; profile = null; count = null;
    try {
      const { data } = await supabase.from('profiles').select('referral_code').eq('id', userId).maybeSingle();
      profile = data || null;
    } catch (_) { profile = null; }
    const pending = read();
    if (pending && profile && pending !== profile.referral_code) {
      try {
        const { error } = await supabase.rpc('claim_referral', { code: pending });
        if (!error) clear();
      } catch (_) { /* try again next login */ }
    } else if (pending) clear();
    render();
    loadCount();
  }

  function esc(v) { return String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]); }

  function render() {
    document.querySelectorAll('[data-referral]').forEach(box => {
      const code = profile?.referral_code;
      if (!valid(code)) { box.hidden = true; return; }
      box.hidden = false;
      const joined = typeof count === 'number' ? count : null;
      const left = joined === null ? null : Math.max(0, GOAL - joined);
      const progress = joined === null ? '' : left === 0
        ? '<p class="referral-progress done">Bravo : tu auras accès à Prepago AI+ en priorité dès son lancement.</p>'
        : `<p class="referral-progress">Encore ${left} ami${left > 1 ? 's' : ''} pour l’accès prioritaire.</p>`;
      box.innerHTML = `<h2>Invite tes amis</h2>
        <p>Invite ${GOAL} amis de prépa : tu auras accès à <strong>Prepago AI+</strong> en priorité dès son lancement.</p>
        <div class="referral-code"><span>Ton code</span><strong data-referral-code>${esc(code)}</strong></div>
        <div class="field"><label for="referralLink">Ton lien d’invitation</label><input id="referralLink" readonly value="${esc(link(code))}"></div>
        <div class="referral-actions">
          <button type="button" class="primary-btn" data-referral-copy>Copier le lien</button>
          <a class="secondary-btn" data-referral-whatsapp href="https://wa.me/?text=${encodeURIComponent(message(code))}" target="_blank" rel="noopener noreferrer">Partager sur WhatsApp</a>
        </div>
        <p class="referral-count" data-referral-count>${joined === null ? '' : `Amis inscrits avec ton lien : <strong>${joined}</strong>`}</p>
        ${progress}
        <p class="referral-status" role="status"></p>`;
    });
  }

  document.addEventListener('click', async event => {
    const copy = event.target.closest('[data-referral-copy]');
    if (!copy || !valid(profile?.referral_code)) return;
    const status = copy.closest('[data-referral]')?.querySelector('.referral-status');
    const text = link(profile.referral_code);
    try { await navigator.clipboard.writeText(text); if (status) status.textContent = 'Lien copié.'; }
    catch (_) {
      const input = copy.closest('[data-referral]')?.querySelector('#referralLink');
      input?.select();
      if (status) status.textContent = 'Sélectionne le lien et copie-le.';
    }
  });

  window.PrepagoReferral = Object.freeze({
    pending: read, clear, connect, render, link,
    clean: norm, valid
  });
})();

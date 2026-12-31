"""Behaviour checks for the free sign-up journey. Run: python3 tests/qa/flows.py"""
import sys

from qa import Site, wait_for

IG = 'https://www.instagram.com/prepago.ma/'
results = []


def check(name, ok, detail=''):
    results.append((name, bool(ok), detail))


def calls(page, key):
    return page.evaluate('k => (window.__QA_CALLS || []).filter(c => k in c)', key)


def pick_prepa(page, query):
    page.fill('#authForm .prepa-query', query)
    page.locator('#authForm .prepa-list [data-prepa-pick]').first.click()


def rpc_calls(page, name):
    return [c for c in calls(page, 'rpc') if c['rpc'] == name]


with Site() as site:
    # 1. Hero button opens sign-up in place, with no code field anywhere.
    page, problems = site.open('/', 'desktop', {'mode': 'signed-out'})
    start = page.url
    page.click('.atlas-actions a.public-button:not(.secondary)')
    page.wait_for_selector('#authCard')
    check('hero opens sign-up without leaving the page', page.url.split('#')[0] == start.split('#')[0] and page.is_visible('#authCard'))
    check('sign-up has no code field', page.locator('input[name="activation_code"], #authCodeField').count() == 0)
    check('sign-up says Prepago is free', 'gratuit' in page.inner_text('#authGate .auth-trial-note'))
    check('no errors on landing', not problems, '; '.join(problems[:3]))
    page.context.close()

    # 2. Every Instagram link is correct and opens in a new tab; no page still asks for a code or a price.
    for path in ['/', '/tarifs/', '/contact/', '/methode/', '/fonctionnalites/', '/conditions/']:
        page, _ = site.open(path, 'desktop', {'mode': 'signed-out'})
        links = page.evaluate("[...document.querySelectorAll('a[href*=\"instagram\"]')].map(a => [a.href, a.target, a.rel])")
        check(f'instagram links on {path}', all(l == [IG, '_blank', 'noopener'] or path == '/tarifs/' and l[0] == IG for l in links), f'{len(links)} link(s)')
        text = page.evaluate("document.querySelector('#prepagoLanding, main')?.innerText || ''")
        check(f'no "paiement en ligne" promise on {path}', not __import__('re').search(r'paiement en ligne', text, __import__('re').I), text[:0])
        check(f'no code or 29 DH on {path}', not __import__('re').search(r"code d.activation|Obtenir un code|29 DH|Activer mon accès", text, __import__('re').I))
        page.context.close()

    # 3. Sign-up sends the profile and no code.
    page, problems = site.open('/#inscription', 'desktop', {'mode': 'signed-out'})
    page.fill('input[name="full_name"]', 'Test Étudiant')
    page.select_option('select[name="filiere"]', 'MP')
    pick_prepa(page, 'tanger')
    page.fill('#authForm input[name="email"]', 'Test@Example.invalid')
    page.fill('#authForm input[name="password"]', 'motdepasse123')
    page.click('#authSubmit')
    page.wait_for_timeout(500)
    signup = [c for c in calls(page, 'auth') if c['auth'] == 'signUp']
    check('sign-up was sent once', len(signup) == 1)
    check('sign-up sends no code', signup and 'activation_code' not in signup[0]['data'], str(signup[:1]))
    check('profile fields unchanged', signup and signup[0]['data'].get('full_name') == 'Test Étudiant' and signup[0]['data'].get('filiere') == 'MP')
    check('confirmation link unchanged', signup and signup[0]['redirect'] == 'https://prepago.site/verification/')
    check('confirmation screen shown', page.is_visible('#confirmCard'))
    check('no errors during sign-up', not problems, '; '.join(problems[:3]))
    page.context.close()

    # 4. An account without access (new or lapsed) opens for free at login.
    page, problems = site.open('/#connexion', 'phone', {'mode': 'inactive'}, wait=1800)
    check('free access is claimed once', len(rpc_calls(page, 'claim_free_access')) == 1)
    check('workspace opens without a code', page.evaluate('!document.body.classList.contains("auth-pending")'))
    check('no code is redeemed', not rpc_calls(page, 'redeem_promo_code'))
    check('badge says free', 'gratuit' in page.inner_text('#trialBadge').lower(), page.inner_text('#trialBadge'))
    check('no errors when opening free access', not problems, '; '.join(problems[:3]))
    page.context.close()

    # 5. An account closed by an admin stays closed, with no code form.
    page, problems = site.open('/#connexion', 'desktop', {'mode': 'cancelled'}, wait=1800)
    check('closed account sees the closed screen', page.is_visible('#accessGate') and 'fermé' in page.inner_text('#accessGate'))
    check('closed screen has no code form', page.locator('#promoForm, #promoCodeInput').count() == 0)
    check('closed screen points to Instagram', page.get_attribute('#accessGate .auth-code-help a', 'href') == IG)
    page.context.close()

    # 6. An account with access opens directly and claims nothing.
    page, problems = site.workspace('desktop')
    check('active account opens directly', page.evaluate('!document.body.classList.contains("auth-pending")'))
    check('active account claims nothing', not rpc_calls(page, 'claim_free_access'))
    page.context.close()

    # 7. Header links from another page land on the right form.
    page, _ = site.open('/tarifs/', 'desktop', {'mode': 'signed-out'})
    page.click('.free .action')
    page.wait_for_selector('.auth-signup-fields')
    check('"Créer mon espace" from /tarifs/ opens sign-up', page.url.endswith('/#inscription') and page.is_visible('.auth-signup-fields'))
    page.context.close()

# ---------------------------------------------------------------- loading
with Site() as site:
    # 11. Reading the landing page runs none of the workspace.
    page, problems = site.open('/', 'phone', {'mode': 'signed-out'}, wait=2500)
    check('landing runs no workspace code', page.evaluate('typeof window.PrepagoState === "undefined" && typeof window.supabase === "undefined"'))
    check('landing scripts stay within budget', page.evaluate('document.querySelectorAll("script[src]").length') <= 9)
    check('landing holds first paint for 13 stylesheets or fewer', page.evaluate('document.querySelectorAll(\'link[rel="stylesheet"]:not([data-app-style])\').length') <= 13)
    check('no speculative workspace requests', page.evaluate('!document.querySelector("link[rel=prefetch],link[data-app-style][href]")'))
    check('no errors on the light landing page', not problems, '; '.join(problems[:3]))
    # 12. Going to login from there loads the workspace and the form works.
    page.click('.public-menu')
    page.click('.public-actions a[href="/#connexion"]')
    wait_for(page, '!document.documentElement.classList.contains("app-booting")', timeout=8000)
    wait_for(page, '!document.documentElement.classList.contains("app-styles-pending")')
    check('workspace styles loaded on entry', page.evaluate('[...document.querySelectorAll("link[data-app-style]")].every(l => l.sheet && l.media === "all")'))
    check('login form appears once it is wired up', page.is_visible('#authForm input[name="email"]') and page.evaluate('getComputedStyle(document.querySelector(".auth-form-panel")).visibility') == 'visible')
    page.fill('#authForm input[name="email"]', 'qa@example.invalid')
    page.fill('#authForm input[name="password"]', 'motdepasse123')
    page.click('#authSubmit')
    page.wait_for_timeout(1800)
    check('login from the landing page opens the workspace', page.evaluate('!document.body.classList.contains("auth-pending")') and len([c for c in calls(page, 'auth') if c['auth'] == 'signIn']) == 1)
    check('no errors after lazy start', not problems, '; '.join(problems[:3]))
    page.context.close()

    # 13. A returning student on the bare address goes straight to the workspace.
    page, problems = site.open('/', 'desktop', {'mode': 'active'}, wait=2000)
    check('stored session opens the workspace from /', page.evaluate('!document.body.classList.contains("auth-pending") && !document.body.classList.contains("landing-view")'), '; '.join(problems[:3]))
    page.context.close()

    # 14. E-mail links still land where they should.
    page, problems = site.open('/nouveau-mot-de-passe/?code=abc123', 'desktop', {'mode': 'active'}, wait=2000)
    check('password-reset link opens the new-password form', page.is_visible('#recoveryForm') and 'recovery=1' in page.url, page.url)
    page.context.close()
    page, problems = site.open('/mot-de-passe-oublie/', 'desktop', {'mode': 'signed-out'}, wait=2000)
    check('forgotten-password page opens the request form', page.is_visible('#resetRequestForm'), page.url)
    page.context.close()
    page, problems = site.open('/verification/?code=abc123', 'desktop', {'mode': 'inactive'}, wait=2200)
    check('confirmation link signs in and opens the workspace', page.evaluate('!document.body.classList.contains("auth-pending")') and 'code=' not in page.url, page.url)
    page.context.close()
    page, problems = site.open('/activation/', 'desktop', {'mode': 'signed-out'}, wait=2000)
    check('/activation/ opens the login form', page.is_visible('#authForm') and not problems, page.url)
    page.context.close()

    # 15. If the workspace scripts never arrive, pressing Enter must not submit the form natively.
    ctx = site.browser.new_context(viewport={'width': 1366, 'height': 900})
    ctx.route('**/*', lambda r: r.abort() if (not r.request.url.startswith(site.base) or r.request.url.split('?')[0].endswith('/auth.js')) else r.continue_())
    page = ctx.new_page()
    page.goto(site.base + '/#connexion', wait_until='load')
    page.wait_for_timeout(600)
    page.evaluate("""() => { const f = document.querySelector('#authForm'); f.elements.email.value = 'a@b.co'; f.elements.password.value = 'secret-password'; f.requestSubmit(); }""")
    page.wait_for_timeout(500)
    check('password never reaches the address bar', 'secret' not in page.url and 'password' not in page.url and page.url == site.base + '/#connexion', page.url)
    ctx.close()

failed = [r for r in results if not r[1]]
for name, ok, detail in results:
    print(('ok  ' if ok else 'FAIL') + ' ' + name + (f'  [{detail}]' if detail and not ok else ''))
print(f'{len(results) - len(failed)}/{len(results)} checks passed')
sys.exit(1 if failed else 0)

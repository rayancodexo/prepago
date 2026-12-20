"""Checks for referral codes and the optional phone number:
a ?ref= link is kept and sent with the sign-up, Google accounts claim it after login,
Mon compte shows the invite card, and the phone is optional, checked and saved.
Run: python3 tests/qa/referral.py"""
import sys

from qa import Site, goto_page

results = []


def check(name, ok, detail=''):
    results.append((name, bool(ok), str(detail)))


def signups(page):
    return page.evaluate("(window.__QA_CALLS || []).filter(c => c.auth === 'signUp')")


def rpcs(page, name):
    return page.evaluate(f"(window.__QA_CALLS || []).filter(c => c.rpc === '{name}')")


def fill_signup(page, email, phone=''):
    page.fill('input[name="full_name"]', 'Test Parrainage')
    page.select_option('select[name="filiere"]', 'MP')
    if phone:
        page.fill('#authForm input[name="phone"]', phone)
    page.fill('#authForm input[name="email"]', email)
    page.fill('#authForm input[name="password"]', 'motdepasse123')


with Site() as site:
    for viewport in ('desktop', 'phone'):
        # ---- Invite link opens sign-up and keeps the code -----------------------------------------
        page, problems = site.open('/?ref=abc234', viewport, {'mode': 'signed-out'})
        page.wait_for_selector('#authForm', state='visible', timeout=5000)
        check(f'{viewport}: code kept on the device', page.evaluate("localStorage.getItem('prepago_ref')") == 'ABC234')
        check(f'{viewport}: code removed from the address', 'ref=' not in page.url, page.url)
        check(f'{viewport}: sign-up form opens', page.is_visible('#authForm input[name="full_name"]'))
        check(f'{viewport}: phone field says optional', 'facultatif' in page.inner_text('#authForm .auth-signup-fields'))
        fill_signup(page, 'ami@example.invalid', '06 12-34.56 78')
        page.click('#authSubmit')
        page.wait_for_timeout(500)
        sent = signups(page)
        data = sent[0]['data'] if sent else {}
        check(f'{viewport}: code sent with the account', data.get('ref') == 'ABC234', sent)
        check(f'{viewport}: phone sent, cleaned', data.get('phone') == '0612345678', sent)
        check(f'{viewport}: no errors (invite sign-up)', not problems, '; '.join(problems[:3]))
        page.context.close()

        # ---- Phone is optional, and a bad one is refused -----------------------------------------
        page, problems = site.open('/#inscription', viewport, {'mode': 'signed-out'})
        fill_signup(page, 'sans-tel@example.invalid')
        page.click('#authSubmit')
        page.wait_for_timeout(500)
        sent = signups(page)
        check(f'{viewport}: sign-up without phone goes through', len(sent) == 1 and 'phone' not in sent[0]['data'] and 'ref' not in sent[0]['data'], sent)
        page.context.close()

        page, problems = site.open('/#inscription', viewport, {'mode': 'signed-out'})
        fill_signup(page, 'mauvais-tel@example.invalid', '12ab')
        page.click('#authSubmit')
        page.wait_for_timeout(500)
        check(f'{viewport}: bad phone is refused', len(signups(page)) == 0)
        check(f'{viewport}: bad phone message', 'téléphone invalide' in page.inner_text('#authStatus'), page.inner_text('#authStatus'))
        page.context.close()

    # ---- Google account: the saved code is claimed after login ------------------------------------
    page, problems = site.open('/?ref=XYZ789', 'desktop', {'mode': 'active'})
    page.wait_for_timeout(800)
    claimed = rpcs(page, 'claim_referral')
    check('logged-in student claims the saved code', len(claimed) == 1 and claimed[0]['args'] == {'code': 'XYZ789'}, claimed)
    check('saved code cleared after claiming', page.evaluate("localStorage.getItem('prepago_ref')") is None)
    page.context.close()

    page, problems = site.open('/', 'desktop', {'mode': 'active'})
    page.wait_for_timeout(800)
    check('no claim without a saved code', len(rpcs(page, 'claim_referral')) == 0)
    page.context.close()

    # ---- Google filière card takes an optional phone ----------------------------------------------
    page, problems = site.open('/', 'desktop', {'mode': 'active', 'filiere': None, 'name': 'Sara Google'})
    page.wait_for_selector('#trackCard:not([hidden])', timeout=5000)
    page.select_option('#trackForm [name="track_filiere"]', 'PSI')
    page.fill('#trackForm [name="track_phone"]', '+212 6 12 34 56 78')
    page.click('#trackForm button[type="submit"]')
    page.wait_for_timeout(500)
    check('Google card saves the phone', page.evaluate("window.PrepagoAccount.profile.phone") == '+212612345678')
    check('workspace opens', page.is_hidden('#authGate'))
    page.context.close()

    # ---- Mon compte: invite card and phone ---------------------------------------------------------
    for viewport in ('desktop', 'phone'):
        page, problems = site.workspace(viewport, referrals=2)
        goto_page(page, 'account')
        page.wait_for_timeout(400)
        check(f'{viewport}: invite card shown', page.is_visible('[data-referral]'))
        check(f'{viewport}: own code shown', page.inner_text('[data-referral-code]') == 'QAREF2')
        check(f'{viewport}: invite link', page.input_value('#referralLink') == 'https://prepago.site/?ref=QAREF2')
        wa = page.get_attribute('[data-referral-whatsapp]', 'href') or ''
        check(f'{viewport}: WhatsApp share carries the link', wa.startswith('https://wa.me/?text=') and 'QAREF2' in wa, wa)
        text = page.inner_text('[data-referral]')
        check(f'{viewport}: friends count', 'Amis inscrits avec ton lien : 2' in text, text)
        check(f'{viewport}: friends left', 'Encore 1 ami pour' in text, text)
        check(f'{viewport}: fits the width', page.evaluate('document.documentElement.scrollWidth <= window.innerWidth + 1'))
        page.fill('#accountPhone', '07 00 11 22 33')
        page.click('#accountForm button[type="submit"]')
        page.wait_for_timeout(500)
        check(f'{viewport}: Mon compte saves the phone', page.evaluate("window.PrepagoAccount.profile.phone") == '0700112233')
        page.fill('#accountPhone', 'abc')
        page.click('#accountForm button[type="submit"]')
        page.wait_for_timeout(500)
        check(f'{viewport}: Mon compte refuses a bad phone', 'téléphone invalide' in page.inner_text('#accountMessage'), page.inner_text('#accountMessage'))
        page.fill('#accountPhone', '')
        page.click('#accountForm button[type="submit"]')
        page.wait_for_timeout(500)
        check(f'{viewport}: phone can be erased', page.evaluate("window.PrepagoAccount.profile.phone") is None)
        check(f'{viewport}: no errors (Mon compte)', not problems, '; '.join(problems[:3]))
        page.context.close()

    page, problems = site.workspace('desktop', referrals=5)
    goto_page(page, 'account')
    page.wait_for_timeout(400)
    check('goal reached message', 'en priorité dès son lancement' in page.inner_text('.referral-progress.done'))
    page.context.close()

failed = [r for r in results if not r[1]]
for name, ok, detail in results:
    print(('ok  ' if ok else 'FAIL') + ' ' + name + (f'  [{detail}]' if detail and not ok else ''))
print(f'{len(results) - len(failed)}/{len(results)} checks passed')
sys.exit(1 if failed else 0)

"""Checks for "Continuer avec Google": the button starts Google sign-in, and an account
without a filière (new Google account) is asked for it once before the workspace opens.
Run: python3 tests/qa/google.py"""
import sys

from qa import Site

results = []


def check(name, ok, detail=''):
    results.append((name, bool(ok), str(detail)))


def calls(page, kind):
    return page.evaluate(f"(window.__QA_CALLS || []).filter(c => c.auth === '{kind}')")


with Site() as site:
    for viewport in ('desktop', 'phone'):
        page, problems = site.open('/#inscription', viewport, {'mode': 'signed-out'})
        check(f'{viewport}: Google button on sign-up', page.is_visible('#googleSignIn'))
        page.click('[data-auth-mode="login"]')
        check(f'{viewport}: Google button on the login card', page.is_visible('#googleSignIn'))
        check(f'{viewport}: button text', 'Continuer avec Google' in page.inner_text('#googleSignIn'))
        page.click('#googleSignIn')
        page.wait_for_timeout(300)
        sent = calls(page, 'oauth')
        check(f'{viewport}: starts Google sign-in', len(sent) == 1 and sent[0]['provider'] == 'google', sent)
        check(f'{viewport}: comes back to the site', bool(sent) and sent[0]['redirect'].endswith('/'), sent)
        page.context.close()

        # New Google account: name known, filière missing.
        page, problems = site.open('/', viewport, {'mode': 'active', 'filiere': None, 'name': 'Sara Google'})
        page.wait_for_selector('#trackCard:not([hidden])', timeout=5000)
        check(f'{viewport}: filière step shown', page.is_visible('#trackCard'))
        check(f'{viewport}: name prefilled', page.input_value('#trackForm [name="track_name"]') == 'Sara Google')
        page.click('#trackForm button[type="submit"]')
        check(f'{viewport}: filière required', page.is_visible('#trackCard'))
        page.select_option('#trackForm [name="track_filiere"]', 'PSI')
        page.click('#trackForm button[type="submit"]')
        page.wait_for_timeout(500)
        check(f'{viewport}: workspace opens after choosing', page.is_hidden('#authGate'))
        saved = page.evaluate("window.PrepagoAccount && window.PrepagoAccount.profile.filiere")
        check(f'{viewport}: filière saved', saved == 'PSI', saved)
        check(f'{viewport}: no page errors', not problems, problems)
        page.context.close()

        # Normal account with a filière: no extra step.
        page, problems = site.open('/', viewport, {'mode': 'active'})
        page.wait_for_timeout(800)
        check(f'{viewport}: no filière step for complete accounts', page.is_hidden('#trackCard'))
        page.context.close()

failed = [r for r in results if not r[1]]
for name, ok, detail in results:
    print(('PASS ' if ok else 'FAIL ') + name + ('' if ok else f'  -> {detail}'))
print(f'{len(results) - len(failed)}/{len(results)} passed')
sys.exit(1 if failed else 0)

"""Checks for the three offers and the course pass (dist/plans-config.js, upgrade.js, course.js, admin).
Run: python3 tests/qa/course_pass.py"""
import re
import sys
from datetime import date
from pathlib import Path

import qa
from qa import Site, goto_page

results = []
ROOT = Path(qa.DIST)
FREE, PAID = 'c-curr-psi:sup:physics:ce45f3202d', 'c-curr-psi:sup:physics:348c760d5c'
STUDENT = {'id': '22222222-2222-4222-8222-222222222222', 'email': 'eleve@example.invalid', 'full_name': 'Omar K.', 'filiere': 'PSI', 'role': 'student',
           'created_at': '2026-11-20T10:00:00Z', 'subscription_status': 'active', 'subscription_plan': 'standard', 'subscription_ends_at': None, 'trial_ends_at': None,
           'course_pass_ends_at': None, 'email_verified': True, 'last_sign_in_at': None}


def check(name, ok, detail=''):
    results.append((name, bool(ok), str(detail)))


def physics(site, viewport='desktop', **config):
    page, problems = site.workspace(viewport, filiere='PSI', **config)
    goto_page(page, 'subjects')
    page.locator('.in-subject-open[aria-label="Ouvrir Physique"]').click()
    page.wait_for_timeout(350)
    return page, problems


def open_course(page, chapter):
    page.locator(f'[data-course-open="{chapter}"]').click()
    page.wait_for_timeout(1000)


def seen(page, selector):
    return page.locator(selector).locator('visible=true').count()


def done(page, name, problems):
    check(f'{name}: no errors', not problems, '; '.join(problems[:3]))
    page.context.close()


with Site() as site:
    # ---- Prices: the public pages say the same as plans-config.js ------------------------------
    config = (ROOT / 'plans-config.js').read_text(encoding='utf-8')
    price = re.search(r'PRICES = \{prepa: (\d+), prepaIA: (\d+)\}', config).groups()
    check('prices are 100 DH and 249 DH', price == ('100', '249'), price)
    check('the pass is not on sale yet', 'const COURSE_PASS_OPEN = false;' in config)
    offers = (ROOT / 'offres/index.html').read_text(encoding='utf-8')
    shown = re.findall(r'<p class="pr"><b>(\d+)</b> ([^<]+)</p>', offers)
    check('/offres/ shows the three prices', shown[:3] == [('0', 'DH'), (price[0], 'DH / mois'), (price[1], 'DH / mois')], shown)
    check('/offres/ shows the same prices in the table', re.findall(r'<span>(\d+) DH', offers) == ['0', *price])
    check('/offres/ stays hidden', 'content="noindex, nofollow"' in offers and not [p for p in ('index.html', 'tarifs/index.html', 'sitemap.xml') if '/offres/' in (ROOT / p).read_text(encoding='utf-8')])
    source = (ROOT / 'course.js').read_text(encoding='utf-8')
    free = re.findall(r"'(\w+:[\w:]+)'", re.search(r'FREE_COURSES = \[(.*?)\]', config, re.S)[1])
    check('each free chapter exists, one per year and subject', len(free) == 8 and all(f"'{key}': {{" in source for key in free) and len({key.rsplit(':', 1)[0] for key in free}) == 8, free)
    counts = {}
    for key, entry in re.findall(r"\n    '(\w+):\w+:(?:math|physics):\w+': (\{.*?)(?=\n    '|\n  \};)", source, re.S):
        files = re.findall(r"file: '/([^?']+)", entry)
        total = counts.setdefault(key, [0, 0])
        total[0] += len(files)
        total[1] += sum(len(re.findall(r'class="co-exo[ "]', (ROOT / f).read_text(encoding='utf-8'))) for f in files)
    for viewport in ('phone', 'tablet', 'desktop'):
        page, problems = site.open('/offres/', viewport, {'mode': 'signed-out'})
        check(f'/offres/ fits on a {viewport}', page.evaluate('document.documentElement.scrollWidth <= innerWidth'))
        check(f'/offres/: the fonts load on a {viewport}', page.evaluate("document.fonts.ready.then(() => [...document.fonts].every(f => f.status === 'loaded'))"))
        for key in ('mp', 'psi'):
            page.locator(f'[name=f][value={key}]').check(force=True)
            text = page.inner_text('.c2')
            check(f'/offres/ on a {viewport}: the {key.upper()} numbers are the real ones', f'{counts[key][0]} cours' in text and f'{counts[key][1]} exercices' in text, (counts[key], text))
            check(f'/offres/ on a {viewport}: one {key.upper()} exercise and one example', seen(page, '.ex') == 1 and seen(page, '.me2') == 1)
        for i, name in enumerate(('Le Mentor', 'Le Coach', 'Le Prof', 'Le Pote')):
            page.locator('[name=p]').nth(i).check(force=True)
            check(f'/offres/ on a {viewport}: {name}', page.inner_text('.lb h3') == name and page.locator('.big use').get_attribute('href') == f'#w{i}')
        check(f'/offres/ on a {viewport}: the ticks show', page.evaluate("getComputedStyle(document.querySelector('.c2 li'), '::before').borderLeftWidth") == '2px')
        page.locator('.c2 .cta').click()
        steps = page.inner_text('.pay')
        check(f'/offres/ on a {viewport}: the transfer steps open', page.locator('.pay[open]').count() == 1 and '100 DH' in steps, steps)
        check(f'/offres/ on a {viewport}: without a RIB nobody can say they paid', page.locator('[data-sent]').is_disabled() and 'pas encore ouvert' in steps)
        check(f'/offres/ on a {viewport}: the steps fit', page.evaluate("(() => { const e = document.querySelector('.pay'); return e.scrollWidth <= e.clientWidth; })()"))
        page.locator('[data-close]').click()
        check(f'/offres/ on a {viewport}: the steps close', page.locator('.pay[open]').count() == 0)
        done(page, f'/offres/ {viewport}', problems)

    # ---- Once the RIB is filled in: the student says the transfer is done ---------------------------
    script = (ROOT / 'offres/offres.js').read_text(encoding='utf-8')
    empty = "{ holder: '', bank: '', rib: '' }"
    check('no bank account is written in the page yet', empty in script)
    page, problems = site.open('/', 'phone', {'mode': 'active'})
    page.route('**/offres/offres.js*', lambda route: route.fulfill(body=script.replace(empty, "{ holder: 'Test', bank: 'Banque test', rib: '000' }"), content_type='text/javascript'))
    page.goto(site.base + '/offres/')
    page.locator('.c2 .cta').click()
    check('the bank details show', '000' in page.inner_text('.rib') and page.locator('[data-copy]').is_visible())
    page.locator('[data-sent]').click()
    page.wait_for_selector('.prepago-support-dialog[open] #supportForm')
    check('the message about the transfer is ready', '100 DH' in page.input_value('#supportTitleInput') and not page.locator('#supportKind').is_visible())
    page.locator('#supportForm [type=submit]').click()
    page.wait_for_timeout(500)
    calls = [c['args'] for c in page.evaluate('window.__QA_CALLS') if c.get('rpc') == 'submit_support_report']
    check('the message is sent once', len(calls) == 1 and 'virement' in calls[0]['input_details'], calls)
    page.reload()
    page.wait_for_timeout(1200)
    check('it does not come back', page.locator('.prepago-support-dialog[open]').count() == 0)
    done(page, 'transfer', problems)

    # ---- Today: nothing is locked ----------------------------------------------------------------
    page, problems = physics(site)
    check('switch off: no chapter mentions the pass', 'offre Prépa' not in page.inner_text('#page'))
    open_course(page, PAID)
    check('switch off: every course opens', seen(page, '.co-toc') == 1 and seen(page, '.co-pass') == 0)
    done(page, 'switch off', problems)

    # ---- Once sold: without the pass ---------------------------------------------------------------
    for viewport in ('desktop', 'phone'):
        page, problems = physics(site, viewport, coursePassOpen=True)
        fetched = []
        page.on('request', lambda r: fetched.append(r.url))
        check(f'{viewport}: the list says which chapters need the pass', 'offre Prépa' in page.inner_text(f'[data-chapter-card="{PAID}"]') and 'offre Prépa' not in page.inner_text(f'[data-chapter-card="{FREE}"]'))
        open_course(page, PAID)
        card = page.inner_text('.co-pass')
        check(f'{viewport}: a paid course shows the pass and its price', '100 DH' in card and seen(page, '.co-pass a[href="/offres/"]') == 1 and seen(page, '.co-step') == 0, card)
        check(f'{viewport}: the course itself is not downloaded', not [u for u in fetched if '/cours/' in u], fetched)
        check(f'{viewport}: it fits', page.evaluate('document.documentElement.scrollWidth <= innerWidth'))
        page.locator('[data-course-close]').click()
        page.wait_for_timeout(500)
        open_course(page, FREE)
        check(f'{viewport}: the free chapter opens', seen(page, '.co-pass') == 0 and seen(page, '.co-body section') > 0)
        done(page, f'{viewport} without the pass', problems)

    # ---- With the pass, an expired one, or as an admin ---------------------------------------------
    for name, config, opens in (('valid pass', {'passEnds': '2099-08-31T22:59:59Z'}, True), ('expired pass', {'passEnds': '2020-08-31T22:59:59Z'}, False), ('admin', {'admin': True}, True), ('Prépa + IA', {'plan': 'ai_plus'}, True)):
        page, problems = physics(site, coursePassOpen=True, **config)
        open_course(page, PAID)
        check(f'{name}: the course {"opens" if opens else "stays locked"}', (seen(page, '.co-pass') == 0 and seen(page, '.co-body section') > 0) == opens)
        done(page, name, problems)
    page, problems = physics(site, coursePassOpen=True)
    open_course(page, PAID)
    page.evaluate("PrepagoAccount.profile.course_pass_ends_at = '2099-08-31T22:59:59Z'; dispatchEvent(new Event('prepago:course-pass'))")
    page.wait_for_timeout(1000)
    check('a pass activated while the student waits opens the course', seen(page, '.co-pass') == 0 and seen(page, '.co-step') == 4 and seen(page, '.co-body section') > 0)
    done(page, 'activation', problems)

    # ---- Admin: give and remove a pass ---------------------------------------------------------------
    page, problems = site.workspace('desktop', admin=True, accounts=[STUDENT])
    page.evaluate('PrepagoAdmin.open()')
    page.wait_for_timeout(500)

    def edit():
        page.locator('.admin-tabs [data-admin-tab=students]').click()
        page.locator('[data-admin-access]').click()

    def sent():
        return [c['args'] for c in page.evaluate('window.__QA_CALLS') if c.get('rpc') == 'admin_set_course_pass']

    edit()
    check('the date offered is in a month', 28 <= (date.fromisoformat(page.input_value('#adminPassForm [name=end]')) - date.today()).days <= 31, page.input_value('#adminPassForm [name=end]'))
    page.fill('#adminPassForm [name=reason]', '100 DH reçus')
    page.click('#adminPassForm .primary-btn')
    page.wait_for_timeout(500)
    check('activating the pass is sent once and shown', len(sent()) == 1 and sent()[0]['new_end'] and sent()[0]['expected_end'] is None and 'Prépa' in page.inner_text('.admin-table'), sent())
    edit()
    page.fill('#adminPassForm [name=reason]', 'Remboursé')
    page.click('#adminPassForm [value=remove]')
    page.wait_for_timeout(500)
    check('removing it too', len(sent()) == 2 and sent()[1]['new_end'] is None and 'Prépa' not in page.inner_text('.admin-table'), sent())
    done(page, 'admin', problems)
    old = {k: v for k, v in STUDENT.items() if k != 'course_pass_ends_at'}
    page, problems = site.workspace('desktop', admin=True, accounts=[old])
    page.evaluate('PrepagoAdmin.open()')
    page.wait_for_timeout(500)
    edit()
    check('before the migration, the pass form is hidden', page.locator('#adminPassForm').count() == 0 and page.locator('#adminAccessForm').count() == 1)
    done(page, 'admin before the migration', problems)

failed = [r for r in results if not r[1]]
for name, ok, detail in results:
    print(('ok  ' if ok else 'FAIL') + ' ' + name + (f'  [{detail}]' if detail and not ok else ''))
print(f'{len(results) - len(failed)}/{len(results)} checks passed')
sys.exit(1 if failed else 0)

"""Checks for the three offers and the course pass (dist/plans-config.js, upgrade.js, course.js, admin).
Run: python3 tests/qa/course_pass.py"""
import re
import sys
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
    price = {key: re.search(key + r': (\d+)', config)[1] for key in ('coursePass', 'aiPlusMonthly')}
    check('prices are 200 DH and 99 DH', price == {'coursePass': '200', 'aiPlusMonthly': '99'}, price)
    check('the pass is not on sale yet', 'const COURSE_PASS_OPEN = false;' in config)
    for path in ('index.html', 'tarifs/index.html'):
        shown = re.findall(r'<div class="price">(\d+) <span>([^<]+)</span>', (ROOT / path).read_text(encoding='utf-8'))
        check(f'{path} shows the three prices', shown == [('0', 'DH'), (price['coursePass'], 'DH'), (price['aiPlusMonthly'], 'DH / mois')], shown)
    source = (ROOT / 'course.js').read_text(encoding='utf-8')
    free = re.findall(r"'(psi:[\w:]+)'", re.search(r'FREE_COURSES = \[(.*?)\]', config)[1])
    check('each free chapter exists, one per year and subject', len(free) == 4 and all(f"'{key}': {{ file:" in source for key in free) and len({key.rsplit(':', 1)[0] for key in free}) == 4, free)
    for viewport in ('phone', 'tablet', 'desktop'):
        page, problems = site.open('/tarifs/', viewport, {'mode': 'signed-out'})
        check(f'/tarifs/ fits on a {viewport}', page.evaluate('document.documentElement.scrollWidth <= innerWidth'))
        overlap = page.evaluate("(() => { const b = [...document.querySelectorAll('.offer')].map(e => e.getBoundingClientRect()); return b.some((r, i) => i && r.left < b[i - 1].right - 1 && r.top < b[i - 1].bottom - 1); })()")
        check(f'/tarifs/: the three cards do not overlap on a {viewport}', not overlap)
        done(page, f'/tarifs/ {viewport}', problems)

    # ---- Today: nothing is locked ----------------------------------------------------------------
    page, problems = physics(site)
    check('switch off: no chapter mentions the pass', 'Pass Cours' not in page.inner_text('#page'))
    open_course(page, PAID)
    check('switch off: every course opens', seen(page, '.co-toc') == 1 and seen(page, '.co-pass') == 0)
    done(page, 'switch off', problems)

    # ---- Once sold: without the pass ---------------------------------------------------------------
    for viewport in ('desktop', 'phone'):
        page, problems = physics(site, viewport, coursePassOpen=True)
        fetched = []
        page.on('request', lambda r: fetched.append(r.url))
        check(f'{viewport}: the list says which chapters need the pass', 'Pass Cours' in page.inner_text(f'[data-chapter-card="{PAID}"]') and 'Pass Cours' not in page.inner_text(f'[data-chapter-card="{FREE}"]'))
        open_course(page, PAID)
        card = page.inner_text('.co-pass')
        check(f'{viewport}: a paid course shows the pass and its price', '200 DH' in card and seen(page, '.co-pass a[href="/tarifs/"]') == 1 and seen(page, '.co-step') == 0, card)
        check(f'{viewport}: the course itself is not downloaded', not [u for u in fetched if '/cours/' in u], fetched)
        check(f'{viewport}: it fits', page.evaluate('document.documentElement.scrollWidth <= innerWidth'))
        page.locator('[data-course-close]').click()
        page.wait_for_timeout(500)
        open_course(page, FREE)
        check(f'{viewport}: the free chapter opens', seen(page, '.co-pass') == 0 and seen(page, '.co-body section') > 0)
        done(page, f'{viewport} without the pass', problems)

    # ---- With the pass, an expired one, or as an admin ---------------------------------------------
    for name, config, opens in (('valid pass', {'passEnds': '2099-08-31T22:59:59Z'}, True), ('expired pass', {'passEnds': '2020-08-31T22:59:59Z'}, False), ('admin', {'admin': True}, True), ('AI+ alone', {'plan': 'ai_plus'}, False)):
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
    check('the date offered is 31 August', page.input_value('#adminPassForm [name=end]').endswith('-08-31'), page.input_value('#adminPassForm [name=end]'))
    page.fill('#adminPassForm [name=reason]', '200 DH reçus')
    page.click('#adminPassForm .primary-btn')
    page.wait_for_timeout(500)
    check('activating the pass is sent once and shown', len(sent()) == 1 and sent()[0]['new_end'] and sent()[0]['expected_end'] is None and 'Pass Cours' in page.inner_text('.admin-table'), sent())
    edit()
    page.fill('#adminPassForm [name=reason]', 'Remboursé')
    page.click('#adminPassForm [value=remove]')
    page.wait_for_timeout(500)
    check('removing it too', len(sent()) == 2 and sent()[1]['new_end'] is None and 'Pass Cours' not in page.inner_text('.admin-table'), sent())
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

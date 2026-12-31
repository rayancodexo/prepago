"""Checks for the three offers and the course pass (dist/plans-config.js, upgrade.js, course.js, admin).
Run: python3 tests/qa/course_pass.py"""
import os
import re
import shutil
import sys
import tempfile
from datetime import date
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / 'tools'))
import lock_courses
import qa
from qa import Site, goto_page

results = []
ROOT = Path(qa.DIST)
FREE, PAID = 'c-curr-psi:sup:physics:ce45f3202d', 'c-curr-psi:sup:physics:348c760d5c'
FREE_FILE, PAID_FILE = 'cours/physique/regime-transitoire.html', 'cours/physique/mouvement-point.html'
STUDENT = {'id': '22222222-2222-4222-8222-222222222222', 'email': 'eleve@example.invalid', 'full_name': 'Omar K.', 'filiere': 'PSI', 'role': 'student',
           'created_at': '2026-11-20T10:00:00Z', 'subscription_status': 'active', 'subscription_plan': 'standard', 'subscription_ends_at': None, 'trial_ends_at': None,
           'course_pass_ends_at': None, 'email_verified': True, 'last_sign_in_at': None}


def check(name, ok, detail=''):
    results.append((name, bool(ok), str(detail)))


def physics(site, viewport='desktop', may_read=False, **config):
    """With the lock on, the site is served as it will be published: the paid files answer 404 at their old address, and
    the private storage gives them only if `may_read` (what the database decides, whatever the screen thinks)."""
    page, problems = site.workspace(viewport, filiere='PSI', **config)
    if config.get('coursePassOpen'):
        page.route('**/cours/**', lambda route: route.fulfill(status=404) if route.request.url.split('?')[0].removeprefix(site.base + '/') in lock_courses.paid(ROOT) else route.continue_())

        def private(route):
            name = route.request.url.split('/__private/courses/')[1]
            return route.fulfill(body=(ROOT / 'cours' / name).read_bytes()) if may_read else route.fulfill(status=400)
        page.route('**/__private/**', private)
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
    offers = (ROOT / 'tarifs/index.html').read_text(encoding='utf-8')
    check('/tarifs/ shows the three prices', re.findall(r'<b>(\d+)</b> (DH(?: / mois)?)</div>', offers) == [('0', 'DH'), (price[0], 'DH / mois'), (price[1], 'DH / mois')])
    source = (ROOT / 'course.js').read_text(encoding='utf-8')
    free = re.findall(r"'(\w+:[\w:]+)'", re.search(r'FREE_COURSES = \[(.*?)\]', config, re.S)[1])
    check('each free chapter exists, one per year and subject', len(free) == 8 and all(f"'{key}': {{" in source for key in free) and len({key.rsplit(':', 1)[0] for key in free}) == 8, free)

    # ---- What the publishing step does with the files (tools/lock_courses.py) ---------------------
    paid = lock_courses.paid(ROOT)
    check('8 free courses and their 8 fiches stay public', len(paid) == len([f for d in ('maths', 'physique', 'fiches') for f in (ROOT / 'cours' / d).iterdir()]) - 16, len(paid))
    with tempfile.TemporaryDirectory() as folder:
        copy = Path(folder) / 'site'
        shutil.copytree(ROOT, copy)
        size = lambda: len([f for f in copy.rglob('*') if f.is_file()])
        everything, sent = size(), []
        os.environ.pop('SUPABASE_SERVICE_KEY', None)
        lock_courses.publish(copy, lambda *a: sent.append(a))
        check('lock off: everything is published, nothing is sent', size() == everything and not sent)
        (copy / 'plans-config.js').write_text(config.replace('COURSE_PASS_OPEN = false', 'COURSE_PASS_OPEN = true'), encoding='utf-8')
        try:
            lock_courses.publish(copy, lambda *a: sent.append(a))
            stopped = False
        except SystemExit:
            stopped = True
        check('lock on without the key: it stops before touching anything', stopped and size() == everything and not sent)
        os.environ['SUPABASE_SERVICE_KEY'] = 'test'

        def broken(*_):
            raise OSError('storage is down')
        try:
            lock_courses.publish(copy, broken)
            stopped = False
        except OSError:
            stopped = True
        check('a failed upload stops the publishing', stopped and size() == everything)
        lock_courses.publish(copy, lambda dist, name, key: sent.append(name))
        check('lock on: the paid files are sent and leave the site', sorted(sent) == paid and size() == everything - len(paid) and not (copy / PAID_FILE).exists() and (copy / FREE_FILE).exists())
        os.environ.pop('SUPABASE_SERVICE_KEY')

    # ---- /tarifs/ today: no transfer --------------------------------------------------------------
    script = (ROOT / 'tarifs/transfer.js').read_text(encoding='utf-8')
    empty = "{ holder: '', bank: '', rib: '' }"
    check('no bank account is written in the page yet', empty in script)
    page, problems = site.open('/tarifs/', 'phone', {'mode': 'signed-out', 'coursePassOpen': True})
    check('/tarifs/ without a RIB offers no transfer', page.locator('.pay').count() == 0 and 'Essayer un exercice' in page.inner_text('.paid') and 'virement' not in page.inner_text('body'))
    done(page, '/tarifs/ today', problems)

    # ---- /tarifs/ once the RIB is filled in and the lock is on ----------------------------------------
    for viewport in ('phone', 'desktop'):
        for lock in (False, True):
            page, problems = site.open('/', viewport, {'mode': 'active', 'coursePassOpen': lock})
            page.route('**/tarifs/transfer.js*', lambda route: route.fulfill(body=script.replace(empty, "{ holder: 'Test', bank: 'Banque test', rib: '000 000 0000000000000000 00' }"), content_type='text/javascript'))
            page.goto(site.base + '/tarifs/')
            page.wait_for_timeout(900)
            if not lock:
                check(f'{viewport}: a RIB alone does not open the sale while the courses are free', page.locator('.pay').count() == 0)
                done(page, f'{viewport} RIB without the lock', problems)
                continue
            page.evaluate("() => { supabase.createClient().auth.signInWithPassword({ email: 'qa@example.invalid' }); }")  # the stub does not announce a session by itself
            page.wait_for_timeout(500)
            check(f'{viewport}: the waiting list for Prépa is gone, the one for the AI stays', page.locator('.launch-actions button').all_inner_texts() == ['Rejoindre la liste Prépa + IA'], page.locator('.launch-actions button').all_inner_texts())
            page.locator('.paid .action').click()
            check(f'{viewport}: the transfer steps show the bank details', page.locator('.pay[open]').count() == 1 and '0000000000000000' in page.inner_text('.pay') and '100 DH' in page.inner_text('.pay'))
            check(f'{viewport}: the steps fit', page.evaluate("(() => { const e = document.querySelector('.pay'); return e.scrollWidth <= e.clientWidth && document.documentElement.scrollWidth <= innerWidth; })()"))
            page.screenshot(path=f'/tmp/transfer-{viewport}.png')
            page.locator('[data-sent]').click()
            page.wait_for_selector('.prepago-support-dialog[open] #supportForm')
            check(f'{viewport}: the message about the transfer is ready', '100 DH' in page.input_value('#supportTitleInput') and not page.locator('#supportKind').is_visible())
            page.locator('#supportForm [type=submit]').click()
            page.wait_for_timeout(500)
            calls = [c['args'] for c in page.evaluate('window.__QA_CALLS') if c.get('rpc') == 'submit_support_report']
            check(f'{viewport}: the message is sent once', len(calls) == 1 and 'virement' in calls[0]['input_details'], calls)
            page.reload()
            page.wait_for_timeout(1200)
            check(f'{viewport}: it does not come back', page.locator('.prepago-support-dialog[open]').count() == 0)
            done(page, f'{viewport} transfer', problems)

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
        check(f'{viewport}: a paid course shows the pass and its price', '100 DH' in card and seen(page, '.co-pass a[href="/tarifs/"]') == 1 and seen(page, '.co-step') == 0, card)
        check(f'{viewport}: the course itself is not downloaded', not [u for u in fetched if '/cours/' in u or '/__private/' in u], fetched)
        check(f'{viewport}: it fits', page.evaluate('document.documentElement.scrollWidth <= innerWidth'))
        page.locator('[data-course-close]').click()
        page.wait_for_timeout(500)
        open_course(page, FREE)
        check(f'{viewport}: the free chapter opens', seen(page, '.co-pass') == 0 and seen(page, '.co-body section') > 0)
        done(page, f'{viewport} without the pass', problems)

    # ---- With the pass, an expired one, or as an admin ---------------------------------------------
    for name, config, opens in (('valid pass', {'passEnds': '2099-08-31T22:59:59Z'}, True), ('expired pass', {'passEnds': '2020-08-31T22:59:59Z'}, False), ('admin', {'admin': True}, True), ('Prépa + IA', {'plan': 'ai_plus'}, True)):
        page, problems = physics(site, coursePassOpen=True, may_read=opens, **config)
        open_course(page, PAID)
        check(f'{name}: the course {"opens" if opens else "stays locked"}', (seen(page, '.co-pass') == 0 and seen(page, '.co-body section') > 0) == opens)
        if opens:
            check(f'{name}: it comes from private storage', [c['download'] for c in page.evaluate('window.__QA_CALLS') if c.get('download')] == [PAID_FILE.replace('cours', 'courses', 1)])
            check(f'{name}: nothing asks to pay again', 'Débloquer avec Prépa' not in page.inner_text('.co'))
            page.locator('.co-print').click()
            page.wait_for_timeout(400)
            check(f'{name}: the fiche opens with a private link', [c['signed'] for c in page.evaluate('window.__QA_CALLS') if c.get('signed')] == [f'courses/fiches/Prepago-fiche-{Path(PAID_FILE).stem}.pdf'] and len(page.context.pages) == 2)
        done(page, name, problems)

    # ---- A student who unlocks the screen by hand still gets nothing -----------------------------------
    page, _ = physics(site, coursePassOpen=True, may_read=False)
    page.evaluate("PrepagoAccount.profile.course_pass_ends_at = '2099-08-31T22:59:59Z'")
    open_course(page, PAID)
    check('forcing the screen open does not give the course', seen(page, '.co-body section') == 0 and 'ne s’est pas chargé' in page.inner_text('.co-body'), page.inner_text('.co-body')[:80])
    page.context.close()

    page, problems = physics(site, coursePassOpen=True, may_read=True)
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

"""Behaviour checks for the Accueil dashboard. Run: python3 tests/qa/home.py"""
import datetime as dt
import sys

import qa
from qa import Site

results = []


def check(name, ok, detail=''):
    results.append((name, bool(ok), str(detail)))


def rpc_calls(page, name):
    return page.evaluate('n => (window.__QA_CALLS || []).filter(c => c.rpc === n)', name)


def text(page, selector):
    return page.evaluate('s => document.querySelector(s)?.innerText.trim() ?? null', selector)


def expected_cnc_days():
    today = dt.date.today()
    exam = dt.date(today.year, 5, 14)
    if (exam - today).days < -7:
        exam = dt.date(today.year + 1, 5, 14)
    return (exam - today).days


def live_session():
    start = dt.datetime.now(dt.timezone.utc).replace(tzinfo=None) - dt.timedelta(minutes=10)
    stamp = start.isoformat(timespec='seconds') + 'Z'
    return {
        'id': '00000000-0000-4000-8000-0000000000aa', 'user_id': '11111111-1111-4111-8111-111111111111',
        'kind': 'work', 'status': 'active', 'started_at': stamp, 'ended_at': None, 'resumed_at': stamp,
        'duration_seconds': 0, 'focus_duration': 3000, 'break_duration': 300, 'cycles': 1, 'cycle_index': 1,
        'segments': [], 'subject_id': None, 'chapter_id': None, 'subject_name': 'Mathématiques', 'chapter_name': 'Espaces vectoriels',
        'session_goal': 'Exercices 4 à 7', 'notes': '', 'revision': 1, 'legacy_key': None, 'legacy_date': None, 'deleted_at': None,
        'created_at': stamp, 'project_id': None, 'task_id': None, 'event_id': None,
    }


with Site() as site:
    # 1. "Mon planning": header, week strip, day timeline, focus card, progress and countdown.
    page, problems = site.workspace('desktop')
    page.wait_for_timeout(500)
    parts = page.evaluate("['.home-title', '.plan-week', '.plan-day-card', '.home-hero', '.home-progress', '.home-cnc'].filter(s => !document.querySelector(s))")
    check('every block of the dashboard is present', not parts, parts)
    check('title is "Mon planning" with month and week', text(page, '.home-title') == 'Mon planning' and 'Semaine ' in (text(page, '.plan-sub') or ''), text(page, '.plan-sub'))
    check('hero proposes the next chapter', text(page, '.home-hero-label') == 'À FAIRE MAINTENANT' and ' · ' in (text(page, '.home-hero-line') or ''), text(page, '.home-hero-line'))
    check('ring shows the planned duration', text(page, '.home-ring strong') == '25:00', text(page, '.home-ring strong'))
    check('old dashboard blocks are gone', page.evaluate("!document.querySelector('.dashboard-metrics, .dashboard-date-pager, .next-action, .dashboard-study-chart, .home-today, .home-hours')"))
    check('weekly ranking sits under the dashboard', page.evaluate("!!document.querySelector('.home-extra > .weekly-xp-card')"))
    check('header actions: search, notifications, Nouveau', page.is_visible('#topSearch') and page.is_visible('#notificationBtn') and page.is_visible('#topbarCreate'))
    check('no errors on the dashboard', not problems, '; '.join(problems[:3]))

    # 2. Week strip: seven days, today selected; the timeline lists today's tasks and events by time.
    check('seven days, today selected in blue', page.evaluate("document.querySelectorAll('.plan-day').length === 7 && document.querySelector('.plan-day.is-selected')?.dataset.planDay === todayISO() && getComputedStyle(document.querySelector('.plan-day.is-selected')).backgroundColor === 'rgb(36, 81, 198)'"))
    titles = page.evaluate("[...document.querySelectorAll('.plan-item strong')].map(n => n.textContent)")
    check('timeline: 3 tasks + 1 event of today, by time, untimed last', titles == ['Revoir les intégrales généralisées', 'Exercices de mécanique du point', 'Colle de physique', 'Fiche de synthèse : thermodynamique'], titles)
    check('timeline shows time, subject and duration', text(page, '.plan-item:nth-child(2) .plan-time') == '14:00' and ' '.join((text(page, '.plan-item:nth-child(2) .plan-meta') or '').split()) == 'Physique / 45 min', text(page, '.plan-item:nth-child(2) .plan-meta'))
    tones = page.evaluate("[...document.querySelectorAll('.plan-item')].map(n => [...n.classList].find(c => c.startsWith('tone-')))")
    check('each subject has its own pastel colour', tones[0] != tones[1] and tones[1] == tones[3], tones)
    check('done task is shown done', page.evaluate("document.querySelector('.plan-item').classList.contains('is-done') && document.querySelector('.plan-item [data-task]').checked"))
    page.check('.plan-item:nth-child(2) [data-task]')
    page.wait_for_timeout(400)
    check('ticking a task completes it', page.evaluate("state.tasks.find(t => t.id === 't2').done === true") and page.evaluate("document.querySelector('.plan-item:nth-child(2)').classList.contains('is-done')"))
    page.click('.plan-item:nth-child(3) .plan-body')
    page.wait_for_timeout(300)
    check('clicking a session opens its form', page.evaluate("!document.querySelector('#modalBackdrop').hidden"))
    page.evaluate('closeModal()')
    page.click('.plan-day:nth-child(1)' if page.evaluate("document.querySelector('.plan-day.is-selected') !== document.querySelector('.plan-day:nth-child(1)')") else '.plan-day:nth-child(2)')
    page.wait_for_timeout(300)
    check('picking another day changes the timeline', page.evaluate("document.querySelector('.plan-day.is-selected')?.dataset.planDay !== todayISO() && !!document.querySelector('.plan-day-card h2')"))
    page.click('[data-plan-shift="7"]')
    page.wait_for_timeout(300)
    check('next week moves the strip by seven days', page.evaluate("(() => { const d = new Date(document.querySelector('.plan-day').dataset.planDay + 'T12:00:00'); const t = new Date(todayISO() + 'T12:00:00'); return Math.round((d - t) / 86400000) >= 1; })()"))
    page.click('.plan-today')
    page.wait_for_timeout(300)

    # 3. Progress: at most three subjects; AI entries in the sidebar say "Bientôt" and do nothing.
    check('progress lists at most three subjects', 1 <= page.evaluate("document.querySelectorAll('.home-progress-row').length") <= 3)
    check('sidebar is compact', page.evaluate("Math.round(document.querySelector('#sidebar').getBoundingClientRect().width)") == 112)
    page.click('#mainNav [data-page=ai]', force=True)
    page.wait_for_timeout(300)
    check('Prepago AI is marked Bientôt and does not open', page.evaluate("currentPage") == 'overview' and 'Bientôt' in (text(page, '#mainNav [data-page=ai]') or ''))
    check('timeline and sidebar: no errors', not problems, '; '.join(problems[:3]))

    # 4. Concours countdown: CNC by default, up to four concours, names and days left only.
    days = expected_cnc_days()
    card_text = lambda: ' '.join((text(page, '.home-exams') or '').split())
    check('countdown uses the mid-May estimate by default', card_text() == f'CNC J-{days}', card_text())
    size = page.evaluate("(() => { const r = document.querySelector('.home-cnc').getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; })()")
    page.click('.home-exam-settings')
    page.wait_for_timeout(200)
    check('settings list the seven concours', page.evaluate("document.querySelectorAll('#modalForm .home-exam-row').length") == 7)
    chosen = (dt.date.today() + dt.timedelta(days=100)).isoformat()
    page.fill('#modalForm input[name="date_CNC"]', chosen)
    for exam in ('CNAEM', 'X', 'MINES'):
        page.check(f'#modalForm input[name="follow_{exam}"]')
    check('a fifth concours cannot be ticked', page.evaluate("document.querySelector('#modalForm input[name=\\'follow_CCINP\\']').disabled"))
    page.click('#modalForm button[type="submit"]')
    page.wait_for_timeout(2500)
    names = page.evaluate("[...document.querySelectorAll('.home-exam-name')].map(n => n.textContent)")
    counts = page.evaluate("[...document.querySelectorAll('.home-exam-count')].map(n => n.textContent)")
    check('four concours shown, soonest first', names == ['CNC', 'X-ENS', 'Mines-Ponts', 'CNAEM'], names)
    check('the chosen CNC date is used', counts[:1] == ['J-100'], counts)
    check('only names and days left', card_text() == ' '.join(f'{n} {c}' for n, c in zip(names, counts)), card_text())
    check('chosen date is kept in the workspace', page.evaluate('PrepagoState.snapshot().cncExamDate') == chosen)
    saved = rpc_calls(page, 'save_student_state')
    check('chosen concours are saved to the account', any(c['args'].get('next_data', {}).get('examCountdown', {}).get('follow') == ['CNC', 'CNAEM', 'X', 'MINES'] for c in saved), f'{len(saved)} save(s)')
    after = page.evaluate("(() => { const r = document.querySelector('.home-cnc').getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; })()")
    check('card keeps the same size', after == size, f'{size} -> {after}')
    check('countdown: no errors', not problems, '; '.join(problems[:3]))
    page.context.close()

    # 5. "Démarrer la session" opens Concentration on that chapter and starts the timer.
    page, problems = site.workspace('desktop')
    page.wait_for_timeout(500)
    title = text(page, '#homeHeroTitle') or ''
    page.click('.home-hero-button')
    page.wait_for_timeout(1200)
    starts = [c for c in rpc_calls(page, 'study_action') if c['args'].get('p_action') == 'start']
    check('start button opens Concentration', page.evaluate('currentPage') == 'focus')
    check('start button starts one session', len(starts) == 1, f'{len(starts)} start(s)')
    payload = starts[0]['args'].get('p_payload', {}) if starts else {}
    subject = page.evaluate('id => state.subjects.find(s => s.id === id)?.name', payload.get('subjectId'))
    check('the session is on the proposed chapter', bool(subject) and title == subject and bool(payload.get('chapterId')), f'{subject} / {title}')
    check('no errors when starting', not problems, '; '.join(problems[:3]))
    page.context.close()

    # 6. A running session shows its remaining time and a way back to it.
    page, problems = site.workspace('desktop', sessions=qa.sample_sessions() + [live_session()])
    page.wait_for_timeout(600)
    check('running session is announced', text(page, '.home-hero-label') == 'SESSION EN COURS', text(page, '.home-hero-label'))
    check('running session shows subject and chapter', text(page, '#homeHeroTitle') == 'Mathématiques' and (text(page, '.home-hero-line') or '').startswith('Espaces vectoriels'), text(page, '.home-hero-line'))
    first = text(page, '.home-ring strong')
    page.wait_for_timeout(2200)
    second = text(page, '.home-ring strong')
    check('remaining time counts down', bool(first) and first.startswith('39:') or first.startswith('40:'), first)
    check('remaining time keeps moving', first != second, f'{first} -> {second}')
    page.click('.home-hero-button')
    page.wait_for_timeout(400)
    check('"Reprendre la session" opens Concentration', page.evaluate('currentPage') == 'focus' and not [c for c in rpc_calls(page, 'study_action') if c['args'].get('p_action') == 'start'])
    check('no errors with a running session', not problems, '; '.join(problems[:3]))
    page.context.close()

    # 7. First visit: nothing planned yet, the day says what to add.
    page, problems = site.workspace('desktop', state={'tasks': [], 'events': [], 'focusSessions': [], 'xp': 0, 'profileName': 'Yasmine'}, sessions=[])
    page.wait_for_timeout(500)
    check('first visit offers to plan a session and an event', page.is_visible('.plan-empty [data-task-new]') and page.is_visible('.plan-empty [data-new-event]'))
    check('first visit still proposes something to study', text(page, '.home-hero-label') == 'À FAIRE MAINTENANT' and page.is_visible('.home-hero-button'))
    page.click('.plan-empty [data-task-new]')
    page.wait_for_timeout(300)
    check('"Planifier une séance" opens the task form on that day', page.evaluate("!document.querySelector('#modalBackdrop').hidden"))
    check('no errors on a first visit', not problems, '; '.join(problems[:3]))
    page.context.close()

    # 8. Phone and tablet: same blocks, no sideways scrolling; phone keeps the bottom navigation.
    for viewport in ('phone', 'tablet'):
        page, problems = site.workspace(viewport)
        page.wait_for_timeout(500)
        overflow = page.evaluate('document.documentElement.scrollWidth - document.documentElement.clientWidth')
        check(f'{viewport}: no sideways scrolling', overflow <= 0, overflow)
        check(f'{viewport}: planning, hero and CNC countdown are shown', page.is_visible('.plan-day-card') and page.is_visible('.home-hero-button') and page.evaluate("!!document.querySelector('.home-exam-count')?.offsetParent"))
        small = page.evaluate("[...document.querySelectorAll('.plan-action, .plan-day')].filter(b => b.offsetWidth && (b.getBoundingClientRect().height < 40 || b.getBoundingClientRect().width < 36)).length")
        check(f'{viewport}: touch targets are large enough', small == 0, small)
        if viewport == 'phone':
            check('phone: bottom navigation, planning above widgets', page.is_visible('.studio-bottom-nav') and page.evaluate("document.querySelector('.plan-day-card').getBoundingClientRect().bottom <= document.querySelector('.home-hero').getBoundingClientRect().top"))
        check(f'{viewport}: no errors', not problems, '; '.join(problems[:3]))
        page.context.close()

    # 9. Desktop: planning about 65 %, widgets about 35 %; the ranking starts below the planning.
    qa.VIEWPORTS['1440x900'] = {'width': 1440, 'height': 900}
    page, problems = site.workspace('1440x900')
    page.wait_for_timeout(600)
    split = page.evaluate("(() => { const a = document.querySelector('.plan-main').getBoundingClientRect().width, b = document.querySelector('.plan-side').getBoundingClientRect().width; return Math.round(a / (a + b) * 100); })()")
    check('1440x900: planning takes about 65 % of the width', 60 <= split <= 68, split)
    check('1440x900: ranking starts below the planning', page.evaluate("document.querySelector('.home-extra').getBoundingClientRect().top >= document.querySelector('.plan-grid').getBoundingClientRect().bottom"))
    check('1440x900: no errors', not problems, '; '.join(problems[:3]))
    page.context.close()

failed = [r for r in results if not r[1]]
for name, ok, detail in results:
    print(('ok  ' if ok else 'FAIL') + ' ' + name + (f'  [{detail}]' if detail and not ok else ''))
print(f'{len(results) - len(failed)}/{len(results)} checks passed')
sys.exit(1 if failed else 0)

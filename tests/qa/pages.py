"""Checks for the inside pages: Matières, Concours, Tâches, Calendrier, Concentration, Progression, TIPE.
They share the Accueil look (same header, one blue, one colour per subject) and still work.
Run: python3 tests/qa/pages.py"""
import datetime as dt
import sys

import qa
from qa import Site, goto_page

results = []
BRAND = 'rgb(36, 81, 198)'
qa.VIEWPORTS['laptop'] = {'width': 1536, 'height': 730}
qa.VIEWPORTS['wide'] = {'width': 1440, 'height': 900}
INSIDE = ('subjects', 'cnc', 'tasks', 'calendar', 'progress', 'projects')


def check(name, ok, detail=''):
    results.append((name, bool(ok), str(detail)))


def text(page, selector):
    return page.evaluate('s => document.querySelector(s)?.innerText.trim() ?? null', selector)


def count(page, selector):
    return page.evaluate('s => document.querySelectorAll(s).length', selector)


def click(page, selector, wait=500):
    page.locator(selector).locator('visible=true').first.click()
    page.wait_for_timeout(wait)


def calls(page, name):
    return page.evaluate('n => (window.__QA_CALLS || []).filter(c => c.rpc === n)', name)


def open_subject(page, name):
    goto_page(page, 'subjects')
    click(page, f'.in-subject-open[aria-label="Ouvrir {name}"]')


def live_session(kind='work', minutes=10):
    start = dt.datetime.now(dt.timezone.utc).replace(tzinfo=None) - dt.timedelta(minutes=minutes)
    stamp = start.isoformat(timespec='seconds') + 'Z'
    return {
        'id': '00000000-0000-4000-8000-0000000000aa', 'user_id': '11111111-1111-4111-8111-111111111111',
        'kind': kind, 'status': 'active', 'started_at': stamp, 'ended_at': None, 'resumed_at': stamp,
        'duration_seconds': 0, 'focus_duration': 3000, 'break_duration': 600, 'cycles': 2, 'cycle_index': 1,
        'segments': [], 'subject_id': None, 'chapter_id': None, 'subject_name': 'Mathématiques', 'chapter_name': 'Espaces vectoriels',
        'session_goal': 'Exercices 4 à 7', 'notes': '', 'revision': 1, 'legacy_key': None, 'legacy_date': None, 'deleted_at': None,
        'created_at': stamp, 'project_id': None, 'task_id': None, 'event_id': None,
    }


# One header, one blue button, nothing cut off or wider than the screen.
FRAME = '''() => {
  const shown = el => !!el && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
  const box = el => el.getBoundingClientRect(), h1 = document.querySelector('#page h1');
  const icons = [...document.querySelectorAll('.topbar-search, #notificationBtn')].filter(shown).map(box), main = [...document.querySelectorAll('#page .in-primary')].filter(shown);
  const overlap = (a, b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1;
  const around = [h1, ...document.querySelectorAll('#page .in-actions > *')].filter(shown).map(el => { const range = document.createRange(); range.selectNodeContents(el); return el === h1 ? range.getBoundingClientRect() : box(el); });
  return {
    titles: document.querySelectorAll('#page h1').length, size: h1 && getComputedStyle(h1).fontSize, font: h1 && getComputedStyle(h1).fontFamily.split(',')[0],
    icons: icons.length, clash: icons.some(i => around.some(r => overlap(i, r))), create: shown(document.querySelector('#topbarCreate')),
    blues: [...new Set(main.map(b => getComputedStyle(b).backgroundColor))],
    overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  };
}'''


def frame(page, label, desktop=True):
    info = page.evaluate(FRAME)
    check(f'{label}: one title in the app font', info['titles'] == 1 and info['font'] == 'Manrope' and (not desktop or 30 <= float(info['size'][:-2]) <= 36), info)
    check(f'{label}: one blue for the main button', info['blues'] in ([], [BRAND]), info['blues'])
    if desktop:
        check(f'{label}: search and bell sit beside the title without touching anything', info['icons'] == 2 and not info['clash'] and not info['create'], info)
    check(f'{label}: no sideways scrolling', info['overflow'] <= 0, info['overflow'])


def paper(n, filiere, subject, year, correction=False):
    row = {'id': f'aaaaaaaa-0000-4000-8000-00000000000{n}', 'filiere': filiere, 'subject': subject, 'year': year, 'subject_path': f'{n}/x.pdf', 'published': True, 'archived': False}
    return {**row, 'correction_path': f'{n}/c.pdf'} if correction else row


with Site() as site:
    # ---- Matières --------------------------------------------------------------------------
    page, problems = site.workspace('wide')
    goto_page(page, 'subjects')
    frame(page, 'Matières')
    names = page.evaluate("[...document.querySelectorAll('.in-subject-name strong')].map(n => n.innerText)")
    check('eight subjects, TIPE has its own page', len(names) == 8 and not any(n.upper().startswith('TIPE') for n in names), names)
    tones = page.evaluate("[...document.querySelectorAll('.in-subject')].map(c => getComputedStyle(c).backgroundColor)")
    check('each subject has its own colour', len(set(tones)) == 8, tones)
    page.evaluate("(() => { const s = state.subjects.find(s => s.name === 'Mathématiques'); s.chapters.slice(0, 10).forEach(c => { c.steps = {course: true, summary: true, easy: true, advanced: true}; c.done = true; }); render(); })()")
    fill = page.evaluate("(() => { const bar = [...document.querySelectorAll('.in-subject')].find(c => /Mathématiques/.test(c.innerText)).querySelector('.in-bar'), i = bar.querySelector('i'); return [bar.getBoundingClientRect().width, i.getBoundingClientRect().width, getComputedStyle(i).backgroundColor]; })()")
    check('the progress bar shows the progress', .3 < fill[1] / fill[0] < .4 and fill[2] == BRAND, fill)
    click(page, '[data-subject-view=list]')
    rows = page.evaluate("[...document.querySelectorAll('.in-subject')].map(c => c.getBoundingClientRect()).filter((r, i, all) => r.width > 900 && r.height <= 84 && (i === 0 || r.top > all[i - 1].top)).length")
    check('list view: one subject per line', rows == 8, rows)
    click(page, '[data-subject-view=grid]')
    click(page, '[data-subject-filter=in-progress]')
    check('"En cours" keeps the subjects already started', page.evaluate("[...document.querySelectorAll('.in-subject-name strong')].map(n => n.innerText)") == ['Mathématiques'])
    click(page, '[data-subject-filter=all]')
    click(page, '.in-subject .in-menu summary')
    check('the ••• menu opens on Renommer and Supprimer', page.locator('.in-menu[open] button').all_inner_texts() == ['Renommer', 'Supprimer'])
    page.keyboard.press('Escape')
    check('Escape closes the menu', count(page, '.in-menu[open]') == 0)
    click(page, '#addSubject')
    look = page.evaluate("""(() => {
      const form = document.querySelector('#modalForm'), save = getComputedStyle(form.querySelector('[type=submit]')), field = getComputedStyle(form.querySelector('input'));
      return [document.querySelector('#modalTitle').innerText, form.querySelectorAll('input').length, save.backgroundColor, field.fontFamily.split(',')[0]];
    })()""")
    check('a new subject only asks for its name, in the same font and blue', look == ['Ajouter une matière', 1, BRAND, 'Manrope'], look)
    page.fill('#modalForm input', 'Économie')
    click(page, '#modalForm [type=submit]')
    check('the new subject joins the others', 'Économie' in page.evaluate("[...document.querySelectorAll('.in-subject-name strong')].map(n => n.innerText)"))
    page.evaluate("(() => { state.subjects = state.subjects.filter(s => s.name !== 'Économie'); save(); render(); })()")

    open_subject(page, 'Mathématiques')
    frame(page, 'Matière')
    years = page.evaluate("[...document.querySelectorAll('.in-year')].map(b => [b.querySelector('strong').innerText, b.getAttribute('aria-pressed')])")
    check('a subject opens on its chapters, with both years on top', [y[0] for y in years] == ['Sup', 'Spé'] and [y[1] for y in years].count('true') == 1 and count(page, '.in-chapter') >= 5, years)
    click(page, '[data-learning-level=spe]')
    spe = count(page, '.in-chapter')
    click(page, '[data-learning-level=sup]')
    sup = count(page, '.in-chapter')
    check('the two years list different chapters', spe >= 5 and sup >= 5 and page.evaluate("state.subjects.find(s => s.name === 'Mathématiques').chapters.length") == spe + sup, (sup, spe))
    tallest = page.evaluate("Math.max(...[...document.querySelectorAll('.in-chapter')].map(c => c.getBoundingClientRect().height))")
    check('a chapter stays short, with its course button and next step', tallest <= 112, tallest)
    check('five steps per chapter', count(page, '.in-chapter:first-child .in-step') == 5)
    click(page, '[data-learning-level=spe]')
    before = page.evaluate('state.xp')
    page.locator('.in-chapter').first.locator('[data-learning-step=course]').click()
    page.wait_for_timeout(300)
    after = page.evaluate("[state.xp, document.querySelector('.in-chapter [data-learning-step=course]').getAttribute('aria-pressed'), document.activeElement?.dataset.learningStep]")
    check('ticking a step gives its XP and keeps the keyboard there', after == [before + 10, 'true', 'course'], (before, after))
    check('the next step is pointed out', 'Prochaine étape : Résumé' in (text(page, '.in-chapter') or ''), text(page, '.in-chapter'))
    for step in ('summary', 'easy', 'advanced'):
        page.locator('.in-chapter').first.locator(f'[data-learning-step={step}]').click()
        page.wait_for_timeout(120)
    page.locator('.in-chapter').first.locator('[data-chapter-finish]').click()
    page.wait_for_timeout(300)
    check('the five steps make a mastered chapter, 100 XP', page.evaluate('state.xp') == before + 100 and count(page, '.in-chapter:first-child .in-steps.is-mastered') == 1, page.evaluate('state.xp') - before)
    click(page, '.in-chapter:nth-child(2) .in-more')
    check('notes, reading position and links open under the chapter', page.is_visible('.in-chapter-more textarea') and page.is_visible('.in-chapter-more [data-checkpoint=pdfPage]') and count(page, '.in-chapter-more') == 1)
    page.fill('.in-chapter-more textarea', 'Revoir le lemme des noyaux')
    page.fill('.in-chapter-more [data-checkpoint=pdfPages]', '84')
    page.locator('.in-chapter-more [data-checkpoint=pdfPages]').blur()
    page.wait_for_timeout(300)
    saved = page.evaluate("(() => { const c = state.subjects.find(s => s.name === 'Mathématiques').chapters.find(c => c.id === document.querySelector('.in-chapter.is-open').dataset.chapterCard); return [c.notes, c.pdfPages]; })()")
    check('they are saved and the chapter stays open', saved == ['Revoir le lemme des noyaux', 84] and page.is_visible('.in-chapter-more'), saved)
    page.fill('#chapterQuery', 'series')
    page.wait_for_timeout(200)
    shown = page.evaluate("[...document.querySelectorAll('.in-chapter')].filter(c => c.getClientRects().length).map(c => c.querySelector('strong').innerText)")
    check('chapter search ignores accents', 1 <= len(shown) < spe and all('éries' in n for n in shown), shown)
    page.fill('#chapterQuery', 'zzz')
    page.wait_for_timeout(200)
    check('an empty search says so', page.is_visible('#chapterNoResults'))
    page.fill('#chapterQuery', '')
    click(page, '[data-back-to-subjects]')
    check('the back link returns to the subjects', count(page, '.in-subject') == 8)

    open_subject(page, 'Physique')
    page.evaluate("(() => { const s = state.subjects.find(s => s.name === 'Physique'); s.chapters.filter(c => c.studyLevel === 'sup' && c.physicsTheme === 'mechanics' || c.studyLevel === 'sup' && c.physicsTheme === s.chapters.find(x => x.studyLevel === 'sup').physicsTheme).forEach(c => { c.steps = {course: true, summary: true, easy: true, advanced: true}; c.done = true; }); learningSubjectLevel = 'sup'; render(); })()")
    folds = page.evaluate("[...document.querySelectorAll('details.in-group')].map(d => [d.querySelector('small').innerText, d.open])")
    check('physics is grouped by theme; a finished theme is folded', len(folds) >= 3 and all(o == (n.split('/')[0] != n.split('/')[1]) for n, o in folds) and any(not o for _, o in folds), folds)
    click(page, '.in-chips [data-learning-theme]')
    check('a theme button keeps one theme', count(page, 'details.in-group') == 1 and page.evaluate("document.querySelector('details.in-group').open"))
    goto_page(page, 'subjects')
    chapter = page.evaluate("(() => { const b = [...document.querySelectorAll('.in-next[data-in-study]')].find(b => b.closest('.in-subject').innerText.includes('Chimie')); return b.dataset.inStudy.split('|')[1]; })()")
    page.locator('.in-subject', has_text='Chimie').locator('.in-next').click()
    page.wait_for_timeout(600)
    check('"À suivre" opens the focus room on that chapter', page.evaluate('currentPage') == 'focus' and page.evaluate('PrepagoFocus.snapshot().settings.chapterId') == chapter and text(page, '#pgStudio .fsTitle') == 'Chimie', text(page, '#pgStudio .fsTitle'))
    check('Matières: no errors', not problems, '; '.join(problems[:3]))
    page.context.close()

    # ---- Concentration: the page is the room ------------------------------------------------
    page, problems = site.workspace('wide')
    goto_page(page, 'focus')
    page.wait_for_timeout(600)
    check('portal opens across the viewport', page.evaluate("document.querySelector('#pgStudio').getBoundingClientRect().left === 0"))
    page.keyboard.press('Escape')
    room = page.evaluate("(() => { const r = document.querySelector('#page #pgStudio').getBoundingClientRect(), s = document.querySelector('#sidebar').getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom), Math.round(s.right), innerWidth, innerHeight]; })()")
    check('the room fills the page beside the menu', room[0] == room[4] and room[1] == 0 and room[2] == room[5] and room[3] == room[6], room)
    check('nothing else on the page', page.evaluate("document.querySelector('#page').children.length === 1 && !document.querySelector('.fc-history, .fc-setup')") and page.evaluate("[...document.querySelectorAll('#pgStudio button')].every(b => !/statistiques/i.test(b.textContent))"))
    check('it starts at 25 minutes on "Étude libre"', text(page, '.fsClock') == '25:00' and text(page, '.fsTitle') == 'Étude libre' and 'media/focus/' in page.evaluate("getComputedStyle(document.querySelector('.fsBackdrop')).backgroundImage"))
    click(page, '.fsTitle')
    check('the title opens the subjects', page.is_visible('.fsSubjects') and count(page, '.fsSubjectList button') == 9, count(page, '.fsSubjectList button'))
    page.locator('.fsSubjectList button', has_text='Mathématiques').click()
    page.wait_for_timeout(300)
    page.locator('.fsChapterList button').nth(1).click()
    page.wait_for_timeout(300)
    picked = page.evaluate("(() => { const s = PrepagoFocus.snapshot().settings; return [state.subjects.find(x => x.id === s.subjectId)?.name, !!s.chapterId, document.querySelector('.fsDetail').innerText.length > 3]; })()")
    check('picking a subject and a chapter sets the session', picked == ['Mathématiques', True, True] and not page.is_visible('.fsSubjects') and text(page, '.fsTitle') == 'Mathématiques', picked)
    click(page, '[data-preset=deep]')
    check('50 min changes the session', text(page, '.fsClock') == '50:00' and page.evaluate('PrepagoFocus.snapshot().settings.work') == 50)
    click(page, '[data-action=custom]')
    click(page, '[data-step="5"]')
    check('another length previews on the clock', text(page, '.fsClock') == '55:00')
    click(page, '[data-action=keep]')
    check('another length is kept', page.evaluate('PrepagoFocus.snapshot().settings.work') == 55 and text(page, '[data-action=custom]') == '55 min', text(page, '.fsTimes'))
    click(page, '#pgStudio [data-action=scenes]')
    click(page, '#pgStudio [data-view="2"]')
    check('picking a scenery changes the background', 'kyoto' in page.evaluate("getComputedStyle(document.querySelector('.fsBackdrop')).backgroundImage") and text(page, '[data-action=scenes]') == 'Kyoto')
    click(page, '#pgStudio [data-action=mix]')
    page.uncheck('[data-end-sound]')
    page.wait_for_timeout(300)
    check('the end sound can be turned off', page.evaluate('PrepagoFocus.snapshot().settings.sound') is False)
    page.keyboard.press('Escape')
    click(page, '#pgStudio [data-action=zen]')
    check('the eye hides the controls', page.evaluate("getComputedStyle(document.querySelector('.fsPlay')).visibility") == 'hidden')
    page.keyboard.press('Escape')
    page.wait_for_timeout(400)
    check('Escape brings them back', page.is_visible('.fsPlay') and page.is_visible('#pgStudio'))
    click(page, '#pgStudio [data-action=full]')
    check('full screen covers the menu', page.evaluate("(() => { const r = document.querySelector('#pgStudio').getBoundingClientRect(); return r.left === 0 && r.width >= innerWidth; })()"))
    page.keyboard.press('Escape')
    page.wait_for_timeout(400)
    check('Escape leaves full screen', page.evaluate("document.querySelector('#pgStudio').getBoundingClientRect().left") > 0)
    click(page, '#pgStudio [data-action=primary]', 700)
    starts = [c['args'] for c in calls(page, 'study_action') if c['args']['p_action'] == 'start']
    check('Démarrer starts one session on the chosen chapter', len(starts) == 1 and starts[0]['p_payload']['work'] == 55 and starts[0]['p_payload']['chapterId'] == page.evaluate('PrepagoFocus.snapshot().settings.chapterId'), starts)
    goto_page(page, 'tasks')
    check('leaving the page closes the room', count(page, '#pgStudio') == 0 and page.evaluate("getComputedStyle(document.body).overflow") != 'hidden')
    check('Concentration: no errors', not problems, '; '.join(problems[:3]))
    page.context.close()

    page, problems = site.workspace('laptop', sessions=qa.sample_sessions() + [live_session()])
    goto_page(page, 'focus')
    page.wait_for_timeout(900)
    first = text(page, '.fsClock')
    page.wait_for_timeout(1500)
    check('a running session counts down', first.startswith(('39:', '40:')) and first != text(page, '.fsClock'), first)
    check('it shows the subject, the chapter and the goal', text(page, '.fsTitle') == 'Mathématiques' and text(page, '.fsDetail') == 'Espaces vectoriels · Exercices 4 à 7', text(page, '.fsDetail'))
    check('subject and durations are locked while it runs', page.is_disabled('.fsTitle') and not page.is_visible('.fsTimes'))
    fits = page.evaluate("[...document.querySelectorAll('#pgStudio button')].filter(b => b.offsetWidth).every(b => { const r = b.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; })")
    check('laptop: every control is on screen', fits)
    click(page, '#pgStudio [data-action=primary]')
    check('Pause saves to the server', 'pause' in [c['args']['p_action'] for c in calls(page, 'study_action')])
    click(page, '#pgStudio [data-action=secondary]')
    check('Terminer saves to the server', 'finish' in [c['args']['p_action'] for c in calls(page, 'study_action')])
    check('running session: no errors', not problems, '; '.join(problems[:3]))
    page.context.close()

    page, problems = site.workspace('wide', sessions=qa.sample_sessions() + [live_session('break', 3)])
    goto_page(page, 'focus')
    page.wait_for_timeout(800)
    check('a break is announced, without durations', (text(page, '.fsMode') or '').startswith('Pause') and not page.is_visible('.fsTimes'), text(page, '.fsMode'))
    check('break: no errors', not problems, '; '.join(problems[:3]))
    page.context.close()

    # ---- Tâches ----------------------------------------------------------------------------
    page, problems = site.workspace('wide')
    # On a slow connection the page is drawn before its stylesheet arrives: the icons must still end up beside the button.
    page.evaluate("document.querySelector('link[href*=\"inside.css\"]').disabled = true")
    goto_page(page, 'tasks')
    page.evaluate("document.querySelector('link[href*=\"inside.css\"]').disabled = false")
    page.wait_for_timeout(300)
    frame(page, 'Tâches, styles arriving late')
    goto_page(page, 'tasks')
    frame(page, 'Tâches')
    groups = page.evaluate("[...document.querySelectorAll('.in-task-group h2')].map(h => h.firstChild.textContent)")
    check('late tasks first, then today', groups[:2] == ['En retard', 'Aujourd’hui'] and groups[-1] == 'Terminées', groups)
    boxes = page.evaluate("[...document.querySelectorAll('input.in-check')].map(b => { const r = b.getBoundingClientRect(); return [r.width, r.height, getComputedStyle(b).borderRadius]; })")
    check('checkboxes are round', all(w == h == 24 and radius == '50%' for w, h, radius in boxes), boxes[:2])
    page.fill('#taskQuickAdd input', 'Apprendre les DL usuels')
    page.keyboard.press('Enter')
    page.wait_for_timeout(300)
    check('a task is added for today from the first line', page.evaluate("state.tasks.at(-1).title === 'Apprendre les DL usuels' && state.tasks.at(-1).date === todayISO()") and page.evaluate("taskView") == 'today')
    page.locator('.in-task', has_text='Apprendre les DL usuels').locator('.in-check').click()
    page.wait_for_timeout(300)
    check('ticking completes it', page.evaluate("state.tasks.at(-1).done") is True)
    click(page, '[data-task-view=overdue]')
    check('"En retard" shows the late task only', page.evaluate("[...document.querySelectorAll('.in-task strong')].map(n => n.innerText)") == ['Relire le cours de chimie organique'])
    click(page, '[data-task-view=all]')
    page.fill('#taskQuery', 'synthese')
    page.wait_for_timeout(200)
    check('task search ignores accents', count(page, '.in-task') == 1)
    page.fill('#taskQuery', '')
    page.locator('.in-task', has_text='Exercices de mécanique').locator('[data-task-focus]').click()
    page.wait_for_timeout(500)
    check('the play button opens the room on the task', page.evaluate('currentPage') == 'focus' and text(page, '.fsTitle') == 'Physique' and text(page, '.fsClock') == '45:00', text(page, '.fsClock'))
    check('Tâches: no errors', not problems, '; '.join(problems[:3]))
    page.context.close()

    # ---- Calendrier ------------------------------------------------------------------------
    page, problems = site.workspace('wide')
    goto_page(page, 'calendar')
    frame(page, 'Calendrier')
    check('week view: seven days, today selected', count(page, '.ic-day') == 7 and count(page, '.ic-column') == 7 and count(page, '.ic-day.is-today.is-selected') == 1)
    hours = page.evaluate("[document.querySelector('.ic-hours span').innerText, document.querySelectorAll('.ic-hours span').length]")
    check('the agenda opens on the useful hours', hours == ['07:00', 17], hours)
    cut = page.evaluate("[...document.querySelectorAll('.ic-event strong')].filter(n => n.scrollWidth > n.clientWidth + 1 || n.getBoundingClientRect().bottom > n.parentNode.getBoundingClientRect().bottom + 1).map(n => n.innerText)")
    check('event titles wrap inside their block', not cut, cut)
    check('the day list shows the four items of today', count(page, '.ic-item') == 4 and page.evaluate("getComputedStyle(document.querySelector('.ic-day.is-selected')).backgroundColor") == BRAND)
    click(page, '[data-cal-category=task]')
    check('"Tâches" hides the events', count(page, '.ic-item') == 3 and page.get_attribute('[data-cal-category=task]', 'aria-pressed') == 'true')
    click(page, '[data-cal-category=all]')
    click(page, '.ic-item [data-cal-retire]')
    check('an event can be removed', count(page, '.ic-item') == 3 and page.is_visible('.ic-trash'))
    click(page, '.ic-trash summary')
    click(page, '[data-cal-restore]')
    check('and brought back', count(page, '.ic-item') == 4)
    click(page, '[data-cal-view=month]')
    month = page.evaluate("[document.querySelectorAll('.ic-cell').length, Math.round(document.querySelector('.ic-surface').getBoundingClientRect().bottom), innerHeight]")
    check('month view: every day, on one screen', month[0] == 42 and month[1] <= month[2], month)
    click(page, '[data-cal-view=day]')
    check('day view: one column, the week stays on top', count(page, '.ic-column') == 1 and count(page, '.ic-day') == 7)
    click(page, '[data-cal-mode=real]')
    check('"Réel" shows the recorded work', 'étudiées' in (text(page, '.ic-agenda header') or '') and count(page, '.ic-item [data-task]') == 0)
    click(page, '[data-cal-create]')
    check('"Planifier" opens the event form', page.evaluate("!document.querySelector('#modalBackdrop').hidden"))
    click(page, '#modalForm .studio-select-trigger')
    page.keyboard.press('Escape')
    page.wait_for_timeout(200)
    check('Escape closes the open list, not the form', count(page, '.studio-popover') == 0 and page.evaluate("!document.querySelector('#modalBackdrop').hidden"))
    page.fill('#modalForm [name=title]', 'Colle de SI')
    click(page, '#modalForm [type=submit]')
    check('the event is saved', page.evaluate("state.events.some(e => e.title === 'Colle de SI')"))
    check('Calendrier: no errors', not problems, '; '.join(problems[:3]))
    page.context.close()

    # ---- Concours --------------------------------------------------------------------------
    exams = [paper(1, 'MP', 'Mathématiques I', dt.date.today().year - 2, True), paper(2, 'MP', 'Mathématiques I', dt.date.today().year - 3), paper(3, 'PSI', 'Physique I', dt.date.today().year - 2)]
    page, problems = site.workspace('wide', exams=exams)
    goto_page(page, 'cnc')
    page.wait_for_timeout(400)
    frame(page, 'Concours')
    home = page.evaluate("({own: document.querySelector('.in-own h2')?.innerText, subjects: document.querySelectorAll('.in-own .in-exam').length, first: document.querySelector('.in-own .in-exam small').innerText, tracks: [...document.querySelectorAll('.in-track b')].map(n => n.innerText), french: document.querySelectorAll('.in-french li').length, note: document.querySelector('.in-cnc-note').innerText})")
    check('the student’s own filière comes first, with its subjects', home['own'] == 'Ta filière, MP' and home['subjects'] == 10 and home['first'] == '2 sujets', home)
    check('then the other filières and the French concours', sorted(home['tracks']) == ['ECS', 'ECT', 'EST', 'PSI', 'TSI'] and home['french'] == 5 and 'restent privés' in home['note'], home)
    check('opening the page creates no empty paper', page.evaluate('Object.keys(state.cnc.papers).length') == 0, page.evaluate('Object.keys(state.cnc.papers).length'))
    click(page, '[data-cnc-filiere=PSI]')
    check('a filière lists its subjects', text(page, '#page h1') == 'Filière PSI' and count(page, '.in-exam') >= 7 and count(page, '.in-cnc-note') == 0)
    frame(page, 'Concours (filière)')
    click(page, '[data-cnc-home]')
    click(page, '.in-own .in-exam')
    years = page.evaluate("[...document.querySelectorAll('.in-paper')].slice(0, 4).map(r => r.innerText.replace(/\\s+/g, ' ').trim())")
    check('a subject lists its years and says what is ready', count(page, '.in-paper') == 10 and years[2].endswith('Sujet et corrigé') and years[3].endswith('Sujet sans corrigé') and 'à ajouter' in years[0], years)
    frame(page, 'Concours (années)')
    click(page, '.in-paper:nth-child(3)')
    frame(page, 'Concours (sujet)')
    check('a paper opens with its timer', page.is_visible('.paper-viewer') and text(page, '#cncClock') == '04:00:00', text(page, '#cncClock'))
    click(page, '[data-cnc-duration="10800"]')
    timer = page.evaluate("[document.querySelector('#cncClock').innerText, document.querySelector('#cncDurH').value, document.querySelector('[data-cnc-duration=\"10800\"]').getAttribute('aria-pressed')]")
    check('the exam timer can be set to 3 h', timer == ['03:00:00', '3', 'true'], timer)
    page.fill('#cncDurH', '1'); page.fill('#cncDurM', '30'); page.locator('#cncDurM').blur(); page.wait_for_timeout(300)
    check('a custom duration is applied and remembered', text(page, '#cncClock') == '01:30:00' and page.evaluate('Object.values(state.cnc.papers).some(p => p.timerDuration === 5400)'))
    page.fill('#paperScore', '13.5')
    page.fill('#cncNotes', 'Relire la partie III')
    click(page, '[data-complete-paper]')
    check('score, notes and the 150 XP are kept', page.evaluate("Object.values(state.cnc.papers).some(p => p.done && p.score === '13.5' && p.notes === 'Relire la partie III')"))
    click(page, '.in-crumbs [data-cnc-subject]')
    check('the year list shows the result', '13.5/20' in (text(page, '.in-paper:nth-child(3)') or '') and 'Terminé' in (text(page, '.in-paper:nth-child(3)') or ''), text(page, '.in-paper:nth-child(3)'))
    check('Concours: no errors', not problems, '; '.join(problems[:3]))
    page.context.close()

    # ---- Progression -----------------------------------------------------------------------
    page, problems = site.workspace('wide')
    goto_page(page, 'progress')
    page.wait_for_timeout(500)
    frame(page, 'Progression')
    check('the level comes first, whole', text(page, '.in-level h2') == 'Niveau 2' and '485' in (text(page, '.in-level p') or ''), text(page, '.in-level'))
    chart = page.evaluate("(() => { const bars = [...document.querySelectorAll('.in-day')], today = bars.find(b => b.classList.contains('is-today')); return [bars.length, getComputedStyle(today.querySelector('i')).backgroundColor, today.querySelector('i').getBoundingClientRect().height > 10]; })()")
    check('week chart: seven days, today in blue', chart == [7, BRAND, True], chart)
    click(page, '[data-progress-range=month]')
    check('month chart: every day of the month', 28 <= count(page, '.in-day') <= 31, count(page, '.in-day'))
    check('one coloured line per subject', count(page, '.in-mastery') == 8)
    check('one ranking and one six-month grid', count(page, '.weekly-xp-card') == 1 and count(page, '.in-heat-days span') == 182 and count(page, '.studio-heatmap') == 0)
    click(page, '.in-history summary')
    sessions = count(page, '.in-session')
    check('the session history is here now', sessions >= 1 and page.is_visible('#fcHistoryRange + button, .in-history .studio-select-trigger'), sessions)
    click(page, '[data-fc-delete]')
    click(page, '#modalForm [type=submit]', 700)
    check('a session can be removed', 'delete' in [c['args']['p_action'] for c in calls(page, 'study_action')] and page.evaluate("document.querySelector('#modalBackdrop').hidden"))
    click(page, '[data-fc-action=goal]')
    page.fill('#dailyHours', '3')
    click(page, '#modalForm [type=submit]', 700)
    check('the daily goal can be changed from the chart', 'Objectif 3 h' in (text(page, '.in-goal') or ''), text(page, '.in-goal'))
    click(page, '.in-mastery')
    check('a subject line opens its chapters', page.evaluate('currentPage') == 'subjects' and count(page, '.in-chapter') > 0)
    check('Progression: no errors', not problems, '; '.join(problems[:3]))
    page.context.close()

    # ---- TIPE ------------------------------------------------------------------------------
    page, problems = site.workspace('wide')
    goto_page(page, 'projects')
    frame(page, 'TIPE')
    check('five steps, one section shown, the checklist beside it', count(page, '.it-steps > button') == 5 and count(page, '.it-section') == 1 and count(page, '.tipe-readiness li') == 9)
    click(page, '.it-question')
    page.fill('#modalForm [name=name]', 'Freinage magnétique')
    page.fill('#modalForm [name=problematic]', 'Comment dimensionner un frein à courants de Foucault ?')
    click(page, '#modalForm [type=submit]')
    check('the question fills the card and the file moves on', text(page, '#page h1') == 'Freinage magnétique' and 'Foucault' in (text(page, '.it-question strong') or '') and text(page, '#tipeReadinessCount') == '1/9', text(page, '#tipeReadinessCount'))
    click(page, '[data-tipe-jump=mcot]')
    page.fill('#tipeField-motivation', 'Un sujet concret, lié aux transports.')
    page.fill('#tipeField-anchor', 'Sobriété : freiner sans usure.')
    page.wait_for_timeout(900)
    check('the draft saves itself', page.evaluate("state.projects[0].tipeData.motivation") == 'Un sujet concret, lié aux transports.' and text(page, '#tipeReadinessCount') == '2/9', text(page, '#tipeReadinessCount'))
    day = (dt.date.today() + dt.timedelta(days=30)).isoformat()
    page.evaluate("d => { const i = document.querySelector('[data-tipe-deadline=mcot]'); i.value = d; i.dispatchEvent(new Event('change', {bubbles: true})); }", day)
    page.wait_for_timeout(300)
    check('a milestone lands in the calendar', page.evaluate("d => state.events.some(e => e.tipeMilestone === 'mcot' && e.date === d)", day))
    check('TIPE: no errors', not problems, '; '.join(problems[:3]))
    page.context.close()

    # ---- Phone and tablet ------------------------------------------------------------------
    for viewport in ('phone', 'tablet'):
        page, problems = site.workspace(viewport)
        for name in INSIDE:
            goto_page(page, name)
            frame(page, f'{viewport} {name}', desktop=False)
        open_subject(page, 'Mathématiques')
        frame(page, f'{viewport} chapters', desktop=False)
        small = page.evaluate("[...document.querySelectorAll('.in-step, .in-study, .in-more')].filter(b => b.offsetWidth).filter(b => { const r = b.getBoundingClientRect(); return r.height < 38 || r.width < 38; }).length")
        check(f'{viewport}: steps and buttons are big enough to tap', small == 0, small)
        goto_page(page, 'focus')
        page.wait_for_timeout(400)
        reach = page.evaluate("(() => { const nav = document.querySelector('.studio-bottom-nav'), floor = nav && nav.offsetHeight ? nav.getBoundingClientRect().top : innerHeight; return [...document.querySelectorAll('#pgStudio button')].filter(b => b.offsetWidth).every(b => { const r = b.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= floor; }); })()")
        check(f'{viewport}: the whole room fits above the menu', reach)
        check(f'{viewport}: no errors', not problems, '; '.join(problems[:3]))
        page.context.close()

failed = [r for r in results if not r[1]]
for name, ok, detail in results:
    print(('ok  ' if ok else 'FAIL') + ' ' + name + (f'  [{detail}]' if detail and not ok else ''))
print(f'{len(results) - len(failed)}/{len(results)} checks passed')
sys.exit(1 if failed else 0)

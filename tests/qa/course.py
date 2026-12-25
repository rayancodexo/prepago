"""Checks for the courses opened from Matières (dist/course.js and the chapter files in dist/cours/).
Run: python3 tests/qa/course.py"""
import re
import sys
from pathlib import Path

import qa
from qa import Site, goto_page

results = []
CHAPTER = 'c-curr-psi:sup:physics:ce45f3202d'
ROW = '.in-chapter[data-chapter-card="' + CHAPTER + '"]'
ROOT = Path(qa.DIST)
qa.VIEWPORTS['wide'] = {'width': 1440, 'height': 900}


def check(name, ok, detail=''):
    results.append((name, bool(ok), str(detail)))


def text(page, selector):
    return page.evaluate('s => document.querySelector(s)?.innerText.trim() ?? null', selector)


def count(page, selector):
    return page.evaluate('s => [...document.querySelectorAll(s)].filter(e => e.getClientRects().length).length', selector)


def click(page, selector, wait=350):
    page.locator(selector).locator('visible=true').first.click()
    page.wait_for_timeout(wait)


def physics(site, viewport='wide', **config):
    page, problems = site.workspace(viewport, **{'filiere': 'PSI', **config})
    goto_page(page, 'subjects')
    click(page, '.in-subject-open[aria-label="Ouvrir Physique"]')
    return page, problems


def course(site, viewport='wide', **config):
    page, problems = physics(site, viewport, **config)
    click(page, ROW + ' [data-course-open]', 1200)
    return page, problems


def chapter(page, field):
    return page.evaluate('([id, f]) => { const c = state.subjects.flatMap(s => s.chapters).find(c => c.id === id); return f === "steps" ? Object.keys(c.steps).filter(k => c.steps[k]) : c[f]; }', [CHAPTER, field])


# Every formula is typeset, nothing is wider than the screen, no long formula is cut.
FIT = r'''() => {
  const root = document.querySelector('.co'), shown = e => e.getClientRects().length > 0;
  return {
    over: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    formulas: [...root.querySelectorAll('.katex')].filter(shown).length, errors: root.querySelectorAll('.katex-error').length,
    raw: /\\[()[\]a-z]/.test(root.innerText.replace(/^.*import numpy[\s\S]*plt\.show\(\)/m, '')),
    cut: [...root.querySelectorAll('.katex-display, .co-formula, .co-scroll')].filter(shown).filter(e => e.scrollWidth > e.clientWidth + 1).map(e => e.innerText.slice(0, 40)),
  };
}'''

with Site() as site:
    # ---- Every chapter file is complete ----------------------------------------------------
    source = (ROOT / 'course.js').read_text(encoding='utf-8')
    catalogue = (ROOT / 'cpge-catalog.js').read_text(encoding='utf-8')
    courses = re.findall(r"'([\w:]+)': \{ file: '(/cours/[^'?]+)", source)
    check('there is at least one course', courses)
    for key, path in courses:
        body = (ROOT / path.lstrip('/')).read_text(encoding='utf-8')
        check(f'{path}: its chapter exists in the programme', f'"key":"{key}"' in catalogue, key)
        check(f'{path}: the four steps are there', re.findall(r'data-course-panel="(\w+)"', body) == ['course', 'summary', 'easy', 'advanced'])
        check(f'{path}: text only, no script or style', not re.search(r'<(script|style|iframe|link)\b|\son\w+=', body))
        exercises = body.count('class="co-exo"')
        check(f'{path}: each exercise has a hint and a correction', exercises and body.count('<summary>Indice') == body.count('<summary>Correction') == exercises, exercises)

    # ---- From the chapter list ---------------------------------------------------------------
    page, problems = physics(site)
    check('only chapters with a course show the button', count(page, '[data-course-open]') == 1 and count(page, ROW + ' [data-course-open]') == 1, count(page, '[data-course-open]'))
    height = page.evaluate("s => document.querySelector(s).getBoundingClientRect().height", ROW)
    check('the row stays short', height <= 96, height)
    before = page.evaluate('state.xp')
    click(page, ROW + ' [data-learning-step=summary]')
    check('the steps of the list still tick from the list', chapter(page, 'steps') == ['summary'] and page.evaluate('state.xp') == before + 15 and count(page, '.co') == 0)
    click(page, ROW + ' [data-learning-step=summary]')

    # ---- The course ----------------------------------------------------------------------------
    click(page, ROW + ' [data-course-open]', 1200)
    check('it opens on the course, at the top', text(page, '#page h1') == 'Régime transitoire' and page.get_attribute('.co-step[data-course-part=course]', 'aria-pressed') == 'true' and page.evaluate('scrollY') == 0)
    check('the course fills the screen, without the menu', count(page, '#sidebar') == 0 and count(page, '.topbar') == 0 and page.evaluate("document.querySelector('.co').getBoundingClientRect().width") >= 1400)
    check('it has no opening figure, only a sentence', count(page, '[data-course-lead]') == 1 and count(page, '.co-main>header svg') == 0)
    check('the chapter becomes the one to continue', page.evaluate('state.lastStudy.chapter') == CHAPTER)
    leaks = page.evaluate(r"""() => {
      const marks = [...document.querySelectorAll('.co-body svg [class]')], out = new Set();
      for (const sheet of document.styleSheets) for (const rule of sheet.cssRules) {
        const names = rule.selectorText;
        if (names && /\.(it|sm|mu|vt|w|v|ax|dash|curve)\b/.test(names) && !names.includes('.co') && marks.some(m => m.matches(names))) out.add(names.slice(0, 80));
      }
      return [...out];
    }""")
    check('the figures are drawn by course.css only', not leaks, leaks)
    plan = page.evaluate("[...document.querySelectorAll('.co-toc button')].length")
    click(page, '[data-course-jump="3"]', 500)
    top = page.evaluate("[document.querySelectorAll('.co-body section')[3].getBoundingClientRect().top - 24, document.querySelector('.co-top').getBoundingClientRect().bottom]")
    check('the plan leads to each part, just under the steps', plan >= 5 and abs(top[0] - top[1]) <= 4, (plan, top))

    check('the plan shows the part being read', text(page, '.co-toc [aria-current]') == page.evaluate("document.querySelectorAll('.co-toc button')[3].innerText"), text(page, '.co-toc [aria-current]'))
    slide = lambda n: page.evaluate("n => { const s = document.querySelector('.co-lab input'); s.value = n; s.dispatchEvent(new Event('input', {bubbles: true})); }", n)
    shapes, names = set(), []
    for n in (0, 4, 15):
        slide(n)
        names.append(text(page, '.co-lab output'))
        shapes.add(page.get_attribute('.co-lab [data-plot=time] .curve', 'd'))
    check('moving Q changes the curve and names the regime', len(shapes) == 3 and names == ['Q = 0,1 · Apériodique', 'Q = 0,5 · Critique', 'Q = 10 · Pseudo-périodique'], names)
    click(page, '.co-lab [data-q="4"]')
    check('the three buttons do the same', text(page, '.co-lab output') == 'Q = 0,5 · Critique')
    click(page, '.co-body details summary')
    check('a demonstration opens', page.evaluate("document.querySelector('.co-body details').open"))

    # ---- Steps and XP ----------------------------------------------------------------------------
    click(page, '.co-end [data-learning-step=course]')
    check('finishing the course gives its 10 XP and ticks the step', page.evaluate('state.xp') == before + 10 and chapter(page, 'steps') == ['course'] and text(page, '.co-end [data-learning-step=course]') == 'Cours terminé' and count(page, '.co-step.is-done') == 1)
    check('the page is not redrawn: the opened demonstration stays open', page.evaluate("document.querySelector('.co-body details').open"))
    page.evaluate('PrepagoState.refresh(PrepagoState.snapshot())')
    page.wait_for_timeout(200)
    check('nor when the workspace syncs', count(page, '.co') == 1 and page.evaluate("document.querySelector('.co-body details').open"))
    click(page, '.co-end [data-course-part=summary]')
    check('the next step opens at its first line', text(page, '[data-course-panel=summary] h2') == 'La fiche' and count(page, '.co-toc') == 0 and page.evaluate('scrollY') == 0)
    formulas = count(page, '.co-formula>span')
    click(page, '[data-course-hide]')
    check('the formulas hide together', formulas >= 8 and count(page, '.co-formula>span') == 0 and text(page, '[data-course-hide]') == 'Tout montrer', formulas)
    click(page, '.co-formula')
    check('and come back one by one', count(page, '.co-formula>span') == 1)
    for key in ('summary', 'easy', 'advanced'):
        click(page, f'.co-step[data-course-part={key}]')
        click(page, f'.co-end [data-learning-step={key}]')
    check('the four steps are worth 75 XP', page.evaluate('state.xp') == before + 75 and count(page, '.co-step.is-done') == 4)
    click(page, '.co-end [data-chapter-finish]')
    check('then the chapter can be finished: 100 XP', page.evaluate('state.xp') == before + 100 and chapter(page, 'done') is True)

    # ---- Reporting a mistake ----------------------------------------------------------------------
    click(page, '.co-end [data-course-report]:visible', 500)
    form = page.evaluate("[document.querySelector('#supportKind')?.value, document.querySelector('#supportTitleInput')?.value]")
    check('a mistake can be reported, with the chapter filled in', form == ['content', 'Exos avancés · Régime transitoire'], form)
    page.evaluate("document.querySelector('.prepago-support-dialog').close()")

    # ---- Leaving -----------------------------------------------------------------------------------
    click(page, '[data-course-close]', 600)
    check('the link at the top returns to the chapter, ticked', count(page, '.co') == 0 and count(page, ROW + ' .in-step.is-done') == 5 and page.evaluate("document.activeElement?.dataset.courseOpen") == CHAPTER)
    click(page, ROW + ' [data-course-open]', 700)
    page.go_back()
    page.wait_for_timeout(500)
    check('so does the Back button', count(page, '.co') == 0 and count(page, ROW) == 1 and not page.evaluate("document.body.classList.contains('landing-view')"))
    page.go_forward()
    page.wait_for_timeout(700)
    check('Forward opens it again', count(page, '.co') == 1)
    page.evaluate("navigate('tasks')")
    page.wait_for_timeout(500)
    check('leaving the course brings the menu back', count(page, '#sidebar') == 1)
    page.go_back()
    page.wait_for_timeout(400)
    check('from another page, Back changes nothing on screen', page.evaluate('currentPage') == 'tasks' and count(page, '.in-tasks') == 1)
    click(page, '#sidebar [data-page=subjects]', 500)
    check('the menu opens the list of subjects', count(page, '.in-subject') == 8 and count(page, '.co') == 0)
    check('course: no errors', not problems, '; '.join(problems[:3]))
    page.context.close()

    # ---- A phone reloads the tab ------------------------------------------------------------------
    page, problems = course(site, 'phone')
    click(page, '.co-step[data-course-part=easy]')
    page.reload(wait_until='load')
    page.wait_for_timeout(2500)
    check('after a reload the same step is open', count(page, '.co') == 1 and page.get_attribute('.co-step[data-course-part=easy]', 'aria-pressed') == 'true', text(page, '#page h1'))
    click(page, '[data-course-close]', 600)
    click(page, '.studio-bottom-nav [data-go=tasks]', 500)
    page.evaluate("PrepagoState.replace(PrepagoState.snapshot())")
    page.wait_for_timeout(500)
    check('once the student has moved on, it does not come back by itself', count(page, '.co') == 0)
    check('reload: no errors', not problems, '; '.join(problems[:3]))
    page.context.close()

    # ---- No connection ------------------------------------------------------------------------------
    page, problems = physics(site)
    page.route('**/cours/physique/**', lambda route: route.abort())
    click(page, ROW + ' [data-course-open]', 700)
    check('without a connection, the page says so', 'ne s’est pas chargé' in (text(page, '.co-body') or ''), text(page, '.co-body'))
    page.unroute('**/cours/physique/**')
    click(page, '[data-course-retry]', 1200)
    check('and tries again', count(page, '.co-body section') > 5)
    page.context.close()

    # ---- Other filières -------------------------------------------------------------------------------
    page, problems = physics(site, filiere='MP')
    check('MP does not get the PCSI course', count(page, '.in-chapter') > 5 and count(page, '[data-course-open]') == 0)
    page.context.close()

    # ---- Every screen size ------------------------------------------------------------------------------
    for viewport in ('wide', 'desktop', 'tablet', 'phone'):
        page, problems = course(site, viewport)
        for key in ('course', 'summary', 'easy', 'advanced'):
            click(page, f'.co-step[data-course-part={key}]', 450)
            page.evaluate("document.querySelectorAll('.co details').forEach(d => { d.open = true; })")
            page.wait_for_timeout(150)
            fit = page.evaluate(FIT)
            check(f'{viewport} {key}: formulas typeset, nothing cut', fit['over'] <= 0 and fit['formulas'] > 10 and not fit['errors'] and not fit['raw'] and not fit['cut'], fit)
        small = page.evaluate("[...document.querySelectorAll('.co button, .co summary')].filter(b => b.offsetWidth).filter(b => b.getBoundingClientRect().height < (36)).map(b => b.innerText)")
        check(f'{viewport}: buttons are big enough to tap', not small, small)
        check(f'{viewport}: no errors', not problems, '; '.join(problems[:3]))
        page.context.close()

failed = [r for r in results if not r[1]]
for name, ok, detail in results:
    print(('ok  ' if ok else 'FAIL') + ' ' + name + (f'  [{detail}]' if detail and not ok else ''))
print(f'{len(results) - len(failed)}/{len(results)} checks passed')
sys.exit(1 if failed else 0)

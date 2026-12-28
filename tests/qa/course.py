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


def matiere(site, viewport='wide', name='Physique', **config):
    page, problems = site.workspace(viewport, **{'filiere': 'PSI', **config})
    goto_page(page, 'subjects')
    click(page, f'.in-subject-open[aria-label="Ouvrir {name}"]')
    return page, problems


def course(site, viewport='wide', key=CHAPTER.removeprefix('c-curr-'), **config):
    page, problems = matiere(site, viewport, 'Mathématiques' if ':math:' in key else 'Physique', **config)
    if ':spe:' in key:
        click(page, '.in-year[data-learning-level=spe]')
    click(page, f'.in-chapter[data-chapter-card="c-curr-{key}"] [data-course-open]', 1200)
    return page, problems


def slide(page, lab, value):
    """Move the slider of a figure and read what the figure says."""
    return page.evaluate("""([lab, value]) => {
      const box = document.querySelector(`.co-lab[data-lab=${lab}]`), slider = box.querySelector('input');
      slider.value = value;
      slider.dispatchEvent(new Event('input', { bubbles: true }));
      const drawn = [...box.querySelectorAll('svg')].map(svg => svg.innerHTML).join('');
      return { says: box.querySelector('output').textContent.replace(/\\s/g, ' '), drawn, broken: /NaN|undefined|Infinity/.test(drawn) };
    }""", [lab, value])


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
    page, problems = matiere(site)
    sup = [key for key, _ in courses if ':sup:physics:' in key]
    check('only chapters with a course show the button', len(sup) == 31 and count(page, '[data-course-open]') == 31 and count(page, ROW + ' [data-course-open]') == 1, count(page, '[data-course-open]'))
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
    check('it has no opening figure, only a sentence', count(page, '[data-course-lead]') == 1 and count(page, '.co-main>header svg:not(.co-print svg)') == 0)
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
    moves = [slide(page, 'rlc', n) for n in (0, 4, 15)]
    names = [m['says'] for m in moves]
    check('moving Q changes the curve and names the regime', len({m['drawn'] for m in moves}) == 3 and names == ['Q = 0,1 · Apériodique', 'Q = 0,5 · Critique', 'Q = 10 · Pseudo-périodique'], names)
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

    # ---- The printable fiche ----------------------------------------------------------------------
    listed = set(re.findall(r"file: '/cours/(?:physique|maths)/([\w-]+)\.html", (ROOT / 'course.js').read_text()))
    made = {f.name[len('Prepago-fiche-'):-4] for f in (ROOT / 'cours/fiches').glob('*.pdf')}
    check('every chapter has its printable fiche', listed == made, listed ^ made)
    for viewport in ('wide', 'phone'):
        page, problems = course(site, viewport)
        link = page.get_attribute('.co-print', 'href')
        check(f'{viewport}: the course links to its fiche', link == '/cours/fiches/Prepago-fiche-regime-transitoire.pdf' and count(page, '.co-print') == 1, link)
        page.screenshot(path=f'/tmp/print-{viewport}.png')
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
    page, problems = matiere(site)
    page.route('**/cours/physique/**', lambda route: route.abort())
    click(page, ROW + ' [data-course-open]', 700)
    check('without a connection, the page says so', 'ne s’est pas chargé' in (text(page, '.co-body') or ''), text(page, '.co-body'))
    page.unroute('**/cours/physique/**')
    click(page, '[data-course-retry]', 1200)
    check('and tries again', count(page, '.co-body section') > 5)
    page.context.close()

    # ---- Other filières -------------------------------------------------------------------------------
    page, problems = matiere(site, filiere='MP')
    check('MP does not get the PCSI course', count(page, '.in-chapter') > 5 and count(page, '[data-course-open]') == 0)
    page.context.close()

    # ---- The other chapters, with their moving figures: electronics in Spé, mechanics and thermodynamics in both years ----
    page, problems = matiere(site)
    click(page, '.in-year[data-learning-level=spe]')
    spe = [key for key, _ in courses if ':spe:physics:' in key]
    check('the second-year list opens its 26 courses', len(spe) == 26 and count(page, '[data-course-open]') == 26, count(page, '[data-course-open]'))
    page.context.close()
    # Maths: 21 chapters in the first year, 12 in the second, in the blue of the subject.
    page, problems = matiere(site, name='Mathématiques')
    check('maths: the first-year list opens its 21 courses', count(page, '[data-course-open]') == count(page, '.in-chapter') == 21, count(page, '[data-course-open]'))
    click(page, '.in-year[data-learning-level=spe]')
    check('maths: the second-year list opens its 12 courses', count(page, '[data-course-open]') == count(page, '.in-chapter') == 12, count(page, '[data-course-open]'))
    page.context.close()
    page, problems = course(site, key='psi:sup:math:3325418bfb')
    colours = page.evaluate("['.co-key', '.co-step[aria-pressed=true]'].map((s, i) => getComputedStyle(document.querySelector(s))[i ? 'color' : 'backgroundColor'])")
    check('a maths course is blue, a physics course violet', colours == ['rgb(233, 238, 255)', 'rgb(36, 81, 198)'], colours)
    page.context.close()
    # chapter, figure, then (position of the slider, what the figure says)
    MOVES = [
        ('spe:physics:13d6b2e813', 'gain', [(0, '1 · coupure 500 kHz'), (3, '10 · coupure 91 kHz'), (9, '1 000 · coupure 1,0 kHz')]),
        ('spe:physics:13d6b2e813', 'hysteresis', [(-9.5, '−9,5 V · sortie à −Vsat'), (1.5, '1,5 V · sortie à −Vsat'), (9.5, '9,5 V · sortie à +Vsat'), (1.5, '1,5 V · sortie à +Vsat')]),
        ('spe:physics:85f72f7cee', 'wien', [(1, 'A = 2,8 · s’éteint'), (3, 'A = 3 · cas théorique'), (4, 'A = 3,05 · TDH 2,9 %'), (11, 'A = 4,6 · TDH 30 %')]),
        ('spe:physics:dcc8e69cdc', 'repliement', [(3, '3 kHz · bien affiché'), (8, '8 kHz · tu lis 2 kHz'), (10, '10 kHz · tu lis 0 Hz'), (12, '12 kHz · tu lis 2 kHz')]),
        ('spe:physics:69af114a65', 'am', [(0, 'm = 0 · porteuse seule'), (5, 'm = 0,5 · enveloppe fidèle'), (10, 'm = 1 · à la limite'), (14, 'm = 1,4 · surmodulation')]),
        ('sup:physics:3d9ffae4c9', 'meso', [(0, '10 nm · écart 20 %'), (4, '100 nm · écart 0,6 %'), (8, '1 µm · écart 0,02 %')]),
        ('sup:physics:a1f779c308', 'atmo', [(100, 'T = 100 K · H = 2,9 km'), (290, 'T = 290 K · H = 8,5 km'), (600, 'T = 600 K · H = 17,5 km')]),
        ('sup:physics:b8d21b7d9f', 'etapes', [(1, '1 étape · W = 3,00 nRT'), (4, '4 étapes · W = 1,66 nRT'), (30, '30 étapes · W = 1,42 nRT')]),
        ('sup:physics:6d87721fe5', 'contact', [(0, 'Q = 0 kJ · S créée = 0,0 J/K'), (40, 'Q = 40 kJ · S créée = 15,7 J/K'), (80, 'Q = 80 kJ · S créée = 0,0 J/K')]),
        ('sup:physics:15ae2cd438', 'andrews', [(86, '0,86 · palier à 0,53 Pc'), (100, '1 · isotherme critique'), (114, '1,14 · plus de palier')]),
        ('sup:physics:78c0a0cd08', 'otto', [(4, 'a = 4 · r = 43 %'), (10, 'a = 10 · r = 60 %'), (18, 'a = 18 · r = 69 %')]),
        ('spe:physics:94027aa729', 'barre', [(2, '5 min · le bout droit ne sent rien'), (6, '1 h 30 · la chaleur arrive'), (12, '12 h · régime stationnaire')]),
        ('spe:physics:a3e32fd4fd', 'tache', [(1, '1 h · largeur 2,7 mm'), (4, '16 h · largeur 11 mm'), (8, '64 h · largeur 21 mm')]),
        ('sup:physics:348c760d5c', 'frenet', [(3, '45° · il accélère'), (6, '90° · vitesse maximale'), (9, '135° · il freine')]),
        ('sup:physics:a27440e8b4', 'pente', [(10, 'α = 10° · immobile'), (26, 'α = 26° · immobile'), (30, 'α = 30° · il glisse, a = 0,66 m/s²')]),
        ('sup:physics:d90f670f1a', 'bosse', [(3, 'h = 3 m · bloqué à gauche'), (4, 'h = 4 m · il s’arrête au sommet'), (6, 'h = 6 m · il passe à 6,3 m/s')]),
        ('sup:physics:c363703b5a', 'cercle', [(50, 'U = 50 V · R = 2,4 cm'), (200, 'U = 200 V · R = 4,8 cm'), (450, 'U = 450 V · R = 7,2 cm')]),
        ('sup:physics:92283a004f', 'resonance', [(0, 'Q = 0,5 · pas de pic'), (4, 'Q = 2 · pic à 0,94 ω0'), (8, 'Q = 10 · pic à 1,00 ω0')]),
        ('sup:physics:474631462b', 'levier', [(0, '0° · bras 0 cm · 0 N·m'), (30, '30° · bras 12,5 cm · 12,5 N·m'), (90, '90° · bras 25 cm · 25 N·m')]),
        ('sup:physics:0984fc0a13', 'orbite', [(4, 'v = v0 · cercle'), (6, 'v = 1,2 v0 · ellipse, T = 2,4 T0'), (8, 'v = 1,41 v0 · parabole'), (9, 'v = 1,5 v0 · hyperbole')]),
        ('sup:physics:fbfe0c69c3', 'manege', [(0, 't = 0 s · au départ'), (1.5, 't = 1,5 s · dévié de 86°'), (3, 't = 3 s · dévié de 172°')]),
        ('sup:physics:4403f5b3de', 'eclat', [(1, 't = 1 s · un seul morceau'), (2, 't = 2 s · elle éclate'), (3, 't = 3 s · à 25 m et 35 m')]),
        ('sup:physics:4bd0808e44', 'pendule', [(30, '30° · T = 1,02 T0'), (90, '90° · T = 1,18 T0'), (180, '180° · équilibre instable'), (190, 'Il fait des tours')]),
        ('spe:physics:d0a98fd288', 'couette', [(2, '1 s · le haut ne sent rien'), (6, '20 s · le mouvement monte'), (9, '2 min · régime établi')]),
        ('spe:physics:099aa62cdc', 'convergent', [(0, 'v = 1 m/s · a = 3 m/s²'), (50, 'v = 2,5 m/s · a = 7,5 m/s²'), (100, 'v = 4 m/s · a = 12 m/s²')]),
        ('spe:physics:71c12f098a', 'tuyau', [(50, 'R = 50 % · débit 6 %'), (80, 'R = 80 % · débit 41 %'), (100, 'R = 100 % · débit 100 %')]),
        ('spe:physics:55bd7a9b80', 'betz', [(0, 'v2/v1 = 0 · 50 % du vent'), (3, 'v2/v1 = 0,33 · 59 % du vent'), (8, 'v2/v1 = 0,8 · 32 % du vent')]),
        ('spe:physics:609ea0d7cb', 'drudeDerive', [(5, 'τ = 5 fs · v = 0,09 mm/s'), (25, 'τ = 25 fs · v = 0,44 mm/s'), (40, 'τ = 40 fs · v = 0,70 mm/s'), (50, 'τ = 50 fs · v = 0,88 mm/s')]),
        ('spe:physics:ea34a973ae', 'condoPlaques', [(0, 'e = 1 mm, C = 177 pF · énergie ÷ 2 (Q) ou × 2 (U)'), (2, 'e = 2 mm, C = 89 pF · énergie de départ'), (3, 'e = 3 mm, C = 59 pF · énergie × 1,5 (Q) ou ÷ 1,5 (U)'), (5, 'e = 6 mm, C = 30 pF · énergie × 3 (Q) ou ÷ 3 (U)')]),
        ('spe:physics:cedf432ead', 'maxwellPeau', [(0, '50 Hz · δ = 9,3 mm'), (4, '1 kHz · δ = 2,1 mm'), (7, '10 kHz · δ = 0,66 mm'), (10, '100 kHz · δ = 0,21 mm')]),
        ('spe:physics:6194442399', 'laplaceSpire', [(0, 'θ = 0° · équilibre stable'), (90, 'θ = 90° · Γ = −1,00 mB, retour vers 0°'), (-30, 'θ = −30° · Γ = +0,50 mB, retour vers 0°'), (180, 'θ = 180° · équilibre instable')]),
        ('spe:physics:5964538735', 'inductionRails', [(0, 'B = 0 · pas de courant, pas de frein'), (2, 'B = 0,2 T · vitesse limite 31 m/s'), (5, 'B = 0,5 T · vitesse limite 5,0 m/s'), (10, 'B = 1,0 T · vitesse limite 1,3 m/s')]),
        ('spe:physics:1c80ab20a4', 'ferroEntrefer', [(0, 'e = 0 mm · B = 1,26 T · L = 126 mH'), (1, 'e = 0,1 mm · B = 0,63 T · L = 63 mH'), (5, 'e = 0,5 mm · B = 0,21 T · L = 21 mH'), (10, 'e = 1 mm · B = 0,11 T · L = 11 mH')]),
        ('spe:physics:2f37e7d306', 'convStatLigne', [(0, 'U = 20 kV · 1000 A · pertes 10,0 MW'), (3, 'U = 60 kV · 333 A · pertes 1,1 MW'), (5, 'U = 120 kV · 167 A · pertes 278 kW'), (7, 'U = 225 kV · 89 A · pertes 79 kW')]),
        ('spe:physics:08391cc37e', 'electromecaAngle', [(-50, 'Couple demandé : −50 % · α = −30°, alternateur'), (0, 'Couple demandé : 0 % · α = 0°, à vide'), (80, 'Couple demandé : 80 % · α = 53°, moteur'), (110, 'Couple demandé : 110 % · décrochage')]),
        ('spe:physics:df06ea3866', 'convElecHacheur', [(2, 'α = 0,10 · ⟨u⟩ = 4,8 V · Δi = 0,43 A'), (10, 'α = 0,50 · ⟨u⟩ = 24,0 V · Δi = 1,20 A'), (15, 'α = 0,75 · ⟨u⟩ = 36,0 V · Δi = 0,90 A'), (18, 'α = 0,90 · ⟨u⟩ = 43,2 V · Δi = 0,43 A')]),
        ('spe:physics:b7a0dc3f7a', 'melde', [(10, '10 Hz · résonance, 1 fuseau · ventre 25 mm'), (15, '15 Hz · hors résonance · ventre 2,0 mm'), (18, '18 Hz · hors résonance · ventre 3,4 mm'), (30, '30 Hz · résonance, 3 fuseaux · ventre 25 mm')]),
        ('spe:physics:4f52c91dea', 'sonoresInterface', [(0, 'Z2/Z1 = 0,01 · 4 % de la puissance passe'), (5, 'Z2/Z1 = 1 · 100 % de la puissance passe'), (8, 'Z2/Z1 = 10 · 33 % de la puissance passe'), (10, 'Z2/Z1 = 100 · 4 % de la puissance passe')]),
        ('spe:physics:91ad30dcbb', 'emVideMiroir', [(0, 't = 0 · E est nul partout'), (2, 't = T/8 · énergie électrique 50 %'), (3, 't = 3T/16 · énergie électrique 85 %'), (4, 't = T/4 · B est nul partout')]),
        ('spe:physics:ef3caae59e', 'dispPlasma', [(2, 'ω = 0,6 ωp · δ = 1,25 c/ωp · pas de propagation'), (4, 'ω = 0,95 ωp · δ = 3,20 c/ωp · pas de propagation'), (6, 'ω = 1,25 ωp · vφ = 1,67 c · vg = 0,60 c'), (10, 'ω = 3 ωp · vφ = 1,06 c · vg = 0,94 c')]),
        ('spe:physics:8a8b9e51e4', 'interfBrouillage', [(0, 'b = 0 mm · Δp = 0 · franges nettes'), (6, 'b = 0,6 mm · Δp = 0,25 · franges pâles'), (12, 'b = 1,2 mm · Δp = 0,5 · brouillage total'), (18, 'b = 1,8 mm · Δp = 0,75 · presque rien')]),
        ('spe:physics:26366ffaf8', 'reseauPics', [(0, '2 fentes · premier zéro à 180°'), (4, '6 fentes · premier zéro à 60°'), (6, '10 fentes · premier zéro à 36°'), (9, '40 fentes · premier zéro à 9°')]),
        ('spe:physics:831c19c31a', 'mesuresNombre', [(0, 'n = 5 · s = 0,100 s · u = 0,045 s'), (1, 'n = 10 · s = 0,079 s · u = 0,025 s'), (4, 'n = 100 · s = 0,091 s · u = 0,0091 s'), (8, 'n = 2 000 · s = 0,083 s · u = 0,0019 s')]),
        ('sup:physics:935022c8e1', 'arqsTaille', [(0, '1 kHz · λ = 300 km · ARQS valable'), (2, '1 MHz · λ = 300 m · ARQS valable'), (6, '30 MHz · λ = 10 m · à la limite'), (9, '150 MHz · λ = 2 m · ARQS fausse')]),
        ('sup:physics:997cc38ddd', 'circuitsEntree', [(3, 'Re = 50 Ω · perte : 50 %'), (7, 'Re = 1 kΩ · perte : 4,8 %'), (9, 'Re = 10 kΩ · perte : 0,50 %'), (0, 'Re = 5 Ω · perte : 91 %')]),
        ('sup:physics:e7617ecdcc', 'sinusFresnel', [(40, 'ω = 0,40 ω0 · i en avance de 77° · I = 23 % du maximum'), (78, 'ω = 0,78 ω0 · i en avance de 45° · I = 71 % du maximum'), (100, 'ω = 1,00 ω0 · i en phase avec e · I = 100 % du maximum'), (200, 'ω = 2,00 ω0 · i en retard de 72° · I = 32 % du maximum')]),
        ('sup:physics:e396a71f99', 'filtrageCreneau', [(0, 'fc = 100 f · créneau intact'), (4, 'fc = f · créneau déformé'), (6, 'fc = f/10 · triangle de 0,62 V'), (8, 'fc = f/100 · moyenne, à 0,06 V près')]),
        ('sup:physics:753a575e87', 'aliAstable', [(0, 'R₁/R₂ = 0,2 · seuils ±0,17 Vsat, T = 0,67 RC'), (2, 'R₁/R₂ = 0,5 · seuils ±0,33 Vsat, T = 1,39 RC'), (4, 'R₁/R₂ = 1 · seuils ±0,50 Vsat, T = 2,20 RC'), (8, 'R₁/R₂ = 5 · seuils ±0,83 Vsat, T = 4,80 RC')]),
        ('sup:physics:ccb404dfb6', 'optiqueSnell', [(0, 'i₁ = 0° · i₂ = 0°'), (30, 'i₁ = 30° · i₂ = 48,6°'), (41, 'i₁ = 41° · i₂ = 79,8°'), (42, 'i₁ = 42° · réflexion totale'), (60, 'i₁ = 60° · réflexion totale')]),
        ('sup:physics:15d2df09b9', 'gaussLentille', [(-30, 'OA = −30 cm · image réelle, OA′ = 15 cm · γ = −0,5'), (-10, 'OA = −10 cm · image à l’infini'), (10, 'OA = 10 cm · image réelle, OA′ = 5 cm · γ = 0,5'), (-5, 'OA = −5 cm · image virtuelle, OA′ = −10 cm · γ = 2')]),
        ('sup:physics:bc30bcbbc4', 'photoNettete', [(0, 'f/2 · net de 2,8 m à 3,2 m'), (1, 'f/2,8 · net de 2,7 m à 3,3 m'), (4, 'f/8 · net de 2,3 m à 4,2 m'), (7, 'f/22 · net de 1,7 m à 14,4 m')]),
        ('sup:physics:8b6ad36080', 'quantiqueImpacts', [(0, '1 particule · un point, au hasard'), (2, '10 particules · aucun ordre visible'), (5, '100 particules · on devine des bandes'), (10, '5 000 particules · les bandes sont là')]),
        ('sup:physics:651391bf5e', 'champElecCarte', [(-4, 'q’ = −q · antisymétrie, V = 0 au milieu'), (-2, 'q’ = −0,5 q · le plan du milieu n’a plus rien de spécial'), (0, 'q’ = 0 · une seule charge, équipotentielles sphériques'), (4, 'q’ = +q · symétrie, E = 0 au milieu')]),
        ('sup:physics:947ae6a8b4', 'dipElecPoint', [(0, 'θ = 0° · V = 1,00 V₀, E = 2,00 E₀'), (60, 'θ = 60° · V = 0,50 V₀, E = 1,32 E₀'), (90, 'θ = 90° · V = 0,00 V₀, E = 1,00 E₀'), (180, 'θ = 180° · V = −1,00 V₀, E = 2,00 E₀')]),
        ('sup:physics:11ccc4e6d4', 'magnetoFil', [(4, 'r = 0,4 a · courant enlacé : 16 % de I · B = 40 % du maximum'), (10, 'r = 1,0 a · courant enlacé : 100 % de I · B = 100 % du maximum'), (16, 'r = 1,6 a · courant enlacé : 100 % de I · B = 63 % du maximum'), (24, 'r = 2,4 a · courant enlacé : 100 % de I · B = 42 % du maximum')]),
        ('sup:physics:20af70ecdf', 'dipMagChamp', [(0, 'θ = 0° · B = 2,00 B₀, dans le sens du moment'), (45, 'θ = 45° · B = 1,58 B₀'), (90, 'θ = 90° · B = 1,00 B₀, opposé au moment'), (180, 'θ = 180° · B = 2,00 B₀, dans le sens du moment')]),
        ('sup:math:b901bdf472', 'ensLogAntecedents', [(-2, 'm = −1 · aucun antécédent'), (0, 'm = 0 · un seul antécédent'), (4, 'm = 2 · deux antécédents'), (8, 'm = 4 · deux antécédents')]),
        ('sup:math:3325418bfb', 'complexesRoots', [(2, 'n = 2 · un écart de 180° entre deux solutions'), (3, 'n = 3 · un écart de 120° entre deux solutions'), (7, 'n = 7 · un écart de 51,4° entre deux solutions'), (12, 'n = 12 · un écart de 30° entre deux solutions')]),
        ('sup:math:d5b2314475', 'calcAlgTelescope', [(1, 'n = 1 · somme = 1/2'), (4, 'n = 4 · somme = 4/5'), (9, 'n = 9 · somme = 9/10'), (12, 'n = 12 · somme = 12/13')]),
        ('sup:math:bba813b31f', 'entEuclide', [(14, '42 ∧ 14 = 14 · 1 division'), (25, '42 ∧ 25 = 1 · 4 divisions'), (26, '42 ∧ 26 = 2 · 6 divisions'), (30, '42 ∧ 30 = 6 · 3 divisions')]),
        ('sup:math:d258fb4670', 'reelsSup', [(1, 'ε = 0,5 · 2/3 dépasse 0,5'), (4, 'ε = 0,2 · 5/6 dépasse 0,8'), (6, 'ε = 0,1 · 10/11 dépasse 0,9'), (8, 'ε = 0,05 · 20/21 dépasse 0,95')]),
        ('sup:math:ba54e0d7a5', 'suitesBande', [(0, 'ε = 2,2 · à partir de N = 1'), (3, 'ε = 0,5 · à partir de N = 4'), (5, 'ε = 0,25 · à partir de N = 8'), (8, 'ε = 0,1 · à partir de N = 20')]),
        ('sup:math:2a09b8ea11', 'limcontEpsilon', [(10, 'ε = 1 · f : η = 0,41 · g : η = 0,6'), (5, 'ε = 0,5 · f : η = 0,22 · g : η = 0,1'), (4, 'ε = 0,4 · f : η = 0,18 · g : aucun η'), (1, 'ε = 0,1 · f : η = 0,04 · g : aucun η')]),
        ('sup:math:72a428984b', 'deriveeSecante', [(0, 'h = −2 · pente 0'), (6, 'h = −0,01 · pente 0,995'), (10, 'h = 0,5 · pente 1,25'), (13, 'h = 2 · pente 2')]),
        ('sup:math:2059552ec0', 'usuellesPentes', [(-12, 'abscisse −3 · pente 0,32 · moins que la tangente'), (0, 'abscisse 0 · pente 1,00 · la tangente en A'), (4, 'abscisse 1 · pente 1,72 · plus que la tangente'), (6, 'abscisse 1,5 · pente 2,32 · plus que la tangente')]),
        ('sup:math:8c06149866', 'primEdoCauchy', [(-3, 'y(0) = −3 · λ = −2'), (-1, 'y(0) = −1 · λ = 0'), (1.5, 'y(0) = 1,5 · λ = 2,5'), (3, 'y(0) = 3 · λ = 4')]),
        ('sup:math:323d427cd2', 'calcMatPivot', [(12, 'λ = 0 · le système de départ'), (6, 'λ = −3 · x a disparu, on lit y = 1'), (11, 'λ = −0,5 · y a disparu, on lit x = 2'), (16, 'λ = 2 · la droite tourne, le point reste')]),
        ('sup:math:e6cca2cb94', 'polyRoots', [(-5, 'c = −2,5 · 1 racine réelle et 2 racines conjuguées'), (0, 'c = 0 · 3 racines réelles simples'), (4, 'c = 2 · 1 racine simple et 1 racine double'), (7, 'c = 3,5 · 1 racine réelle et 2 racines conjuguées')]),
        ('sup:math:911d267d91', 'dlTaylor', [(0, 'n = 0 · erreur en 0,5 : 0,41'), (1, 'n = 1 · erreur en 0,5 : 0,095'), (3, 'n = 3 · erreur en 0,5 : 0,011'), (8, 'n = 8 · erreur en 0,5 : 0,00015')]),
        ('sup:math:da54ee715b', 'evRang', [(0, 'k = −1 · dim Ker u = 0, rg u = 2'), (3, 'k = 0,5 · dim Ker u = 0, rg u = 2'), (4, 'k = 1 · dim Ker u = 1, rg u = 1'), (6, 'k = 2 · dim Ker u = 0, rg u = 2')]),
        ('sup:math:eb62e6d3da', 'matDetArea', [(0, 'y = −2 · det = −5, sens indirect'), (5, 'y = 0,5 · det = 0, parallélogramme plat'), (6, 'y = 1 · det = 1, sens direct'), (8, 'y = 2 · det = 3, sens direct')]),
        ('sup:math:83aeff3212', 'prehilbertProjection', [(0, 't = 0 · distance ≈ 7,07'), (3, 't = 3 · distance ≈ 5,39'), (8, 't = 8 · distance ≈ 5,83'), (5, 't = 5 · distance minimale 5')]),
        ('sup:math:239597a35c', 'integEncadre', [(0, 'n = 1 · 0,000 ≤ aire ≤ 1,000'), (3, 'n = 4 · 0,218 ≤ aire ≤ 0,469'), (7, 'n = 10 · 0,285 ≤ aire ≤ 0,385'), (11, 'n = 50 · 0,323 ≤ aire ≤ 0,344')]),
        ('sup:math:25a22df480', 'serieRiemann', [(0, 'α = 0,5 · diverge'), (3, 'α = 1 · diverge'), (4, 'α = 1,2 · converge, S ≈ 5,592'), (6, 'α = 2 · converge, S ≈ 1,645')]),
        ('sup:math:ba40284025', 'deuxVarGradient', [(0, 'θ = 0° · pente 2'), (60, 'θ = 60° · pente 1'), (90, 'θ = 90° · pente 0'), (180, 'θ = 180° · pente −2')]),
        ('sup:math:bf396cef23', 'denombCombinaisons', [(0, 'p = 0 · 1 liste ÷ 0! = 1 partie'), (2, 'p = 2 · 12 listes ÷ 2! = 6 parties'), (3, 'p = 3 · 24 listes ÷ 3! = 4 parties'), (4, 'p = 4 · 24 listes ÷ 4! = 1 partie')]),
        ('sup:math:85d764ce3f', 'probaFiniBinomiale', [(2, 'p = 0,1 · espérance 1 · écart-type 0,95'), (6, 'p = 0,3 · espérance 3 · écart-type 1,45'), (10, 'p = 0,5 · espérance 5 · écart-type 1,58'), (20, 'p = 1 · espérance 10 · écart-type 0')]),
        ('spe:math:8bfa7fbea6', 'compLinStable', [(45, '45° · D n’est pas stable'), (0, '0° · D est stable, le zéro apparaît'), (135, '135° · D est stable, le zéro apparaît'), (90, '90° · D n’est pas stable')]),
        ('spe:math:43c7cc7ad9', 'reducParam', [(10, 't = 1 · diagonalisable sur ℝ'), (5, 't = 0 · non diagonalisable, même sur ℂ'), (2, 't = −0,64 · diagonalisable sur ℂ, pas sur ℝ'), (8, 't = 0,36 · diagonalisable sur ℝ')]),
        ('spe:math:bc3b3d3236', 'normesPuissance', [(1, 'n = 1 · ‖f‖∞ = 1 · ‖f‖₁ = 0,5'), (4, 'n = 4 · ‖f‖∞ = 1 · ‖f‖₁ = 0,2'), (9, 'n = 9 · ‖f‖∞ = 1 · ‖f‖₁ = 0,1'), (24, 'n = 24 · ‖f‖∞ = 1 · ‖f‖₁ = 0,04')]),
        ('spe:math:defce0f0b9', 'intervRiemann', [(1, 'α = 0,5 · converge en 0, diverge en +∞'), (3, 'α = 1 · diverge en 0 et en +∞'), (4, 'α = 1,2 · converge en +∞, diverge en 0'), (6, 'α = 2 · converge en +∞, diverge en 0')]),
        ('spe:math:2ec599c791', 'vectVitesse', [(0, 't = 0 · vitesse 3'), (8, 't = 2π/3 · vitesse 1,73, point double'), (12, 't = π · vitesse 1'), (16, 't = 4π/3 · vitesse 1,73, point double')]),
        ('spe:math:d47ace55b2', 'ssfBosses', [(0, 'n = 1 · max de gₙ : 0,25 · max de fₙ : 0,25'), (4, 'n = 6 · max de gₙ : 0,34 · max de fₙ : 0,057'), (6, 'n = 15 · max de gₙ : 0,36 · max de fₙ : 0,024'), (9, 'n = 60 · max de gₙ : 0,36 · max de fₙ : 0,006')]),
        ('spe:math:8b5a5f505f', 'sentDisque', [(0, '1 terme · écart 0,390 en 0,8 et 0,6 en 1,2'), (1, '2 termes · écart 0,250 en 0,8 et 0,8 en 1,2'), (4, '5 termes · écart 0,065 en 0,8 et 2,5 en 1,2'), (12, '13 termes · écart 0,002 en 0,8 et 46,9 en 1,2')]),
        ('spe:math:c28de6ce1e', 'euclidienSpectral', [(0, '0° · ⟨u(x), x⟩ = 2'), (30, '30° · ⟨u(x), x⟩ ≈ 2,87'), (45, '45° · vecteur propre : u(x) = 3x'), (135, '135° · vecteur propre : u(x) = x')]),
        ('spe:math:db2bd44ee8', 'ipGamma', [(0, 'x = 0,25 · Γ(x) = 3,63 · dépasse φ'), (3, 'x = 1 · Γ(x) = 1,00 · sous φ'), (6, 'x = 2,5 · Γ(x) = 1,33 · sous φ'), (9, 'x = 4 · Γ(x) = 6,00 · dépasse φ')]),
        ('spe:math:1078234936', 'probaLimites', [(0, 'n = 1 · écart-type de la moyenne : 1'), (2, 'n = 4 · écart-type de la moyenne : 0,5'), (5, 'n = 25 · écart-type de la moyenne : 0,2'), (7, 'n = 100 · écart-type de la moyenne : 0,1')]),
        ('spe:math:acac03c765', 'eqDiffSpectre', [(-2, 'λ₂ = −2 · toutes les solutions tendent vers 0'), (-0.5, 'λ₂ = −0,5 · toutes les solutions tendent vers 0'), (0, 'λ₂ = 0 · toutes les solutions sont bornées'), (0.5, 'λ₂ = 0,5 · des solutions partent à l’infini')]),
        ('spe:math:d3c55fefaf', 'calcDiffHessienne', [(-2, 'r = −2 · λ = −3 et −1 : maximum local strict'), (0, 'r = 0 · λ = −1 et 1 : point-col'), (1, 'r = 1 · λ = 0 et 2 : on ne conclut pas'), (2, 'r = 2 · λ = 1 et 3 : minimum local strict')]),
    ]
    for chapter_id, lab, expected in MOVES:
        page, problems = course(site, key=f'psi:{chapter_id}')
        moves = [slide(page, lab, n) for n, _ in expected]
        says = [m['says'] for m in moves]
        check(f'{lab}: the figure gives the right values', says == [s for _, s in expected] and not any(m['broken'] for m in moves), says)
        check(f'{lab}: each position has its own drawing', len({m['drawn'] for m in moves}) == len(moves))
        check(f'{lab}: no errors', not problems, '; '.join(problems[:3]))
        page.context.close()

    # ---- Every chapter on every screen size ---------------------------------------------------------------
    for chapter_key, path in courses:
        name = Path(path).stem
        for viewport in ('wide', 'desktop', 'tablet', 'phone'):
            page, problems = course(site, viewport, chapter_key)
            for key in ('course', 'summary', 'easy', 'advanced'):
                click(page, f'.co-step[data-course-part={key}]', 450)
                page.evaluate("document.querySelectorAll('.co details').forEach(d => { d.open = true; })")
                page.wait_for_timeout(150)
                fit = page.evaluate(FIT)
                check(f'{name}, {viewport} {key}: formulas typeset, nothing cut', fit['over'] <= 0 and fit['formulas'] > 10 and not fit['errors'] and not fit['raw'] and not fit['cut'], fit)
            small = page.evaluate("[...document.querySelectorAll('.co button, .co summary')].filter(b => b.offsetWidth).filter(b => b.getBoundingClientRect().height < (36)).map(b => b.innerText)")
            check(f'{name}, {viewport}: buttons are big enough to tap', not small, small)
            check(f'{name}, {viewport}: no errors', not problems, '; '.join(problems[:3]))
            page.context.close()

failed = [r for r in results if not r[1]]
for name, ok, detail in results:
    print(('ok  ' if ok else 'FAIL') + ' ' + name + (f'  [{detail}]' if detail and not ok else ''))
print(f'{len(results) - len(failed)}/{len(results)} checks passed')
sys.exit(1 if failed else 0)

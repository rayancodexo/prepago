"""Online smoke test. Only Pyodide may leave localhost. Run python tests/qa/python_tutor.py."""
import json
from pathlib import Path
from qa import Site, goto_page, DIST

chapter = json.loads((Path(DIST) / 'cours/informatique/listes.json').read_text(encoding='utf-8'))

with Site() as site:
    for viewport, track in [('desktop', 'MP'), ('phone', 'PSI')]:
        page, errors = site.workspace(viewport, filiere=track)
        downloads = []

        def allow_runtime(route):
            downloads.append(route.request.url)
            route.continue_()

        page.context.route('https://cdn.jsdelivr.net/pyodide/**', allow_runtime)
        goto_page(page, 'subjects')
        page.locator('.in-subject-open[aria-label="Ouvrir Informatique"]').first.click()
        page.locator('[data-course-open*="9231f953c1"]').first.click()
        page.wait_for_selector('.py-box')
        assert not downloads
        assert page.locator('.py-main').bounding_box()['width'] > 320
        assert page.locator('.co-toc').is_visible() == (viewport == 'desktop')

        def click(label):
            page.get_by_role('button', name=label, exact=True).first.click()

        def output(message, timeout=10000):
            page.locator('.py-box pre[role]').first.filter(has_text=message).wait_for(timeout=timeout)

        click('Exécuter')
        output('12', 95000)
        assert downloads
        for level in ['parts', 'easy', 'medium', 'hard', 'cnc']:
            click(dict(parts='Cours', easy='Facile', medium='Moyen', hard='Difficile', cnc='CNC')[level])
            for j, entry in enumerate(chapter[level]):
                if viewport == 'phone':
                    page.locator('.py-select').select_option(str(j))
                else:
                    page.locator('.co-toc button').nth(j).click()
                assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
                if level == 'parts':
                    click('Exécuter')
                    page.locator('.py-box pre.py-good').first.wait_for()
                    for field, question in zip(page.locator('fieldset').all(), entry['quiz']):
                        for i in range(3):
                            field.locator('button').nth(i).click()
                            assert field.locator('p.py-good').count() == (i == question['correct'])
                task = entry.get('practice', entry)
                box = page.locator('.py-box').last
                box.locator('textarea').fill(f"def {task['fn']}(*args):\n    return None")
                click('Vérifier')
                box.locator('pre[role]').filter(has_text='Résultat obtenu').wait_for()
                click('Voir la correction')
                box.locator('textarea').fill(box.locator('details pre').text_content())
                click('Vérifier')
                box.locator('pre[role]').filter(has_text='Bravo').wait_for()
        click('Facile')
        page.reload()
        code = page.locator('.py-box textarea').first
        assert code.input_value() == chapter['easy'][0]['solution']
        code.fill('if True')
        click('Exécuter')
        output('SyntaxError', 95000)
        code.fill('while True:\n    pass')
        click('Exécuter')
        click('Indice')
        assert page.locator('.py-help p').is_visible()
        output('5 secondes')
        assert not errors, errors
        print(viewport, 'passed')
        page.context.close()

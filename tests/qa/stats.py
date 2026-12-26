from qa import Site
with Site() as site:
    for admin,error in [(True,False),(True,True),(False,False)]:
        p,issues=site.workspace('desktop',admin=admin,statsError=error)
        if not admin:
            assert not p.locator('[data-admin-open]').count()
            p.evaluate('PrepagoAdmin.open()')
            assert not p.locator('.prepago-admin[open]').count()
            p.context.close()
            continue
        p.click('#mainNav [data-admin-open]')
        p.click('[data-admin-tab="stats"]')
        if error:
            p.get_by_text('Statistiques indisponibles',exact=False).wait_for()
        else:
            p.wait_for_selector('#stats .kpis')
            assert p.locator('#stats .kpis strong').nth(7).inner_text().strip()=='50 %'
            assert not p.locator('#stats img').count()
            for width in [320,360,375,390,412,430,768,1024,1280,1440,1920]:
                p.set_viewport_size({'width':width,'height':800})
                assert max(p.evaluate('''()=>['html','.prepago-admin','#stats'].map(s=>{const x=document.querySelector(s);return x.scrollWidth-x.clientWidth})''')) <= 0, width
            for n in ['1','7','90','all','custom']:
                p.select_option('#stats select',n)
                p.wait_for_selector('#stats .kpis')
            with p.expect_download() as download:
                p.click('#stats button[type=button]')
            assert 'Inscriptions' in download.value.path().read_text()
            p.fill('#stats input:last-of-type >> nth=1','2026-01-01')
            p.get_by_text('Vérifie les dates',exact=False).wait_for()
        p.click('[data-admin-close]')
        assert not p.locator('#stats').count()
        assert not issues,issues
        p.context.close()

"""python3 /tmp/w/check.py <slug> [--no-shots]   Opens the chapter in the real app and lists what is wrong."""
import sys,json,re,os,shutil
from pathlib import Path
slug=sys.argv[1];shots='--no-shots' not in sys.argv
folder,key=json.load(open('/tmp/w/chapters.json'))[slug]
REPO=Path('/home/user/prepago');SRC=REPO/'dist';T=Path('/tmp/w/build')/slug
shutil.rmtree(T,ignore_errors=True);T.mkdir(parents=True)
for x in SRC.iterdir():
    if x.name!='course.js': (T/x.name).symlink_to(x)
F=Path('/tmp/w/frag');bad=[]
js=(SRC/'course.js').read_text();lab='';meta={}
if (F/f'{slug}.js').exists(): lab=(F/f'{slug}.js').read_text().rstrip().rstrip(',')+',\n'
else: bad.append('missing /tmp/w/frag/%s.js'%slug)
if (F/f'{slug}.json').exists(): meta=json.load(open(F/f'{slug}.json'))
else: bad.append('missing /tmp/w/frag/%s.json'%slug)
js=re.sub(r"\n    '%s'[^\n]*"%re.escape(key),'',js)
js=js.replace('const COURSES = {',"const COURSES = {\n '%s': { file: '/cours/%s/%s.html?v=1', extra: 'fiche et 8 exos corrigés' },"%(key,folder,slug),1)
js=js.replace('  const LABS = {','  const LABS = {\n'+lab,1)
(T/'course.js').write_text(js)
os.environ.update(PREPAGO_DIST=str(T),PLAYWRIGHT_BROWSERS_PATH='/tmp/w/pw',PYTHONDONTWRITEBYTECODE='1')
sys.dont_write_bytecode=True
sys.path.insert(0,str(REPO/'tests/qa'))
import qa
from qa import Site,goto_page
qa.VIEWPORTS['wide']={'width':1440,'height':900}
body=(SRC/'cours'/folder/f'{slug}.html').read_text()
if re.findall(r'data-course-panel="(\w+)"',body)!=['course','summary','easy','advanced']: bad.append('panels must be course, summary, easy, advanced')
if re.search(r'<(script|style|iframe|link)\b|\son\w+=',body): bad.append('no script/style/handler allowed')
n=body.count('class="co-exo"')
if n!=8 or body.count('<summary>Indice')!=n or body.count('<summary>Correction')!=n: bad.append(f'8 exercises, each with Indice and Correction (found {n})')
from bs4 import BeautifulSoup
s=BeautifulSoup(body,'html.parser')
c=s.select_one('[data-course-panel=course]')
if not c.select('[data-course-lead]'): bad.append('no lead')
me=[x for x in c.select('section') if x.get('data-title')=='La méthode']
if len(me)!=1 or not me[0].div.select('ol'): bad.append('one last section data-title="La méthode" with an <ol>')
tr=s.select_one('.co-traps')
if tr:
    t=tr.decode_contents().split('</b>',1)[1].strip()
    L=[x for x in re.split(r'(?<=\.)\s+(?=[A-ZÀ-Ý«]|\\\()',t) if x]
    if len(L)!=3: bad.append(f'co-traps must split in exactly 3 sentences, got {len(L)}: {L}')
else: bad.append('no .co-traps')
rows=len(s.select('.co-rows>div'))
if not 8<=rows<=16: bad.append(f'{rows} rows in the fiche, want 8 to 16')
svgs=c.select('svg');fig=meta.get('fig',[])
for i in fig:
    if i>=len(svgs) or svgs[i].get('data-plot'): bad.append(f'fig {i} is not a static svg of the course (static: {[j for j,x in enumerate(svgs) if not x.get("data-plot")]})')
if not fig: bad.append('meta.fig missing')
for x in ('theme','short','lab','moves'):
    if not meta.get(x): bad.append('meta.%s missing'%x)
FIT=r'''() => { const root=document.querySelector('.co'),shown=e=>e.getClientRects().length>0;
 const R=[...root.querySelectorAll('.katex-display, .co-formula, .co-scroll')].filter(shown);
 return {over:document.documentElement.scrollWidth-document.documentElement.clientWidth,errors:[...root.querySelectorAll('.katex-error')].map(e=>e.title.slice(0,150)),
 raw:(/\\[()[\]a-z].{0,60}/.exec(root.innerText.replace(/^.*import [\s\S]*?(plt\.show\(\)|\n\n)/m,''))||[null])[0],
 cut:R.filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.innerText.replace(/\s+/g,' ').slice(0,70)),
 wide:[...root.querySelectorAll('.co-body p>span>.katex,.co-body li>span>.katex,.co-body p .katex,.co-body li .katex')].filter(shown).filter(e=>!e.closest('.katex-display')&&e.getBoundingClientRect().right>document.documentElement.clientWidth+1).map(e=>e.textContent.slice(0,60)),
 text:[...root.querySelectorAll('.co-body svg text')].filter(shown).filter(t=>{const v=t.ownerSVGElement.getBoundingClientRect(),b=t.getBoundingClientRect();return b.left<v.left-2||b.right>v.right+2||b.top<v.top-2||b.bottom>v.bottom+2}).map(t=>t.textContent.slice(0,40))} }'''
O=Path('/tmp/w/shots')/slug;shutil.rmtree(O,ignore_errors=True);O.mkdir(parents=True)
with Site() as site:
    for vp in ('wide','phone'):
        page,problems=site.workspace(vp,filiere='MP')
        goto_page(page,'subjects')
        page.locator('.in-subject-open[aria-label="Ouvrir %s"]'%('Mathématiques' if folder=='maths' else 'Physique')).locator('visible=true').first.click();page.wait_for_timeout(300)
        if ':spe:' in key: page.locator('.in-year[data-learning-level=spe]').locator('visible=true').first.click();page.wait_for_timeout(300)
        page.locator(f'[data-course-open="c-curr-{key}"]').locator('visible=true').first.click();page.wait_for_timeout(1200)
        for part in ('course','summary','easy','advanced'):
            page.locator(f'.co-step[data-course-part={part}]').first.click();page.wait_for_timeout(300)
            page.evaluate("document.querySelectorAll('.co-body details').forEach(d=>d.open=true)");page.wait_for_timeout(200)
            r=page.evaluate(FIT)
            for k,v in r.items():
                if v and not(k=='over' and v<=0): bad.append(f'{vp}/{part}/{k}: {v}')
            if part=='course' and vp=='wide' and meta.get('moves'):
                for v,want in meta['moves']:
                    g=page.evaluate("""([l,v])=>{const b=document.querySelector(`.co-lab[data-lab=${l}]`);if(!b)return{says:'NO LAB'};const s=b.querySelector('input');s.value=v;s.dispatchEvent(new Event('input',{bubbles:true}));const d=[...b.querySelectorAll('svg')].map(x=>x.innerHTML).join('');return{says:b.querySelector('output').textContent.replace(/\\s/g,' '),broken:/NaN|undefined|Infinity/.test(d)}}""",[meta['lab'],v])
                    if g['says']!=want or g.get('broken'): bad.append(f'lab {v}: says "{g["says"]}", expected "{want}", broken={g.get("broken")}')
            if shots:
                if part=='course':
                    if vp=='wide':
                        for i,f in enumerate(page.locator('.co-body .co-fig').all()):
                            if f.is_visible(): f.screenshot(path=str(O/f'fig-{i}.png'))
                    else: page.locator('.co-body section').nth(0).screenshot(path=str(O/'phone-section0.png'))
        if problems: bad.append(f'{vp}: {problems[:4]}')
        page.context.close()
print(slug,'OK' if not bad else 'PROBLEMS');[print(' -',b) for b in bad]
print('sections',len(c.select('section')),'static svg',len(svgs)-len(c.select('[data-plot]')),'rows',rows,'size',len(body),'figures in',O)
shutil.rmtree(T,ignore_errors=True)

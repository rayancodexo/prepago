"""Makes the printable one-page fiche of every chapter: dist/cours/fiches/Prepago-fiche-<chapter>.pdf
It reads the chapters in dist/cours, so run it again after a correction. A new chapter needs a line in FIG.
Needs: pip install qrcode beautifulsoup4 pypdf playwright, and Google Chrome.
Run: python3 tools/fiches.py"""
import re,os,qrcode
from pathlib import Path
from bs4 import BeautifulSoup
from playwright.sync_api import sync_playwright
D=str(Path(__file__).resolve().parent.parent/'dist')
OUT=D+'/cours/fiches'
cat=open(D+'/cpge-catalog.js').read()
folder=lambda key:'maths' if ':math:' in key else 'physique'
names=dict(re.findall(r'"key":"((?:psi|mp):s\w+:(?:physics|math):\w+)","name":"([^"]+)"',cat))
# (chapter, file) for every course; a chapter in parts has several files, and PCSI/MPSI or PSI/MP can share one
used=[(k,f) for k,rest in re.findall(r"'((?:psi|mp):\w+:(?:physics|math):\w+)': \{ ([^\n]*)",open(D+'/course.js').read()) for f in re.findall(r"'/cours/(?:physique|maths)/([\w-]+)\.html",rest)]
co=list({f:(k,f) for k,f in reversed(used)}.values())[::-1]
FIG={'regime-transitoire':[1,3],'mouvement-point':[0,1],'lois-newton':[1,0],'energie-mecanique':[2],'particules-chargees':[0],'oscillateur-mecanique':[0],'moment-cinetique':[3,2],'forces-centrales':[0,3],'referentiel-non-galileen':[0],'systeme-points':[0],'mecanique-solide':[0,2],'descriptions-systeme-equilibre':[3,4],'statique-fluides':[0,3],'premier-principe':[0,3],'deuxieme-principe':[2],'changement-phase':[1,4],'machines-thermiques':[(0,1),5],'fluides-ecoulement':[0],'cinematique-fluides':[0,3],'dynamique-fluides':[0,3],'bilans-fluides':[1,4],'stabilite-systeme-lineaire':[(7,),4],'oscillateurs':[1,5],'electronique-numerique':[0,1],'modulation-amplitude':[6,10],'conduction-thermique':[3,4],'diffusion-particules':[0,3],'transport-charge':[1,6],'condensateur':[1,2],'equations-maxwell':[2,4],'forces-laplace':[1,3],'induction':[2,6],'milieux-ferromagnetiques':[2,4],'conversion-statique':[0,2],'conversion-electromecanique':[1,7],'conversion-electronique':[1,6],'propagation-non-dispersive':[2,6],'ondes-sonores':[1,6],'ondes-em-vide':[0,2],'propagation-dispersive':[1,3],'interferences':[2,4],'reseau-plan':[0,6],'mesures-incertitudes':[6,8],'lois-generales-arqs':[1,5],'circuits-lineaires':[4,13],'sinusoidal-force':[2,5],'filtrage-lineaire':[4,11],'amplificateur-lineaire-integre':[12,13],'optique-geometrique':[2,4],'images-gauss':[4,7],'dispositifs-optiques':[4,7],'physique-quantique':[4,5],'champ-electrostatique':[5,6],'dipole-electrostatique':[1,4],'champ-magnetostatique':[1,3],'dipole-magnetique':[4,5],'ensembles-logique':[1,4],'complexes':[2,6],'calcul-algebrique':[3,4],'entiers-rationnels':[1,6],'nombres-reels':[1,3],'suites-numeriques':[3,4],'limites-continuite':[7,8],'derivation':[4,6],'fonctions-usuelles':[3,6],'primitives-equations-differentielles':[4,5],'calcul-matriciel':[0,7],'polynomes-fractions':[5,8],'developpements-limites':[3,4],'espaces-vectoriels':[0,5],'matrices-determinants':[1,2],'espaces-prehilbertiens':[1,3],'integration-segment':[1,6],'series-numeriques':[1,4],'fonctions-deux-variables':[1,4],'denombrement':[1,2],'probabilites-univers-fini':[2,3],'complements-algebre-lineaire':[1,7],'reduction':[0,6],'espaces-normes':[0],'integration-intervalle':[1,3],'fonctions-vectorielles':[1],'suites-series-fonctions':[3,1],'series-entieres':[0,5],'endomorphismes-euclidiens':[2,3],'integrales-parametre':[0,1],'probabilites':[2,3],'equations-differentielles-lineaires':[0,2],'calcul-differentiel':[0]}
# MP and MPSI
FIG.update({'adjoint-isometries':[4, 6],'arithmetique-entiers':[3, 4],'convergence-uniforme':[1],'derivation-integration-vectorielles':[2, 3],'differentielle-optimisation':[3, 7],'energie-electromagnetique':[4, 5],'equation-schrodinger':[2, 5],'etats-non-stationnaires':[2],'familles-sommables':[1, 2],'filtrage-signal-periodique':[0, 1],'groupe-symetrique-determinants':[0, 9],'groupes-anneaux':[1, 6],'interferences-michelson':[3, 4],'lois-locales-statique':[0, 7],'marche-puits-potentiel':[1, 6],'matrices-applications-lineaires':[1, 4],'mecanique-solide-contact':[3, 7],'modele-scalaire-lumiere':[1, 3],'particule-libre':[1, 5],'polynomes-arithmetique':[7, 11],'propagation-electromagnetique':[0, 3],'rayonnement-dipolaire':[2, 5],'rayonnement-thermique':[1, 7],'reduction-endomorphismes':[5, 6],'reflexion-conducteur-parfait':[2, 3],'relations-binaires':[1, 6],'series-vecteurs':[1, 4],'sous-espaces-affines':[1, 6],'spectre-signal-periodique':[1, 4],'structures-algebriques':[2, 7],'systemes-differentiels-lineaires':[1, 2],'thermodynamique-statistique':[1, 2],'topologie-espaces-normes':[0, 3]})
CAP={'machines-thermiques':['Moteur','Frigo ou pompe à chaleur'],'stabilite-systeme-lineaire':['Montage inverseur']}
TH={}
for f in 'regime-transitoire stabilite-systeme-lineaire oscillateurs electronique-numerique modulation-amplitude'.split(): TH[f]='Électronique'
for f in 'descriptions-systeme-equilibre statique-fluides premier-principe deuxieme-principe changement-phase machines-thermiques conduction-thermique diffusion-particules'.split(): TH[f]='Thermodynamique'
for f in 'fluides-ecoulement cinematique-fluides dynamique-fluides bilans-fluides'.split(): TH[f]='Mécanique des fluides'
for f in 'transport-charge condensateur equations-maxwell forces-laplace induction milieux-ferromagnetiques'.split(): TH[f]='Électromagnétisme'
for f in 'conversion-statique conversion-electromecanique conversion-electronique'.split(): TH[f]='Conversion de puissance'
for f in 'propagation-non-dispersive ondes-sonores ondes-em-vide propagation-dispersive'.split(): TH[f]='Physique des ondes'
for f in 'interferences reseau-plan'.split(): TH[f]='Optique'
for f in 'mesures-incertitudes'.split(): TH[f]='Formation expérimentale'
for f in 'lois-generales-arqs circuits-lineaires sinusoidal-force filtrage-lineaire amplificateur-lineaire-integre'.split(): TH[f]='Électronique'
for f in 'optique-geometrique images-gauss dispositifs-optiques'.split(): TH[f]='Optique'
for f in 'physique-quantique'.split(): TH[f]='Physique quantique'
for f in 'champ-electrostatique dipole-electrostatique champ-magnetostatique dipole-magnetique'.split(): TH[f]='Électromagnétisme'
for f in 'ensembles-logique complexes calcul-algebrique entiers-rationnels calcul-matriciel polynomes-fractions espaces-vectoriels matrices-determinants complements-algebre-lineaire reduction'.split(): TH[f]='Algèbre'
for f in 'nombres-reels suites-numeriques limites-continuite derivation fonctions-usuelles primitives-equations-differentielles developpements-limites integration-segment series-numeriques fonctions-deux-variables espaces-normes integration-intervalle fonctions-vectorielles suites-series-fonctions series-entieres integrales-parametre equations-differentielles-lineaires calcul-differentiel'.split(): TH[f]='Analyse'
for f in 'espaces-prehilbertiens endomorphismes-euclidiens'.split(): TH[f]='Géométrie'
for f in 'denombrement probabilites-univers-fini probabilites'.split(): TH[f]='Probabilités'
SHORT={'lois-newton':'Lois de Newton','mouvement-point':"Mouvement d’un point",'energie-mecanique':'Puissance, travail et énergie mécanique','oscillateur-mecanique':'Oscillateur mécanique','moment-cinetique':'Moment cinétique','forces-centrales':'Forces centrales','referentiel-non-galileen':'Référentiel non galiléen','systeme-points':'Système de points','descriptions-systeme-equilibre':'Descriptions microscopique et macroscopique','statique-fluides':'Statique des fluides','premier-principe':'Premier principe','deuxieme-principe':'Deuxième principe','changement-phase':'Changement de phase','machines-thermiques':'Machines thermiques','particules-chargees':'Particules chargées','fluides-ecoulement':'Fluides en écoulement','bilans-fluides':'Bilans sur les fluides','stabilite-systeme-lineaire':'Stabilité et réponse d’un système linéaire','modulation-amplitude':'Modulation et démodulation d’amplitude','conversion-statique':'Conversion statique : le transformateur','propagation-non-dispersive':'Propagation non dispersive','ondes-sonores':'Ondes sonores','ondes-em-vide':'Ondes EM dans le vide','propagation-dispersive':'Propagation dispersive','interferences':'Interférences à deux ondes','lois-generales-arqs':'Lois générales dans l’ARQS','circuits-lineaires':'Éléments de circuits linéaires','images-gauss':'Images et conditions de Gauss','dispositifs-optiques':'Dispositifs optiques','physique-quantique':'Physique quantique','ensembles-logique':'Ensembles et logique','complexes':'Nombres complexes','calcul-algebrique':'Calcul algébrique','entiers-rationnels':'Entiers et rationnels','limites-continuite':'Limites et continuité','derivation':'Dérivation','fonctions-usuelles':'Fonctions usuelles et convexes','primitives-equations-differentielles':'Primitives et équations différentielles','calcul-matriciel':'Calcul matriciel et systèmes','polynomes-fractions':'Polynômes et fractions','developpements-limites':'Développements limités','espaces-vectoriels':'Espaces vectoriels','integration-segment':'Intégration sur un segment','probabilites-univers-fini':'Probabilités, univers fini','complements-algebre-lineaire':'Compléments d’algèbre linéaire','reduction':'Réduction','espaces-normes':'Espaces normés','integration-intervalle':'Intégration sur un intervalle','fonctions-vectorielles':'Fonctions vectorielles et arcs','suites-series-fonctions':'Suites et séries de fonctions','endomorphismes-euclidiens':'Endomorphismes d’un espace euclidien','integrales-parametre':'Intégrales à paramètre','equations-differentielles-lineaires':'Équations différentielles'}
TH.update({'adjoint-isometries':'Géométrie','arithmetique-entiers':'Algèbre','convergence-uniforme':'Analyse','derivation-integration-vectorielles':'Analyse','differentielle-optimisation':'Analyse','energie-electromagnetique':'Électromagnétisme','equation-schrodinger':'Physique quantique','etats-non-stationnaires':'Physique quantique','familles-sommables':'Analyse','filtrage-signal-periodique':'Électronique','groupe-symetrique-determinants':'Algèbre','groupes-anneaux':'Algèbre','interferences-michelson':'Optique','lois-locales-statique':'Électromagnétisme','marche-puits-potentiel':'Physique quantique','matrices-applications-lineaires':'Algèbre','mecanique-solide-contact':'Mécanique','modele-scalaire-lumiere':'Optique','particule-libre':'Physique quantique','polynomes-arithmetique':'Algèbre','propagation-electromagnetique':'Physique des ondes','rayonnement-dipolaire':'Physique des ondes','rayonnement-thermique':'Thermodynamique','reduction-endomorphismes':'Algèbre','reflexion-conducteur-parfait':'Physique des ondes','relations-binaires':'Algèbre','series-vecteurs':'Analyse','sous-espaces-affines':'Algèbre','spectre-signal-periodique':'Électronique','structures-algebriques':'Algèbre','systemes-differentiels-lineaires':'Analyse','thermodynamique-statistique':'Thermodynamique','topologie-espaces-normes':'Analyse'})
SHORT.update({'adjoint-isometries':'Endomorphismes d’un espace euclidien','arithmetique-entiers':'Arithmétique des entiers','convergence-uniforme':'Suites et séries de fonctions','derivation-integration-vectorielles':'Fonctions vectorielles','differentielle-optimisation':'Calcul différentiel et optimisation','energie-electromagnetique':'Énergie du champ électromagnétique','equation-schrodinger':'Équation de Schrödinger','etats-non-stationnaires':'États non stationnaires d’une particule','familles-sommables':'Familles sommables','filtrage-signal-periodique':'Effet d’un filtre sur un signal périodique','groupe-symetrique-determinants':'Groupe symétrique et déterminants','groupes-anneaux':'Structures algébriques usuelles','interferences-michelson':'Interférences et interféromètre de Michelson','lois-locales-statique':'Lois locales en régime statique','marche-puits-potentiel':'Marche, barrière et puits de potentiel','matrices-applications-lineaires':'Matrices et applications linéaires','mecanique-solide-contact':'Mécanique du solide, frottement solide','modele-scalaire-lumiere':'Modèle scalaire des ondes lumineuses','particule-libre':'Particule quantique libre','polynomes-arithmetique':'Polynômes et fractions rationnelles','propagation-electromagnetique':'Propagation du champ électromagnétique','rayonnement-dipolaire':'Rayonnement dipolaire','rayonnement-thermique':'Rayonnement thermique','reduction-endomorphismes':'Réduction des endomorphismes','reflexion-conducteur-parfait':'Réflexion sur un conducteur parfait','relations-binaires':'Relations d’équivalence et d’ordre','series-vecteurs':'Séries de vecteurs, exponentielle de matrice','sous-espaces-affines':'Sous-espaces affines','spectre-signal-periodique':'Spectre d’un signal périodique','structures-algebriques':'Groupes, anneaux et corps','systemes-differentiels-lineaires':'Équations différentielles linéaires','thermodynamique-statistique':'Thermodynamique statistique','topologie-espaces-normes':'Topologie des espaces normés'})
q=qrcode.QRCode(border=0,error_correction=qrcode.constants.ERROR_CORRECT_M);q.add_data('https://prepago.site');q.make()
m=q.get_matrix();QR=f'<svg class=qr viewBox="0 0 {len(m)} {len(m)}" shape-rendering=crispEdges><path d="'+''.join(f'M{x} {y}h1v1h-1z' for y,r in enumerate(m) for x,c in enumerate(r) if c)+'"/></svg>'
CSS=open(D+'/course.css').read()
fonts=''.join(f"@font-face{{font-family:Manrope;font-weight:{w};src:url(fonts/manrope-latin-{w}-normal.woff2)}}" for w in (400,500,600,700,800))
STYLE=fonts+'''
@page{size:A4;margin:0}*{box-sizing:border-box}html,body{margin:0;-webkit-print-color-adjust:exact;print-color-adjust:exact}
:root{--tone:#6B3FBB;--tone-bg:#F3EBFF;--ag-text:#121E35;--ag-font:Manrope,Arial;--fs:10.5pt}
.maths{--tone:#2451C6;--tone-bg:#E9EEFF}
.pg{width:210mm;height:297mm;padding:10mm 11mm 9mm;display:flex;flex-direction:column;font:500 var(--fs)/1.38 Manrope,Arial;color:#121E35;background:#fff;overflow:hidden}
.top{display:flex;justify-content:space-between;align-items:center;font-weight:700;font-size:10pt}
.br{display:flex;align-items:center;gap:2mm;font-weight:800;font-size:14pt;letter-spacing:-.02em}.br img{height:8mm}
.top>span{color:var(--tone)}
h1{font:800 23pt/1.12 Manrope;letter-spacing:-.025em;margin:3.5mm 0 4mm;padding-bottom:3.5mm;border-bottom:.6mm solid #121E35;text-wrap:balance}
.bd{flex:1;min-height:0;display:grid;grid-template-columns:113mm 1fr;gap:6.5mm}
.l,.r{min-height:0;min-width:0;display:flex;flex-direction:column}
.l{justify-content:stretch}.row{flex:1 0 auto;display:grid;grid-template-columns:39mm minmax(0,1fr);gap:4mm;align-items:center;padding:.9mm 0;border-bottom:.2mm solid #C3CDDC}
.row:first-child{border-top:0}.row>div:first-child>b{display:block;font-weight:700;line-height:1.25}.row small{display:block;font-size:.85em;color:#46536A;line-height:1.3}
.f{white-space:normal}.f .katex{font-size:1.1em}
.r{justify-content:space-between;gap:3mm}
.r h2{font:800 1.14em/1.2 Manrope;margin:0 0 1.4mm;color:var(--tone)}
.r ol,.r ul{margin:0;padding-left:1.35em}.r li{margin:0 0 .9mm}.r li::marker{font-weight:800;color:var(--tone)}
.tr{border:.45mm solid #9A4F06;border-radius:2.5mm;padding:2.6mm 3mm 1.8mm}.tr h2{color:#9A4F06}.tr li::marker{color:#9A4F06}
.r .katex{font-size:1.04em}
.ft{display:flex;align-items:center;gap:4mm;margin-top:4mm;padding-top:3mm;border-top:.6mm solid #121E35;font-size:10pt;line-height:1.35}.qr{width:15mm;height:15mm;flex:none}.ft b{font-weight:800;font-size:12pt}.ft div{flex:1}
.ck{margin:1.6mm 0 0;padding-top:1.6mm;border-top:.2mm solid #C3CDDC}.nt{display:none;flex:1;border:.3mm solid #8793A8;border-radius:2.5mm;padding:2mm 3mm;min-height:0}.nt h2{color:#46536A;margin:0}.pair{display:flex;gap:3mm}.pair figure{flex:1;margin:0;text-align:center;font-weight:700;font-size:.85em}
#page .co{container-type:inline-size}#page .co-body{font-size:inherit!important;line-height:inherit}#page .co-body svg{display:block;width:100%;height:auto;max-height:52mm;margin:0 auto;overflow:visible}
.figs{display:flex;flex-direction:column;gap:2.5mm}
'''
FIT='''()=>{const bad=[];document.querySelectorAll('.pg').forEach(p=>{const l=p.querySelector('.l'),r=p.querySelector('.r');let s=11.4,ok=false;const ck=p.querySelector('.ck'),nt=p.querySelector('.nt');
 const over=()=>l.scrollHeight>l.clientHeight+1||r.scrollHeight>r.clientHeight+1;
 const size=low=>{for(s=11.4;s>=low;s-=.1){p.style.setProperty('--fs',s+'pt');if(!over()){ok=true;break}if(s<10.7&&ck&&ck.style.display!='none'){ck.style.display='none';s=11.5}}};
 /* Too much for one page: first a wider left column, then one figure less, then no figure, then smaller letters. */
 const grid=p.querySelector('.bd'),figs=[...p.querySelectorAll('.figs>.co-body>*, .co-body.figs>*')].filter((x,i,all)=>all.indexOf(x)===i),wide=mm=>{grid.style.gridTemplateColumns=mm+'mm 1fr'};let how='';
 size(8.4);
 for(const [name,mm,keep,low] of [['large',121,9,8.4],['1 figure',113,1,8.4],['1 figure, large',121,1,8.4],['sans figure',113,0,8.4],['sans figure, large',121,0,8.4],['petit',117,0,7.4]]){if(ok)break;how=name;wide(mm);figs.forEach((x,i)=>{x.style.display=i<keep?'':'none'});size(low)}
 let sh=0;p.querySelectorAll('.f').forEach(f=>{let k=1;while(f.scrollWidth>f.clientWidth+1&&k>.6){k-=.03;f.style.fontSize=k+'em';sh=Math.min(sh,k-1)}if(f.scrollWidth>f.clientWidth+1)bad.push('W '+f.innerText.slice(0,30))});
 const rc=r.getBoundingClientRect();r.querySelectorAll('.katex').forEach(k=>{if(k.getBoundingClientRect().right>rc.right+1)bad.push('R '+k.textContent.slice(0,30))});
 const free=r.clientHeight-[...r.children].reduce((a,c)=>a+c.offsetHeight,0);if(free>125)nt.style.display='block';
 p.dataset.i=[p.dataset.f,how,(ck&&ck.style.display!='none')?'ck':'-',free>125?'notes':'',s.toFixed(1),ok,'shrink '+sh.toFixed(2),'free '+Math.round(r.clientHeight-[...r.children].reduce((a,c)=>a+c.offsetHeight,0))].join(' | ');bad.length&&(p.dataset.i+=' BAD '+bad.splice(0).join(';'))});
 return [...document.querySelectorAll('.pg')].map(p=>p.dataset.i+' | err '+p.querySelectorAll('.katex-error').length).join('\\n')}'''
TRAPS={'oscillateurs':['Oscillation : une égalité. Démarrage : une inégalité.','L’amplitude vient de la non-linéarité, jamais de l’équation linéaire.',r'Un oscillateur de relaxation s’arrête si \(R_1&gt;R_2\).']}
def inner(e): return e.decode_contents().strip()
pages=[];meta=[]
for n,(k,f) in enumerate(co,1):
    s=BeautifulSoup(open(f'{D}/cours/{folder(k)}/{f}.html').read(),'html.parser')
    c=s.select_one('[data-course-panel=course]');su=s.select_one('[data-course-panel=summary]')
    rows=''
    for r in su.select('.co-rows>div'):
        t=r.select_one('b');sm=r.select_one('small');rows+=f'<div class=row><div><b>{inner(t)}</b>'+(f'<small>{inner(sm)}</small>' if sm else '')+f'</div><div class=f>{inner(r.select_one(".co-formula>span"))}</div></div>'
    tr=su.select_one('.co-traps');tr.b.extract();t=inner(tr)
    L=TRAPS.get(f) or [x.strip() for x in re.split(r'(?<=\.)\s+(?=[A-ZÀ-Ý«]|\\\()',t)]
    if len(L)!=3: print('TRAPS',f,len(L),L)
    me=[x for x in c.select('section') if x['data-title']=='La méthode'][0]
    M=''
    for o in me.div.select('ol'):
        h=o.find_previous_sibling(['h3','h2']);M+=(f'<h2 style="font-size:1em;margin-top:1mm">{inner(h)}</h2>' if h.name=='h3' else '')+str(o)
    M=M.replace('Écoulement parfait. Le prochain chapitre te donne Bernoulli.','Écoulement parfait : Bernoulli.')
    CK=''
    for a in me.select('aside>div'):
        t=a.b.get_text().strip()
        if t in('Le contrôle','Gain de temps','Le réflexe','Sa limite','Dans quel ordre ?','Pourquoi changer ?','Vapeur seule ou mélange ?'):
            a.b.extract();CK=f'<p class=ck><b>{t}</b> {inner(a)}</p>'.replace('?</b>','?</b>');break
    if ':' not in CK[:40] and '?</b>' not in CK: CK=CK.replace('</b>',' :</b>',1)
    sv=c.select('svg');cap=CAP.get(f)
    g=''
    for x in FIG[f]:
        if isinstance(x,tuple): g+='<div class=pair>'+''.join(f'<figure>{sv[i]}{cap[j]}</figure>' for j,i in enumerate(x))+'</div>'
        else: g+=str(sv[x])
    lv=' · '.join(y for y,q in(('PCSI','psi:sup'),('MPSI','mp:sup'),('PSI','psi:spe'),('MP','mp:spe')) if any(u.startswith(q+':') and g==f for u,g in used))
    title=SHORT.get(f,names[k]);meta.append((n,f,lv,title))
    pages.append(f'''<div class="pg {folder(k)}" data-f="{f}"><div class=top><div class=br><img src="branding/prepago-mark.png">Prepago</div><span>Fiche de {folder(k)} · {lv} · {TH.get(f,'Mécanique')}</span></div><h1>{title}</h1>
<div class=bd><div class=l>{rows}</div><div class=r><div class="co figs"><div class="co-body figs">{g}</div></div><div><h2>La méthode</h2>{M}{CK}</div><div class=tr><h2>Les 3 pièges</h2><ul>{''.join(f'<li>{x}</li>' for x in L)}</ul></div><div class=nt><h2>Mes notes</h2></div></div></div>
<div class=ft>{QR}<div><b>prepago.site</b><br>Le cours complet et 8 exos corrigés sur ce chapitre. Gratuit.</div></div></div>''')
open(D+'/_p.html','w').write(f'<!doctype html><html lang=fr><meta charset=utf8><link rel=stylesheet href="vendor/katex-0.16.47/katex.min.css"><style>{CSS}</style><style>{STYLE}</style><script src="vendor/katex-0.16.47/katex.min.js"></script><script src="vendor/katex-0.16.47/auto-render.min.js"></script><body><div id=page>{"".join(pages)}</div>')
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files']);pg=b.new_page(viewport={'width':900,'height':1200});pg.goto(f'file://{D}/_p.html');pg.evaluate("async()=>{renderMathInElement(document.body,{throwOnError:false,delimiters:[{left:'\\\\[',right:'\\\\]',display:true},{left:'\\\\(',right:'\\\\)',display:false}]});document.querySelectorAll('.pg .katex').forEach(k=>{if(k.closest('.katex-display'))return;const a=k.parentNode.nextSibling;const m=a&&a.nodeType===3&&/^\\u00a0?[.,;:)]+/.exec(a.data);if(!m)return;const w=document.createElement('span');w.style.whiteSpace='nowrap';k.parentNode.before(w);w.append(k.parentNode,m[0]);a.data=a.data.slice(m[0].length)});await document.fonts.ready;await Promise.all([...document.fonts].map(f=>f.load().catch(()=>0)))}")
    pg.wait_for_timeout(300);fits=pg.evaluate(FIT);print(fits);assert '| false |' not in fits,'a fiche is too long';data=pg.pdf(prefer_css_page_size=True,print_background=True)
os.remove(D+'/_p.html')
import io,pypdf
r=pypdf.PdfReader(io.BytesIO(data));assert len(r.pages)==len(meta),'a fiche does not fit on one page'
os.makedirs(OUT,exist_ok=True)
for page,(n,f,lv,title) in zip(r.pages,meta):
    w=pypdf.PdfWriter();w.add_page(page);w.add_metadata({'/Title':f'{title} · fiche {lv}','/Author':'Prepago'});w.compress_identical_objects();w.write(f'{OUT}/Prepago-fiche-{f}.pdf')
print(len(meta),'fiches')

// Run with an existing Playwright Core installation on NODE_PATH and local Edge. All requests are intercepted.
const {chromium} = require('playwright-core');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '../../dist');
const base = 'http://localhost';
const errors = [];

async function workspace(browser, config = {}) {
  const page = await browser.newPage({viewport:{width:1440,height:900}, reducedMotion:'reduce',serviceWorkers:'block'});
  page.setDefaultTimeout(7000);
  page.on('pageerror', error => errors.push(error.message));
  await page.addInitScript(cfg => {
    window.__QA = {mode:'active', filiere:'MP', state:{tasks:[], events:[], profileName:'QA'}, ...cfg};
    if (cfg.slow) window.__QA.waitForSessions = () => new Promise((resolve,reject) => {
      window.finishLoad = success => success ? resolve() : reject();
    });
    window.__QA.onSave = data => sessionStorage.setItem('qaSaved', JSON.stringify(data));
    if (sessionStorage.qaSaved) window.__QA.state = JSON.parse(sessionStorage.qaSaved);
    localStorage.setItem('sb-szrrrqqpmjourdbckojw-auth-token','{}');
  }, config);
  await page.route('**/*', async route => {
    const url = new URL(route.request().url());
    if (url.origin !== base) return route.abort();
    if (url.pathname.startsWith('/vendor/supabase')) return route.fulfill({path:path.join(__dirname,'supabase-stub.js')});
    if (config.slow && url.pathname.startsWith('/media/focus/')) {
      await new Promise(resolve => setTimeout(resolve, 1800));
    }
    const file = path.resolve(root, '.' + (url.pathname === '/' ? '/index.html' : decodeURIComponent(url.pathname)));
    if (!file.startsWith(root + path.sep) || !fs.existsSync(file)) return route.abort();
    return route.fulfill({path:file});
  });
  await page.goto(base + '/#dashboard');
  await page.waitForFunction(() => window.PrepagoAccount?.profile);
  return page;
}
async function run(browser) {
 await timer(browser);
 const exams = [2024,2023].map((year,i)=>({
   id:'aaaaaaaa-0000-4000-8000-00000000000'+i, filiere:'MP', subject:'Mathématiques I',
   year, published:true, archived:false, subject_path:'x.pdf',
   ...(i ? {} : {topics:['Test QA'],difficulty:'Avancé',correction_path:'c.pdf'})
 }));
 const p = await workspace(browser,{exams});
 await p.waitForSelector('.home-hero[data-focus-state=empty]');
 const click = selector => p.locator(selector).first().click();
 const go = name => p.evaluate(name=>navigate(name),name);
 await click('[data-plan-shift="7"]');
 await p.waitForFunction(()=>document.querySelector('.plan-day').dataset.planDay > todayISO());
 await go('focus');
 await p.waitForSelector('#pgStudio[data-focus-state=empty]');
 assert.equal(await p.innerText('.fsClock'),'25:00');
 await go('subjects');
 await click('.in-subject-open[aria-label="Ouvrir Mathématiques"]');
 const row = '.in-chapter[data-chapter-card="c-curr-mp:sup:math:ba54e0d7a5"]';
 async function sizes(sel) {
   for (const width of [320,390,451,480,768,1024,1080,1241,1280,1440]) {
     await p.setViewportSize({width,height:850});
     const overflow = await p.evaluate(sel => {
       const bad = [...document.querySelectorAll(sel)].filter(e=>e.offsetWidth && e.scrollWidth>e.clientWidth+1);
       return [document.documentElement.scrollWidth > innerWidth, ...bad.map(e=>e.className)];
     },sel);
     assert.deepEqual(overflow,[false],'Overflow at '+width+'px: '+overflow);
   }
 }
 await sizes('.in-chapter-main,.in-step,.in-study,.in-chapter-name,.nav-item');
 const tallest = await p.locator('.in-chapter').evaluateAll(rows=>Math.max(...rows.map(row=>row.offsetHeight)));
 assert.ok(tallest<=112,'Desktop chapter height: '+tallest);
 await p.locator(row+' .in-chapter-title').focus();
 await p.keyboard.press('Tab');
 assert.equal(await p.evaluate(()=>getComputedStyle(document.activeElement).outlineStyle),'solid');
 const before = await p.evaluate(()=>state.xp);
 await click(row+' [data-course-open]');
 await p.waitForSelector('.co-toc');
 await click('.ct-tabs [data-tab=notes]');
 await click('.ct-panel .ct-primary');
 await p.locator('.ct-panel textarea').first().fill('Test de note');
 await click('.co-end [data-learning-step=course]');
 assert.equal(await p.evaluate(()=>state.xp),before+10);
 await click('.co-step[data-course-part=summary]');
 await click('[data-recall-start]');
 for(let i=0;i<3;i++){
   await click('[data-recall-show]');
   await p.locator('.co-choice').first().press('Enter');
   assert.match(await p.innerText('.co-recall'),/Bonne réponse|À revoir/);
   await click('[data-recall-next]');
 }
 assert.match(await p.innerText('.co-recall'),/Dernier QCM.*\d\/3/);
 assert.equal(await p.evaluate(()=>state.xp),before+10);
 await click('.co-step[data-course-part=easy]');
 await p.waitForSelector('.co-exo');
 await sizes('.co-step,.ct-tabs,.ct-panel,.co-exo,.co-main,.co-exo p');
 await click('.co-exo .volt-help:visible');
 assert.ok(await p.isVisible('.co-exo .volt-feedback:visible'));
 await click('.co-step[data-course-part=advanced]');
 await click('.co-exo details summary:visible');
 await click('[data-course-close]');
 await p.waitForFunction(x=>JSON.parse(sessionStorage.qaSaved||'{}').xp===x,before+10);
 await p.reload();
 await p.waitForSelector('.home-hero[data-focus-state=empty]');
 await go('subjects');
 await click('.in-subject-open[aria-label="Ouvrir Mathématiques"]');
 assert.match(await p.innerText(row),/Dernier QCM/);
 assert.equal(await p.getAttribute(row+' [data-learning-step=course]','aria-pressed'),'true');
 await click(row+' [data-course-open]');
 await click('.ct-tabs [data-tab=notes]');
 assert.equal(await p.locator('.ct-panel textarea').first().inputValue(),'Test de note');
 await click('[data-course-close]');
 console.log('Planning, empty session, keyboard, responsive course, exercises, persisted recall, progress and notes passed');
 await go('cnc');
 await p.selectOption('[data-cnc-filter=topic]','Test QA');
 await p.selectOption('[data-cnc-filter=difficulty]','Avancé');
 assert.equal(await p.locator('.in-paper').count(),1);
 await click('[data-cnc-filter-clear]');
 await p.selectOption('[data-cnc-filter=year]','2023');
 assert.ok(await p.isDisabled('[data-cnc-filter=topic]'));
 await click('[data-cnc-filter-clear]');
 await click('.in-own .in-exam');
 await click('[data-cnc-year="2024"]');
 await click('[data-cnc-duration="10800"]');
 await p.fill('#paperScore','13.5');
 await p.fill('#cncNotes','Relire la partie III');
 await click('[data-complete-paper]');
 await click('.in-crumbs [data-cnc-subject]');
 await click('[data-cnc-year="2024"]');
 assert.equal(await p.inputValue('#paperScore'),'13.5');
 assert.equal(await p.inputValue('#cncNotes'),'Relire la partie III');
 assert.equal(await p.innerText('#cncClock'),'03:00:00');
 console.log('Annale filters, score, notes and timer passed');
 assert.deepEqual(errors,[]);
}
async function timer(browser) {
  const row = {id:'timer', status:'paused', kind:'work', subject_name:'English', duration_seconds:238,
    focus_duration:1500, break_duration:300, cycles:1, cycle_index:1, started_at:new Date(Date.now()-238000).toISOString()};
  const tasks = [
    {id:'vocab',title:'Réviser le vocabulaire',subject:'English',minutes:15,done:false},
    {id:'reading',title:'Lire un article et résumer les arguments principaux de chaque paragraphe',subject:'English',minutes:30,done:false}
  ];
  const p = await workspace(browser,{sessions:[row], slow:true,state:{tasks,events:[],profileName:'QA'}});
  const wait = (selector,status) => p.waitForSelector(selector+'[data-focus-state="'+status+'"]');
  const home = '.home-hero', room = '#pgStudio';
  const go = name => p.evaluate(name=>navigate(name),name);
  await wait(home,'loading');
  assert.doesNotMatch(await p.innerText(home),/25:00|Maths/);
  await go('focus');
  await wait(room,'loading');
  assert.equal(await p.locator(room).evaluate(e=>e.classList.contains('fsEnter')),false,'Respect reduced motion on entry');
  await p.waitForFunction(()=>typeof window.finishLoad === 'function');
  const height = await p.locator(room).evaluate(e=>e.offsetHeight);
  assert.equal(height,p.viewportSize().height);
  await p.waitForTimeout(900);
  assert.equal(await p.isVisible('.fsClock'),false);
  await p.evaluate(()=>{window.finishLoad(false); delete window.finishLoad;});
  await wait(room,'error');
  await p.click('.fsStartup [data-action=retry]');
  await wait(room,'loading');
  await p.waitForFunction(()=>typeof window.finishLoad === 'function');
  await p.evaluate(()=>window.finishLoad(true));
  await wait(room,'paused');
  assert.equal(await p.innerText('.fsClock'),'21:02');
  assert.equal(await p.locator(room).evaluate(e=>e.offsetHeight),height);
  await p.waitForFunction(()=>performance.getEntriesByType('resource').some(e=>e.name.includes('/media/focus/') && e.decodedBodySize>0));
  const trigger = p.locator('#pgStudio [data-action=tasks]');
  const panel = p.locator('#pgStudio .fsTasks');
  await trigger.click();
  await panel.waitFor({state:'visible'});
  assert.match(await panel.innerText(),/Réviser le vocabulaire/);
  assert.match(await panel.innerText(),/Lire un article/);
  const xp = await p.evaluate(()=>state.xp);
  await panel.locator('input[data-task="vocab"]').click();
  await p.waitForFunction(()=>state.tasks.find(t=>t.id==='vocab')?.done);
  assert.equal(await p.evaluate(()=>state.xp),xp+25);
  await p.keyboard.press('Escape');
  assert.ok(await panel.isHidden());
  assert.ok(await trigger.evaluate(e=>document.activeElement===e));
  await p.setViewportSize({width:390,height:844});
  const plus = p.locator('#pgStudio [data-action=add-task]');
  const title = panel.locator('.fsTaskAdd input');
  await plus.click();
  assert.ok(await title.evaluate(e=>e===document.activeElement));
  await title.fill('   ');
  await title.press('Enter');
  assert.equal(await p.evaluate(()=>state.tasks.length),tasks.length);
  await title.fill('  Lire <B> & réviser  ');
  await title.press('Enter');
  assert.match(await panel.locator('.fsTaskList label').first().innerText(),/Lire <B> & réviser/);
  assert.equal(await p.evaluate(()=>state.xp),xp+25);
  await p.waitForFunction(()=>JSON.parse(sessionStorage.qaSaved||'{}').tasks?.some(t=>t.title==='Lire <B> & réviser' && t.date===todayISO() && !t.done));
  await p.keyboard.press('Escape');
  assert.ok(await plus.evaluate(e=>e===document.activeElement));
  await trigger.press('Enter');
  await panel.waitFor({state:'visible'});
  assert.ok(await panel.evaluate(e=>{
    const rect=e.getBoundingClientRect();
    return rect.left>=0 && rect.right<=innerWidth && rect.top>=0 && rect.bottom<=innerHeight &&
      e.scrollWidth<=e.clientWidth+1 && document.documentElement.scrollWidth<=innerWidth;
  }),'Task panel must fit a 390 px screen');
  await p.keyboard.press('Escape');
  assert.equal(await p.getAttribute(room,'data-focus-state'),'paused');
  assert.equal(await p.innerText('.fsClock'),'21:02');
  assert.equal(await p.evaluate(()=>window.__QA_CALLS.filter(c=>c.rpc==='study_action').length),0);
  await p.waitForFunction(()=>JSON.parse(sessionStorage.qaSaved||'{}').tasks?.some(t=>t.id==='vocab'&&t.done));
  await p.setViewportSize({width:1440,height:900});
  await go('overview');
  await wait(home,'paused');
  assert.match(await p.innerText(home),/English[\s\S]*21:02/);
  await p.reload();
  await wait(home,'loading');
  assert.ok(await p.evaluate(()=>state.tasks.some(t=>t.id==='vocab'&&t.done)));
  assert.equal(await p.evaluate(()=>state.tasks.filter(t=>t.title==='Lire <B> & réviser').length),1);
  await p.waitForFunction(()=>typeof window.finishLoad === 'function');
  await p.evaluate(()=>{window.finishLoad(false); delete window.finishLoad;});
  await wait(home,'error');
  await p.click('[data-home-start=retry]');
  await wait(home,'loading');
  await p.waitForFunction(()=>typeof window.finishLoad === 'function');
  await p.evaluate(()=>window.finishLoad(true));
  await wait(home,'paused');
  assert.match(await p.innerText(home),/English[\s\S]*21:02/);
  await go('focus');
  await p.evaluate(row=>PrepagoFocus.connectAdapter({load:async()=>({rows:[{...row,status:'active',resumed_at:new Date().toISOString()}]})},'qa'),row);
  await wait(room,'active');
  await plus.click();
  await title.fill('Nouvelle tâche en séance');
  await panel.locator('button[type=submit]').click();
  assert.equal(await p.evaluate(()=>state.tasks.filter(t=>t.title==='Nouvelle tâche en séance').length),1);
  assert.equal(await p.evaluate(()=>currentPage),'focus');
  await panel.waitFor({state:'visible'});
  await p.waitForFunction(()=>document.querySelector('.fsClock').innerText !== '21:02');
  assert.match(await p.innerText('.fsClock'),/21:0[01]/);
  assert.equal(await p.getAttribute(room,'data-focus-state'),'active');
  await p.keyboard.press('Escape');
  await go('overview');
  await wait(home,'active');
  assert.match(await p.innerText(home),/21:0[01]/);
  await p.close();
  console.log('Delayed cold start, retry, in-room task creation and completion, paused reload and active timer passed');
}

(async()=>{const b=await chromium.launch({channel:process.env.BROWSER_CHANNEL || 'msedge'});try{await run(b)}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});

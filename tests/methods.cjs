// Run from repository root with playwright-core available.
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||undefined});
 try {
  const page=await browser.newPage({reducedMotion:'reduce'});
  const errors=[];
  page.on('pageerror',e=>{console.error(e);errors.push(e.message)});
  page.setDefaultTimeout(6000);
  await page.addInitScript(()=>{
   window.__QA={mode:'active',filiere:'PSI',state:{tasks:[],events:[],focusSessions:[]}};
   localStorage.setItem('sb-szrrrqqpmjourdbckojw-auth-token','{}');
  });
  const localFiles=route=>{
   const url=new URL(route.request().url());
   if(url.hostname!=='localhost')return route.abort();
   const path=url.pathname.startsWith('/vendor/supabase')?'tests/qa/supabase-stub.js':'dist'+(url.pathname==='/'?'/index.html':url.pathname);
   if(!fs.existsSync(path)) return route.fulfill({status:404});
   return route.fulfill({path});
  };
  await page.route('**/*',localFiles);
  await page.goto('http://localhost/#dashboard');
  await page.waitForFunction(()=>window.PrepagoCourse && state.subjects?.length)
  const lessons = await page.evaluate(()=>state.subjects.flatMap(s=>s.chapters.filter(c=>c.curriculumId?.includes(':computing:')).map(c=>({
    subject:s.id,chapter:c.id,files:PrepagoCourse.files(c)
  }))))
  const methods=require('../dist/cours/informatique/methodes.json')
  const first=lessons[0]
  await page.evaluate(l=>PrepagoCourse.open(l.subject,l.chapter,{revision:true}),first)
  await page.click('.co-step[data-course-part=methods]')
  await page.waitForSelector('.im-board')
  if(process.env.PREVIEW)await page.screenshot({path:'../tmp/guide-desktop.png'})
  await page.click('[data-im="0"]')
  assert.equal(await page.locator('.im-feedback').innerText(),'Essaie encore. '+methods[0][2][0][5])
  await page.click('[data-im="1"]')
  await page.click('[data-im=next]')
  await page.reload()
  await page.waitForSelector('.im-board')
  assert.match(await page.locator('.im-head').innerText(),/2 sur 3/)
  await page.setViewportSize({width:375,height:812})
  if(process.env.PREVIEW)await page.screenshot({path:'../tmp/guide-mobile.png'})
  await page.evaluate(async methods=>{
    const {mount}=await import('/cours/informatique/guide.js?v=1')
    const panel=document.querySelector('.im-guide')
    for(const [slug,[title,,steps]] of Object.entries(methods)){
      await mount(panel,slug,'mp:sup:computing:test',null,()=>{})
      const pick=action=>panel.querySelector('[data-im="'+action+'"]').click()
      for(const [label,cells,question,choices,correct,hint,why] of steps){
        if(document.documentElement.scrollWidth>innerWidth+1)throw Error('Overflow '+title)
        pick('hint')
        if(panel.querySelector('.im-feedback').textContent!==hint)throw Error(label)
        pick(correct)
        if(!panel.querySelector('.im-feedback').textContent.includes(why))throw Error(question)
        pick('next')
      }
      if(panel.querySelectorAll('details[open]').length!==3)throw Error('Review '+slug)
      pick('review')
      for(const [j,step] of steps.entries()){
        if(j===1)pick('hint')
        pick(step[4])
        pick('next')
      }
      pick('review')
      if(!panel.querySelector('.im-head').textContent.includes('2 sur 3'))throw Error('Targeted review')
      pick(steps[1][4])
      pick('next')
      if(panel.querySelector('[data-im=review]'))throw Error('Completed review')
      pick('reset')
    }
    window.PrepagoAICore={hasWorkspaceAccess:()=>true}
    window.PrepagoAILive={info:()=>({enabled:true,remaining:1}),ask:async payload=>{
      if(payload.subject!=='computing'||!payload.question.includes('Quel poids')||!payload.question.includes(methods[0][1])) throw Error('Missing context')
      return {answer:'Indice de test'}
    }}
    await mount(panel,'0','mp:sup:computing:test',null,()=>{})
  },methods)
  await page.click('[data-im=ask]')
  await page.fill('.im-guide textarea','Quel poids ?')
  await page.click('.im-guide button[type=submit]')
  await page.waitForSelector('.im-guide form :text("Indice de test")')
  assert.deepEqual(errors,[])
  console.log('All guided steps, review, restart and resume passed')
 } finally {await browser.close()}
})()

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
  console.log(lessons.length, 'chapters')
  assert.equal(lessons.filter(l=>l.files.length>1).length,6)
  const input = page.locator('#topSearch')
  await input.fill('jointures et agregats')
  await page.click('#topSearchResults [data-part=course]')
  await page.waitForSelector('[data-it-quiz="suite-19"]')
  await page.click('[data-course-close]')
  await input.fill('dictionnaires et frequences')
  await page.click('#topSearchResults [data-part=easy]')
  await page.waitForSelector('.it-content[data-course-panel=easy] section[tabindex="-1"]')
  assert.match(await page.locator('.it-content[data-course-panel=easy] h3').innerText(),/Dictionnaires/)
  await page.click('[data-course-close]')
  const open = async (lesson,piece,part) => {
    await page.evaluate(({subject,chapter,piece,part})=>PrepagoCourse.open(subject,chapter,{piece,part,revision:true}),{...lesson,piece,part})
    await page.waitForSelector('.it-deck',{state:'attached'})
  }
  const click = action=>page.click('[data-card="'+action+'"]')
  const question = ()=>page.locator('.it-deck strong').innerText()
  await open(lessons[0],0,'summary')
  const first = await question()
  await click('show')
  await click('retry')
  assert.notEqual(await question(),first)
  await click('show')
  await click('known')
  await page.reload()
  await page.waitForSelector('.it-deck')
  assert.equal(await page.locator('.it-deck progress').evaluate(p=>p.value),1)
  await click('show')
  await click('known')
  assert.equal(await question(),first)
  await click('show')
  await click('known')
  await page.click('.it-deck [data-course-part=easy]')
  await page.waitForSelector('.it-draft')
  await page.click('[data-course-close]')
  await page.setViewportSize({width:375,height:812})
  for(const lesson of lessons.filter(l=>l.files.length>1)){
    await open(lesson,0,'course')
    await page.click('header [data-course-piece="1"]')
    await page.waitForSelector('[data-it-quiz^="suite-"]')
    await page.click('[data-it-next]')
    await page.click('[data-it-answer=true]')
    assert.equal(await page.locator('.it-success .it-feedback:visible').count(),1)
    for(const part of ['course','summary','easy','advanced']){
      await page.click('.co-step[data-course-part='+part+']')
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),lesson.files[1]+' '+part)
    }
    assert.equal(await page.locator('.it-draft:visible').count(),2)
    await page.click('[data-course-close]')
    console.log(lesson.files[1])
  }
  assert.deepEqual(errors,[])
 } finally { await browser.close() }
})()

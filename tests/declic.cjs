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
  const data={...require('../tools/declic-a.cjs'),...require('../tools/declic-b.cjs'),...require('../tools/declic-c.cjs')}
  const darija={...require('../tools/darija-a.cjs'),...require('../tools/darija-b.cjs'),...require('../tools/darija-c.cjs')}
  const seen=new Set()
  for(const track of ['PSI','TSI']){
    if(track==='TSI'){
      await page.addInitScript(()=>{window.__QA={mode:'active',filiere:'TSI',state:{tasks:[],events:[],focusSessions:[]}}})
      await page.reload()
      await page.waitForFunction(()=>window.PrepagoCourse && state.subjects?.length)
    }
    const lessons=await page.evaluate(()=>state.subjects.flatMap(s=>s.chapters.filter(c=>c.curriculumId?.includes(':computing:')).flatMap(c=>PrepagoCourse.files(c).map((file,piece)=>({subject:s.id,chapter:c.id,piece,file})))))
    for(const lesson of lessons){
      const slug=lesson.file.split('/').pop().split('.')[0]
      if(seen.has(slug)) continue
      seen.add(slug)
      await page.evaluate(l=>PrepagoCourse.open(l.subject,l.chapter,{piece:l.piece}),lesson)
      await page.waitForSelector('.dc-story')
      assert.equal(await page.locator('.dc-language [aria-pressed=true]').getAttribute('lang'),'fr')
      for(const width of [1280,360]){
        await page.setViewportSize({width,height:840})
        if(process.env.PREVIEW && ['1','20'].includes(slug)){
          await page.evaluate(()=>scrollTo(0,0))
          await page.screenshot({path:'../tmp/course-'+slug+'-'+width+'.png'})
          await page.locator('.dc-code').screenshot({path:'../tmp/code-'+slug+'-'+width+'.png'})
        }
        await page.evaluate(({frames,blocks,title,first=0,translations})=>{
          const q=s=>document.querySelector(s)
          const fit=()=>{
            if(document.documentElement.scrollWidth>innerWidth+1)throw Error('overflow '+title+innerWidth+' '+document.documentElement.scrollWidth+JSON.stringify([...document.querySelectorAll('#page *')].filter(e=>e.getBoundingClientRect().right>innerWidth+1).slice(0,15).map(e=>[e.className,e.tagName,e.getBoundingClientRect().right])))
          }
          if(q('.dc-story h2').textContent!==title)throw Error(title)
          while(!q('[data-dc-prev]').disabled)q('[data-dc-prev]').click()
          frames.forEach(([heading,description,cells,result],i)=>{
            if(i)q('.dc-story .dc-next').click()
            if(q('.dc-result').textContent!==String(result)||q('.dc-voice p').textContent!==description)throw Error(heading)
            fit()
          })
          q('.dc-story .dc-next').click()
          blocks.forEach((lines,index)=>{
            if(blocks.length>1)document.querySelectorAll('.dc-tabs button')[index===first?0:index<first?index+1:index].click()
            const buttons=document.querySelectorAll('.dc-lines button')
            if(buttons.length!==lines.length)throw Error('line count '+title)
            lines.forEach((explanation,j)=>{
              buttons[j].click()
              if(q('.dc-side p').textContent!==explanation)throw Error('line '+j)
              fit()
              const before=q('.dc-current').textContent
              q('.dc-language [lang=ary]').click()
              const p=q('.dc-side p')
              if(p.dir!=='rtl'||p.lang!=='ary'||p.textContent!==translations[index][j].replaceAll('`',''))throw Error('Darija '+title+' '+j)
              if(q('.dc-current').textContent!==before || buttons[j].getAttribute('aria-pressed')!=='true')throw Error('Line changed')
              if(p.scrollWidth>p.clientWidth+1)throw Error('Darija overflow '+title+' '+j)
              fit()
              q('.dc-language [lang=fr]').click()
              if(p.dir!=='ltr'||p.textContent!==explanation)throw Error('French reset '+title)
            })
          })
        },{...data[slug],translations:darija[slug]})
        if(slug==='1'||slug==='suite-19'){
          await page.click('.dc-language [lang=ary]')
          await page.click('.dc-side .dc-next')
          await page.waitForSelector('.dc-side p[lang=ary]')
          if(process.env.PREVIEW)await page.locator('.dc-side').screenshot({path:'../tmp/darija-'+slug+'-'+width+'.png'})
          if(slug==='1' && width===1280){
            await page.reload()
            await page.waitForSelector('.dc-side p[lang=ary]')
          }
          await page.click('.dc-language [lang=fr]')
        }
      }
      await page.click('[data-course-close]')
      await page.waitForSelector('.dc-story',{state:'detached'})
      if(slug==='4'){
        await page.click('[data-it-tutor]')
        await page.waitForSelector('.py-main h1')
        await page.click('[data-course-close]')
        await page.click('[data-course-open="'+lesson.chapter+'"]')
        await page.waitForSelector('.dc-story')
        await page.click('.dc-expand')
        assert.equal(await page.locator('.dc-lines button:visible').count(),5)
        await page.click('.dc-lines button:last-child')
        assert.equal(await page.locator('.dc-lines button:visible').count(),4)
        await page.click('[data-course-close]')
      }
    }
  }
  assert.deepEqual([...seen].sort(),Object.keys(data).sort())
  assert.deepEqual(errors,[])
  console.log(seen.size,'lessons, all frames and lines passed on mobile and desktop')
 }finally{await browser.close()}
})()

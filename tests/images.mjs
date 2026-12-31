import assert from 'node:assert/strict';
import puppeteer from 'puppeteer-core';
const browser=await puppeteer.launch({executablePath:process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist']});
const base=process.argv[2];
try {
  const ordered = await browser.newPage();
  const firstUpgrade = ordered.waitForRequest(request => /\/(?:govind\/portrait|projects\/[^/]+)\.webp$/.test(new URL(request.url()).pathname));
  await ordered.goto(base, {waitUntil:'domcontentloaded'});
  assert.equal(new URL((await firstUpgrade).url()).pathname, '/govind/portrait.webp');
  await ordered.close();
  for (const fail of [true,false]) {
    const context=await browser.createBrowserContext();
    const page=await context.newPage();
    await page.setViewport({width:1440,height:900});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    const requests=[];
    let pending;
    await page.setRequestInterception(true);
    page.on('request',r=>{
      requests.push(r.url());
      if(r.url().endsWith('/projects/white-panda-4k.webp')) pending=r;
      else r.continue();
    });
    await page.goto(base+'?debug#work',{waitUntil:'domcontentloaded'});
    await page.waitForSelector('.ready.journey');
    await page.waitForSelector('#intro',{hidden:true});
    await page.click('.work.on [data-work]');
    await page.waitForFunction(()=>document.querySelector('.project-display').naturalWidth===720);
    const size=()=>page.$eval('.project-display',img=>[img.naturalWidth,img.getBoundingClientRect().height]);
    const before=await size();
    assert(pending);
    if(fail) await pending.abort(); else await pending.continue();
    if(!fail) await page.waitForFunction(()=>document.querySelector('.project-display').naturalWidth===3840);
    await new Promise(r=>setTimeout(r,550));
    const after=await size();
    assert.equal(after[0],fail?720:3840);
    assert(Math.abs(before[1]-after[1])<1);
    assert.deepEqual(errors,[]);
    console.log('White Panda',fail?'offline':'success',before,after);
    await context.close();
  }
} finally {await browser.close()}

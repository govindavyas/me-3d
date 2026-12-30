import puppeteer from 'puppeteer-core';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createBrain} from '../src/brain.js';
import {PROJECTS} from '../src/content.js';
import worker from '../worker/guide.js';
const url = process.argv[2];

const sitemap = readFileSync('dist/sitemap.xml', 'utf8');
const routes = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m => new URL(m[1]).pathname);
assert.deepEqual(new Set(routes), new Set(['/', '/work/', '/career/', '/about/', '/privacy/', '/terms/', ...PROJECTS.map(p => `/work/${p.id}/`)]));
assert.equal([...sitemap.matchAll(/<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/g)].length, routes.length);
const titles = new Set();
const descriptions = new Set();
for(const route of routes) {
  const page=readFileSync('dist'+route+'index.html','utf8');
  const schema=JSON.parse(page.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
  assert(schema['@graph'].length>=2);
  const title = page.match(/<title>(.*?)<\/title>/)[1];
  const description = page.match(/<meta name="description" content="([^"]+)"/)[1];
  assert(title.length >= 15 && title.length <= 60, route);
  assert(description.length >= 70 && description.length <= 155, route);
  titles.add(title);
  descriptions.add(description);
  assert(!/<h[1-6][^>]*>\s*<\/h[1-6]>/.test(page), route);
  if (route === '/') {
    assert(schema['@graph'].some(node => node['@type'] === 'Organization' && node.sameAs.length === 2));
  } else {
    assert(schema['@graph'].some(node => node['@type'] === 'BreadcrumbList' && node.itemListElement.length >= 2));
    assert(page.includes('<time datetime="'));
  }
  if (/^\/work\/[^/]+\/$/.test(route)) assert(page.includes('rel="author" href="/about/#govind"'));
  assert(page.includes('href="https://govindvyas.com'+route+'"'));
  assert(page.includes('https://wa.me/919923415011') && page.includes('mailto:govindav44@gmail.com'));
  assert.equal(page.match(/<h1\b/g)?.length,1);
  assert.equal((await fetch(new URL(route,url))).status,200);
}
assert.equal(titles.size, routes.length);
assert.equal(descriptions.size, routes.length);
for (const origin of ['http://govindvyas.com', 'http://www.govindvyas.com', 'https://www.govindvyas.com']) {
  const response = await worker.fetch(new Request(`${origin}/work/blog/?ref=a%2Fb`));
  assert.equal(response.status, 301);
  assert.equal(response.headers.get('location'), 'https://govindvyas.com/work/blog/?ref=a%2Fb');
}
const apex = await worker.fetch(new Request('https://govindvyas.com/'), { ASSETS: { fetch: () => new Response('asset') } });
assert.equal(await apex.text(), 'asset');
assert.equal((await fetch(new URL('/missing.png',url))).status,404);
assert.equal(createBrain().reply('Who is Ramesh Vyas?').id,'identity');
console.log('Passed route, metadata, identity and contact checks');
const browser=await puppeteer.launch({executablePath:process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist']});
try {
 const page=await browser.newPage();
 const errors=[];
 page.on('pageerror',e=>{console.log(e.message);errors.push(e.message)});
 await page.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
 await page.setJavaScriptEnabled(false);
 await page.goto(url);
 assert(await page.evaluate(()=>document.querySelector('#menu').offsetWidth>0 && document.querySelector('#form').inert && new Set(Array.from(document.querySelectorAll('.card'),el=>el.getBoundingClientRect().y)).size===8));
 console.log('Passed fallback');
 await page.setJavaScriptEnabled(true);
 await page.goto(url+'?debug#projects');
 await page.waitForSelector('.ready.journey',{timeout:15000});
 await page.waitForSelector('#intro',{hidden:true});
 console.log(await page.evaluate(()=>[location.hash,document.documentElement.dataset.at]));
 assert.equal(await page.evaluate(()=>location.hash),'#work');
 await page.click('#menu-btn'); await page.keyboard.press('Escape');
 assert.equal(await page.$eval('#menu-btn',b=>b.ariaExpanded),'false');
 await page.click('#blob-btn'); await page.keyboard.press('Escape');
 assert(await page.$eval('#guide-box',b=>b.hidden));
 await page.evaluate(()=>{const w=document.querySelector('#work'); scrollTo(0,w.offsetTop+w.offsetHeight*.89)});
 await page.waitForSelector('.works[inert]');
 await page.evaluate(()=>{const w=document.querySelector('#work'); scrollTo(0,w.offsetTop+w.offsetHeight*.80)});
 await page.waitForSelector('.works:not([inert])');
 for(let i=0;i<9;i++){
   assert(await page.evaluate(i=>{
     const b=document.querySelectorAll('[data-work]')[i];
     // Activate each accessible control directly to test its dialog contents.
     b.click();
     const d=document.querySelector('#work-dialog');
     const ok=d.open && d.querySelector('#case-link').href===b.href && d.scrollTop===0;
     d.close();return ok;
   },i));
 }
 await page.evaluate(()=>scrollTo(0,document.querySelector('#skills').offsetTop+5));
 await page.waitForFunction(()=>location.hash==='#skills');
 await page.waitForFunction(()=>document.querySelector('.front img').src.includes('/govind/'));
 await page.evaluate(()=>{document.querySelector('input[value="Meeting"]').click();document.querySelector('#f-when').value='2000-01-01T10:00';document.querySelector('#form').requestSubmit()});
 assert(await page.$eval('#e-when',el=>el.textContent.includes('future')));
 assert.deepEqual(errors,[]);
 await page.setViewport({width:844,height:390,isMobile:true,hasTouch:true});
 await new Promise(r=>setTimeout(r,300));
 await page.evaluate(()=>scrollTo(0,document.querySelector('#tools').offsetTop+5));
 await page.waitForFunction(()=>document.documentElement.dataset.at==='tools');
 await new Promise(r=>setTimeout(r,850));
 assert(await page.evaluate(()=>{
   const box=document.querySelector('#tools .sheet');
   const rect=box.getBoundingClientRect();
   box.scrollTop=box.scrollHeight;
   return rect.top>=document.querySelector('#bar').offsetHeight && rect.bottom<=innerHeight &&
     document.querySelector('#goal-go').getBoundingClientRect().bottom<=innerHeight;
 }));
 console.log('Passed mobile keyboard, dialogs, aisle, navigation, full image and meeting checks');
} finally { await browser.close(); }

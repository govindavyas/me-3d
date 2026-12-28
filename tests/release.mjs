import puppeteer from 'puppeteer-core';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createBrain} from '../src/brain.js';
const url = process.argv[2];

const routes = [...readFileSync('dist/sitemap.xml','utf8').matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>new URL(m[1]).pathname);
assert.equal(new Set(routes).size,12);
for(const route of routes) {
  const page=readFileSync('dist'+route+'index.html','utf8');
  const schema=JSON.parse(page.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
  assert(schema['@graph'].length>=2);
  assert(page.includes('href="https://govindvyas.com'+route+'"'));
  assert(page.includes('https://wa.me/919923415011') && page.includes('mailto:govindav44@gmail.com'));
  assert.equal(page.match(/<h1\b/g)?.length,1);
  assert.equal((await fetch(new URL(route,url))).status,200);
}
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

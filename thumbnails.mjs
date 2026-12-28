import puppeteer from 'puppeteer-core';
import { mkdirSync, readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { PROJECTS, SERVICES, projectDisplay } from './src/content.js';
const browser = await puppeteer.launch({executablePath:process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe'});
try {
  const page = await browser.newPage();
  mkdirSync('public/thumbs',{recursive:true});
  const png = await page.evaluate(async src => {
    const img=new Image();
    img.src=src;
    await img.decode();
    const canvas=document.createElement('canvas');
    canvas.width=img.width;
    canvas.height=img.height;
    canvas.getContext('2d').drawImage(img,0,0);
    return canvas.toDataURL().split(',')[1];
  },'data:image/jpeg;base64,'+readFileSync('public/og.jpg').toString('base64'));
  writeFileSync('public/og-image.png',Buffer.from(png,'base64'));
  const paths = [...PROJECTS.map(projectDisplay), ...SERVICES.map(s=>'./govind/'+s.pose+'.webp'), './govind/contact-call.webp','./govind/portrait.webp',
    ...readdirSync('public/projects').filter(n=>/-[123]\.webp$/.test(n)).map(n=>'./projects/'+n)];
  for (const path of paths) {
    const [w,h,data] = await page.evaluate(async (url,width)=>{
      const img=new Image();
      img.src=url;
      await img.decode();
      const canvas=document.createElement('canvas');
      canvas.width=Math.min(width,img.width);
      canvas.height=Math.round(canvas.width*img.height/img.width);
      const ctx=canvas.getContext('2d');
      ctx.imageSmoothingQuality='high';
      ctx.drawImage(img,0,0,canvas.width,canvas.height);
      return [img.width,img.height,canvas.toDataURL('image/webp',.82).split(',')[1]];
    },'data:image/webp;base64,'+readFileSync('public/'+path).toString('base64'),path.includes('4k')?720:path.includes('display')?384:192);
    console.log(path,w,h);
    writeFileSync('public/thumbs/'+path.split('/').pop(),Buffer.from(data,'base64'));
  }
} finally {await browser.close()}

import { PROJECTS, BIO, projectDisplay } from './content.js';
import { SLOTS, esc, person } from './render.js';

const site = 'https://govindvyas.com';
const href = p => '/work/' + p.id + '/';
const list = values => '<ul>' + values.map(v => '<li>' + esc(v) + '</li>').join('') + '</ul>';
const links = PROJECTS.map(p => `<article><h2><a href="${href(p)}">${esc(p.title)}</a></h2><p>${esc(p.line)}</p><p>${esc(p.role)}</p>
  ${p.link ? `<a href="${p.link}">${esc(p.linkLabel)} · ${esc(p.title)}</a>` : ''}</article>`).join('');
const template = (path,title,desc,body,type,art='/og.jpg') => {
  const url = site + path;
  const graph = { '@context':'https://schema.org','@graph':[person,{
    '@type':type, url, name:title, description:desc, image:site+art,
    author:{'@id':person['@id']}, ...(type==='ProfilePage'?{mainEntity:{'@id':person['@id']}}:{})
  }]};
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${esc(title)} | Govind Vyas</title><link rel="canonical" href="${url}">
  <meta name="description" content="${esc(desc)}"><meta name="robots" content="max-image-preview:large">
  <meta property="og:title" content="${esc(title)} | Govind Vyas"><meta property="og:description" content="${esc(desc)}">
  <meta property="og:type" content="website"><meta property="og:site_name" content="Govind Vyas"><meta property="og:url" content="${url}">
  <meta property="og:image" content="${site+art}"><meta property="og:image:alt" content="${esc(title)}">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="/icon.png"><script type="application/ld+json">${JSON.stringify(graph).replaceAll('<','\\u003c')}</script>
  <style>
  *{box-sizing:border-box}body{margin:auto;max-width:850px;padding:0 6vw 4rem;background:#17100c;color:#fff6e9;font:18px/1.55 system-ui;overflow-wrap:anywhere}
  nav{display:flex;align-items:center;flex-wrap:wrap;gap:1.2rem;padding:22px 0;border-bottom:1px solid #815137}
  nav a:first-child{margin-right:auto;font-weight:bold}a{color:#ffc45b;text-underline-offset:4px}
  h1,h2,h3,h4{line-height:1.12;text-wrap:balance}h1{font-size:clamp(36px,6vw,62px);margin-bottom:.4em}
  h2{margin:1.6em 0 .4em}h4{font-size:1.2em;margin-bottom:.2em}p{margin:.6em 0 1em}
  img{width:100%;height:auto;display:block;border-radius:8px}article,footer{border-top:1px solid #815137;margin:2em 0}
  footer{padding-top:1em}footer a{display:inline-block;margin-right:1em}
  .action{display:inline-flex;align-items:center;min-height:44px;padding:8px 16px;margin:12px 0;border:1px solid #b28350;border-radius:5px;background:#332219;color:#fff4e4;font-weight:650;text-decoration:none}
  .action:hover{background:#ffc45b;color:#17100c}
  .action:focus-visible{outline:2px solid #ffc45b;outline-offset:4px}
  @media print{body{background:white;color:black;font-size:11pt;padding:0}nav,img{display:none}a{color:inherit}article{break-inside:avoid}h1{font-size:24pt}}
  </style></head><body>
  <nav><a href="/">Govind Vyas</a><a href="/#work">Castle</a><a href="/work/">Projects</a><a href="/career/">Résumé</a></nav>
  <main><h1>${esc(title)}</h1>${body}</main><footer>${SLOTS.directs()}</footer></body></html>`;
};

export function pages() {
  const out = new Map();
  out.set('/career/',template('/career/','Full-stack Software Developer','Govind Vyas’s experience at Nebula Films LLP and FirstCry, education, technical skills and Android projects.',
    '<h2>Govind Vyas · India</h2><p>'+esc(BIO)+'</p>'+SLOTS.career().replace('<section>','<section id="experience">').replace('<section><h3>Education','<section id="education"><h3>Education').replace('<section><h3>Recognition','<section id="achievements"><h3>Recognition')+
    '<h2>Projects</h2>'+PROJECTS.map(p=>`<p><a href="${href(p)}">${esc(p.title)}</a> · ${esc(p.role)}</p>`).join(''),'ProfilePage'));
  out.set('/work/',template('/work/','Software projects','Explore Govind Vyas’s nine projects, including White Panda Creations, MoneyTrack, CHAMPUL and BIZVERSE.',
    '<h2>Which Android games did Govind publish?</h2><p>Govind independently developed and published CHAMPUL and BIZVERSE through ChronoIT on Google Play.</p><h2>Who built the White Panda Creations admin panel?</h2><p>Govind developed the studio website and its content management tools at Nebula Films LLP.</p>'+links,'CollectionPage'));
  for (const p of PROJECTS) {
    const art = projectDisplay(p).slice(1);
    const body = `<p>${[p.company,p.kind,p.dates].filter(Boolean).map(esc).join(' · ')}</p>
    <p>${esc(p.line)}</p><p><strong>Govind’s role</strong> · ${esc(p.role)}</p>
    ${p.link ? `<p><a href="${p.link}">${esc(p.linkLabel)}${p.id==='bizverse' ? ' · Bizverse - Empire Builder' : ''}</a></p>` : ''}
    <img src="/thumbs/${art.split('/').pop()}" data-original="${art}" alt="${esc(p.title)} ${p.screenshot?'homepage screenshot':'project illustration'}" width="762" height="${p.id==='blog'?476:508}">
    <a class="action" href="${art}">View full-resolution image</a>
    <script type="module">
      const display = document.querySelector('[data-original]');
      const full = new Image();
      full.fetchPriority = 'low';
      full.src = display.dataset.original;
      full.decode().then(() => { display.src = full.src; }).catch(() => {});
    </script>
    <h2>What did the project involve?</h2><p>${esc(p.more)}</p>
    ${p.features?'<h2>Features</h2>'+list(p.features):''}
    ${p.highlights?'<h2>Implementation</h2>'+list(p.highlights):''}
    <h2>Technology</h2><p>${p.stack.map(esc).join(' · ')}</p><a class="action" href="/work/">All projects</a>`;
    out.set(href(p),template(href(p),p.title,p.line+' Govind Vyas · '+p.role+'.',body,'Article',art));
  }
  const urls = ['/',...out.keys()];
  out.set('/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urls.map(u=>'<url><loc>'+site+u+'</loc></url>').join('\n')+'</urlset>');
  out.set('/llms.txt','# Govind Vyas\n\n> Full-stack software developer based in India.\n\n## Portfolio\n\n- [Career]('+site+'/career/)\n- [Work]('+site+'/work/)\n'+PROJECTS.map(p=>'- ['+p.title+']('+site+href(p)+'): '+p.line).join('\n'));
  return out;
}

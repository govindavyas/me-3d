import { CASE_STUDIES } from './case-studies.js';
import { BIO, CONTACT, EXPERIENCE, NAME, PROJECTS, SITE_URL, projectDisplay } from './content.js';
import { SLOTS, careerSections, esc, faq, footerLinks, jobTitle, person, schemaScript } from './render.js';

const workPath = id => '/work/' + id + '/';
const list = values => '<ul>' + values.map(value => '<li>' + esc(value) + '</li>').join('') + '</ul>';
const projectLink = (id, label) => {
  const project = PROJECTS.find(p => p.id === id);
  return `<a href="${workPath(id)}">${esc(label || project.title)}</a>`;
};
const contactLink = label => `<a class="action" href="/#contact">${esc(label)}</a>`;
const technologyDocs = new Map([
  ['Vue.js', 'https://vuejs.org/guide/introduction'],
  ['Vue 3', 'https://vuejs.org/guide/introduction'],
  ['React.js', 'https://react.dev/learn'],
  ['PostgreSQL', 'https://www.postgresql.org/docs/current/'],
  ['Flutter', 'https://docs.flutter.dev/'],
  ['Capacitor', 'https://capacitorjs.com/docs'],
]);

// This is an editorial revision date, not the build, project or publication date.
// Set lastmod on an individual route when that page next changes.
const revision = '2026-12-30';
const revisionLabel = date => new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(date));

const breadcrumbs = (path, name) => [
  ['Home', '/'],
  ...(path.startsWith('/work/') && path !== '/work/' ? [['Software development portfolio', '/work/']] : []),
  [name, path],
];

function template(path, { title, heading, description, body, art, type = 'WebPage', breadcrumb = heading, author = false, lastmod = revision }) {
  const url = SITE_URL + path;
  const trail = breadcrumbs(path, breadcrumb);
  const crumbSchema = {
    '@type': 'BreadcrumbList',
    '@id': url + '#breadcrumbs',
    itemListElement: trail.map(([name, route], index) => ({
      '@type': 'ListItem', position: index + 1, name, item: SITE_URL + route,
    })),
  };
  const main = {
    '@type': type, '@id': url + '#page', url, name: heading,
    breadcrumb: { '@id': crumbSchema['@id'] },
    ...(lastmod && { dateModified: lastmod }),
    ...(art && { image: SITE_URL + art }),
    ...(author && { author: { '@id': person['@id'] } }),
    ...(type === 'ProfilePage' && { mainEntity: { '@id': person['@id'] } }),
  };
  const graph = [main, crumbSchema];
  if (author || type === 'ProfilePage') graph.push(person);
  return `<!doctype html><html lang="en"><head><meta charset="utf-8">${SLOTS.googleTagManager()}<meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${esc(title)}</title><link rel="canonical" href="${url}">
  <meta name="description" content="${esc(description)}"><meta name="robots" content="max-image-preview:large">
  <meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}">
  <meta property="og:type" content="website"><meta property="og:site_name" content="${NAME}"><meta property="og:url" content="${url}">
  <meta property="og:image" content="${SITE_URL + (art || '/og.jpg')}"><meta property="og:image:alt" content="${esc(breadcrumb)}">
  <meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(title)}">
  <meta name="twitter:description" content="${esc(description)}">
  <link rel="icon" href="/icon.png">${schemaScript(graph)}
  <style>
  *{box-sizing:border-box}body{margin:auto;max-width:850px;padding:0 6vw 4rem;background:#17100c;color:#fff6e9;font:18px/1.55 system-ui;overflow-wrap:anywhere}
  .site-nav{display:flex;align-items:center;flex-wrap:wrap;gap:.5rem 1.2rem;padding:22px 0;border-bottom:1px solid #815137}
  .site-nav a:first-child{margin-right:auto;font-weight:bold}a{color:#ffc45b;text-underline-offset:4px}
  nav a{display:inline-flex;align-items:center;min-height:24px}
  .breadcrumbs ol{display:flex;flex-wrap:wrap;gap:.2rem .6rem;list-style:none;padding:0;font-size:.9em}
  .breadcrumbs li+li::before{content:"/";margin-right:.6rem;color:#d4b9a3}
  h1,h2,h3{line-height:1.12;text-wrap:balance}h1{font-size:clamp(36px,6vw,62px);margin-bottom:.4em}
  h2{margin:1.6em 0 .4em}h3{margin:1.2em 0 .2em}p{margin:.6em 0 1em}
  img{width:100%;height:auto;display:block;border-radius:8px}.site-mark{width:96px}
  .gallery{display:grid;grid-template-columns:repeat(3,1fr);gap:.7rem}
  article,footer{border-top:1px solid #815137;margin:2em 0}
  footer{padding-top:1em}footer a{display:inline-block;margin-right:1em}
  .footer-links{display:flex;flex-wrap:wrap;margin-top:1em}.updated{font-size:.85em}
  .action{display:inline-flex;align-items:center;min-height:44px;padding:8px 16px;margin:12px 0;border:1px solid #b28350;border-radius:5px;background:#332219;color:#fff4e4;font-weight:650;text-decoration:none}
  .action:hover{background:#ffc45b;color:#17100c}
  a:focus-visible{outline:2px solid #ffc45b;outline-offset:4px}
  @media print{body{background:white;color:black;font-size:11pt;padding:0}nav,img{display:none}a{color:inherit}article{break-inside:avoid}h1{font-size:24pt}}
  </style></head><body>
  <nav class="site-nav" aria-label="Main"><a href="/">Govind Vyas</a><a href="/#work">Castle</a><a href="/work/">Projects</a><a href="/career/">Résumé</a></nav>
  <nav class="breadcrumbs" aria-label="Breadcrumb"><ol>${trail.map(([label, route]) => `<li>${route === path ? `<span aria-current="page">${esc(label)}</span>` : `<a href="${route}">${esc(label)}</a>`}</li>`).join('')}</ol></nav>
  <main><h1>${esc(heading)}</h1>${body}${lastmod ? `<p class="updated">Last updated <time datetime="${lastmod}">${revisionLabel(lastmod)}</time></p>` : ''}</main>
  <footer><p>${esc(BIO)}</p>${SLOTS.directs()}${footerLinks()}</footer></body></html>`;
}

function caseStudy(p) {
  const content = CASE_STUDIES[p.id];
  const art = projectDisplay(p).slice(1);
  const preview = '/thumbs/' + art.split('/').pop();
  const [width, height] = p.screenshot ? [720, 480] : [384, p.id === 'blog' ? 240 : 256];
  return {
    title: content.title, heading: p.id === 'blog' ? content.topic : content.topic + ' · ' + (p.id === 'escort' ? 'Escort' : p.id === 'b2d' ? 'FirstCry B2D' : p.title), description: content.description,
    breadcrumb: p.title, author: true, art: preview,
    body: `<p>${esc(content.overview)}</p>
    <p>By <a rel="author" href="/about/#govind">Govind Vyas</a> · ${jobTitle}</p>
    ${p.link ? `<a class="action" href="${p.link}">${esc(p.linkLabel)}${p.id === 'bizverse' ? ' · Bizverse - Empire Builder' : ''}</a>` : contactLink('Get in touch about a similar project')}
    <img src="${preview}" alt="${esc(p.title)} ${p.screenshot ? 'homepage screenshot' : 'project illustration'}" width="${width}" height="${height}">
    <a class="action" href="${art}">View full-resolution image</a>
    <h2>${esc(content.heading)}</h2><p>${esc(content.details)}</p>
    ${p.features ? '<h2>' + esc(content.features) + '</h2>' + list(p.features) : ''}
    ${p.highlights ? '<h2>Implementation details</h2>' + list(p.highlights) : ''}
    ${p.gallery ? `<h2>${esc(p.title)} on Android</h2><div class="gallery">${p.gallery.map((asset, index) => `<a href="/projects/${asset}.webp"><img src="/thumbs/${asset}.webp" alt="${esc(p.title)} Google Play screenshot ${index + 1}" loading="lazy" width="192" height="341"></a>`).join('')}</div>` : ''}
    <h2>Technology</h2><p>${p.stack.map(technology => {
      const docs = technologyDocs.get(technology);
      return docs ? `<a href="${docs}" aria-label="Official ${esc(technology)} documentation">${esc(technology)}</a>` : esc(technology);
    }).join(' · ')}</p>
    <h2>Frequently asked questions</h2>${faq(content.questions)}
    <h2>Related projects</h2><ul>${content.related.map(id => `<li>${projectLink(id, CASE_STUDIES[id].topic)}</li>`).join('')}</ul>
    <p><a href="/work/">Browse the software development portfolio</a></p>`,
  };
}

const work = {
  title: 'Software Development Portfolio | Govind Vyas',
  heading: 'Software development portfolio',
  description: 'Browse Govind Vyas’s software development portfolio, from studio websites and retail tools to Android games. Open a case study to see his role and stack.',
  type: 'CollectionPage',
  body: `<p>A software development portfolio shows what a developer built and how. This collection documents nine projects, including a Pune film studio website, a Saudi Arabia point-of-sale migration and two independently published Android games.</p>
    <h2>Software development portfolio by project</h2>
    ${PROJECTS.map(p => `<article><h2>${projectLink(p.id)}</h2><p>${esc(p.line)}</p><p>${esc(p.role)}</p>
      ${p.link ? `<a href="${p.link}">${esc(p.linkLabel)} · ${esc(p.title)}</a>` : ''}</article>`).join('')}
    <h2>Frequently asked questions</h2>${faq([
      ['Which Android games did Govind publish?', 'Govind Vyas independently developed and published CHAMPUL and BIZVERSE for Android through ChronoIT on Google Play. CHAMPUL brings a traditional Indian board game to online multiplayer. BIZVERSE is a business simulation with company operations, acquisitions and virtual investing. Each case study explains how its game works.',
        `<ul><li>${projectLink('champul')} · Multiplayer board game</li><li>${projectLink('bizverse')} · Business simulation</li></ul>`],
      ['Which portfolio project covers film studio content management?', 'Govind Vyas built the White Panda Creations website and admin panel at Nebula Films LLP. The public site presents the Pune studio’s Marathi film catalogue and company information. The admin panel lets non-technical studio staff manage movies, media, branding, pages and SEO without editing code.',
        `<p>Read the ${projectLink('white-panda')} case study.</p>`],
      ['Which software development projects cover operations and reporting?', 'MoneyTrack, Escort and B2D illustrate different types of operations work in Govind Vyas’s portfolio. MoneyTrack shows vendor payments and outstanding balances at Nebula Films LLP. Escort supports internal FirstCry workflows, while FirstCry’s B2D project supports operations between the business and its distributors.',
        `<ul><li>${projectLink('moneytrack')}</li><li>${projectLink('escort')}</li><li>${projectLink('b2d')}</li></ul>`],
    ])}
    ${contactLink('Discuss a software project')}`,
};

const career = {
  title: 'Full-Stack Developer Résumé | Govind Vyas',
  heading: 'Full-stack developer résumé',
  description: 'Read Govind Vyas’s full-stack developer résumé for experience at Nebula Films LLP and FirstCry, technical skills, education and software projects.',
  type: 'ProfilePage',
  body: `<p>A full-stack developer résumé summarizes work across interfaces, backends and databases. This résumé documents Govind Vyas’s software engineering experience, education and projects. Govind is based in India and has worked on web interfaces, backend APIs, database logic, internal tools and Android games.</p>
  <h2>Govind Vyas’s full-stack developer résumé</h2><p><a href="/about/#govind">About Govind Vyas</a> · India</p>
  ${careerSections(2)}
  <h2>Frequently asked questions</h2>${faq([
    ['Where has Govind Vyas worked as a software developer?', 'Govind Vyas worked as a Software Developer I at FirstCry from April 2024 to August 2025 and at Nebula Films LLP from September 2025 to July 2026. His assignments covered retail interfaces, backend development, content administration, internal workflows and reporting.',
      `<p>See the ${projectLink('ksa-pos')} and ${projectLink('white-panda')} case studies.</p>`],
    ['What did Govind Vyas study?', 'Govind Vyas completed a B.Tech in Computer Science Engineering at KBPCOE Satara, where he studied from August 2018 to October 2022. His résumé also lists a PG-DMC at Sunbeam Infotech Pvt Ltd from September 2023 to February 2024 and a finalist placement in the 2024 Sunbeam Hackathon.'],
    ['What backend and database technologies has Govind Vyas used?', 'Govind Vyas has used Node.js and Express.js to build REST APIs and MySQL and PostgreSQL for application data. His FirstCry work included maintaining the backend for retail projects and optimizing PostgreSQL queries for Escort. At Nebula Films LLP he built APIs and validation for internal reporting.',
      '<p>Read the <a href="https://nodejs.org/en/learn/getting-started/introduction-to-nodejs">official Node.js introduction</a> for an overview of the runtime.</p>'],
  ])}
  <h2>Software projects</h2><ul>${PROJECTS.map(p => `<li>${projectLink(p.id)} · ${esc(p.role)}</li>`).join('')}</ul>
  ${contactLink('Contact Govind about a software role')}`,
};

const about = {
  title: 'About Govind Vyas | Full-Stack Development',
  heading: 'About Govind Vyas',
  description: 'Meet Govind Vyas, a software developer based in India. Read about his work for business teams and Android players, then explore his projects and résumé.',
  type: 'ProfilePage',
  body: `<p id="govind">${esc(BIO)}</p>
    <img class="site-mark" src="/logo-small.webp" alt="Govind Vyas portfolio logo" width="192" height="192">
    <h2>About the developer</h2>
    <p>Govind’s portfolio is at <a href="/">govindvyas.com</a>. His software work spans internal tools, film and media content management, retail, product photoshoots and Android game development.</p>
    <h2>Career timeline</h2><p>His professional software development experience spans April 2024 through July 2026 across FirstCry and Nebula Films LLP.</p>
    <ul>${EXPERIENCE.map(job => `<li>${esc(job.title)} at ${esc(job.company)} · ${esc(job.dates)}</li>`).join('')}</ul>
    <p><a href="/career/">Full-stack developer résumé</a> · <a href="/work/">Software development portfolio</a> · <a href="https://vuejs.org/guide/introduction">Official Vue.js guide</a></p>
    <h2>Frequently asked questions</h2>${faq([
      ['Where is Govind Vyas based?', 'Govind Vyas is based in India. His portfolio includes projects for business teams at FirstCry and Nebula Films LLP, including a website and admin panel for a Pune-based Marathi film studio. It also covers a point-of-sale migration for Saudi Arabia and two Android games released through ChronoIT.'],
      ['What kinds of teams has Govind Vyas worked with?', 'Govind Vyas has worked with studio and retail teams on different parts of their software. For Nebula Films LLP he developed tools for film content and vendor payment reporting. At FirstCry he worked on retail, product photoshoot, operations and distributor systems as part of his development role.'],
      ['Where can I find Govind Vyas’s official profiles?', 'Govind Vyas links to his GitHub and LinkedIn profiles from this portfolio. The site also provides direct contact by email, phone and WhatsApp. For a project question, start with the contact information below or browse the work and résumé pages for the relevant case study.',
        `<p><a href="${CONTACT.github}">Govind Vyas on GitHub</a> · <a href="${CONTACT.linkedin}">Govind Vyas on LinkedIn</a></p>`],
    ])}
    ${contactLink('Contact the developer')}`,
};

const privacy = {
  title: 'Privacy Policy | Govind Vyas Portfolio',
  heading: 'Privacy policy',
  description: 'Read how the Govind Vyas portfolio prepares contact drafts, saves browser preferences and handles optional guide messages and voice features.',
  body: `<p>This privacy policy describes how the Govind Vyas portfolio handles contact drafts, portfolio guide conversations and browser choices.</p>
    <h2>Contact drafts</h2><p>The contact form uses information you enter, such as your name, email, optional phone number, requested time and message, to assemble a draft in your browser. Reviewing a draft does not send it to Govind Vyas. Choosing email or WhatsApp opens the draft in that service, where you can choose to send it. Those services handle the draft and message under their own policies.</p>
    <h2>The portfolio guide</h2><p>The built-in guide matches questions in your browser by default. If you enable Gemini conversation, the site sends your current guide question and up to three preceding exchanges through its Cloudflare Worker to Google Gemini for a reply. The Worker uses the connecting IP address for rate limiting. Keep sensitive information out of guide messages.</p>
    <p>Voice playback uses your browser’s speech features. If you select Speak and grant microphone access, your browser may send audio to its speech recognition provider to turn it into text.</p>
    <h2>Website delivery and browser settings</h2><p>Cloudflare serves the site and processes web requests to deliver pages and assets. Pages request Google Tag Manager from Google to load the site's tag container. Your browser may store your theme, view and voice preferences. You can remove those preferences in your browser’s site settings.</p>
    <h2>Privacy questions</h2><p>Contact <a href="mailto:${CONTACT.email}">${CONTACT.email}</a> with questions about this policy or information you have shared.</p>`,
};

const terms = {
  title: 'Website Terms | Govind Vyas Portfolio',
  heading: 'Website terms',
  description: 'Read the terms for using Govind Vyas’s portfolio, following external project links and contacting Govind about projects or meetings.',
  body: `<p>These website terms cover browsing the Govind Vyas portfolio and using its contact and guide features.</p>
    <h2>Portfolio and external projects</h2><p>The portfolio describes Govind Vyas’s role in the projects shown. The project pages include links to studio sites, app listings and professional profiles. When you visit those destinations or use the linked software, check the terms that apply there.</p>
    <h2>Contact and meeting requests</h2><p>The contact form prepares a draft for email or WhatsApp. Sending the draft starts a conversation. A call, meeting or booking time requires confirmation. Agree the scope and terms of any project directly with Govind Vyas.</p>
    <h2>Using the guide</h2><p>The guide helps you find public portfolio information. For questions about a project, use the relevant case study or <a href="/#contact">contact Govind Vyas</a>.</p>
    <p>See the <a href="/privacy/">privacy policy</a> for how these features handle information.</p>`,
};

export function pages() {
  const documents = new Map([
    ['/career/', career],
    ['/work/', work],
    ...PROJECTS.map(p => [workPath(p.id), caseStudy(p)]),
    ['/about/', about],
    ['/privacy/', privacy],
    ['/terms/', terms],
  ]);
  const out = new Map([...documents].map(([path, data]) => [path, template(path, data)]));
  const dates = new Map([['/', revision], ...[...documents].map(([path, { lastmod = revision }]) => [path, lastmod])]);
  out.set('/sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    [...dates].map(([path, date]) => '<url><loc>' + SITE_URL + path + '</loc>' + (date ? '<lastmod>' + date + '</lastmod>' : '') + '</url>').join('\n') + '\n</urlset>\n');
  out.set('/llms.txt', `# ${NAME}\n\n> ${BIO}\n\n## Portfolio\n\n` +
    `- [About Govind Vyas](${SITE_URL}/about/)\n- [Full-stack developer résumé](${SITE_URL}/career/)\n- [Software development portfolio](${SITE_URL}/work/)\n` +
    PROJECTS.map(p => `- [${p.title}](${SITE_URL + workPath(p.id)}): ${p.line}\n`).join(''));
  return out;
}

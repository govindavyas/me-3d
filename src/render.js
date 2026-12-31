import { AWARDS, BIO, CONTACT, EDUCATION, EXPERIENCE, GOALS, NAME, PROJECTS, SERVICES, SITE_DESCRIPTION, SITE_TITLE, SITE_URL, TOOLS, projectDisplay } from './content.js';

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const tel = `tel:${CONTACT.phone.replace(/\s/g, '')}`;

const items = (values) => values.map((value) => `<li>${esc(value)}</li>`).join('');

const profiles = [CONTACT.github, CONTACT.linkedin];
export const jobTitle = 'Full-stack software developer';
export const person = { '@type': 'Person', '@id': `${SITE_URL}/#person`, name: NAME, url: `${SITE_URL}/about/#govind`, jobTitle, sameAs: profiles };
const organization = {
  '@type': 'Organization', '@id': `${SITE_URL}/#organization`, name: NAME, url: `${SITE_URL}/`,
  description: BIO, email: CONTACT.email, logo: `${SITE_URL}/logo-small.webp`, sameAs: profiles,
  address: { '@type': 'PostalAddress', addressCountry: 'IN' },
  telephone: CONTACT.phone.replace(/\s/g, ''),
  contactPoint: { '@type': 'ContactPoint', telephone: CONTACT.phone.replace(/\s/g, ''), email: CONTACT.email },
};

export const schemaScript = (nodes) => `<script type="application/ld+json">${JSON.stringify({
  '@context': 'https://schema.org', '@graph': nodes,
}).replaceAll('<', '\\u003c')}</script>`;

export const footerLinks = () => '<nav class="footer-links" aria-label="Site information"><a href="/about/">About Govind Vyas</a><a href="/work/">Software projects</a><a href="/career/">Developer résumé</a><a href="/privacy/">Privacy policy</a><a href="/terms/">Terms</a></nav>';

export const faq = (questions) => questions.map(([question, answer, more = '']) =>
  `<h3>${esc(question)}</h3><p>${esc(answer)}</p>${more}`).join('') + schemaScript([{
    '@type': 'FAQPage', mainEntity: questions.map(([name, answer, more = '']) => ({
      '@type': 'Question', name, acceptedAnswer: { '@type': 'Answer', text: more ? `<p>${esc(answer)}</p>${more}` : answer },
    })),
  }]);

export const careerSections = (level) => `
    <section${level === 2 ? ' id="experience"' : ''}><h${level}>Professional experience</h${level}>
      ${EXPERIENCE.map((job) => `<article>
        <h${level + 1}>${esc(job.title)} · ${esc(job.company)}</h${level + 1}><p class="kind">${esc(job.dates)}</p>
        <ul>${items(job.items)}</ul>
      </article>`).join('')}
    </section>
    <section${level === 2 ? ' id="education"' : ''}><h${level}>Education</h${level}><ul>${items(EDUCATION)}</ul></section>
    <section${level === 2 ? ' id="achievements"' : ''}><h${level}>Recognition</h${level}><ul>${items(AWARDS)}</ul></section>`;

export const SLOTS = {
  favicon: () => '<link rel="icon" href="/favicon.ico" type="image/x-icon" sizes="16x16 32x32 48x48 96x96">',
  googleTagManager: () => `<script async src="https://www.googletagmanager.com/gtm.js?id=GTM-MKB7VNXF"></script>
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
  </script>`,
  homeMeta: () => `<title>${esc(SITE_TITLE)}</title>
  <meta name="description" content="${esc(SITE_DESCRIPTION)}">
  <meta property="og:title" content="${esc(SITE_TITLE)}">
  <meta property="og:description" content="${esc(SITE_DESCRIPTION)}">
  <meta name="twitter:title" content="${esc(SITE_TITLE)}">
  <meta name="twitter:description" content="${esc(SITE_DESCRIPTION)}">`,
  summary: () => esc(BIO),
  bio: () => `<p>Govind Vyas builds full-stack web applications, including admin dashboards and internal tools. His portfolio covers ${PROJECTS.length} projects. Govind published ${PROJECTS.filter(p => p.company === 'ChronoIT').length} Android games through ChronoIT. One of those games, CHAMPUL, brings a traditional 5×5 board to online play for two to four players.</p>`,
  career: () => careerSections(3),
  homeFaq: () => `<section class="home-faq sheet" aria-labelledby="home-faq-title"><h2 id="home-faq-title">Questions about working with a full-stack software developer in India</h2>${faq([
    ['What can Govind Vyas build for a business team?', 'Govind Vyas builds web applications for business teams, including internal tools, admin dashboards, content management interfaces and REST APIs. The portfolio includes a vendor payment dashboard for Nebula Films LLP and a public website and admin panel that lets White Panda Creations staff update studio content.', '<p><a href="/work/moneytrack/">MoneyTrack vendor payment dashboard</a> · <a href="/work/white-panda/">White Panda Creations website and admin panel</a></p>'],
    ['How do I discuss a software project with Govind Vyas?', 'You can discuss a software project with Govind Vyas by describing the workflow, application or API you need and sharing it by email or WhatsApp. The contact form prepares a draft you can review before sending. You can also use the form to request a call or meeting.', '<ol><li><a href="#contact" data-go="contact">Open the project contact form</a>.</li><li>Describe your project or request a call.</li><li>Review the draft and send it by email or WhatsApp.</li></ol>'],
    ['Which technologies does Govind Vyas use for web applications?', 'Govind Vyas uses Vue.js and Angular for frontends, Node.js and Express.js for backend applications, and MySQL and PostgreSQL for data. The portfolio shows how those technologies fit together in different systems, including a Vue 3 point-of-sale migration and AngularJS work on an operations tool.', '<p><a href="/work/ksa-pos/">FirstCry’s Vue 3 point-of-sale migration</a> · <a href="https://vuejs.org/guide/introduction">Official Vue.js guide</a></p>'],
  ])}</section>`,
  footerLinks,
  projects: () => PROJECTS.map((p, i) => `
    <article class="work" data-i="${i}" data-theme="${esc(p.theme || 'default')}">
      <img class="work-display" src="./thumbs/${projectDisplay(p).split('/').pop()}" data-full="${esc(projectDisplay(p))}" alt="" loading="lazy" width="762" height="${p.id === 'blog' ? 476 : 508}">
      <p class="kind">${esc([p.company, p.status || p.kind].filter(Boolean).join(' · '))}</p>
      <h3>${esc(p.shortTitle || p.title)}</h3>
      <p>${esc(p.line)}</p>
      <p class="work-tech">${esc(p.stack.slice(0, 3).join('  ·  '))}</p>
      <a class="btn" href="/work/${p.id}/" aria-label="View project — ${esc(p.title)}" data-work="${i}">View project <span aria-hidden="true">↗</span></a>
    </article>`).join(''),
  services: () => SERVICES.map((s, i) => `
    <li class="card" data-i="${i}" data-color="${s.color}">
      <div class="card-turn">
        <button class="face front" type="button" aria-label="${esc(s.id)}: turn the card over">
          <img src="./thumbs/${esc(s.pose)}.webp" data-full="./govind/${esc(s.pose)}.webp" loading="lazy" alt="" decoding="async" fetchpriority="low" width="620" height="620">
          <span class="card-name">${esc(s.id)}</span>
        </button>
        <div class="face back">
          <h2>${esc(s.id)}</h2>
          <p>${esc(s.line)}</p>
          <ul>${s.items.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
          <button class="btn" type="button" data-service="${esc(s.id)}">Discuss this area</button>
          <button class="link" type="button" data-unflip>Turn back</button>
        </div>
      </div>
    </li>`).join(''),
  goals: () => GOALS.map((g, i) => `<button type="button" class="goal" data-goal="${i}" aria-pressed="${i === 0}">${esc(g.label)}</button>`).join(''),
  tools: () => TOOLS.map((t) => `<li data-tool="${esc(t)}">${esc(t)}</li>`).join(''),
  options: () => '<option>General enquiry</option>' + SERVICES.map((s) => `<option>${esc(s.id)}</option>`).join('') + '<option>Something else</option>',
  directs: () => `
    <p>Contact me directly</p>
    <a href="${tel}">Call ${esc(CONTACT.phone)}</a>
    <a href="${CONTACT.whatsapp}" target="_blank" rel="noopener noreferrer">WhatsApp</a>
    <a href="mailto:${CONTACT.email}">${esc(CONTACT.email)}</a>
    <a href="${CONTACT.github}" target="_blank" rel="noopener">GitHub</a>
    <a href="${CONTACT.linkedin}" target="_blank" rel="noopener">LinkedIn</a>`,
  schema: () => schemaScript([
    { '@type': 'WebSite', '@id': `${SITE_URL}/#site`, name: NAME, url: `${SITE_URL}/`, publisher: { '@id': organization['@id'] } },
    { ...person, description: BIO, image: `${SITE_URL}/govind/portrait.webp`,
      email: CONTACT.email, telephone: CONTACT.phone, sameAs: profiles },
    organization,
  ]),
};

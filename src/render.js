import { AWARDS, BIO, CONTACT, EDUCATION, EXPERIENCE, GOALS, PROJECTS, SERVICES, STATS, TOOLS, projectDisplay } from './content.js';

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const tel = CONTACT.phone.replace(/\s/g, '');

const items = (values) => values.map((value) => `<li>${esc(value)}</li>`).join('');

export const person = { '@type': 'Person', '@id': 'https://govindvyas.com/#person', image: 'https://govindvyas.com/govind/portrait.webp', name: 'Govind Vyas', url: 'https://govindvyas.com/',
    jobTitle: 'Full-stack Software Developer', email: CONTACT.email, telephone: tel,
    address: { '@type': 'PostalAddress', addressCountry: 'IN' },
    sameAs: [CONTACT.github, CONTACT.linkedin],
    knowsAbout: SERVICES.map((s) => s.id) };

export const SLOTS = {
  bio: () => `<p>${esc(BIO)}</p><ul class="bio-stats">${items(STATS)}</ul>`,
  career: () => `
    <section><h3>Professional experience</h3>
      ${EXPERIENCE.map((job) => `<article>
        <h4>${esc(job.title)} · ${esc(job.company)}</h4><p class="kind">${esc(job.dates)}</p>
        <ul>${items(job.items)}</ul>
      </article>`).join('')}
    </section>
    <section><h3>Education</h3><ul>${items(EDUCATION)}</ul></section>
    <section><h3>Recognition</h3><ul>${items(AWARDS)}</ul></section>`,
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
          <h3>${esc(s.id)}</h3>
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
    <a href="${CONTACT.whatsapp}" target="_blank" rel="noopener noreferrer">WhatsApp · ${esc(CONTACT.phone)}</a>
    <a href="mailto:${CONTACT.email}">${esc(CONTACT.email)}</a>
    <a href="${CONTACT.github}" target="_blank" rel="noopener">GitHub</a>
    <a href="${CONTACT.linkedin}" target="_blank" rel="noopener">LinkedIn</a>`,
  schema: () => `<script type="application/ld+json">${JSON.stringify({
    '@context': 'https://schema.org', '@graph': [
    { '@type': 'WebSite', '@id': 'https://govindvyas.com/#site', name: 'Govind Vyas', url: 'https://govindvyas.com/', publisher: { '@id': 'https://govindvyas.com/#person' } },
    person],
  })}</script>`,
};

import { observeImages, showImage, startImages } from './images.js';
import '@fontsource/dela-gothic-one/latin-400.css';

import Lenis from 'lenis';
import { aisleStart, ORDER, workIndex } from './rooms.js';
import { createRengoku } from './rengoku.js';
import { createGuide } from './guide.js';
import { CONTACT, GOALS, PROJECTS, projectDisplay } from './content.js';

const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const root = document.documentElement, clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const preference = matchMedia('(prefers-reduced-motion: reduce)');
let simple = false;
try { simple = localStorage.getItem('simple') === 'yes'; } catch {}
const still = simple || preference.matches;
preference.addEventListener('change', () => location.reload());
const viewButton = $('#simple-view');
viewButton.textContent = simple ? 'Use castle view' : 'Simple view';
viewButton.hidden = preference.matches;
viewButton.onclick = () => {
  try { localStorage.setItem('simple', simple ? 'no' : 'yes'); } catch { return; }
  location.reload();
};
const aliases = { hero: 'top', projects: 'work', experience: 'about', education: 'about', achievements: 'about' };
function resolveRoom() {
  const key = location.hash.slice(1);
  return Object.hasOwn(aliases, key) ? aliases[key] : ORDER.includes(key) ? key : 'top';
}
const originalHash = location.hash.slice(1);
const initial = resolveRoom();
const careerHash = () => ['#education','#experience','#achievements'].includes(location.hash);
const lite = matchMedia('(max-width: 820px), (pointer: coarse)').matches;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const loaded = (part) => root.style.setProperty('--load', part);

// Without WebGL, or with reduced motion, the site is a normal page with a still castle on top.
let journey = null;
if (!still) {
  try {
    const fonts = Promise.all([document.fonts.load('80px "Dela Gothic One"', 'Govind'), document.fonts.load('18px "Anek Latin Variable"')]);
    await window.castleDownload;
    if (!window.portfolioFallback) {
      const [{ createJourney }] = await Promise.all([import('./journey.js'), Promise.race([fonts, wait(650)])]);
      if (!window.portfolioFallback) {
        loaded(0.92);
        await new Promise(resolve => setTimeout(resolve, 0));
        if (!window.portfolioFallback) journey = createJourney($('#stage'), { lite, theme: root.dataset.theme || 'dark' });
      }
    }
  } catch (e) { console.warn('3D view is off:', e.message); $('#stage').remove(); }
}
clearTimeout(window.startDeadline);
$('#skip-loading')?.remove();
const flat = still || !journey;
root.classList.remove('basic','flat');
root.classList.add(flat ? 'flat' : 'journey');
journey?.resize();

const sections = ORDER.map((id) => document.getElementById(id));
let tops = [];
const measure = () => { tops = sections.map((s) => [s.offsetTop, s.offsetHeight]); };
const progress = () => {
  const y = scrollY;
  let i = tops.findLastIndex(([t]) => y >= t - 1);
  i = Math.max(0, i);
  // The page can only scroll until the last screen, so stretch the final section to finish there.
  const h = i === tops.length - 1 ? Math.max(1, tops[i][1] - innerHeight) : tops[i][1];
  return i + clamp((y - tops[i][0]) / h, 0, 0.9999);
};
measure();
new ResizeObserver(measure).observe(document.body);

const lenis = flat ? null : new Lenis({ allowNestedScroll: true, lerp: 0.11, wheelMultiplier: 0.95 });

// ---- Dark and light theme ----
const themeBtn = $('#theme-btn');
function setTheme(name, save) {
  if (name === 'light') root.dataset.theme = 'light'; else delete root.dataset.theme;
  themeBtn.setAttribute('aria-label', name === 'light' ? 'Switch to dark theme' : 'Switch to light theme');
  $('meta[name=theme-color]').content = name === 'light' ? '#fffaf2' : '#070505';
  journey?.setTheme(name);
  if (flat) journey?.draw(0.3, 1, 0.016, true);
  if (save) try { localStorage.setItem('theme', name); } catch { /* private window: the choice lasts for this visit */ }
}
setTheme(root.dataset.theme || 'dark');
themeBtn.addEventListener('click', () => setTheme(root.dataset.theme === 'light' ? 'dark' : 'light', true));

// ---- Moving between rooms ----
const menu = $('#menu'), menuBtn = $('#menu-btn');
const setMenu = (open) => { menu.classList.toggle('open', open); menuBtn.setAttribute('aria-expanded', open); };
menuBtn.addEventListener('click', () => setMenu(!menu.classList.contains('open')));

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); menuBtn.focus(); }
});
addEventListener('resize', () => { if (innerWidth > 760) setMenu(false); });
// Optional analytics consumers receive only known IDs, never form or chat data.
const record = (event, item) => window.dispatchEvent(new CustomEvent('portfolio:action', { detail: { event, item } }));
document.addEventListener('click', event => {
  const a = event.target.closest('a');
  if (!a) return;
  if (a.hostname === 'wa.me' || a.protocol === 'mailto:') record('contact_intent', a.hostname === 'wa.me' ? 'whatsapp' : 'email');
  const proof = PROJECTS.find(p => p.link === a.href);
  if (proof) record('project_reference', proof.id);
});
let roomTimer;
function syncRoom(id, push = false) {
  if (id.startsWith('hub') || id === 'end') return;
  const hash = id === 'top' ? '' : '#' + id;
  if (location.hash !== hash) history[push ? 'pushState' : 'replaceState'](null, '', location.pathname + location.search + hash);
}
function prioritize(id) {
  if (id === 'work') journey?.prioritize(0);
  if (id === 'skills') $$('.front img[data-full]').forEach(img => {
    if (img.src.includes('/thumbs/')) { img.loading = 'eager'; showImage(img, img.dataset.full); }
  });
}
addEventListener('hashchange', () => {
  if (careerHash()) { location.assign('/career/' + location.hash); return; }
  go(resolveRoom(), false);
});

function go(id, push = true) {
  setMenu(false);
  const target = document.getElementById(id);
  const destination = () => target.offsetTop + (id === 'top' ? 0 : 2);
  prioritize(id);
  syncRoom(id, push);
  if (flat) { target.scrollIntoView(); return; }
  if (!journey.flying && Math.abs(scrollY - destination()) < 20) return;
  const from = progress();
  clearTimeout(roomTimer);
  lenis.stop();
  root.classList.add('flying');
  // Start the camera immediately. Swap sticky layers after main's 240ms fade
  // so the new room never flashes or rasterizes over a departing frame.
  roomTimer = setTimeout(() => {
    lenis.scrollTo(destination(), { immediate: true, force: true });
  }, 280);
  journey.fly(id, from, () => {
    root.classList.remove('flying');
    lenis.start();
    const h = target.querySelector('h1, h2');
    if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
  });
}
document.addEventListener('click', (e) => {
  const a = e.target.closest('[data-go]');
  if (a) { e.preventDefault(); go(a.dataset.go); }
});

// ---- Work: one caption per frame ----
const works = $$('.work'), count = $('.count');
const stepButtons = $$('.gallery-nav button');
const captions = $('.works');
let active = -1;
function setWork(i) {
  if (i === active) return;
  active = i;
  journey?.prioritize(i);
  count.setAttribute("aria-label", PROJECTS[i].title + ", " + (i + 1) + " of " + works.length);
  works.forEach((w, k) => { w.classList.toggle('on', k === i); w.classList.toggle('past', k < i); w.inert = k !== i; });
  count.textContent = `${String(i + 1).padStart(2, '0')} / ${String(works.length).padStart(2, '0')}`;
  stepButtons[0].disabled = i === 0;
  stepButtons[1].disabled = i === works.length - 1;
}
stepButtons.forEach((button) => button.addEventListener('click', () => {
  const [start, height] = tops[ORDER.indexOf('work')];
  const index = clamp(active + Number(button.dataset.step), 0, works.length - 1);
  lenis.scrollTo(start + height * index / (works.length + 1) + 2, { duration: 0.85 });
}));

// ---- Skills: a deck of skill cards that deals itself out with the scroll ----
const cards = $$('.card'), deck = $('.deck');
let cardWidth = cards[0].offsetWidth;
new ResizeObserver(([entry]) => {
  cardWidth = entry.contentRect.width;
  lastT = -1;
}).observe(cards[0]);
let preparingDeck = !flat && !lite && !document.hidden;
if (preparingDeck) root.classList.add('preparing-deck');
function placeCards(t) {
  // Prime both the upright center card and the rotated neighbors.
  const p = preparingDeck ? 0 : clamp(t - 5, 0, 1);
  const at = clamp(p / 0.78, 0, 1) * (cards.length - 1), gap = Math.min(cardWidth * 1.08, innerWidth * 0.86);
  const enter = preparingDeck ? 1 : clamp((t - 4.78) / 0.26, 0, 1);
  const deal = 1 - (1 - enter) ** 3;
  cards.forEach((c, i) => {
    const d = i - at, a = Math.abs(d);
    c.style.transform = `translate3d(${d * gap * deal}px, ${(Math.min(a, 4) ** 1.7 * 16) + (1 - deal) * 420}px, 0) rotate(${d * 4.5 * deal}deg) scale(${1 - Math.min(a, 1) * 0.1})`;
    c.style.zIndex = 20 - Math.round(a * 2);
    c.classList.toggle('near', a < 0.5);
  });
}
function flip(card, on) {
  for (const c of cards) {
    const turned = c === card && on;
    if (turned === c.classList.contains('turned')) continue;
    c.classList.toggle('returning', !turned);
    c.classList.toggle('turned', turned);
    $('.back', c).inert = !turned;
    $('.front', c).inert = turned;
    if (!turned) {
      const turns = $('.card-turn', c).getAnimations();
      Promise.allSettled(turns.map((a) => a.finished)).then(() => c.classList.remove('returning'));
    }
  }
  $(on ? '.back .btn' : '.front', card).focus({ preventScroll: true });
}
const scrollToCard = (i) => {
  const s = $('#skills');
  lenis?.scrollTo(s.offsetTop + s.offsetHeight * 0.78 * (i / (cards.length - 1)) + 2, { duration: 0.7 });
};
cards.forEach((c, i) => {
  $('.back', c).inert = true;
  $('.front', c).addEventListener('click', () => { if (!flat && !c.classList.contains('near')) scrollToCard(i); flip(c, true); });
  $('.front', c).addEventListener('focus', (e) => { if (!flat && e.target.matches(':focus-visible') && !c.classList.contains('near')) scrollToCard(i); });
  $('[data-unflip]', c).addEventListener('click', () => flip(c, false));
});
deck.addEventListener('keydown', (e) => { const c = e.target.closest('.card.turned'); if (e.key === 'Escape' && c) flip(c, false); });

// ---- Tools: pick a goal, see its tools light up ----
const service = $('#f-service');
let suggestedService = false;
service.addEventListener('change', () => { suggestedService = false; });
function suggest(value) {
  service.value = value;
  suggestedService = true;
}
let goal = GOALS[0];
function setGoal(i) {
  goal = GOALS[i];
  $$('.goal').forEach((b, k) => b.setAttribute('aria-pressed', k === i));
  $('.how').textContent = goal.how;
  const tools = document.createElement('span');
  tools.className = 'sr';
  tools.textContent = ' Highlighted tools include ' + goal.tools.join(', ');
  $('.how').append(tools);
  $$('.tools li').forEach((l) => l.classList.toggle('lit', goal.tools.includes(l.dataset.tool)));
  journey?.setTools(goal.tools);
}
$$('.goal').forEach((b, i) => b.addEventListener('click', () => setGoal(i)));
setGoal(0);
$('#goal-go').addEventListener('click', () => { suggest(goal.service); go('contact'); });
$$('[data-service]').forEach((b) => b.addEventListener('click', () => { suggest(b.dataset.service); go('contact'); }));

// ---- Project dialog ----
const wd = $('#work-dialog');
const openDialog = (d) => { d.showModal(); lenis?.stop(); };
function openWork(i) {
  const p = PROJECTS[i];
  record('project_open', p.id);
  $('#wd-title').textContent = p.title;
  $('.kind', wd).textContent = [p.kind, p.company, p.dates].filter(Boolean).join(' · ');
  $('.more', wd).textContent = p.more;
  $('.role', wd).textContent = `My role: ${p.role}`;
  const status = $('.project-status', wd), art = $('.project-art', wd);
  status.hidden = !p.status;
  status.textContent = p.status || '';
  art.hidden = !p.artwork;
  if (p.artwork) {
    art.width = p.screenshot ? 1200 : 512;
    art.height = p.screenshot ? 630 : 512;
    art.src = `./projects/${p.artwork}.webp`;
  }
  wd.dataset.theme = p.theme || 'default';

  const link = $('.project-link', wd), button = $('a', link);
  link.hidden = !p.link;
  if (p.link) {
    button.href = p.link;
    button.textContent = p.linkLabel;
  } else button.removeAttribute('href');

  const display = $('.project-display', wd);
  display.width = 384;
  display.height = p.id === 'blog' ? 240 : 256;
  showImage(display, projectDisplay(p));
  $('#case-link').href = '/work/' + p.id + '/';
  display.alt = p.screenshot ? `${p.title} homepage screenshot` : `${p.title} project artwork`;
  const fullSize = $('.full-screenshot', wd);
  fullSize.hidden = !p.screenshot;
  if (p.screenshot) fullSize.href = p.screenshot;
  else fullSize.removeAttribute('href');
  display.hidden = false;

  const gallery = $('.project-gallery', wd);
  gallery.hidden = !p.gallery?.length;
  gallery.replaceChildren(...(p.gallery || []).map((asset, index) =>
    Object.assign(document.createElement('img'), {
      src: `./thumbs/${asset}.webp`,
      alt: `${p.title} official Google Play screenshot ${index + 1}`,
      loading: 'lazy',
    })));

  const populate = (selector, items = []) => {
    const list = $(selector, wd);
    if (list.parentElement.tagName === 'SECTION') list.parentElement.hidden = !items.length;
    list.replaceChildren(...items.map((item) => Object.assign(document.createElement('li'), { textContent: item })));
  };
  populate('.project-features ul', p.features);
  populate('.project-highlights ul', p.highlights);
  populate('.project-stack', p.stack);
  openDialog(wd);
  wd.scrollTop = 0;
  wd.firstElementChild.scrollTop = 0;
  $$('img', gallery).forEach((img,i) => showImage(img, './projects/' + p.gallery[i] + '.webp'));
}
$('#career-open').addEventListener('click', e => {
  if (e.ctrlKey || e.metaKey) return;
  e.preventDefault(); openDialog($('#career-dialog'));
});
$$('[data-work]').forEach((b) => b.addEventListener('click', e => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); openWork(b.dataset.work); }));
$$('dialog').forEach((d) => {
  d.addEventListener('close', () => { lenis?.start(); });
  d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('[data-close]')) d.close(); });
});

// ---- Contact form: validate the details and prepare an email draft ----
const form = $('#form'), when = $('.when');
const setKind = (kind) => { when.hidden = !['Call', 'Meeting', 'Booking'].includes(kind); };
form.addEventListener('change', (e) => { if (e.target.name === 'kind') {
    setKind(e.target.value);
    if (suggestedService && e.target.value === 'Hire') { service.selectedIndex = 0; suggestedService = false; }
    $('#e-when').textContent = '';
  } });
// The guide opens the form with the right choices already made.
function startForm({ service: s, kind }) {
  suggest(s || 'General enquiry');
  if (kind) { form.elements.kind.value = kind; setKind(kind); }
  go('contact');
}
const rules = {
  when: (v) => when.hidden || Date.parse(v) > Date.now() ? '' : 'Choose a future date and time.',
  name: (v) => (v ? '' : 'Enter your name.'),
  phone: (v) => (!v || v.replace(/\D/g, '').length >= 10 && v.replace(/\D/g, '').length <= 15 && /^[+\d\s()-]+$/.test(v) ? '' : 'Enter the full number, at least 10 digits.'),
  email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? '' : 'Use an email like this: name@example.com'),
  message: (v) => (v ? '' : 'Say in one line what you need.'),
};
function check(name) {
  const el = form.elements[name], msg = rules[name](el.value.trim());
  $(`#e-${name}`).textContent = msg;
  el.setAttribute('aria-invalid', !!msg);
  return !msg;
}
for (const n of Object.keys(rules)) form.elements[n].addEventListener('input', () => form.elements[n].getAttribute('aria-invalid') === 'true' && check(n));
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const bad = Object.keys(rules).filter((n) => !check(n));
  if (bad.length) { form.elements[bad[0]].focus(); return; }
  const d = Object.fromEntries(new FormData(form)), v = (s) => String(s || '').trim();
  const lines = ['Hi Govind,', '', v(d.message), '', `From: ${v(d.name)}`, `Email: ${v(d.email)}`];
  if (v(d.phone)) lines.push(`Phone: ${v(d.phone)}`);
  if (!when.hidden && d.when) lines.push(`Time: ${new Date(d.when).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })} (${Intl.DateTimeFormat().resolvedOptions().timeZone})`);
  const subject = encodeURIComponent(`${d.kind}: ${d.service}`);
  const body = encodeURIComponent(lines.join('\r\n'));
  $('#sent-again').href = `mailto:${CONTACT.email}?subject=${subject}&body=${body}`;
  const message = [d.kind + ' · ' + d.service, '', ...lines].join('\n');
  $('#sent-whatsapp').href = CONTACT.whatsapp + '?text=' + encodeURIComponent(message);
  $('#draft').value = message;
  $('#copy').textContent = 'Copy draft';
  openDialog($('#sent'));
});

form.inert = false;
$('#copy').onclick = async () => {
  try { await navigator.clipboard.writeText($('#draft').value); $('#copy').textContent = 'Copied'; }
  catch { $('#draft').select(); $('#copy').textContent = 'Select and copy the draft'; }
};
// ---- Guide ----
const avatar = createRengoku($('#blob'), still);
createGuide({ go, openWork, startForm, setTheme, avatar });

// ---- Pointer: the camera leans a little, and castle doors are clickable ----
const hubBox = $('#hub');
let outside = true;
if (!flat) {
  const free = (e) => outside && !journey.flying && !e.target.closest('a, button, input, #guide, #bar, dialog');
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    journey.pointer.x = (e.clientX / innerWidth) * 2 - 1; journey.pointer.y = (e.clientY / innerHeight) * 2 - 1;
    const id = free(e) ? journey.pick(e.clientX, e.clientY) : null;
    if (!e.target.closest('#hub')) { journey.highlight(id); }
    document.body.style.cursor = id ? 'pointer' : '';
  }, { passive: true });
  addEventListener('click', (e) => { const id = free(e) && journey.pick(e.clientX, e.clientY); if (id) go(id); });
  $$('#hub-rooms button').forEach((b) => {
    for (const on of ['pointerenter', 'focus']) b.addEventListener(on, () => journey.highlight(b.dataset.go));
    for (const off of ['pointerleave', 'blur']) b.addEventListener(off, () => journey.highlight(null));
  });
}
const NAMES = { about: 'About', work: 'Work', skills: 'Skills', tools: 'Tools', contact: 'Contact' };

const menuLinks = $$('#menu a'), hubButtons = $$('#hub-rooms button');
const hero = $('.hero'), hubLabel = $('#hub-next span');
function updatePage(t) {
  const i = Math.floor(t), p = t - i, id = ORDER[i], sec = sections[i];
  const changedRoom = i !== Math.floor(lastT);
  if (changedRoom) {
    root.dataset.at = id;
    if (!journey.flying) syncRoom(id);
    if (id === 'hub-2') prioritize('skills');
    outside = sec.classList.contains('outside');
    if (sec.dataset.next) {
      hubLabel.textContent = `Next room: ${NAMES[sec.dataset.next]}`;
      hubButtons.forEach((button) => button.classList.toggle('next', button.dataset.go === sec.dataset.next));
    }
    for (const link of menuLinks) {
      if (link.dataset.go === id) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    }
  }

  const entering = p > 1 - (innerHeight * 0.55) / tops[i][1];
  if (changedRoom) sections.forEach((section, index) => section.classList.toggle('in', index === i));
  sections[i + 1]?.classList.toggle('in', entering);
  const showHub = sec.classList.contains('hub') && p > 0.27 && p < 0.72;
  if (showHub !== hubBox.classList.contains('on')) {
    hubBox.classList.toggle('on', showHub);
    hubBox.inert = !showHub;
  }
  if (id === 'top' || changedRoom) {
    hero.style.setProperty('--out', id === 'top' ? clamp((p - 0.12) / 0.26, 0, 1) : 1);
    hero.inert = id !== 'top' || p > 0.36;
  }
  if (id === 'work') {
    const aisle = t >= aisleStart;
    if (captions.inert !== aisle) captions.inert = aisle;
    setWork(workIndex(t));
  }
  else if (sections[i + 1]?.id === 'work' && entering) { captions.inert = false; setWork(0); }
  if (changedRoom || (t >= 4.78 && t <= 5.78) || (lastT >= 4.78 && lastT <= 5.78)) placeCards(t);
}

let last = performance.now(), lastT = -1;
function frame(now) {
  requestAnimationFrame(frame);
  if (document.hidden) return;
  lenis?.raf(now);
  const t = progress();
  // Keep mobile scrolling responsive while reducing idle animation work on the opening screen.
  if (lite && t < 1 && t === lastT && !journey.flying && now - last < 32) return;
  const dt = Math.min(0.1, (now - last) / 1000); last = now;
  if (t !== lastT) { updatePage(t); lastT = t; }
  journey.draw(t, now / 1000, dt, false);
  if (!(root.dataset.at === 'contact' && innerWidth <= 760)) avatar.draw(now / 1000);
}

let resizing;
addEventListener('resize', () => { clearTimeout(resizing); resizing = setTimeout(() => { journey?.resize(); measure(); lastT = -1; if (flat) journey?.draw(0.3, 1, 0.016, true); }, 120); });

if (flat) {
  works.forEach((w) => { w.inert = false; });
  sections.forEach((s) => s.classList.add('in'));
  journey?.draw(0.3, 1, 0.016, true);
  avatar.draw(1.7);
} else {
  const start = location.hash ? initial : null;
  if (start) { history.scrollRestoration = 'manual'; measure(); lenis.scrollTo(document.getElementById(start).offsetTop + 2, { immediate: true, force: true }); }
  prioritize(initial);
  journey.prepareRooms().catch(error => console.warn('Room preparation:', error.message));
  journey.draw(progress(), 0, 0.016, false);
}

// ---- Opening: the ring closes, then the doors slide apart ----
const intro = $('#intro');
if (flat || document.hidden) {
  preparingDeck = false;
  root.classList.remove('preparing-deck');
  intro.remove();
}
else {
  loaded(1);
  await wait(Math.max(50, 1000 - performance.now())); // no flash on a fast connection
  await Promise.race([Promise.all($('.fill', intro).getAnimations().map((a) => a.finished)), wait(1500)]); // the ring has closed
  if (preparingDeck) {
    preparingDeck = false;
    root.classList.remove('preparing-deck');
    placeCards(progress());
  }
  intro.classList.add('open');
  root.classList.add('ready');
  requestAnimationFrame(frame);
  setTimeout(() => journey.freezeShadows(), 4000);
  setTimeout(() => intro.remove(), 1200);
}
root.classList.add('ready');
// Start the background upgrades as soon as the castle opens. The portrait is
// queued first, followed by the gallery images in walking order.
if (journey) startImages();
observeImages(flat);
if (flat) {
  if (location.hash) document.getElementById(initial)?.scrollIntoView();
  const visible = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) syncRoom(entry.target.id);
  }, { rootMargin:'-20% 0px -65% 0px' });
  sections.forEach(section => visible.observe(section));
}
if (['experience','education','achievements'].includes(originalHash)) openDialog($('#career-dialog'));
if (import.meta.env.DEV || new URLSearchParams(location.search).has('debug')) window.__site = { journey, go, progress, measure };

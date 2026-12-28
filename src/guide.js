// The guide's window: the character, the conversation, voice in and out, and the trips to rooms.
// What it says is in answers.js; how it understands is in brain.js.

import { createBrain } from './brain.js';
import { IDLE } from './answers.js';

const $ = (s) => document.querySelector(s);

// Answers that change the look in its eyes.
const FACE = { joke: 'happy', greet: 'happy', howareyou: 'happy', thanks: 'happy', praise: 'happy', bye: 'happy', hello: 'happy', lost: 'wide', offtopic: 'wide', insult: 'wide', price: 'wide', tour: 'happy', theme: 'wide' };

export function createGuide({ go, openWork, startForm, setTheme, avatar }) {
  const box = $('#guide-box'), btn = $('#blob-btn'), log = $('#guide-log'), next = $('#guide-next'), mic = $('#mic'), input = $('#guide-in'), voice = $('#voice');
  const brain = createBrain(), small = () => innerWidth < 761, root = document.documentElement;
  let idle, travel;
  const ai = $('#guide-ai');
  const hinglish = $('#guide-hinglish'), micNote = $('#mic-note');
  let history = [], pending;
  function cancelReply() {
    pending?.abort();
    pending = null;
    log.removeAttribute('aria-busy');
    log.querySelector('[data-thinking]')?.remove();
  }
  ai.addEventListener('change', () => {
    cancelReply();
    history = [];
  });

  function speak(line) {
    window.speechSynthesis?.cancel();
    if (!voice.checked || !('speechSynthesis' in window)) return;
    const u = new SpeechSynthesisUtterance(line);
    const voices = speechSynthesis.getVoices();
    const lang = hinglish.checked && /[\u0900-\u097f]/.test(line) ? 'hi-IN' : 'en-IN';
    u.voice = voices.find(v => v.lang.replace('_', '-').toLowerCase() === lang.toLowerCase()) ||
      voices.find(v => v.lang.startsWith(lang.slice(0, 2))) || null;
    u.lang = u.voice?.lang || lang;
    u.onstart = () => { avatar.energy = 0.7; };
    u.onend = u.onerror = () => { avatar.energy = 0; };
    speechSynthesis.speak(u);
  }

  // Wait for a flight that is already on its way, then do the thing.
  function whenLanded(fn, delay = 0) {
    clearTimeout(travel);
    travel = setTimeout(() => (root.classList.contains('flying') ? whenLanded(fn, 200) : fn()), delay);
  }
  function run(a, delay = 0, keepOpen = false) {
    if (a.ask) return ask(a.ask);
    if (a.theme) return setTheme(a.theme === 'other' ? (root.dataset.theme === 'light' ? 'dark' : 'light') : a.theme, true);
    whenLanded(() => {
      if (small() && !keepOpen) toggle(false, false);
      if (a.work !== undefined) openWork(a.work);
      else if (a.service || a.kind) startForm(a);
      else if (a.go) go(a.go);
    }, delay);
  }

  function say(who, text) {
    const p = document.createElement('p');
    p.className = who; p.textContent = text;
    log.append(p);
    while (log.children.length > 60) log.firstChild.remove();
    log.scrollTop = who === 'me' ? log.scrollHeight : p.offsetTop - log.offsetTop - 60;
  }
  function button(a, main) {
    const el = document.createElement(a.href ? 'a' : 'button');
    el.textContent = a.label;
    if (main) el.className = 'main';
    if (a.href) { el.href = a.href; if (a.href.startsWith('http')) { el.target = '_blank'; el.rel = 'noopener'; } }
    else { el.type = 'button'; el.addEventListener('click', () => run(a)); }
    return el;
  }
  function show(a, aloud = true) {
    say('guide', a.text);
    avatar.feel(FACE[a.id.split('+')[0]] || '');
    const asks = (a.chips || []).map((c) => ({ label: c, ask: c }));
    next.replaceChildren(...(a.actions || []).slice(0, 4).map((x) => button(x, true)), ...asks.slice(0, Math.max(2, 4 - (a.actions || []).length)).map((x) => button(x)));
    box.classList.toggle('touring', !!a.touring);
    if (aloud) speak(a.text);
    if (a.auto) run(a.auto, 700, a.id === 'tour');
    clearTimeout(idle);
    idle = setTimeout(() => !box.hidden && !document.hidden && say('guide', IDLE.text), 90000);
  }
  async function ask(q) {
    q = q.trim().slice(0, 300);
    if (!q) return;
    cancelReply();
    clearTimeout(travel);
    clearTimeout(idle);
    say('me', q);
    const local = brain.reply(q);
    if (!ai.checked || local.auto || local.touring || local.id === 'tour-end') {
      show(local);
      return;
    }
    const controller = new AbortController();
    pending = controller;
    log.setAttribute('aria-busy', 'true');
    say('guide', 'Thinking…');
    log.lastElementChild.dataset.thinking = '';
    const turns = [...history, { role: 'user', text: q }];
    let answer = local;
    let unavailable = false;
    try {
      const response = await fetch('/api/guide', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.any([controller.signal, AbortSignal.timeout(12000)]),
        body: JSON.stringify({ turns, hinglish: hinglish.checked }),
      });
      if (!response.ok) throw new Error('Gemini unavailable');
      const { text } = await response.json();
      if (typeof text !== 'string' || !text.trim()) throw new Error('Empty answer');
      answer = { ...local, text, actions: local.id === 'lost' ? [] : local.actions, chips: [] };
    } catch { unavailable = true; }
    if (pending !== controller) return;
    cancelReply();
    if (unavailable) say('guide', 'Gemini is unavailable. Using the built-in guide.');
    history = [...turns, { role: 'model', text: answer.text.slice(0, 800) }].slice(-6);
    show(answer);
  }
  function toggle(open, focus = true) {
    box.hidden = !open;
    btn.setAttribute('aria-expanded', open);
    if (open) {
      if (!log.children.length) show(brain.hello()); else log.scrollTop = log.scrollHeight;
      if (focus) (matchMedia('(pointer: fine)').matches ? input : $('#guide-close')).focus({ preventScroll: true });
    } else { cancelReply(); window.speechSynthesis?.cancel(); rec?.abort(); avatar.energy = 0; clearTimeout(idle); if (focus) btn.focus({ preventScroll: true }); }
  }

  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  let rec = null, listening = false;
  const setMic = (on) => { listening = on; mic.setAttribute('aria-pressed', on); mic.textContent = on ? 'Listening' : 'Speak'; avatar.energy = on ? 1 : 0; avatar.feel(on ? 'wide' : '', 60); };
  if (SR && window.isSecureContext) {
    micNote.textContent = 'Choose Hinglish for Hindi-first recognition or switch it off for English.';
    rec = new SR();
    rec.interimResults = true;
    rec.onresult = (e) => {
      const result = e.results[e.results.length - 1];
      input.value = result[0].transcript;
      if (result.isFinal) {
        micNote.textContent = 'Tap Speak to ask another question.';
        ask(input.value);
        input.value = '';
      }
    };
    rec.onerror = (e) => {
      setMic(false);
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') micNote.textContent = 'Allow microphone access in Chrome’s site settings, then try again.';
      else if (e.error === 'audio-capture') micNote.textContent = 'No microphone is available. Check your Windows input device and microphone privacy settings.';
      else if (e.error === 'network') micNote.textContent = 'Chrome’s speech service is unreachable. Try again or type your question.';
      else if (e.error === 'no-speech') micNote.textContent = 'No speech detected. Check your input device and try again.';
      else if (e.error !== 'aborted') micNote.textContent = 'Speech recognition could not complete. Try switching the language or type your question.';
    };
    rec.onend = () => setMic(false);
    mic.addEventListener('click', () => {
      if (listening) return rec.stop();
      window.speechSynthesis?.cancel();
      rec.lang = hinglish.checked ? 'hi-IN' : 'en-IN';
      micNote.textContent = 'Waiting for the microphone…';
      try { rec.start(); setMic(true); }
      catch { setMic(false); micNote.textContent = 'Could not start the microphone. Try again or type your question.'; }
    });
    rec.onstart = () => { micNote.textContent = 'Listening…'; };
    rec.onspeechend = () => { micNote.textContent = 'Recognizing your question…'; };
  } else {
    mic.hidden = true;
    micNote.textContent = 'For microphone input, open this site in desktop Chrome on HTTPS or localhost.';
  }

  btn.addEventListener('click', () => {
    toggle(box.hidden);
    avatar.smile();
  });
  $('#guide-close').addEventListener('click', () => toggle(false));
  $('#guide-form').addEventListener('submit', (e) => { e.preventDefault(); ask(input.value); input.value = ''; });
  try { voice.checked = localStorage.getItem('voice') === 'on'; } catch { /* private window */ }
  voice.addEventListener('change', () => {
    if (!voice.checked) { window.speechSynthesis?.cancel(); avatar.energy = 0; }
    try { localStorage.setItem('voice', voice.checked ? 'on' : 'off'); } catch { /* private window */ }
  });
  document.addEventListener('keydown', (e) => { if (!box.hidden && !document.querySelector('dialog[open]') && e.key === 'Escape') toggle(false); });
  window.speechSynthesis?.getVoices();
}

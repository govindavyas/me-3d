import { AWARDS, BIO, CONTACT, EDUCATION, EXPERIENCE, GOALS, PROJECTS, SERVICES, TOOLS } from './content.js';

export const open = (project) => ({ label: `View ${project.title}`, work: PROJECTS.indexOf(project) });
export const askGovind = (subject) => ({
  label: 'Email Govind',
  href: `mailto:${CONTACT.email}?subject=${encodeURIComponent(subject)}`,
});
const go = (room, label) => ({ label, go: room });
const about = go('about', 'Go to About');
const work = go('work', 'See the work');
const skills = go('skills', 'See the skills');
const tools = go('tools', 'See the stack');
const contact = go('contact', 'Open contact');

const projectExamples = {
  'Frontend development': ['white-panda', 'ksa-pos'],
  'Backend development': ['moneytrack', 'affirma'],
  'Database development': ['escort', 'champul'],
  'Workflow automation': ['escort', 'affirma'],
  'Game development': ['champul', 'bizverse'],
  'Content management': ['white-panda', 'blog'],
  'Financial reporting': ['moneytrack'],
  'Build and delivery': ['bizverse', 'champul'],
};
export const examples = (skill) => (projectExamples[skill.id] || []).map((id) => PROJECTS.find((p) => p.id === id));
const projectWords = {
  champul: 'champul cowrie', bizverse: 'bizverse empire',
  'white-panda': 'panda white creations', moneytrack: 'moneytrack ct manager',
  'ksa-pos': 'ksa pos saudi', affirma: 'affirma photoshoot', escort: 'escort',
  b2d: 'b2d distributor', blog: 'blog',
};
const skillWords = {
  'Frontend development': 'frontend responsive interface website',
  'Backend development': 'backend api server authentication',
  'Database development': 'database query schema',
  'Workflow automation': 'automation dashboard report internal workflows',
  'Game development': 'game mobile multiplayer android gameplay',
  'Content management': 'cms content publishing editing',
  'Financial reporting': 'financial payments investment balances',
  'Build and delivery': 'deployment continuous integration release',
};
const stack = [...new Set([...TOOLS, ...SERVICES.flatMap((s) => s.items), ...PROJECTS.flatMap((p) => p.stack), 'GitHub', 'GitLab CI', 'TypeScript', 'Tailwind CSS', 'Java', 'Sequelize ORM'])];

export const TOPICS = [
  ...PROJECTS.map((p) => ({
    id: `project:${p.id}`, kind: 'project', item: p, words: projectWords[p.id],
    ask: [p.title, `tell me about ${p.title}`], text: `${p.title}. ${p.line} ${p.more}`,
    actions: [open(p), ...(p.link ? [{ label: p.linkLabel, href: p.link }] : [])], chips: ['What was Govind’s role?', 'Next project'],
  })),
  ...SERVICES.map((s) => ({
    id: `skill:${s.id}`, kind: 'service', item: s, words: skillWords[s.id],
    ask: [s.id, `do you do ${s.id}`], text: `${s.line} ${s.items.join(', ')}.`,
    actions: [{ label: 'Discuss this area', service: s.id }, ...examples(s).slice(0, 1).map(open)], chips: ['Show me an example'],
  })),
  ...stack.map((t) => ({
    id: `tool:${t}`, kind: 'tool', item: t, words: t, ask: [t, `do you use ${t}`],
    text: () => {
      const projects = PROJECTS.filter((p) => p.stack.includes(t));
      return projects.length ? `${t} features in ${projects.map((p) => p.title).join(', ')}.` : `${t} is part of Govind's development toolkit.`;
    },
    actions: [tools],
  })),
];

export const FACTS = [
  { id: 'about', words: 'govind vyas about bio introduction background', ask: ['who is govind', 'who is govind vyas', 'tell me about yourself'], text: `Govind Vyas is a software developer based in India. ${BIO.replace(/^I build/, 'He builds').replace('My work', 'His work').replace('I also', 'He also')}`, actions: [about, work], chips: ['Where has Govind worked?', 'Show me the work'] },
  { id: 'experience', aspect: true, words: 'experience jobs employer firstcry nebula career worked', ask: ['where has govind worked', 'how many years of experience', 'work experience'], text: `Govind has over two years of combined experience. ${EXPERIENCE.map((e) => `${e.title} at ${e.company}, ${e.dates}.`).join(' ')}`, actions: [about, work] },
  { id: 'education', aspect: true, words: 'education studied degree college btech qualification sunbeam', ask: ['where did govind study', 'what is your education'], text: EDUCATION.join('. ') + '.', actions: [about] },
  { id: 'recognition', aspect: true, words: 'award achievement hackathon prize recognition', ask: ['what awards has govind received', 'what are your achievements'], text: AWARDS.join('. ') + '.', actions: [about] },
  { id: 'place', words: 'location where based city country india', ask: ['where are you based', 'where does govind live'], text: 'Govind is based in India.', actions: [contact] },
  { id: 'work', words: 'work portfolio projects case studies', ask: ['show me the work', 'what projects have you done', 'show me your work'], text: `The Work room features ${PROJECTS.length} projects, including CHAMPUL, BIZVERSE and White Panda Creations.`, actions: [work], chips: ['Tell me about MoneyTrack', 'What is AFFIRMA?'] },
  { id: 'services', words: 'services skill specialties expertise frontend backend', ask: ['what services are there', 'what are your skills', 'what do you do'], text: `Govind works on ${SERVICES.map((s) => s.id.toLowerCase()).join(', ')}.`, actions: [skills] },
  { id: 'example', aspect: true, words: 'example demo sample', ask: ['show me an example', 'do you have an example'], text: ({ service }) => `Take a look at ${(service ? examples(service) : PROJECTS.slice(0, 2)).map((p) => p.title).join(' and ')}.`, actions: ({ service }) => (service ? examples(service) : PROJECTS.slice(0, 2)).map(open) },
  { id: 'tools', words: 'tools stack technology programming languages', ask: ['what is your tech stack', 'which tools do you use'], text: 'Govind works with Vue.js, Angular, Java, Node.js, Express.js, MySQL and PostgreSQL. His toolkit also includes Git, GitHub, Docker, Jenkins and GitLab CI.', actions: [tools] },
  ...GOALS.map((g) => ({
    id: `goal:${g.label}`, aspect: true, words: g.label, need: /\b(how|tools?|made)\b/i,
    ask: [`how do you build a ${g.label}`], text: g.how, actions: [tools, { label: 'Discuss this project', service: g.service }],
  })),
  { id: 'social', aspect: true, words: 'github linkedin social profile', ask: ['where can i follow govind', 'github profile', 'linkedin profile'], text: 'You can find Govind on GitHub and LinkedIn.', actions: [{ label: 'GitHub', href: CONTACT.github }, { label: 'LinkedIn', href: CONTACT.linkedin }] },
  { id: 'contact', words: 'contact phone email reach talk whatsapp', ask: ['how can i contact govind', 'what is your email', 'what is your phone number'], text: `Message Govind on WhatsApp at ${CONTACT.phone} or email ${CONTACT.email}.`, actions: [contact, askGovind('Portfolio inquiry'), { label: 'WhatsApp', href: CONTACT.whatsapp }] },
  { id: 'hire', aspect: true, words: 'hire collaborate job opportunity freelance available', ask: ['i want to hire you', 'can we collaborate', 'are you available'], text: 'Use the contact form or email Govind with the role or project you have in mind.', actions: [{ label: 'Contact Govind', kind: 'Hire' }] },
  { id: 'price', aspect: true, words: 'price cost quote rate fee budget', ask: ['how much does it cost', 'what are your rates'], text: 'Share your scope, budget and deadline with Govind to discuss the project.', actions: [contact] },
  { id: 'time', aspect: true, words: 'deadline timeline duration delivery', ask: ['how long does it take', 'when can you deliver'], text: 'Include your target date in your message so Govind can discuss the timeline.', actions: [contact] },
  { id: 'meeting', aspect: true, words: 'meeting appointment schedule book', ask: ['can i book a meeting', 'schedule a call'], text: 'Choose a preferred time in the contact form and send the request via WhatsApp or email. Wait for confirmation.', actions: [{ label: 'Request a meeting', kind: 'Meeting' }] },
  { id: 'start', words: 'start begin process', ask: ['how do we start', 'how does the form work'], text: 'Review your message, then choose WhatsApp or email and send it in the app.', actions: [contact] },
  { id: 'website', words: 'castle threejs thissite', ask: ['how was this website made', 'how does this castle work'], text: 'The castle is rendered with Three.js and its camera follows the scroll position. The menu leads directly to each room.', actions: [{ label: 'Take the tour', ask: 'Give me a tour' }] },
  { id: 'photo', words: 'portrait anime cartoon face', ask: ['who is the person in the portrait'], text: 'The illustrations depict Govind. The About room contains his portrait.', actions: [about] },
  { id: 'help', words: 'help guide assist', ask: ['what can i ask you', 'what can you do', 'help'], text: 'Ask me about Govind’s background, projects, skills, technology stack or contact details.', actions: [{ label: 'Give me a tour', ask: 'Give me a tour' }], chips: ['Who is Govind?', 'Show me the work'] },
  { id: 'greet', words: 'hello hi hey namaste', ask: ['hello', 'hi', 'good morning'], text: 'Hi! I can help you explore Govind’s portfolio.', actions: [work], chips: ['Who is Govind?', 'Give me a tour'] },
  { id: 'thanks', words: 'thanks thank', ask: ['thank you', 'thanks'], text: 'You’re welcome!', actions: [] },
  { id: 'home', words: 'home outside exit', ask: ['take me home', 'go back outside'], text: 'Back to the castle entrance.', actions: [go('top', 'Go to the entrance')] },
];

export const TOUR = [
  { go: 'about', text: 'About: Get to know Govind and open his experience and education.' },
  { go: 'work', text: `Work: Walk through ${PROJECTS.length} featured software projects, including Govind’s two Android games.` },
  { go: 'skills', text: 'Skills: Flip a card to explore an area of development.' },
  { go: 'tools', text: 'Tools: Choose a project type to see its technology stack.' },
  { go: 'contact', text: 'Contact: Find Govind’s email, phone and profiles, or prepare an email draft.' },
];
export const HELLO = {
  text: 'I’m Rengoku, Govind’s portfolio guide. Ask about his work or let me show you around.',
  actions: [{ label: 'Give me a tour', ask: 'Give me a tour' }], chips: ['Who is Govind?', 'Show me the work', 'What is your tech stack?'],
};
export const IDLE = { text: 'I’m here if you have another question.' };
export const LOST = { text: 'Try asking about Govind’s projects, experience, skills or contact details.', chips: HELLO.chips };
export const JOKES = [
  { about: 'code developer dark', text: 'Why do developers love dark mode? Because light attracts bugs.' },
  { about: 'javascript', text: 'Why was the JavaScript developer sad? They did not Node how to Express themselves.' },
];
export { PROJECTS };


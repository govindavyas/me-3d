export const CONTACT = {
  phone: '+91 9923415011',
  whatsapp: 'https://wa.me/919923415011',
  email: 'govindav44@gmail.com',
  github: 'https://github.com/govindavyas',
  linkedin: 'https://www.linkedin.com/in/govindavyas/',
};

export const SITE_URL = 'https://govindvyas.com';
export const NAME = 'Govind Vyas';
export const SITE_TITLE = 'Full-stack Software Developer in India | Govind Vyas';
export const SITE_DESCRIPTION = 'Meet Govind Vyas, a full-stack software developer in India. Explore his web apps, internal tools, dashboards, REST APIs and published Android games.';
export const BIO = 'Govind Vyas is a full-stack software developer in India. He builds web applications, internal tools, dashboards and REST APIs for business teams with Vue.js, Angular and Node.js, and develops Android games for players.';
export const EXPERIENCE = [
  { title: 'Software Developer I', company: 'Nebula Films LLP', dates: 'Sep 2025 – Jul 2026',
    items: ['Built the White Panda Creations website and admin panel so non-technical users could manage movies, media, branding, pages and SEO.',
      'Developed MoneyTrack to track investments, expenses, vendors, payments and outstanding balances.',
      'Built REST APIs, database logic and validation for reporting and internal operations.'] },
  { title: 'Software Developer I', company: 'FirstCry', dates: 'Apr 2024 – Aug 2025',
    items: ['Delivered production feature updates across KSA-POS, AFFIRMA, Escort and B2D in cross-functional Agile teams.',
      'Migrated and maintained Vue.js, Vue 3 and Angular modules, and built REST APIs with Node.js, Express.js, MySQL and PostgreSQL.',
      'Automated reporting and internal workflows at FirstCry.'] },
];
export const EDUCATION = [
  'PG-DMC, Sunbeam Infotech Pvt Ltd · Sep 2023 – Feb 2024',
  'B.Tech in Computer Science Engineering, KBPCOE Satara · Aug 2018 – Oct 2022',
];
export const AWARDS = [
  'Sunbeam Hackathon Finalist · 2024',
  'Healthcare Innovation Award, Hackathon 2024',
  'Second prize for a Li-Fi presentation, NCRTET · 2020',
];

export const PROJECTS = [
  { id: 'white-panda', title: 'White Panda Creations', kind: 'Website and admin panel', company: 'Nebula Films LLP', dates: 'Sep 2025 – Jul 2026',
    theme: 'cinema', artwork: 'white-panda', status: 'Live website', screenshot: './projects/white-panda-4k.webp',
    link: 'https://whitepandacreations.com/', linkLabel: 'Visit White Panda Creations',
    line: 'A public website and content admin panel for a Pune-based Marathi film studio.',
    more: 'The live site features the studio’s films, including Amar Prem Katha and Salbardi, alongside press updates, film resources, company pages and contact information.',
    role: 'Public website and content administration development',
    features: ['Film catalogue and individual film pages', 'Studio news and press coverage', 'Company, team, partner, career and contact pages'],
    highlights: ['Central admin panel for movies, media assets, brand elements and site pages', 'Content and SEO controls that studio staff can update without editing code'],
    stack: ['Vue.js', 'Node.js', 'Express.js', 'MySQL', 'JavaScript', 'HTML', 'CSS'] },
  { id: 'moneytrack', title: 'MoneyTrack (CT Manager)', shortTitle: 'MoneyTrack', kind: 'Transaction management', company: 'Nebula Films LLP', dates: 'Sep 2025 – Jul 2026',
    line: 'An internal platform for investments, expenses, vendors and payments.',
    more: 'Dashboards show vendor-wise payables, paid amounts and outstanding balances. Backend APIs and validation support reliable reporting.',
    role: 'Full-stack development, dashboards and validation', stack: ['Vue.js', 'Node.js', 'Express.js', 'MySQL', 'REST APIs'] },
  { id: 'ksa-pos', title: 'KSA-POS System', kind: 'Point-of-sale migration', company: 'FirstCry', dates: 'Mar 2025 – Aug 2025',
    line: 'A point-of-sale migration for Saudi Arabia.',
    more: 'I worked on the Vue 3 point-of-sale interface and its Node.js and MySQL backend during the migration.',
    role: 'Point-of-sale migration and full-stack development', stack: ['Vue 3', 'Node.js', 'MySQL', 'Express.js'] },
  { id: 'affirma', title: 'AFFIRMA System', kind: 'Photoshoot management', company: 'FirstCry', dates: 'Nov 2024 – Mar 2025',
    line: 'A platform for managing product photoshoots.',
    more: 'I built the system from scratch as a solo full-stack project. The application manages product photoshoots and authenticates users with JWT.',
    role: 'Solo full-stack development', stack: ['Vue.js', 'Node.js', 'MySQL', 'Express.js', 'JWT'] },
  { id: 'escort', title: 'Escort System', kind: 'Business operations', company: 'FirstCry', dates: 'Aug 2024 – Nov 2024',
    line: 'A business management system that streamlined internal workflows.',
    more: 'I updated AngularJS screens and optimized PostgreSQL queries for the operations team.',
    role: 'Full-stack development and database optimization', stack: ['AngularJS', 'Node.js', 'PostgreSQL', 'Express.js'] },
  { id: 'b2d', title: 'Business to Distributor System', shortTitle: 'B2D System', kind: 'Distributor operations', company: 'FirstCry', dates: 'Apr 2024 – Aug 2024',
    line: 'A distributed platform for business-to-distributor operations.',
    more: 'The distributed architecture supported scalable workflows and improved business efficiency.',
    role: 'Distributed application development', stack: ['Vue.js', 'Node.js', 'MySQL', 'Express.js'] },
  { id: 'blog', title: 'Blog Management System', kind: 'Academic project', dates: 'Jan 2024 – Mar 2024',
    line: 'An academic project for managing blog content.',
    more: 'Built around a straightforward editing interface and clean application architecture.',
    role: 'Full-stack development', stack: ['React.js', 'Node.js', 'MySQL', 'Express.js'] },
  { id: 'champul', title: 'CHAMPUL', kind: 'Multiplayer Android game', company: 'ChronoIT', status: 'Live on Google Play',
    theme: 'board', artwork: 'champul-icon', gallery: ['champul-1', 'champul-2', 'champul-3'],
    link: 'https://play.google.com/store/apps/details?id=com.chronoit.champul', linkLabel: 'View on Google Play',
    line: 'A traditional Indian board game reimagined for online multiplayer.',
    more: 'Two to four players roll cowrie shells and move pawns around a traditional 5×5 board. I developed and released CHAMPUL independently through ChronoIT to bring the game to Android.',
    role: 'Independent game developer and publisher',
    features: ['Online matchmaking, private rooms and turn countdowns', 'Player accounts, profiles, friends and leaderboards', 'Custom boards, pawns and cowrie shells, plus a store and collections', 'Game history and player progression'],
    highlights: ['Real-time game synchronization with Socket.IO', 'Server-managed game rules, turns, rooms and sessions', 'Persistent player history, profiles and inventory'],
    stack: ['Flutter', 'Dart', 'Node.js', 'Express.js', 'PostgreSQL', 'Sequelize', 'Socket.IO'] },
  { id: 'bizverse', title: 'BIZVERSE', kind: 'Business simulation for Android', company: 'ChronoIT', status: 'Live on Google Play',
    theme: 'district', artwork: 'bizverse-icon', gallery: ['bizverse-1', 'bizverse-2', 'bizverse-3'],
    link: 'https://play.google.com/store/apps/details?id=com.chronoit.bizverse', linkLabel: 'View on Google Play',
    line: 'Build and expand a business empire in a simulated economy.',
    more: 'Players start with limited resources and grow their virtual businesses through operations, acquisitions and investing. I developed and released BIZVERSE independently through ChronoIT.',
    role: 'Independent game developer and publisher',
    features: ['Tap-to-earn income, business formation, expansion and mergers', 'Simulated stock, crypto, intraday, futures and options trading', 'Warehouses, supply, inventory and virtual assets', 'XP, levels, achievements, milestones and leaderboards'],
    highlights: ['Virtual economy, trading, inventory and progression systems', 'Vue.js application packaged for Android with Capacitor', 'Google Play Games services and AdMob integration'],
    stack: ['Vue.js', 'Capacitor', 'JavaScript', 'HTML5', 'CSS3', 'Google AdMob', 'Google Play Games'] },
];

export const projectDisplay = (p) => p.screenshot || `./projects/${p.id}-display.webp`;

export const SERVICES = [
  { id: 'Frontend development', pose: 'skill-frontend', color: 'lantern', line: 'I migrated retail interfaces at FirstCry and built a film catalogue for White Panda.', items: ['Vue 3, Angular and React', 'JavaScript and TypeScript', 'HTML5, CSS3 and Tailwind CSS'] },
  { id: 'Backend development', pose: 'skill-backend', color: 'orange', line: 'I built APIs for MoneyTrack payments and secured the AFFIRMA photoshoot workflow.', items: ['Node.js and Express.js', 'REST APIs and validation', 'JWT authentication'] },
  { id: 'Database development', pose: 'skill-database', color: 'vermilion', line: 'I optimized queries for Escort and stored player histories and inventories for CHAMPUL.', items: ['MySQL and PostgreSQL', 'SQL query optimization', 'Sequelize ORM'] },
  { id: 'Workflow automation', pose: 'skill-automation', color: 'paper', line: 'At FirstCry, I automated reporting and streamlined internal workflows.', items: ['Admin dashboards', 'Workflow validation', 'Automated reporting'] },
  { id: 'Game development', pose: 'skill-games', color: 'lantern', line: 'I independently released CHAMPUL and BIZVERSE on Google Play through ChronoIT.', items: ['Flutter, Dart and Capacitor', 'Socket.IO multiplayer', 'Game economies and progression'] },
  { id: 'Content management', pose: 'skill-content', color: 'orange', line: 'I built the admin panel that lets White Panda staff publish films and update studio pages.', items: ['Film and media catalogues', 'Branding and SEO controls', 'Vue.js and Express.js'] },
  { id: 'Financial reporting', pose: 'portfolio', color: 'vermilion', line: 'I built MoneyTrack dashboards to show what each vendor has been paid and what is still owed.', items: ['Expenses and investments', 'Payment validation', 'Vendor balance reports'] },
  { id: 'Build and delivery', pose: 'skill-delivery', color: 'paper', line: 'I shipped feature updates at FirstCry and published two Android games.', items: ['Git, GitHub and GitLab CI', 'Docker and Jenkins', 'Google Play releases'] },
];

export const TOOLS = ['Vue.js', 'Angular', 'Node.js', 'Express.js', 'MySQL', 'PostgreSQL', 'Git', 'Docker', 'Jenkins'];
export const GOALS = [
  { label: 'Web interface', service: SERVICES[0].id, tools: ['Vue.js', 'Angular'], how: 'Build responsive interfaces with Vue.js or Angular.' },
  { label: 'Backend API', service: SERVICES[1].id, tools: ['Node.js', 'Express.js'], how: 'Build REST endpoints and business logic with Node.js and Express.js.' },
  { label: 'Data platform', service: SERVICES[2].id, tools: ['MySQL', 'PostgreSQL'], how: 'Model and query application data with MySQL or PostgreSQL.' },
  { label: 'Internal tool', service: SERVICES[3].id, tools: ['Vue.js', 'Node.js', 'MySQL'], how: 'Connect an operations dashboard to validated backend data.' },
  { label: 'Android games', service: SERVICES[4].id, tools: ['Node.js', 'PostgreSQL'], how: 'CHAMPUL uses Flutter, Dart and Socket.IO with Node.js and PostgreSQL. BIZVERSE uses Vue.js and Capacitor.' },
  { label: 'Build and delivery', service: SERVICES[7].id, tools: ['Git', 'Docker', 'Jenkins'], how: 'Track code with Git, package it with Docker and automate builds with Jenkins. My toolkit also includes GitHub and GitLab CI.' },
];

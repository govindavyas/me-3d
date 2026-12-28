import assert from 'node:assert/strict';
import { createBrain } from '../src/brain.js';
import { CONTACT, PROJECTS } from '../src/content.js';

const questions = [
  ['Who is Govind?', 'about', 'software developer'],
  ['Where has Govind worked?', 'experience', 'FirstCry'],
  ['Where did Govind study?', 'education', 'KBPCOE Satara'],
  ['What awards has Govind received?', 'recognition', 'Healthcare Innovation Award'],
  ['What is your tech stack?', 'tools', 'PostgreSQL'],
  ['What is your email?', 'contact', CONTACT.email],
  ['GitHub profile', 'social', 'GitHub'],
  ['What are your skills?', 'services', 'workflow automation'],
  ['Can I book a meeting?', 'meeting', 'preferred time'],
];
for (const [question, id, snippet] of questions) {
  const reply = createBrain().reply(question);
  assert.equal(reply.id, id, question);
  assert.ok(reply.text.includes(snippet), question);
}
for (const [index, project] of PROJECTS.entries()) {
  const brain = createBrain();
  assert.equal(brain.reply(`Open ${project.title}`).auto?.work, index, project.title);
  assert.ok(brain.reply('What was Govind’s role?').text.toLowerCase().includes(project.role.toLowerCase()));
}
const brain = createBrain();
assert.equal(brain.reply('Give me a tour').auto.go, 'about');
assert.equal(brain.reply('Next room').auto.go, 'work');
assert.equal(brain.reply('Take me to the skills room').auto.go, 'skills');
assert.equal(brain.reply('Light theme').auto.theme, 'light');
assert.equal(brain.reply('Who won the cricket match?').id, 'lost');
console.log('Guide checks passed');


import { PROJECTS } from './content.js';

export const ORDER = ['top', 'about', 'hub-1', 'work', 'hub-2', 'skills', 'hub-3', 'tools', 'hub-4', 'contact', 'end'];
const workStart = ORDER.indexOf('work');
const workSteps = PROJECTS.length + 1;
export const aisleStart = workStart + (PROJECTS.length - 0.8) / workSteps;

export function workIndex(t) {
  if (Math.floor(t) !== workStart) return 0;
  return Math.min(PROJECTS.length - 1, Math.round((t - workStart) * workSteps));
}

// Certification registry. Adding a cert = a new folder with catalog.js and lesson modules,
// plus one entry here and its own page (copy sc200.html); the home page lists it by itself. The shell, quizzes and flashcards are shared.
import netplus from './netplus/catalog.js';
import sc200 from './sc200/catalog.js';
import ms700 from './ms700/catalog.js';

export const CERTS = [
  { ...netplus, acronyms: () => import('./netplus/acronyms.js').then(m => m.ACRONYMS), pbqs: () => import('./netplus/pbq.js').then(m => m.PBQS), bank: () => import('./netplus/bank.js').then(m => m.BANK), lessons: { '1-1': () => import('./netplus/obj-1-1.js'), '1-2': () => import('./netplus/obj-1-2.js'), '1-3': () => import('./netplus/obj-1-3.js'), '1-4': () => import('./netplus/obj-1-4.js'), '1-5': () => import('./netplus/obj-1-5.js'), '1-6': () => import('./netplus/obj-1-6.js'), '1-7': () => import('./netplus/obj-1-7.js'), '1-8': () => import('./netplus/obj-1-8.js'), '2-1': () => import('./netplus/obj-2-1.js'), '2-2': () => import('./netplus/obj-2-2.js'), '2-3': () => import('./netplus/obj-2-3.js'), '2-4': () => import('./netplus/obj-2-4.js'), '3-1': () => import('./netplus/obj-3-1.js'), '3-2': () => import('./netplus/obj-3-2.js'), '3-3': () => import('./netplus/obj-3-3.js'), '3-4': () => import('./netplus/obj-3-4.js'), '3-5': () => import('./netplus/obj-3-5.js'), '4-1': () => import('./netplus/obj-4-1.js'), '4-2': () => import('./netplus/obj-4-2.js'), '4-3': () => import('./netplus/obj-4-3.js'), '5-1': () => import('./netplus/obj-5-1.js'), '5-2': () => import('./netplus/obj-5-2.js'), '5-3': () => import('./netplus/obj-5-3.js'), '5-4': () => import('./netplus/obj-5-4.js'), '5-5': () => import('./netplus/obj-5-5.js') } },
  { ...sc200, acronyms: () => import('./sc200/acronyms.js').then(m => m.ACRONYMS), lessons: {
    '1-1a': () => import('./sc200/obj-1-1a.js'),
    '1-1b': () => import('./sc200/obj-1-1b.js'),
    '1-1c': () => import('./sc200/obj-1-1c.js'),
    '1-1d': () => import('./sc200/obj-1-1d.js'),
    '1-1e': () => import('./sc200/obj-1-1e.js'),
    '1-2a': () => import('./sc200/obj-1-2a.js'),
    '1-2b': () => import('./sc200/obj-1-2b.js'),
    '1-2c': () => import('./sc200/obj-1-2c.js'),
    '1-3a': () => import('./sc200/obj-1-3a.js'),
    '1-3b': () => import('./sc200/obj-1-3b.js'),
    '1-3c': () => import('./sc200/obj-1-3c.js'),
    '1-3d': () => import('./sc200/obj-1-3d.js'),
    '1-4a': () => import('./sc200/obj-1-4a.js'),
    '1-4b': () => import('./sc200/obj-1-4b.js'),
    '1-4c': () => import('./sc200/obj-1-4c.js'),
    '2-1a': () => import('./sc200/obj-2-1a.js'),
    '2-1b': () => import('./sc200/obj-2-1b.js'),
    '2-1c': () => import('./sc200/obj-2-1c.js'),
    '2-1d': () => import('./sc200/obj-2-1d.js'),
    '2-1e': () => import('./sc200/obj-2-1e.js'),
    '2-1f': () => import('./sc200/obj-2-1f.js'),
    '2-1g': () => import('./sc200/obj-2-1g.js'),
    '2-2a': () => import('./sc200/obj-2-2a.js'),
    '2-2b': () => import('./sc200/obj-2-2b.js'),
    '2-3a': () => import('./sc200/obj-2-3a.js'),
    '2-3b': () => import('./sc200/obj-2-3b.js'),
    '3-1a': () => import('./sc200/obj-3-1a.js'),
    '3-1b': () => import('./sc200/obj-3-1b.js'),
    '3-1c': () => import('./sc200/obj-3-1c.js'),
    '3-1d': () => import('./sc200/obj-3-1d.js'),
    '3-2a': () => import('./sc200/obj-3-2a.js'),
    '3-2b': () => import('./sc200/obj-3-2b.js'),
  } },
  { ...ms700, acronyms: () => import('./ms700/acronyms.js').then(m => m.ACRONYMS), lessons: {
    '1-3b': () => import('./ms700/obj-1-3b.js'),
  } },
];
export const COMING = [
  { name: 'CompTIA Security+', code: 'SY0-701' },
  { name: 'Microsoft Azure Fundamentals', code: 'AZ-900' },
];

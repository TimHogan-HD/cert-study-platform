// Certification registry. Adding a cert = a new folder with catalog.js and lesson modules,
// plus one entry here. The shell, lab, quizzes and flashcards are shared.
import netplus from './netplus/catalog.js';

export const CERTS = [
  { ...netplus, bank: () => import('./netplus/bank.js').then(m => m.BANK), lessons: { '1-1': () => import('./netplus/obj-1-1.js'), '1-2': () => import('./netplus/obj-1-2.js'), '1-3': () => import('./netplus/obj-1-3.js'), '1-4': () => import('./netplus/obj-1-4.js'), '1-5': () => import('./netplus/obj-1-5.js'), '1-6': () => import('./netplus/obj-1-6.js'), '1-7': () => import('./netplus/obj-1-7.js'), '1-8': () => import('./netplus/obj-1-8.js'), '2-1': () => import('./netplus/obj-2-1.js'), '2-2': () => import('./netplus/obj-2-2.js'), '2-3': () => import('./netplus/obj-2-3.js'), '2-4': () => import('./netplus/obj-2-4.js'), '3-1': () => import('./netplus/obj-3-1.js'), '3-2': () => import('./netplus/obj-3-2.js'), '3-3': () => import('./netplus/obj-3-3.js'), '3-4': () => import('./netplus/obj-3-4.js'), '3-5': () => import('./netplus/obj-3-5.js'), '4-1': () => import('./netplus/obj-4-1.js'), '4-2': () => import('./netplus/obj-4-2.js'), '4-3': () => import('./netplus/obj-4-3.js'), '5-1': () => import('./netplus/obj-5-1.js'), '5-2': () => import('./netplus/obj-5-2.js'), '5-3': () => import('./netplus/obj-5-3.js'), '5-4': () => import('./netplus/obj-5-4.js'), '5-5': () => import('./netplus/obj-5-5.js') } },
];
export const COMING = [
  { name: 'CompTIA Security+', code: 'SY0-701' },
  { name: 'Microsoft Azure Fundamentals', code: 'AZ-900' },
];

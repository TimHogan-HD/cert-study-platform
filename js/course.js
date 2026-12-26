// Which course this page is. Each course has its own page (index.html is Network+), marked with
// <meta name="course" content="key">, and shares every script. Links inside a course stay plain hashes.
import { CERTS } from '../certs/index.js';
const key = document.querySelector('meta[name="course"]')?.content;
export const cert = CERTS.find(c => c.key === key) || CERTS[0];
// Network+ came first, so its saved progress and tutor topics have no course name on them.
export const FIRST = cert === CERTS[0];

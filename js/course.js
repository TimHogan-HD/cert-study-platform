// Which course this page is. Each course has its own page (index.html is Network+), marked with
// <meta name="course" content="key">, and shares every script. Links inside a course stay plain hashes.
import { CERTS } from '../certs/index.js';
const key = document.querySelector('meta[name="course"]')?.content;
export const cert = CERTS.find(c => c.key === key) || CERTS[0];
// Network+ came first, so its saved progress and tutor topics have no course name on them.
export const FIRST = cert === CERTS[0];

/* A domain's objectives, split by skill group when the course names its groups (SC-200: 1.1 holds lessons 1.1a to 1.1e).
   Returns [heading HTML, objectives, group id] for each. A course without groups gets one entry with no heading. */
export function groups(objs) {
  if (!cert.groups) return [['', objs]];
  const by = new Map();
  for (const o of objs) { const g = o.id.match(/^\d+-\d+/)[0]; by.set(g, [...(by.get(g) || []), o]); }
  return [...by].map(([g, list]) => [`<div class="lgrp"><span class="n">${g.replace('-', '.')}</span><span>${cert.groups[g]}</span></div>`, list, g]);
}

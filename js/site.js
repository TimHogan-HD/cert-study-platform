import { CERTS } from '../certs/index.js';
// What the public site needs and a claude.ai artifact does not. Every page of the site has
// <meta name="tutor-api">; without that tag this module only answers "not the site". The tag's
// content is the tutor's endpoint, and an empty one hides the tutor.
const tag = document.querySelector('meta[name="tutor-api"]');
export const SITE = !!tag;
export const TUTOR_API = tag?.content || '';
// Same idea for progress sync: an empty <meta name="sync-api"> hides it.
export const SYNC_API = document.querySelector('meta[name="sync-api"]')?.content || '';

// ---------- theme: follows the system until the reader picks one ----------
const root = document.documentElement;
const isDark = () => (root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches);
export function themeButton() {
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'themebtn';
  const label = () => { b.textContent = isDark() ? 'Switch to light' : 'Switch to dark'; };
  b.onclick = () => {
    root.dataset.theme = isDark() ? 'light' : 'dark';
    try { localStorage.setItem('csp-theme', root.dataset.theme); } catch (e) { }
    label();
  };
  label();
  return b;
}

export const BRAND = '<svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true"><rect width="26" height="26" rx="7" fill="var(--ink)"/><path d="M7 9h12M7 13h8M7 17h10" stroke="var(--bg)" stroke-width="2" stroke-linecap="round"/><circle cx="19" cy="17" r="2" fill="var(--ac)"/></svg><b>Cert Study</b>';

// ---------- lesson menu: a drawer on phones, a column that the reader can hide on wider screens ----------
const narrow = matchMedia('(max-width: 900px)'); // the same width as in app.css
const drawer = () => document.querySelector('.side').classList.contains('open');
export const MENU_BUTTON = '<button class="menu" type="button"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>';
function labelMenu() {
  const b = document.querySelector('.top .menu');
  if (!b) return;
  const shown = narrow.matches ? drawer() : root.dataset.menu !== 'closed';
  b.title = shown ? 'Hide menu' : 'Show menu';
  b.setAttribute('aria-label', b.title); b.setAttribute('aria-expanded', shown);
}
export function openDrawer(on) {
  document.querySelector('.side').classList.toggle('open', on);
  document.body.classList.toggle('nav-open', on);
  labelMenu();
}
function toggleMenu() {
  if (narrow.matches) return openDrawer(!drawer());
  const hide = root.dataset.menu !== 'closed';
  if (hide) root.dataset.menu = 'closed'; else delete root.dataset.menu;
  try { hide ? localStorage.setItem('csp-menu', 'closed') : localStorage.removeItem('csp-menu'); } catch (e) { }
  if (!hide) document.querySelector('.side a.on')?.scrollIntoView({ block: 'nearest' });
  labelMenu();
}
// Call it each time the top bar is drawn.
export function wireMenu() { document.querySelector('.top .menu').onclick = toggleMenu; labelMenu(); }
narrow.addEventListener('change', labelMenu);

// ---------- certification menu ----------
// The certifications without a course of their own. js/home.js lists them too.
export const PAGES = [
  { href: 'pages/az900.html', name: 'Azure Fundamentals: 6-day cram', code: 'AZ-900', note: 'AZ-900, not a full course', blurb: 'Six days to the exam, not a full course: comparison tables, exam traps and a pre-exam checklist.' },
  { href: 'pages/secplus.html', name: 'Security+', code: 'SY0-701', note: 'SY0-701, exam facts only for now', blurb: 'Exam facts and domain weights only for now. Lessons are still to come.' },
];
export function certMenu(button, cert) {
  const old = document.querySelector('.certmenu');
  if (old) return old.remove();
  const m = document.createElement('nav');
  m.className = 'certmenu'; m.setAttribute('aria-label', 'Certifications');
  m.innerHTML = CERTS.map(c => `<a href="${c === cert ? '#home' : c.page}"${c === cert ? ' aria-current="page"' : ''}>${c.short}<small>${c.code}, ${c.status || 'full study guide'}</small></a>`).join('')
    + PAGES.map(p => `<a href="${p.href}">${p.name}<small>${p.note}</small></a>`).join('')
    + '<a class="all" href="index.html">All certifications</a>';
  m.style.top = `${button.offsetTop + button.offsetHeight + 4}px`;
  m.style.left = `${button.offsetLeft}px`;
  m.style.width = `${button.offsetWidth}px`;
  button.after(m);
  const close = e => {
    if (e.type === 'keydown' ? e.key !== 'Escape' : button.contains(e.target)) return;
    m.remove(); removeEventListener('click', close); removeEventListener('keydown', close);
  };
  addEventListener('click', close); addEventListener('keydown', close);
}

// ---------- links and bookmarks from the previous site (#/netplus/domain1/obj-1-1) ----------
const PBQ_PAGES = { 'subnet-calculator': '#subnet', exam: '#exam' };
export function oldRoute(hash) {
  if (!hash.startsWith('#/')) return null;
  const [path] = hash.slice(2).split('#');
  const obj = path.match(/^netplus\/domain\d\/(obj-\d-\d)$/);
  if (obj) return '#' + obj[1];
  const pbq = path.match(/^netplus\/pbq\/(.+)$/);
  if (pbq) return PBQ_PAGES[pbq[1]] || '#pbq';
  if (path === 'netplus/study-plans') return '#plan';
  if (path === 'netplus/overview') return '#overview';
  if (path.startsWith('az104/')) return 'pages/az900.html';
  if (path.startsWith('secplus/')) return 'pages/secplus.html';
  return '#home';
}

// ---------- tutor over the site's API ----------
const CALL_KEY = 'csp-ai-calls', DAILY = 20;
function callsToday() {
  const day = new Date().toISOString().slice(0, 10);
  try { const s = JSON.parse(localStorage.getItem(CALL_KEY)); if (s && s.day === day) return s; } catch (e) { }
  return { day, n: 0 };
}
export async function askSite(topic, signal) {
  const calls = callsToday();
  if (calls.n >= DAILY) throw new Error(`You have used today's ${DAILY} tutor answers. The limit resets tomorrow.`);
  const res = await fetch(TUTOR_API, { method: 'POST', signal, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ topic }) });
  if (res.status === 429) throw new Error('The tutor is busy right now. Try again in a few minutes.');
  if (!res.ok) throw new Error('Something went wrong reaching the tutor. Try again.');
  const { explanation } = await res.json();
  try { localStorage.setItem(CALL_KEY, JSON.stringify({ day: calls.day, n: calls.n + 1 })); } catch (e) { }
  return explanation;
}

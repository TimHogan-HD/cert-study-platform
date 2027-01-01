import { CERTS } from '../certs/index.js';
import { swap } from './motion.js';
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
const icon = (d, n = 18) => `<svg width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const SUN = '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>', MOON = '<path d="M20 14.5A8.5 8.5 0 019.5 4a8.5 8.5 0 1010.5 10.5z"/>';
export function themeButton() {
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'tbtn themebtn';
  const label = () => { b.innerHTML = icon(isDark() ? SUN : MOON); b.title = isDark() ? 'Switch to light' : 'Switch to dark'; b.setAttribute('aria-label', b.title); };
  b.onclick = () => swap(() => {
    root.dataset.theme = isDark() ? 'light' : 'dark';
    try { localStorage.setItem('csp-theme', root.dataset.theme); } catch (e) { }
    label();
  }, 'theme');
  label();
  return b;
}
// The far right of every top bar: home, which is the page with every certification, and the theme. home is the way to index.html.
export function topButtons(home) {
  const a = document.createElement('a');
  a.className = 'tbtn homebtn'; a.href = home; a.title = 'Home: all certifications'; a.setAttribute('aria-label', a.title);
  a.innerHTML = icon('<path d="M3 10.5L12 3l9 7.5V21h-6v-6H9v6H3z"/>');
  return [a, themeButton()];
}

const LOGO = '<svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true"><rect width="26" height="26" rx="7" fill="var(--ink)"/><path d="M7 9h12M7 13h8M7 17h10" stroke="var(--bg)" stroke-width="2" stroke-linecap="round"/><circle cx="19" cy="17" r="2" fill="var(--ac)"/></svg>';
export const BRAND = `${LOGO}<b>Cert Study</b>`;

// ---------- lesson menu: a drawer on phones, a column that the reader can hide on wider screens ----------
// data-fit: the list scrolls under this row, so boxes cross its edge on purpose.
// Its top, with the name of the site, hides it. While it is hidden, the same mark stands at the left of the top bar and brings it back.
const narrow = matchMedia('(max-width: 900px)'); // the same width as in app.css
const drawer = () => document.querySelector('.side').classList.contains('open');
export const MENU_TOP = `<button class="brand" type="button" data-fit="ok" title="Hide menu" aria-label="Cert Study: hide menu" aria-expanded="true">${BRAND}${icon('<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M9 4v16M16.5 9.5L14 12l2.5 2.5"/>', 20)}</button>`;
export const MENU_BUTTON = `<button class="menu" type="button" title="Show menu" aria-label="Menu: show" aria-expanded="false">${LOGO}<span>Menu</span></button>`;
export function openDrawer(on) {
  document.querySelector('.side').classList.toggle('open', on);
  document.body.classList.toggle('nav-open', on);
}
function toggleMenu(e) {
  const press = e.currentTarget;
  // The pressed button goes away with the change, so the focus moves to the one that undoes it.
  const then = () => document.querySelector(press.matches('.menu') ? '.side .brand' : '.top .menu').focus({ preventScroll: true });
  if (narrow.matches) { openDrawer(!drawer()); return then(); }
  const hide = root.dataset.menu !== 'closed';
  return swap(() => { showMenu(hide); then(); }, 'menu');
}
function showMenu(hide) {
  if (hide) root.dataset.menu = 'closed'; else delete root.dataset.menu;
  try { hide ? localStorage.setItem('csp-menu', 'closed') : localStorage.removeItem('csp-menu'); } catch (e) { }
  if (!hide) document.querySelector('.side a.on')?.scrollIntoView({ block: 'nearest' });
}
// Call it each time the top bar is drawn.
export function wireMenu() { for (const b of document.querySelectorAll('.top .menu,.side .brand')) b.onclick = toggleMenu; }

// ---------- certification menu ----------
// The certifications without a course of their own. js/home.js lists them too.
export const PAGES = [
  { key: 'az900', href: 'pages/az900.html', name: 'Azure Fundamentals: 6-day cram', code: 'AZ-900', note: 'AZ-900, not a full course', blurb: 'Six days to the exam, not a full course: comparison tables, exam traps, practice questions and a timed practice exam.' },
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
  if (path.startsWith('secplus/')) return 'secplus.html';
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

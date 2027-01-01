// The AZ-900 6-day cram: shows one day at a time, and builds the menu, the page rail and the pager from its headings.
import { MENU_BUTTON, MENU_TOP, TUTOR_API, askSite, certMenu, openDrawer, topButtons, wireMenu } from '../js/site.js';
import { glideTo, place, swap } from '../js/motion.js';
import { jumpButtons } from '../js/jump.js';
import { initTurns } from '../js/turn.js';
import * as FIGURES from '../js/teach.js';
import { TEACH } from './az900-teach.js';
import { cert } from '../js/course.js';
import { store } from '../js/store.js';
import { quiz } from '../js/ui.js';
import { examPage } from '../js/exam.js';

const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const icon = d => `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;

const pages = $$('#view > article').map(el => ({
  el, id: el.id, title: el.dataset.title, n: +(el.id.match(/^day-(\d)$/) || [])[1] || 0,
  heads: $$('section[id]', el).map(s => ({ id: s.id, text: $('h2', s).textContent })),
}));
const days = pages.filter(p => p.n), tests = pages.filter(p => p.id === 'practice' || p.id === 'exam');
const nameOf = p => (p.n ? `Day ${p.n}: ${p.title}` : p.title);

// ---------- menu ----------
const side = $('.side');
side.innerHTML = `
${MENU_TOP}
<button class="certsel" aria-haspopup="true"><b>Azure Fundamentals <span>AZ-900</span></b><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M7 10l5 5 5-5"/></svg></button>
<nav class="nav">
<a href="#home">${icon('<path d="M3 10.5L12 3l9 7.5V21h-6v-6H9v6H3z"/>')}Cram home</a>
<div class="grp">6-day cram</div>
${days.map(p => `<div class="dom" data-p="${p.id}" style="--dc:var(--d${p.el.dataset.d})"><div class="dh"><a href="#${p.id}"><span class="dnum">${p.n}</span><span>${esc(p.title)}</span></a><button aria-expanded="false" aria-label="Sections of day ${p.n}"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 6l6 6-6 6"/></svg></button></div><div class="items">${p.heads.map((h, i) => `<a class="one" href="#${h.id}"><span class="num">${p.n}.${i + 1}</span><span>${esc(h.text)}</span></a>`).join('')}</div></div>`).join('')}
<div class="grp">Test yourself</div>
${[...tests].sort((a, b) => a.title.localeCompare(b.title)).map(p => `<a href="#${p.id}">${icon(p.id === 'exam' ? '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>' : '<path d="M9 11l3 3L22 4M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>')}${p.title}</a>`).join('')}
</nav>
<div class="foot">Progress saved in this browser.</div>`;
const setOpen = (dom, on) => { dom.classList.toggle('open', on); $('button', dom).setAttribute('aria-expanded', on); };
for (const b of $$('.dh > button', side)) b.onclick = () => { const dom = b.closest('.dom'), on = !dom.classList.contains('open'); setOpen(dom, on); dom.toggleAttribute('data-kept', on); };
// A press on a day's name opens its list and the day. A press on an open one closes the list and stays on the page.
for (const a of $$('.dh > a', side)) a.onclick = e => {
  if (e.ctrlKey || e.metaKey || e.shiftKey) return;
  if (a.closest('.dom').classList.contains('open')) e.preventDefault();
  a.nextElementSibling.click();
};
$('.certsel').onclick = e => {
  certMenu(e.currentTarget, null);
  // The menu's links are written for the pages in the root folder.
  for (const a of $$('.certmenu a')) {
    if (a.getAttribute('href') === 'pages/az900.html') a.setAttribute('aria-current', 'page');
    a.href = new URL(`../${a.getAttribute('href')}`, import.meta.url);
  }
};

$('.scrim').onclick = () => openDrawer(false);
jumpButtons();
addEventListener('keydown', e => { if (e.key === 'Escape') openDrawer(false); });

// ---------- each day: rail and pager ----------
for (const p of pages.filter(x => x.heads.length)) {
  const topics = $$('.az-topic', p.el).map(t => ({ id: t.id, text: $('summary', t).textContent }));
  const link = h => `<a href="#${h.id}" data-s="${h.id}">${esc(h.text)}</a>`;
  $('.lesson', p.el).insertAdjacentHTML('beforeend', `<aside class="rail"><div><h4>On this page</h4>${p.heads.map(link).join('')}</div>${topics.length ? `<div><h4>Topics</h4>${topics.map(link).join('')}</div>` : ''}</aside>`);
  const i = pages.indexOf(p), to = (q, dir) => (q ? `<a class="${dir}" href="#${q.id}"><small>${dir === 'prev' ? 'Previous' : 'Next'}</small><b>${esc(nameOf(q))}</b></a>` : '<span></span>');
  $('.prose', p.el).insertAdjacentHTML('beforeend', `<nav class="pager" aria-label="Days">${to(p.n === 1 ? null : pages[i - 1], 'prev')}${to(pages[i + 1], 'next')}</nav>`);
}
const spy = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) $$('.rail a').forEach(a => a.classList.toggle('on', a.dataset.s === e.target.id));
}), { rootMargin: '-80px 0px -70% 0px' });
$$('#view section[id]').forEach(s => spy.observe(s));

// ---------- practice questions and exam ----------
// Ten questions at a time. New ones first, then the ones answered longest ago; "To repeat" holds misses and lucky guesses.
async function practice(el) {
  const BANK = await cert.bank(), all = Object.entries(BANK).flatMap(([obj, list]) => list.map((q, i) => ({ q, obj, id: `${obj}#b${i}` })));
  const open = () => { const miss = store.get().miss; return all.filter(x => miss[x.id] && !miss[x.id].ok); };
  let set = 'all';
  el.innerHTML = `<div class="wrap one"><div class="one-h"><h1>Practice questions</h1><p>${all.length} questions, ten at a time, new ones first</p><select class="az-sel" aria-label="Which questions"></select></div><div class="seg az-sets" role="group" aria-label="Which questions"></div><div class="az-quiz one-b"></div></div>`;
  const bar = () => {
    const n = open().length;
    $('.az-sets', el).innerHTML = [['all', 'All domains'], ...cert.domains.map(d => [`${d.n}`, d.name]), ['miss', `To repeat (${n})`]].map(([k, t]) => `<button data-s="${k}" class="${k === set ? 'on' : ''}" aria-pressed="${k === set}">${t}</button>`).join('');
    const sel = $('.az-sel', el); // on a phone the same choice is one menu, because the row would take three lines
    sel.innerHTML = $$('[data-s]', el).map(b => `<option value="${b.dataset.s}"${b.dataset.s === set ? ' selected' : ''}>${b.innerHTML}</option>`).join(''); sel.onchange = () => { set = sel.value; run(); };
    for (const b of $$('[data-s]', el)) b.onclick = () => { set = b.dataset.s; run(); };
  };
  function run() {
    bar();
    const seen = store.get().ans, t = x => seen[x.id]?.t || 0, pool = set === 'miss' ? open() : all.filter(x => set === 'all' || x.obj[0] === set);
    const ten = pool.map(x => [Math.random(), x]).sort((a, b) => t(a[1]) - t(b[1]) || a[0] - b[0]).slice(0, 10).map(x => x[1]), host = document.createElement('div');
    $('.az-quiz', el).replaceChildren(host);
    if (!ten.length) { host.innerHTML = '<p>Nothing to repeat. Questions you miss or guess wait here until you get them right and feel sure.</p>'; return; }
    quiz(host, ten.map(x => x.q), 'practice', { noSave: true, ids: ten.map(x => x.id), again: run, againLabel: 'Next ten', back: 'To repeat', onDone: bar,
      src: k => { const o = cert.objectives.find(x => x.id === ten[k].obj); return `<a class="qsrc" href="#${o.day}">Read again: ${esc(o.title)}</a>`; } });
  }
  run();
  // Misses from the practice exam count too, so the number is read again when the reader comes back.
  addEventListener('hashchange', bar);
}
const drawn = new Set();
function drawTest(p) {
  if (drawn.has(p.id)) return;
  drawn.add(p.id);
  p.id === 'exam' ? examPage(p.el, cert) : practice(p.el);
}

// ---------- router: #home, #day-3, or a section inside a day ----------
let shown = null;
function route() {
  const id = location.hash.slice(1), target = id ? document.getElementById(id) : null;
  const p = pages.find(x => x.el === target || (target && x.el.contains(target))) || pages[0], y = place.get(), same = shown === p;
  const go = () => show(id, target, p, y, same);
  if (shown && !same) swap(go, 'page'); else go();
  shown = p;
}
function show(id, target, p, y, same) {
  for (const x of pages) x.el.hidden = x !== p;
  if (tests.includes(p)) drawTest(p);
  const root = document.documentElement.style, d = p.el.dataset.d || 1;
  for (const [k, v] of [['--dom', `var(--d${d})`], ['--tint', `var(--t${d})`], ['--deep', `var(--n${d})`]]) root.setProperty(k, v);
  document.body.dataset.page = p === pages[0] ? 'home' : tests.includes(p) ? 'practice' : 'lesson'; // a test page has the frame of a course's practice pages
  document.title = p === pages[0] ? 'AZ-900 6-day cram' : `${nameOf(p)} · AZ-900`;
  $('.top').innerHTML = `${MENU_BUTTON}<a class="cname" href="#home">AZ-900</a><div class="crumb">${p === pages[0] ? '6-day cram' : `<b>${esc(nameOf(p))}</b>`}</div><span class="sp"></span>`;
  $('.top').append(...topButtons('../index.html')); wireMenu();
  // The day being read is open, and so is any day the reader opened by hand. A page that is no day leaves the list as it is.
  if (p.n) $$('.dom', side).forEach(x => setOpen(x, x.dataset.p === p.id || x.hasAttribute('data-kept')));
  $$('.nav a', side).forEach(a => a.classList.toggle('on', a.hash === `#${id || 'home'}`));
  openDrawer(false);
  if (target?.matches('details')) target.open = true;
  const to = target && target !== p.el && (target.matches('section') ? $('h2', target) : target);
  if (y || !to) scrollTo({ top: y, behavior: 'instant' });
  else if (same) glideTo(to); else to.scrollIntoView();
}
addEventListener('hashchange', route);
// A second press on the current link starts again: at the top of the page, at the section, or at the exam's first screen.
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a || a.hash !== (location.hash || '#home') || e.defaultPrevented) return;
  e.preventDefault();
  if (a.hash === '#exam') {
    if ($('.ex-shell') && !confirm('Leave this exam? Your answers in it are lost.')) return openDrawer(false);
    drawn.delete('exam');
  }
  place.top(); route();
});

// Recall answers were saved with Network+ until this page got progress of its own.
const before = Object.entries(store.all().labs || {}).filter(([k]) => /^rc:az\d:/.test(k) && !store.get().labs[k]);
if (before.length) store.set(s => { Object.assign(s.labs, Object.fromEntries(before)); });
// The teaching figures. Recall answers are saved with the rest of the site's progress.
for (const p of days) for (const el of $$('[data-w]', p.el)) FIGURES[el.dataset.w](el, TEACH[p.id][el.dataset.d]);
initTurns();

// Tables of three or more columns become one card per row on phones (app.css, .stk).
for (const t of $$('table.t')) {
  const names = $$('thead th', t).map(th => th.textContent.trim());
  if (names.length < 3) continue;
  t.classList.add('stk');
  for (const tr of $$('tbody tr', t)) [...tr.children].forEach((td, i) => {
    td.dataset.l = names[i];
    const v = document.createElement('div'); v.append(...td.childNodes); td.append(v);
  });
}

// ---------- checklist: ticks persist under the data-store value itself, where readers already have progress saved ----------
const boxes = $$('.az-check input');
const count = () => { $('#ticked').textContent = `${boxes.filter(b => b.checked).length}/${boxes.length}`; };
for (const list of $$('.az-check')) {
  const key = list.dataset.store;
  let state = {};
  try { state = JSON.parse(localStorage.getItem(key)) || {}; } catch (e) { }
  $$('input', list).forEach((box, i) => {
    box.checked = !!state[`c${i}`];
    box.onchange = () => {
      state[`c${i}`] = box.checked;
      try { localStorage.setItem(key, JSON.stringify(state)); } catch (e) { }
      count();
    };
  });
}
count();

for (const btn of $$('.ai-explain-btn')) {
  if (!TUTOR_API) { btn.remove(); continue; }
  const out = document.createElement('div');
  out.className = 'ai-explain-output callout';
  out.setAttribute('role', 'status');
  out.hidden = true;
  btn.after(out);
  btn.onclick = async () => {
    btn.disabled = true;
    out.hidden = false;
    out.textContent = 'Thinking…';
    try { out.textContent = (await askSite(btn.dataset.topic)).replace(/\*\*|`/g, ''); } catch (e) { out.textContent = e.message; }
    btn.disabled = false;
  };
}
route();

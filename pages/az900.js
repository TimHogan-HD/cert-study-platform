// The AZ-900 crash course: shows one day at a time, and builds the menu, the page rail and the pager from its headings.
import { BRAND, TUTOR_API, askSite, certMenu, themeButton } from '../js/site.js';
import * as FIGURES from '../js/teach.js';
import { TEACH } from './az900-teach.js';

const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const chev = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 6l6 6-6 6"/></svg>';
const icon = d => `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;

const pages = $$('#view > article').map(el => ({
  el, id: el.id, title: el.dataset.title, n: +(el.id.match(/^day-(\d)$/) || [])[1] || 0,
  heads: $$('section[id]', el).map(s => ({ id: s.id, text: $('h2', s).textContent })),
}));
const days = pages.filter(p => p.n);
const nameOf = p => (p.n ? `Day ${p.n}: ${p.title}` : p.title);

// ---------- menu ----------
const side = $('.side');
side.innerHTML = `
<a class="brand" href="../index.html" title="All certifications">${BRAND}</a>
<button class="certsel" aria-haspopup="true"><b>Azure Fundamentals <span>AZ-900</span></b><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M7 10l5 5 5-5"/></svg></button>
<nav class="nav">
<a href="#home">${icon('<path d="M3 10.5L12 3l9 7.5V21h-6v-6H9v6H3z"/>')}Home</a>
<div class="grp">Six days</div>
${days.map(p => `<div class="dom" data-p="${p.id}" style="--dc:var(--d${p.el.dataset.d})"><button aria-expanded="false"><span class="num">${p.n}</span><span>${esc(p.title)}</span><span class="pct"></span>${chev}</button><div class="items">${p.heads.map((h, i) => `<a href="#${h.id}"><span class="num">${p.n}.${i + 1}</span><span>${esc(h.text)}</span></a>`).join('')}</div></div>`).join('')}
<div class="grp">After AZ-900</div>
<a href="#az-104">${icon('<path d="M4 4h7a3 3 0 013 3v13a2 2 0 00-2-2H4zM20 4h-7a3 3 0 00-3 3v13a2 2 0 012-2h8z"/>')}AZ-104 overview</a>
</nav>
<div class="foot" style="margin-top:auto;padding:16px 8px 0;font-size:12.5px;color:var(--mut)">Progress saved in this browser.</div>`;
$('.foot').append(themeButton());
const setOpen = (dom, on) => { dom.classList.toggle('open', on); $('button', dom).setAttribute('aria-expanded', on); };
for (const b of $$('.dom > button', side)) b.onclick = () => setOpen(b.parentElement, !b.parentElement.classList.contains('open'));
$('.certsel').onclick = e => {
  certMenu(e.currentTarget, null);
  // The menu's links are written for the pages in the root folder.
  for (const a of $$('.certmenu a')) {
    if (a.getAttribute('href') === 'pages/az900.html') a.setAttribute('aria-current', 'page');
    a.href = new URL(`../${a.getAttribute('href')}`, import.meta.url);
  }
};

const nav = on => { side.classList.toggle('open', on); document.body.classList.toggle('nav-open', on); };
$('.scrim').onclick = () => nav(false);
addEventListener('keydown', e => { if (e.key === 'Escape') nav(false); });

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

// ---------- router: #home, #day-3, or a section inside a day ----------
function route() {
  const id = location.hash.slice(1), target = id ? document.getElementById(id) : null;
  const p = pages.find(x => x.el === target || (target && x.el.contains(target))) || pages[0];
  for (const x of pages) x.el.hidden = x !== p;
  const root = document.documentElement.style, d = p.el.dataset.d || 1;
  for (const [k, v] of [['--dom', `var(--d${d})`], ['--tint', `var(--t${d})`], ['--deep', `var(--n${d})`]]) root.setProperty(k, v);
  document.body.dataset.page = p === pages[0] ? 'home' : 'lesson';
  document.title = p === pages[0] ? 'AZ-900 crash course' : `${nameOf(p)} · AZ-900`;
  $('.top').innerHTML = `<button class="menu" aria-label="Open navigation"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button><div class="crumb">${p === pages[0] ? '<b>Azure Fundamentals AZ-900</b>' : `AZ-900 <span>/</span> <b>${esc(nameOf(p))}</b>`}</div>`;
  $('.top .menu').onclick = () => nav(!side.classList.contains('open'));
  $$('.dom', side).forEach(x => x.dataset.p === p.id && setOpen(x, true));
  $$('.nav a', side).forEach(a => a.classList.toggle('on', a.hash === `#${id || 'home'}`));
  nav(false);
  if (target?.matches('details')) target.open = true;
  if (target && target !== p.el) (target.matches('section') ? $('h2', target) : target).scrollIntoView();
  else scrollTo({ top: 0, behavior: 'instant' });
}
addEventListener('hashchange', route);
// A day's heading in the menu only opens and closes its list, so a second press on the current link must still scroll.
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (a && a.hash === location.hash) { e.preventDefault(); route(); } });

// The teaching figures. Recall answers are saved with the rest of the site's progress.
for (const p of days) for (const el of $$('[data-w]', p.el)) FIGURES[el.dataset.w](el, TEACH[p.id][el.dataset.d]);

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

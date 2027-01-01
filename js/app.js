// App shell: hash router, sidebar, search, and the page views.
import { COMING } from '../certs/index.js';
import { cert, groups } from './course.js';
import { store } from './store.js';
import { hydrate, portDrill, WIDGETS } from './widgets.js';
import { quiz, flashcards } from './ui.js';
import { readiness, readyPage, waiting, waitingText, share, READY } from './ready.js';
import { mountConsole, getLab } from './terminal.js';
import { SCENARIOS } from './net/model.js';
import { labRow } from './labrow.js';
import { PORTS } from '../certs/netplus/ports.js';
import { initAcronyms } from './acro.js';
initAcronyms();
initTurns();
if (cert.commands) import('./cmdtips.js').then(m => m.initCommandTips(cert));
import { initTutor } from './tutor.js'; initTutor();
import { MENU_BUTTON, MENU_TOP, SITE, SYNC_API, certMenu, oldRoute, openDrawer, topButtons, wireMenu } from './site.js';
import { startSync, syncButton } from './sync.js';
import { glideTo, glideToY, place, swap } from './motion.js';
import { jumpButtons } from './jump.js';
import { initTurns } from './turn.js';

{
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const CODE = cert.short === cert.code ? '' : esc(cert.code); // where the course is not named after its exam code
const has = id => cert.practice.some(p => p.id === id && !p.soon);
const top = Math.max(...cert.domains.map(d => d.weight));
const domOf = o => cert.domains.find(d => d.n === o.d);
const ready = id => !!cert.lessons[id];
const lessonCache = {};
const loadLesson = async id => lessonCache[id] || (lessonCache[id] = (await cert.lessons[id]()).default);
const ICON = {
  home: '<path d="M3 10.5L12 3l9 7.5V21h-6v-6H9v6H3z"/>', book: '<path d="M4 4h7a3 3 0 013 3v13a2 2 0 00-2-2H4zM20 4h-7a3 3 0 00-3 3v13a2 2 0 012-2h8z"/>',
  term: '<path d="M4 5h16v14H4z"/><path d="M7 9l3 3-3 3M12 15h5"/>', port: '<path d="M5 8h14v8H5z"/><path d="M8 11h2M14 11h2M9 16v3M15 16v3"/>',
  mix: '<path d="M4 7h3.5l8 10H20M4 17h3.5l2.2-2.8M13.8 9.8L15.5 7H20M17.5 4.5L20 7l-2.5 2.5M17.5 14.5L20 17l-2.5 2.5"/>',
  ready: '<path d="M4 20V13M10 20V8M16 20v-5M4 20h16M20 20V4"/>',
  net: '<rect x="9" y="3" width="6" height="5" rx="1"/><rect x="3" y="16" width="6" height="5" rx="1"/><rect x="15" y="16" width="6" height="5" rx="1"/><path d="M12 8v4M6 16v-4h12v4"/>',
  cards: '<path d="M4 7h12v12H4z"/><path d="M8 3h12v12"/>', grid: '<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/>',
  pbq: '<path d="M4 4h16v16H4z"/><path d="M8 9h8M8 13h5M8 17h3"/>', exam: '<path d="M12 3v18M5 8l7-5 7 5M5 16l7 5 7-5"/>', plan: '<path d="M4 6h16M4 12h16M4 18h10"/>', abc: '<path d="M4 18l4-12 4 12M5.5 14h5M15 6h3a2.5 2.5 0 010 5h-3zm0 5h3.5a2.5 2.5 0 010 5H15z"/>',
};
const ic = (n, s = 16) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[n]}</svg>`;
const chev = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 6l6 6-6 6"/></svg>';
const check = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

// The practice pages by what they are for, the same groups in every course, and A to Z inside each.
const PGROUPS = [['Hands-on practice', p => !p.g], ['Test yourself', p => p.g === 'test'], ['Plan and reference', p => p.g === 'ref']]
  .map(([name, is]) => [name, cert.practice.filter(is).sort((a, b) => a.t.localeCompare(b.t))]).filter(([, list]) => list.length);
const PRACTICE = PGROUPS.flatMap(([, list]) => list);

const openMisses = () => waiting(store.get()).total;
// ---------- sidebar ----------
// What the reader opened (true) or closed (false) by hand: domains by number, objectives by id ('1-1').
// Otherwise only the lesson or domain page being read has its box open. It stays open on a page that is neither, so the row just pressed
// does not move. A course starts with everything closed.
const open = new Map();
let lastRead = '';
const isOpen = (key, objs, route) => {
  const has = r => r === 'dom-' + key || objs.some(o => r === 'obj-' + o.id);
  return has(route) || (open.get(key) ?? has(lastRead));
};
// How far a domain is, as a ring, and an objective, as one dash per part.
const ring = (n, of) => `<svg class="ring" width="20" height="20" viewBox="0 0 20 20" role="img" aria-label="${n} of ${of} done"><circle cx="10" cy="10" r="8"/>${n ? `<circle cx="10" cy="10" r="8" pathLength="100" stroke-dasharray="${n / of * 100} 100"/>` : ''}</svg>`;
const dashes = (list, st) => { const n = list.filter(o => st.done[o.id]).length; return `<span class="dash" role="img" aria-label="${n} of ${list.length} done">${list.map(o => `<u${st.done[o.id] ? ' class="k"' : ''}></u>`).join('')}</span>`; };
const num = id => `<span class="num">${id.replace('-', '.')}</span>`;
/* One objective in the menu. Its heading opens a card that lists every lesson in it, so none is missed. An objective with one lesson
   opens the same way, or it would look broken beside the others. In a course without groups, no objective has parts, and each row is a link. */
function menuGroup(g, list, route, st) {
  const at = o => route === 'obj-' + o.id;
  if (!g) return `<a class="one${at(list[0]) ? ' on' : ''}" href="#obj-${list[0].id}">${num(list[0].id)}<span>${esc(list[0].title)}</span>${ready(list[0].id) ? dashes(list, st) : ''}</a>`;
  const on = isOpen(g, list, route), done = list.filter(o => st.done[o.id]).length;
  return `<div class="sgrp${on ? ' open' : ''}" data-g="${g}"><button aria-expanded="${on}">${num(g)}<span>${esc(cert.groups[g])}</span>${dashes(list, st)}<span class="pct" aria-hidden="true">${done} of ${list.length}</span></button><div class="items">${list.map(o => `<a href="#obj-${o.id}" title="${o.id.replace('-', '.')}"${at(o) ? ' class="on"' : ''}>${ready(o.id) ? `<span class="chk${st.done[o.id] ? ' done' : ''}" role="img" aria-label="${st.done[o.id] ? 'Done' : 'Not done'}"></span>` : '<span></span>'}<span>${esc(o.title)}</span></a>`).join('')}</div></div>`;
}
function sidebar(route) {
  if (/^(obj|dom)-/.test(route)) lastRead = route;
  const st = store.get();
  const doms = cert.domains.map(d => {
    const objs = cert.objectives.filter(o => o.d === d.n);
    const on = isOpen(d.n, objs, route);
    const rows = groups(objs).flatMap(([, list, g]) => g ? [[g, list]] : list.map(o => ['', [o]]));
    return `<div class="dom${on ? ' open' : ''}" data-d="${d.n}" style="--dc:var(--${d.color})"><div class="dh"><a href="#dom-${d.n}"${route === 'dom-' + d.n ? ' class="on" aria-current="page"' : ''}>${ring(objs.filter(o => st.done[o.id]).length, objs.length)}<span>${esc(d.name)}</span></a><button aria-expanded="${on}" aria-label="Lessons of ${esc(d.name)}">${chev}</button></div><div class="items">${rows.map(([g, list]) => menuGroup(g, list, route, st)).join('')}</div></div>`;
  }).join('');
  const html = `
${MENU_TOP}
<button class="certsel" data-a="cert" aria-haspopup="true"><b>${esc(cert.short)}${cert.short === cert.code ? '' : ` <span>${cert.code}</span>`}</b><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M7 10l5 5 5-5"/></svg></button>
<button class="search" data-a="search">${'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>'}Search<kbd>${/Mac|iPhone|iPad/.test(navigator.platform || '') ? '⌘K' : 'Ctrl K'}</kbd></button>
<nav class="nav">
<a href="#home" class="${route === 'home' ? 'on' : ''}">${ic('home')}Course home</a>
<a href="#overview" class="${route === 'overview' ? 'on' : ''}">${ic('book')}Exam overview</a>
<div class="grp">Objectives</div>${doms}
${PGROUPS.map(([name, list]) => `<div class="grp">${name}</div>
${list.map(p => `<a href="#${p.id}" class="${route === p.id ? 'on' : ''}">${ic(p.i)}${p.t}${p.soon ? '<span class="soon">soon</span>' : ''}${p.id === 'review' && openMisses() ? `<span class="soon" title="${waitingText(waiting(st))}">${openMisses()}</span>` : ''}</a>`).join('')}`).join('')}
</nav>
<div class="foot">${!store.synced ? 'Progress saved in this browser.' : SITE ? 'Progress syncs between your devices.' : 'Progress saved to your account.'}</div>`;
  if ($('.side .foot')) { $('.certmenu')?.remove(); const t = $('.side').cloneNode(); t.innerHTML = html; morph($('.side'), t); }
  else {
    $('.side').innerHTML = html;
    if (SYNC_API) $('.foot').append(syncButton());
  }
  $('.side').querySelectorAll('.dh>button,.sgrp>button').forEach(b => b.onclick = () => { const box = b.closest('.sgrp,.dom'), on = box.classList.toggle('open'), key = box.dataset.g || +box.dataset.d; open.set(key, on); b.setAttribute('aria-expanded', on); });
  // A press on a domain's name opens its list and its page. A press on an open one closes the list and stays on the page.
  $('.side').querySelectorAll('.dh>a').forEach(a => a.onclick = e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (a.closest('.dom').classList.contains('open')) e.preventDefault();
    a.nextElementSibling.click();
  });
  $('.side [data-a=search]').onclick = openSearch;
  $('.side [data-a=cert]').onclick = e => SITE ? certMenu(e.currentTarget, cert) : toast(`More certifications plug in here later: ${COMING.map(c => c.name).join(', ')}.`);
}

/* Makes the menu on screen match a new one without replacing it, so a list slides open, a ring fills, and the scroll stays put. */
function morph(now, next) {
  if (now.className === 'foot') { now.firstChild.data = next.textContent; return; } // its buttons are added by js/site.js and js/sync.js
  if (now.nodeType === 3) { if (now.data !== next.data) now.data = next.data; return; }
  for (const { name } of [...now.attributes]) if (!next.hasAttribute(name)) now.removeAttribute(name);
  for (const { name, value } of [...next.attributes]) if (now.getAttribute(name) !== value) now.setAttribute(name, value);
  const a = [...now.childNodes], b = [...next.childNodes];
  if (a.length === b.length && a.every((n, i) => n.nodeName === b[i].nodeName)) a.forEach((n, i) => morph(n, b[i]));
  else now.replaceChildren(...b);
}

// ---------- views ----------
// A page sets its top bar while it is being built. route() puts both on screen in one step.
let bar = '';
const crumb = (html, actions = '') => { bar = `${MENU_BUTTON}<a class="cname" href="#home">${esc(cert.short)}</a><div class="crumb">${html}</div><span class="sp"></span>${actions}`; };

function home() {
  crumb(CODE);
  const st = store.get();
  const total = cert.objectives.length, done = cert.objectives.filter(o => st.done[o.id]).length;
  const R = readiness(cert, st), scored = R.objs.some(r => r.n);
  const last = st.last && cert.objectives.find(o => o.id === st.last.id);
  const next = last || cert.objectives.find(o => ready(o.id) && !st.done[o.id]) || cert.objectives.find(o => ready(o.id));
  const lastEx = (st.exams || []).filter(e => e.mode === 'full' || e.mode === 'half').slice(-1)[0];
  const planDays = st.plan && st.plan.date ? Math.round((new Date(st.plan.date + 'T00:00:00') - new Date(new Date().toDateString())) / 864e5) : null;
  const drill = Object.values(st.drill || {}); const dAcc = drill.length ? Math.round(drill.reduce((a, b) => a + b.r, 0) / Math.max(1, drill.reduce((a, b) => a + b.r + b.w, 0)) * 100) : null;
  return `<div class="wrap">
<div class="hero">
  <div class="head" style="align-content:start">
    <div class="eyebrow"><span class="pill"><i style="background:var(--ok)"></i>Current exam</span><span>${cert.exam.dateline}</span></div>
    <h1>${esc(cert.name)} ${cert.code}</h1>
    <p class="lead">${cert.home.lead}</p>
    <div style="display:flex;gap:10px;flex-wrap:wrap"><a class="btn pri" href="#obj-${next.id}">${last ? 'Continue' : 'Start'} with ${next.id.replace('-', '.')} ${esc(next.title)}</a><a class="btn" href="#${cert.home.lab[0]}">${cert.home.lab[1]}</a></div>
    ${has('plan') ? `<a class="plan-strip" href="#plan">${planDays === null ? '<b>No exam date yet.</b> Make a week-by-week study&nbsp;plan&nbsp;→' : planDays > 0 ? `<b>Exam in ${planDays} day${planDays === 1 ? '' : 's'}.</b> Open your study plan →` : '<b>Your exam date has passed.</b> Update your study plan →'}</a>` : ''}
    <div class="facts" style="margin-top:8px">
      <div><b>${done}/${total}</b><span>objectives complete</span></div>
      <div><b>${scored ? R.overall + '%' : 'None yet'}</b><span><a href="#ready">exam readiness</a></span></div>
      <div><b>${lastEx ? lastEx.scaled : 'None yet'}</b><span>${lastEx ? `last practice exam (${cert.exam.passing} passes)` : 'practice exam score'}</span></div>
    </div>
  </div>
  <div class="weights" aria-label="Exam weight by domain">
    <div style="display:flex;justify-content:space-between;align-items:baseline;gap:2px 10px;flex-wrap:wrap"><b style="font-size:15px">Where the points are</b><span style="font-size:13px;color:var(--mut)">Exam weight, with your progress striped</span></div>
    ${cert.domains.map(d => { const objs = cert.objectives.filter(o => o.d === d.n); const pr = objs.filter(o => st.done[o.id]).length / objs.length; return `<a class="wrow" href="#dom-${d.n}" style="color:inherit;text-decoration:none"><span><span class="dot" style="display:inline-block;width:8px;height:8px;border-radius:50%;background:var(--${d.color});margin-right:8px"></span>${d.n}.0 ${esc(d.name)}</span><span class="w">${share(d)}</span><span class="bar"><i style="width:${d.weight / top * 100}%;background:var(--${d.color})"></i><u style="width:${d.weight / top * 100 * pr}%;background-color:var(--${d.color})"></u></span></a>`; }).join('')}
    <div style="font-size:13px;color:var(--mut)">${cert.home.weights}</div>
  </div>
</div>
${nextUp(st, R)}
<h2 style="margin-top:8px">Practice</h2>
${PGROUPS.map(([name, list]) => `<h3 class="tgrp">${name}</h3>
<div class="tiles">${list.filter(p => p.id !== 'review' && p.id !== 'ready').map(p => `<a class="tile" href="#${p.id}"><span class="ic">${ic(p.i)}</span><b>${p.t}${p.soon ? ` <span class="tag">Soon</span>` : ''}</b><span>${p.d}</span></a>`).join('')}</div>`).join('')}
<h2>All objectives</h2>
${cert.domains.map(d => `<h3 class="domh" style="--dc:var(--${d.color})"><span class="n">${d.n}.0</span><a href="#dom-${d.n}">${esc(d.name)}</a><small>${share(d)} of the exam</small></h3><div class="objlist">${groups(cert.objectives.filter(o => o.d === d.n)).map(([head, list]) => head + list.map(o => `<a class="objrow" href="#obj-${o.id}"><span class="n">${o.id.replace('-', '.')}</span><span>${esc(o.title)}${head ? '' : `<small>${esc(o.verb)}</small>`}</span><span class="ort">${R.byId[o.id].n ? `<span class="tag" title="Readiness">${R.byId[o.id].score}% ready</span>` : ''}${st.done[o.id] ? '<span class="tag sec">Done</span>' : ready(o.id) ? '' : '<span class="tag">Soon</span>'}</span><span class="go">${chev}</span></a>`).join('')).join('')}</div>`).join('')}
</div>`;
}

// Three things worth doing right now, from the learner's own data: missed questions, due cards, weakest objective.
function nextUp(st, R) {
  const wait = waiting(st), now = Date.now();
  const due = Object.values(st.cards || {}).filter(c => c.due <= now).length, started = Object.keys(st.cards || {}).length;
  const weak = R.next.find(r => r.n);
  const card = (href, k, t, s) => `<a class="nx" href="${href}"><small>${k}</small><b>${t}</b><span>${s}</span><i>${chev}</i></a>`;
  return `<h2 style="margin-top:8px">Next up</h2><div class="nxrow">${
    card('#review', 'Mixed review', wait.total ? waitingText(wait) : 'No missed questions waiting', wait.total ? 'They come back until you get them right and feel sure.' : 'Run a mixed set from everything you have studied.')}${
    card('#cards', 'Flashcards', due ? `${due} card${due === 1 ? '' : 's'} due today` : started ? 'Nothing due today' : 'No cards started yet', due ? 'Short reviews spaced over days beat one long session.' : started ? 'Cards come back on a schedule. Check again tomorrow.' : 'Rate a card once and it returns on a schedule.')}${
    weak ? card('#obj-' + weak.id, 'Study next', `${weak.id.replace('-', '.')} ${esc(weak.o.title)}`, weak.state === 'fading' ? `Faded from ${weak.peak}% to ${weak.score}%. A few right answers bring it back.` : `${weak.score}% ready. Aim for ${READY}% or better.`)
      : has('exam') ? card('#exam', 'Find your weak spots', 'Take the Quick 20', 'A short diagnostic shows which objectives to study first.')
        : card('#ready', 'Find your weak spots', 'See your readiness', 'A score for every objective, built from your quiz answers.')}</div>`;
}

async function reviewPage() {
  crumb(`<b>Mixed review</b>`);
  return `<div class="wrap" style="max-width:880px"><div class="head"><h1>Mixed review</h1><p class="lead">Up to fifteen questions. The ones you missed or guessed come back first, then a mix from the objectives you have studied, weakest first. Mixed topics feel harder than drilling one lesson, and that is how the exam asks them.</p></div><p id="rvinfo" class="rvinfo"></p><div id="rvw"></div></div>`;
}
async function afterReview() {
  const ids = Object.keys(cert.lessons); await Promise.all(ids.map(loadLesson));
  const extra = cert.bank ? await cert.bank() : {};
  const mix = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
  const title = id => { const o = cert.objectives.find(x => x.id === id); return `${id.replace('-', '.')} ${esc(o.title)}`; };
  const run = () => {
    if (!$('#rvw')) return;
    const st = store.get(), pool = ids.flatMap(id => lessonCache[id].quiz.map((q, k) => ({ id: id + '#' + k, obj: id, q }))), byId = new Map(pool.map(p => [p.id, p]));
    // Exam-only questions return here after a miss, but never as filler, so the exam stays fresh.
    for (const id of ids) (extra[id] || []).forEach((q, k) => byId.set(`${id}#b${k}`, { id: `${id}#b${k}`, obj: id, q }));
    const open = Object.entries(st.miss || {}).filter(([k, m]) => !m.ok && byId.has(k)).sort((a, b) => a[1].t - b[1].t).map(([k]) => byId.get(k));
    const first = open.slice(0, 10), used = new Set(first.map(p => p.id));
    const R = readiness(cert, st).byId, studied = ids.filter(id => st.done[id] || R[id].n), from = studied.length ? studied : ids;
    // Weakest objectives first, one question from each in turn, so topics are interleaved.
    const order = from.slice().sort((a, b) => R[a].score - R[b].score);
    const stacks = order.map(id => mix(pool.filter(p => p.obj === id && !used.has(p.id)))), fill = [];
    for (let r = 0; fill.length < 15 - first.length && stacks.some(s => s.length); r++) { const s = stacks[r % stacks.length]; if (s.length) fill.push(s.pop()); }
    const set = [...first, ...fill];
    $('#rvinfo').innerHTML = `${open.length ? `<b>${waitingText(waiting(st))}.</b> ` : ''}${studied.length ? `Drawing from the ${studied.length} objective${studied.length === 1 ? '' : 's'} you have studied.` : `You have not finished a lesson or quiz yet, so this set draws from ${ids.length === cert.objectives.length ? `all ${ids.length} objectives` : 'every finished lesson'}.`}`;
    quiz($('#rvw'), set.map(p => p.q), 'review', { noSave: true, ids: set.map(p => p.id), again: run, againLabel: 'New set', src: k => `<a class="qsrc" href="#obj-${set[k].obj}">From ${title(set[k].obj)}</a>`, onDone: () => sidebar('review') });
  };
  run();
}

function overview() {
  crumb(`<b>Exam overview</b>`);
  const x = cert.exam;
  return `<div class="wrap" style="max-width:880px">
<div class="head"><h1>Exam overview</h1><p class="lead">What the ${cert.code} exam looks like, how it is scored, and how to use this guide.</p></div>
<div class="facts"><div><b>${x.questions}</b><span>questions</span></div><div><b>${x.minutes} min</b><span>${x.minutesNote || 'time limit'}</span></div><div><b>${x.passing}</b><span>passing score on a ${x.scale.join(' to ')} scale</span></div><div><b>${cert.domains.length}</b><span>domains, ${x.count || `${cert.objectives.length} objectives`}</span></div></div>
<h2>Domains and weights</h2>
<div class="scroll"><table class="t"><thead><tr><th>Domain</th><th class="num">Weight</th><th class="num">${x.unit || 'Objectives'}</th><th class="num">Questions of ${x.of}, about</th></tr></thead><tbody>${cert.domains.map(d => `<tr><td><span class="dot" style="display:inline-block;width:8px;height:8px;border-radius:50%;background:var(--${d.color});margin-right:8px"></span><a href="#dom-${d.n}">${d.n}.0 ${esc(d.name)}</a></td><td class="num">${share(d)}</td><td class="num">${cert.objectives.filter(o => o.d === d.n).length}</td><td class="num">${Math.round(d.weight * x.of / 100)}</td></tr>`).join('')}</tbody></table></div>
<p style="font-size:14px;color:var(--mut)">${x.countNote}</p>
<h2>Question types</h2>
<div class="grid2">${x.types.map(([t, d]) => `<div class="kv"><b>${t}</b><span>${d}</span></div>`).join('')}</div>
<h2>Exam facts</h2>
<div class="scroll"><table class="t"><tbody>
${x.facts.map(([k, v], i) => `<tr><td style="${i ? '' : 'width:34%;'}color:var(--mut)">${k}</td><td>${v}</td></tr>`).join('\n')}
</tbody></table></div>
<h2>How to use this guide</h2>
<ul class="dense">
${x.tips.map(t => `<li>${t}</li>`).join('\n')}
</ul>
</div>`;
}

/* A domain's own page (#dom-1): what it is about, before its lessons. The texts are in the course's domains.js, by domain number:
   lead, story [title, [[objective, what happens]]], parts { objective: the question it answers }, mix [[a, b, the difference]]
   and links [[domain, how it connects]]. An objective is the group ('1-1') or, in a course without groups, the lesson. */
async function domain(n) {
  const d = cert.domains.find(x => x.n === n);
  if (!d) return notFound();
  const D = (await cert.domainPages())[n], st = store.get(), x = cert.exam;
  const objs = cert.objectives.filter(o => o.d === n), done = objs.filter(o => st.done[o.id]).length;
  const next = objs.find(o => !st.done[o.id]) || objs[0];
  const rows = groups(objs).flatMap(([, list, g]) => g ? [[g, cert.groups[g], list]] : list.map(o => [o.id, o.title, [o]]));
  const first = Object.fromEntries(rows.map(([k, , list]) => [k, list[0].id]));
  const mark = o => `<span class="chk${st.done[o.id] ? ' done' : ''}" role="img" aria-label="${st.done[o.id] ? 'Done' : 'Not done'}"></span>`;
  const to = (y, dir) => y ? `<a class="${dir}" href="#dom-${y.n}"><small>${dir === 'prev' ? 'Previous' : 'Next'} domain</small><b>${y.n}.0 ${esc(y.name)}</b></a>` : '<span></span>';
  crumb(`<b>${n}.0 ${esc(d.name)}</b>`);
  return `<div class="wrap domp" style="max-width:880px">
<div class="head"><div class="eyebrow"><span class="pill"><i style="background:var(--${d.color})"></i>Domain ${n}</span><span>${share(d)} of the exam, about ${Math.round(d.weight * x.of / 100)} of ${x.of} questions</span></div><h1>${esc(d.name)}</h1><p class="lead">${esc(D.lead)}</p>
<div class="dgo"><a class="btn pri" href="#obj-${next.id}">${done && done < objs.length ? 'Continue' : 'Start'} with ${next.id.replace('-', '.')} ${esc(next.title)}</a><span>${done} of ${objs.length} lessons done</span></div></div>
<section><h2>One story through the domain</h2>
<div class="fig dstory"><div class="bar"><b>${esc(D.story[0])}</b></div><ol>${D.story[1].map(([k, t]) => `<li><span>${esc(t)}</span><a href="#obj-${first[k]}">${k.replace('-', '.')} ${esc(rows.find(r => r[0] === k)[1])}</a></li>`).join('')}</ol></div></section>
<section><h2>What you will learn</h2>
<div class="objlist dparts">${rows.map(([k, name, list]) => `<div><span class="n">${k.replace('-', '.')}</span><div>${cert.groups ? `<b>${esc(name)}</b>` : `<a class="dl" href="#obj-${k}">${mark(list[0])}<b>${esc(name)}</b></a>`}<p>${esc(D.parts[k])}</p>${cert.groups ? list.map(o => `<a class="dl" href="#obj-${o.id}">${mark(o)}<span>${esc(o.title)}</span></a>`).join('') : ''}</div></div>`).join('')}</div></section>
<section><h2>Easy to mix up</h2>
<div class="objlist dmix">${D.mix.map(([a, b, t]) => `<div><div><b>${esc(a)}</b><i>or</i><b>${esc(b)}</b></div><p>${esc(t)}</p></div>`).join('')}</div></section>
<section><h2>How it connects</h2>
<ul class="dense">${D.links.map(([k, t]) => `<li><a href="#dom-${k}">${esc(cert.domains.find(y => y.n === k).name)}</a> ${esc(t)}</li>`).join('')}</ul></section>
<nav class="pager" aria-label="Domains">${to(cert.domains.find(y => y.n === n - 1), 'prev')}${to(cert.domains.find(y => y.n === n + 1), 'next')}</nav></div>`;
}

async function objective(id) {
  const o = cert.objectives.find(x => x.id === id);
  if (!o) return notFound();
  const d = domOf(o);
  crumb(`<a href="#dom-${d.n}">${d.n}.0 ${esc(d.name)}</a> <span>/</span> <b>${o.id.replace('-', '.')} ${esc(o.title)}</b>`, ready(id) ? `<button class="btn sm hide-s" data-a="done">${store.get().done[id] ? check + ' Completed' : 'Mark complete'}</button>` : '');
  const headHtml = (extra = '') => `<div class="head"><div class="eyebrow"><span class="pill"><i style="background:var(--${d.color})"></i>Domain ${d.n}: ${esc(d.name)}</span><span>Objective ${o.id.replace('-', '.')}</span>${extra}</div><h1>${esc(o.title)}</h1><div class="verb">${esc(o.verb)}</div>`;
  if (!ready(id)) {
    return `<div class="wrap" style="max-width:880px">${headHtml(`<span class="tag">Lesson not built yet</span>`)}</div>
<div class="soonbox"><b>What this objective covers</b><p style="margin:0;color:var(--ink2)">The full lesson, figures, exercises, flashcards and quiz for this objective are still being built. Here is the official outline so you can see the scope now.</p>
<ul class="dense" style="margin:0">${o.bullets.map(b => `<li>${esc(b)}</li>`).join('')}</ul></div></div>`;
  }
  const L = await loadLesson(id);
  store.set(s => { s.last = { id, t: Date.now() }; });
  const covered = new Set(L.sections.flatMap(s => s.covers));
  return `<div class="wrap">${headHtml(`<span>${L.minutes} min read</span>`)}<p class="lead">${esc(L.summary)}</p></div>
<div class="tabs" role="tablist"><button data-t="learn" class="on">Learn</button><button data-t="cards">Flashcards <span>${L.cards.length}</span></button><button data-t="quiz">Quiz <span>${L.quiz.length}</span></button></div>
<div class="lesson"><div class="prose" id="pane">
${L.data?.start ? '<div data-w="start" data-d="start"></div>' : ''}${L.sections.map(s => `<section id="s-${s.id}"><h2>${esc(s.title)}</h2>${s.html}</section>`).join('')}
${L.data?.recall ? '<h2 id="s-recall">Can you explain it?</h2><div data-w="recall" data-d="recall"></div>' : ''}<h2 id="s-traps">Exam traps for ${o.id.replace('-', '.')}</h2><ul class="dense">${L.traps.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
<div class="lend"><button class="btn pri" data-go="quiz">Take the ${L.quiz.length}-question quiz</button><button class="btn" data-go="cards">Review ${L.cards.length} flashcards</button><span class="sp"></span><button class="btn" data-a="done">Mark complete</button></div>
${pager(id)}
</div>
<aside class="rail"><div><h4>On this page</h4>${L.sections.map(s => `<a href="#obj-${id}" data-s="s-${s.id}">${esc(s.title)}</a>`).join('')}${L.data?.recall ? `<a href="#obj-${id}" data-s="s-recall">Can you explain it?</a>` : ''}<a href="#obj-${id}" data-s="s-traps">Exam traps</a></div>
<div><h4>Official coverage</h4><div class="cov">${o.bullets.map((b, i) => `<div>${covered.has(i) ? check : '<span style="width:14px"></span>'}<span>${esc(b)}</span></div>`).join('')}</div></div></aside></div>`;
}
function pager(id) {
  const all = cert.objectives, i = all.findIndex(o => o.id === id);
  const link = (o, dir) => o ? `<a class="${dir}" href="#obj-${o.id}"><small>${dir === 'prev' ? 'Previous' : 'Next'}</small><b>${o.id.replace('-', '.')} ${esc(o.title)}</b></a>` : '<span></span>';
  return `<nav class="pager" aria-label="Objectives">${link(all[i - 1], 'prev')}${link(all[i + 1], 'next')}</nav>`;
}
function afterObjective(id) {
  if (!ready(id)) return;
  const L = lessonCache[id]; const pane = $('#pane'); const learnHtml = pane.innerHTML;
  hydrate(pane, L.data, L.widgets);
  const setTab = t => {
    document.querySelectorAll('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.t === t));
    $('.rail').style.visibility = t === 'learn' ? 'visible' : 'hidden';
    if (t === 'learn') { pane.innerHTML = learnHtml; hydrate(pane, L.data, L.widgets); bindLearn(); }
    else { pane.innerHTML = '<div id="w"></div>'; t === 'quiz' ? quiz($('#w'), L.quiz, id, { onDone: pct => { if (pct >= 85 && !store.get().done[id]) { store.set(s => { s.done[id] = Date.now(); }); toast('85% or better. Objective marked complete.'); sidebar('obj-' + id); paintDone(); } } }) : flashcards($('#w'), L.cards, id); $('#w').focus?.(); }
    // From a button at the end of the lesson, go up to the tabs. From the tabs themselves, stay.
    if ($('.tabs').getBoundingClientRect().top < 56) window.scrollTo({ top: 0 });
  };
  const paintDone = () => document.querySelectorAll('[data-a=done]').forEach(b => { const d = !!store.get().done[id]; b.innerHTML = d ? check + ' Completed' : 'Mark complete'; b.classList.toggle('ok', d); b.setAttribute('aria-pressed', d); });
  const toggleDone = () => { store.set(s => { if (s.done[id]) delete s.done[id]; else s.done[id] = Date.now(); }); paintDone(); sidebar('obj-' + id); };
  window.__off = store.on(paintDone);
  const bindLearn = () => { pane.querySelectorAll('[data-go]').forEach(b => b.onclick = () => setTab(b.dataset.go)); document.querySelectorAll('[data-a=done]').forEach(b => b.onclick = toggleDone); paintDone(); };
  document.querySelectorAll('.tabs button').forEach(b => b.onclick = () => setTab(b.dataset.t));
  bindLearn();
  document.querySelectorAll('.rail a[data-s]').forEach(a => a.onclick = e => { e.preventDefault(); if (!$('#' + a.dataset.s)) setTab('learn'); const t = $('#' + a.dataset.s); if (t) glideTo(t); });
  const links = [...document.querySelectorAll('.rail a[data-s]')];
  const spy = new IntersectionObserver(es => { es.forEach(e => { if (e.isIntersecting) links.forEach(l => l.classList.toggle('on', l.dataset.s === e.target.id)); }); }, { rootMargin: '-80px 0px -70% 0px' });
  pane.querySelectorAll('section[id],h2[id]').forEach(s => spy.observe(s));
}

// ---------- terminal lab ----------
function lab() {
  crumb(`<b>Terminal lab</b>`);
  return `<div class="wrap nl"><div class="nl-pg tl"><div class="nl-top"><h1>Terminal lab</h1><p>Repair a small office network with four real consoles.</p>${cert.commands && cert.jobs ? '<button class="btn sm" data-a="find">Find a command</button>' : ''}</div><div id="scn"></div>
<div class="labgrid"><div><div class="brief" id="brief"></div>
<div class="topo"><svg id="topo" role="img" aria-label="Lab topology with live link status"></svg></div></div>
<div id="console"></div></div></div>
<details class="deep"><summary>What the lab models, and what it does not</summary><div><p>Modeled: interface and port state, VLAN membership, 802.1Q trunks and allowed VLANs, router-on-a-stick subinterfaces, connected and static routes, ARP, ICMP replies and TTL, TCP port state (open, closed, filtered by host firewall), NAT overload to the internet, DNS with suffix search, CNAMEs, SRV and MX records, forwarding, and DHCP DORA through an IP helper with APIPA fallback.</p><p style="margin:0">Not modeled yet: spanning tree changes, ACLs, wireless, IPv6 routing, OSPF. Those arrive with their objectives in later checkpoints.</p></div></details><div id="cmdhelp"></div></div>`;
}
function afterLab() {
  let consoleApi = null, scen = SCENARIOS[0], hintN = 0;
  const box = $('#console'), row = labRow($('#scn'), [{ t: 'Terminal lab', labs: SCENARIOS.map(s => ({ id: s.id, t: s.check ? s.title : 'Use a network that works', free: !s.check })) }], { open: id => load(id), done: id => store.get().labs[id] });
  function topo() {
    const lb = getLab('lab'); const E = lb.E, N = lb.net.devices; const s = $('#topo'); if (!s) return;
    const W = s.clientWidth, H = s.clientHeight, low = H - 122, y1 = H * (H < 320 ? .26 : .3), y2 = H * (H < 320 ? .47 : .55), y3 = H - 86; // 290 to 384 high
    const P = { INET: [W * .82, H * .1], ISP: [W * .82, y1], R1: [W * .5, y1], SW1: [W * .5, y2], PC1: [W * .14, y3], LNX1: [W * .36, y3], SRV1: [W * .64, y3], WEB1: [W * .86, y3] };
    const linkOk = { PC1: E.hostSeg(N.PC1.nics[0]) === 'vlan:20', LNX1: E.hostSeg(N.LNX1.nics[0]) === 'vlan:20', SRV1: E.hostSeg(N.SRV1.nics[0]) === 'vlan:10', WEB1: E.hostSeg(N.WEB1.nics[0]) === 'vlan:10' };
    const trunk = N.SW1.ports['Gi1/0/24']; const tOk = E.portState('Gi1/0/24') === 'connected';
    const wan = !!E.rIfSeg('Gi0/1');
    const col = ok => ok ? 'var(--ok)' : 'var(--bad)';
    // `at` is where a link's label goes: [x, y, anchor]. A switch port is named under its host, clear of the lines.
    const port = k => [P[k][0], P[k][1] + 39];
    const ln = (a, b, ok, lbl, at, dash) => `<line x1="${P[a][0]}" y1="${P[a][1]}" x2="${P[b][0]}" y2="${P[b][1]}" stroke="${col(ok)}" stroke-width="2.2" ${dash ? 'stroke-dasharray="5 4"' : ''}/>` + (lbl && W > 420 ? `<text x="${at[0]}" y="${at[1]}" text-anchor="${at[2] || 'middle'}" font-size="12" fill="var(--mut)" font-family="Geist Mono,monospace" style="paint-order:stroke;stroke:var(--panel);stroke-width:4px">${lbl}</text>` : '');
    let g = `<rect x="${W * .02}" y="${low}" width="${W * .46}" height="112" rx="10" fill="color-mix(in srgb,var(--d1) 7%,transparent)" stroke="color-mix(in srgb,var(--d1) 30%,transparent)" stroke-dasharray="4 4"/><text x="${W * .25}" y="${H - 22}" text-anchor="middle" font-size="13" fill="color-mix(in oklab,var(--d1),var(--tone) 40%)">VLAN 20 USERS${W > 440 ? ' 10.10.20.0/24' : ''}</text>`;
    g += `<rect x="${W * .52}" y="${low}" width="${W * .46}" height="112" rx="10" fill="color-mix(in srgb,var(--d2) 7%,transparent)" stroke="color-mix(in srgb,var(--d2) 30%,transparent)" stroke-dasharray="4 4"/><text x="${W * .75}" y="${H - 22}" text-anchor="middle" font-size="13" fill="color-mix(in oklab,var(--d2),var(--tone) 40%)">VLAN 10 SERVERS${W > 440 ? ' 10.10.10.0/24' : ''}</text>`;
    g += ln('PC1', 'SW1', linkOk.PC1, 'Gi1/0/7', port('PC1')) + ln('LNX1', 'SW1', linkOk.LNX1, 'Gi1/0/8', port('LNX1')) + ln('SRV1', 'SW1', linkOk.SRV1, 'Gi1/0/1', port('SRV1')) + ln('WEB1', 'SW1', linkOk.WEB1, 'Gi1/0/2', port('WEB1'));
    g += ln('SW1', 'R1', tOk && [10, 20].every(v => trunk.allowed.includes(v)), W > 420 ? 'trunk ' + (trunk.allowed.length > 100 ? 'all' : trunk.allowed.join(',')) : '', [W * .5 + 10, (y1 + y2) / 2 + 4, 'start']);
    g += ln('R1', 'ISP', wan, 'Gi0/1', [(W * 1.32 + 22 - 50) / 2, y1 - 9]) + ln('ISP', 'INET', true, '', null, true);
    const dev = (k, label, sub, shape) => { const [x, y] = P[k]; const sel = consoleApi && consoleApi.cur === k; const w = W < 440 ? 58 : Math.min(104, W * .2); return `<g data-dev="${k}" style="cursor:${['PC1', 'LNX1', 'SW1', 'R1'].includes(k) ? 'pointer' : 'default'}">${shape === 'c' ? `<circle cx="${x}" cy="${y}" r="22" fill="var(--bg)" stroke="${sel ? 'var(--ac)' : 'var(--line2)'}" stroke-width="${sel ? 2.5 : 1.5}"/>` : shape === 'cloud' ? `<ellipse cx="${x}" cy="${y}" rx="${w / 2 + 6}" ry="20" fill="var(--panel2)" stroke="var(--line2)"/>` : `<rect x="${x - w / 2}" y="${y - 21}" width="${w}" height="42" rx="8" fill="var(--bg)" stroke="${sel ? 'var(--ac)' : 'var(--line2)'}" stroke-width="${sel ? 2.5 : 1.5}"/>`}<text x="${x}" y="${y + (sub && W >= 440 ? -3 : 4.5)}" text-anchor="middle" font-size="13.5" font-weight="600" fill="var(--ink)">${label}</text>${sub && W >= 440 ? `<text x="${x}" y="${y + 13}" text-anchor="middle" font-size="12" fill="var(--mut)" font-family="Geist Mono,monospace">${esc(sub)}</text>` : ''}</g>`; };
    g += dev('INET', 'Internet', '', 'cloud') + dev('ISP', 'ISP', '203.0.113.1') + dev('R1', 'R1', '', 'c') + dev('SW1', 'SW1', 'C9200L') + dev('PC1', 'PC1', N.PC1.nics[0].ip || 'no IP') + dev('LNX1', 'LNX1', N.LNX1.nics[0].ip || 'no IP') + dev('SRV1', 'SRV1', '10.10.10.10') + dev('WEB1', 'WEB1', '10.10.10.20');
    s.innerHTML = g;
    s.querySelectorAll('[data-dev]').forEach(n => n.onclick = () => { if (consoleApi) consoleApi.switchTo(n.dataset.dev); });
  }
  function brief() {
    const solved = store.get().labs[scen.id];
    const lb = getLab('lab'); const ok = scen.check ? scen.check(lb.net, lb.E) : null;
    if (ok && !solved && scen.check) { store.set(s => { s.labs[scen.id] = Date.now(); }); row.marks(); toast('Fault fixed. Lab solved.'); }
    // The texts and hints of every scenario lie on top of each other, so the box is as high as the longest and the drawing below stays put.
    $('#brief').innerHTML = `<div class="seg" role="group" aria-label="Task and hints">${[scen.check ? `Your task (${scen.level.toLowerCase()})` : 'Free practice', ...(scen.hint || []).map((_, i) => `Hint ${i + 1}`)].map((t, i) => `<button data-h="${i}" class="${i === hintN ? 'on' : ''}" aria-pressed="${i === hintN}">${t}</button>`).join('')}</div>
<div class="dstk">${SCENARIOS.map(x => [x.brief, ...(x.hint || [])].map((t, i) => `<div class="task${i ? ' tip' : ''}${x === scen && i === hintN ? ' on' : ''}" aria-hidden="${!(x === scen && i === hintN)}">${esc(t)}</div>`).join('')).join('')}</div>
<div class="brief-b"><div class="st ${ok || !scen.check ? 'ok' : ''}"><i></i>${!scen.check ? 'Everything works' : ok ? 'Fixed. The check passes.' : `Fault still present${solved ? ' (solved before)' : ''}`}</div><button class="btn sm" data-a="reset">Reset network</button></div>`;
    $('#brief').querySelectorAll('[data-h]').forEach(b => { b.onclick = () => { hintN = +b.dataset.h; brief(); $(`#brief [data-h="${hintN}"]`).focus({ preventScroll: true }); }; });
    $('#brief [data-a=reset]').onclick = () => load(scen.id);
  }
  function load(id) {
    scen = SCENARIOS.find(s => s.id === id); hintN = 0; row.show(id);
    const lb = getLab('lab', true); scen.apply(lb.net);
    const api = mountConsole(box, { lab: lb, start: scen.start, tall: true, onRun: () => { topo(); brief(); }, onSwitch: d => { api.cur = d; topo(); } });
    api.cur = scen.start; consoleApi = api; topo(); brief();
  }
  new ResizeObserver(topo).observe($('#topo'));
  load('free');
  if (cert.commands && cert.jobs) import('./cmdlab.js').then(m => $('#cmdhelp') && m.commandHelp($('#cmdhelp'), cert, async (at, lines) => {
    const api = consoleApi; box.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    api.switchTo({ w: 'PC1', p: 'PC1', l: 'LNX1', s: 'SW1', r: 'R1' }[at]);
    // Start from the right place: cmd or PowerShell on the PC, and not inside a setting on a Cisco device.
    if (at === 'w' && api.label() !== 'cmd') await api.run('exit');
    if (at === 'p' && api.label() === 'nslookup') await api.run('exit');
    if (at === 'p' && api.label() !== 'PowerShell') await api.run('powershell');
    if ('sr'.includes(at) && api.prompt().includes('(config')) await api.run('end');
    for (const l of lines) await api.run(l);
  }));
}

function ports() {
  crumb(`<b>Port trainer</b>`);
  return `<div class="wrap" style="max-width:980px"><div class="head"><h1>Port trainer</h1><p class="lead">Twenty prompts, weighted toward the ports you miss. Accuracy per protocol is saved, so each run gets harder in the right places.</p></div>
<div class="seg" style="margin-bottom:10px"><button class="on" data-p="official">Official list (20)</button><button data-p="all">Official plus extras (${PORTS.length})</button></div>
<div id="drill"></div><h2>Your accuracy by protocol</h2><div id="acc"></div><h2>Reference</h2><div data-w="ports"></div></div>`;
}
function afterPorts() {
  const run = p => { portDrill($('#drill'), 20, p); };
  document.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { document.querySelectorAll('[data-p]').forEach(x => x.classList.toggle('on', x === b)); run(b.dataset.p); });
  run('official'); hydrate($('.view'));
  const acc = () => { const d = store.get().drill || {}; const rows = Object.entries(d).map(([k, v]) => [k, v.r, v.w, Math.round(v.r / Math.max(1, v.r + v.w) * 100)]).sort((a, b) => a[3] - b[3]); $('#acc').innerHTML = rows.length ? `<div style="display:grid;gap:6px">${rows.map(r => `<div style="display:grid;grid-template-columns:110px minmax(0,1fr) 54px;gap:10px;align-items:center;font-size:14px"><b>${esc(r[0])}</b><div class="meter" style="height:8px"><i style="width:${r[3]}%;background:${r[3] >= 80 ? 'var(--ok)' : r[3] >= 50 ? 'var(--warn)' : 'var(--bad)'}"></i></div><span style="text-align:right;font-variant-numeric:tabular-nums;color:var(--mut)">${r[3]}%</span></div>`).join('')}</div>` : '<p style="color:var(--mut)">Answer a few prompts and your weakest protocols will rise to the top here.</p>'; };
  acc(); const off = store.on(acc); window.__off = off;
}

async function cards() {
  crumb(`<b>Flashcards</b>`);
  const ids = Object.keys(cert.lessons);
  await Promise.all(ids.map(loadLesson));
  return `<div class="wrap" style="max-width:880px"><div class="head"><h1>Flashcards</h1><p class="lead">Spaced review across every finished lesson. Cards you rate Good come back in days, cards you miss come back today.</p></div>
<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px"><select id="deck"><option value="all">All finished lessons</option>${ids.map(id => `<option value="${id}">${id.replace('-', '.')} ${esc(cert.objectives.find(o => o.id === id).title)}</option>`).join('')}</select></div><div id="fcw"></div></div>`;
}
function afterCards() {
  const draw = v => { const ids = v === 'all' ? Object.keys(cert.lessons) : [v]; const cs = ids.flatMap(id => lessonCache[id].cards); flashcards($('#fcw'), cs, ids.length > 1 ? ids[0] : v); };
  $('#deck').onchange = e => draw(e.target.value); draw('all');
}

function subnetPage() {
  return `<div class="wrap" style="max-width:980px"><div class="head"><h1>Subnetting</h1><p class="lead">Every way the exam asks about subnets, with a method and practice for each, plus a drill, a calculator, and a VLSM planner.</p></div>
<h2 class="st-h">Every type of subnetting question</h2><p class="st-hp">The exam asks about subnets in about a dozen ways. Each type below has the method, a worked example, and fresh practice questions. Jump to a type:</p>
<div data-w="subtypes"></div>
<h2 class="st-h">Tools</h2><div data-w="drill"></div><div data-w="calc"></div><div data-w="vlsm"></div>
<p style="color:var(--ink2)">The concepts behind these tools are in <a href="#obj-1-7">1.7 IPv4 addressing and subnetting</a>.</p></div>`;
}
let ACR = null;
async function acronymsPage() {
  ACR = ACR || await cert.acronyms();
  const letters = [...new Set(ACR.map(a => a[0][0].toUpperCase()))];
  return `<div class="wrap" style="max-width:980px"><div class="head"><h1>Acronym list</h1><p class="lead">${cert.acronymsLead(ACR.length)}</p></div>
<div class="acr-bar"><div class="seg"><button data-m="browse" class="on">Browse</button><button data-m="quiz">Quiz me</button></div><input type="search" class="acr-q" placeholder="Search acronyms or meanings" aria-label="Search acronyms"><div class="acr-l"><button data-l="" class="on">All</button>${letters.map(l => `<button data-l="${l}">${l}</button>`).join('')}</div></div><div id="acr"></div></div>`;
}
function afterAcronyms() {
  let q = '', L = '', mode = 'browse';
  const box = $('#acr');
  const draw = () => {
    if (mode === 'quiz') {
      const pool = ACR.slice().sort(() => Math.random() - .5).slice(0, 15);
      const items = pool.map(a => { const wrong = ACR.filter(x => x !== a).sort(() => Math.random() - .5).slice(0, 3).map(x => x[1]); return { q: a[0], o: [a[1], ...wrong], a: 0, why: a[2] }; });
      box.innerHTML = '<div data-w="pick" data-d="x"></div>'; hydrate(box, { x: { title: 'What does it stand for?', items } }); return;
    }
    const t = q.toLowerCase();
    const rows = ACR.filter(a => (!L || a[0][0].toUpperCase() === L) && (!t || (a[0] + ' ' + a[1] + ' ' + a[2]).toLowerCase().includes(t)));
    box.innerHTML = rows.length ? `<div class="acr">${rows.map(a => `<div class="ac"><b>${esc(a[0])}</b><span class="as">${esc(a[1])}</span><span class="am">${esc(a[2])}</span>${a[3] ? `<a class="ao" href="#obj-${a[3].replace('.', '-')}">Objective ${a[3]}</a>` : ''}</div>`).join('')}</div>` : '<p style="color:var(--mut)">No matches.</p>';
  };
  $('.acr-q').oninput = e => { q = e.target.value; draw(); };
  document.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { L = b.dataset.l; document.querySelectorAll('[data-l]').forEach(x => x.classList.toggle('on', x === b)); draw(); });
  document.querySelectorAll('.acr-bar [data-m]').forEach(b => b.onclick = () => { mode = b.dataset.m; document.querySelectorAll('.acr-bar [data-m]').forEach(x => x.classList.toggle('on', x === b)); document.querySelector('.acr-q').style.display = document.querySelector('.acr-l').style.display = mode === 'quiz' ? 'none' : ''; draw(); });
  draw();
}
function soon(id) {
  const p = PRACTICE.find(x => x.id === id);
  crumb(`<b>${esc(p.t)}</b>`);
  return `<div class="wrap" style="max-width:880px"><div class="head"><h1>${esc(p.t)}</h1></div><div class="soonbox"><b>Still being built</b><p style="margin:0;color:var(--ink2)">${esc(p.soon)}</p><div><a class="btn" href="#${cert.home.lab[0]}">${cert.home.lab[1]}</a></div></div></div>`;
}
function notFound() { crumb('<b>Not found</b>'); return `<div class="wrap"><h1>Page not found</h1><p><a href="#home">Go home</a></p></div>`; }

// ---------- search ----------
let idx = null;
async function buildIndex() {
  if (idx) return idx;
  idx = [{ t: 'Home', s: 'Overview and progress', h: '#home' }, { t: 'Exam overview', s: 'Format, scoring, weights', h: '#overview' }, ...PRACTICE.map(p => ({ t: p.t, s: p.d, h: '#' + p.id }))];
  const D = await cert.domainPages();
  cert.domains.forEach(d => idx.push({ t: `${d.n}.0 ${d.name}`, s: 'Domain overview', h: '#dom-' + d.n, x: JSON.stringify(D[d.n]) }));
  cert.objectives.forEach(o => { idx.push({ t: `${o.id.replace('-', '.')} ${o.title}`, s: o.verb, h: '#obj-' + o.id, x: o.bullets.join(' ') }); });
  for (const id of Object.keys(cert.lessons)) { const L = await loadLesson(id); L.sections.forEach(s => idx.push({ t: s.title, s: `Objective ${id.replace('-', '.')}`, h: '#obj-' + id, x: s.html.replace(/<[^>]+>/g, ' ') })); }
  if (has('ports')) PORTS.forEach(p => idx.push({ t: `${p[1]} ${p[0]}/${p[3]}`, s: p[7], h: '#obj-1-4' }));
  return idx;
}
async function openSearch() {
  const pal = $('.pal'); pal.classList.add('open'); const inp = pal.querySelector('input'); inp.value = ''; inp.focus();
  const list = await buildIndex(); let sel = 0, hits = [];
  const draw = () => { const q = inp.value.toLowerCase().trim(); hits = (q ? list.filter(i => (i.t + ' ' + i.s + ' ' + (i.x || '')).toLowerCase().includes(q)).sort((a, b) => (b.t.toLowerCase().includes(q)) - (a.t.toLowerCase().includes(q))) : list).slice(0, 30); sel = 0; pal.querySelector('.res').innerHTML = hits.map((h, i) => `<a href="${h.h}" class="${i === sel ? 'on' : ''}">${esc(h.t)}<small>${esc(h.s)}</small></a>`).join('') || '<div style="padding:12px;color:var(--mut)">No results</div>'; };
  inp.oninput = draw; draw();
  inp.onkeydown = e => { const as = pal.querySelectorAll('.res a'); if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(as.length - 1, sel + 1); } else if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, sel - 1); } else if (e.key === 'Enter') { e.preventDefault(); if (hits[sel]) { location.hash = hits[sel].h; close(); } return; } else if (e.key === 'Escape') return close(); as.forEach((a, i) => a.classList.toggle('on', i === sel)); as[sel]?.scrollIntoView({ block: 'nearest' }); };
  const close = () => pal.classList.remove('open');
  pal.onclick = e => { if (e.target === pal || e.target.closest('.res a')) close(); };
}
let tt; function toast(m) { const t = $('.toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2600); }

// ---------- router ----------
let turn = 0;
const here = () => (location.hash || '#home').slice(1) || 'home';
/* Builds the page first, while the old one stays on screen, then puts all of it in place in one step behind a crossfade. */
async function route() {
  const moved = oldRoute(location.hash);
  if (moved) return location.replace(moved);
  const h = here(), mine = ++turn, y = place.get();
  const v = $('.view');
  const pr = PRACTICE.find(p => p.id === h);
  crumb(pr ? `<b>${esc(pr.t)}</b>` : CODE);
  let html;
  if (h === 'home') html = home();
  else if (h === 'overview') html = overview();
  else if (h.startsWith('obj-')) html = await objective(h.slice(4));
  else if (h.startsWith('dom-')) html = await domain(+h.slice(4));
  else if (pr?.soon) html = soon(h);
  else if (!pr) html = notFound();
  else if (pr.page) html = '<div class="wrap"></div>';
  else if (h === 'lab') html = lab();
  else if (h === 'ports') html = ports();
  else if (h === 'cards') html = await cards();
  else if (h === 'review') html = await reviewPage();
  else if (h === 'ready') { crumb('<b>Readiness</b>'); html = readyPage(cert); }
  else if (h === 'subnet') html = subnetPage();
  else if (h === 'acronyms') html = await acronymsPage();
  else if (h === 'pbq' || h === 'labs' || h === 'exam' || h === 'plan') html = '<div class="wrap"><p style="color:var(--mut)">Loading…</p></div>';
  if (pr && !pr.soon) await fetchPage(pr);
  if (mine !== turn) return; // the reader has moved on while this one loaded
  const show = () => {
    if (window.__off) { window.__off(); window.__off = null; }
    openDrawer(false);
    sidebar(h);
    document.body.dataset.page = /^(obj|dom)-/.test(h) ? 'lesson' : h;
    document.body.toggleAttribute('data-hands', !!pr && !pr.g); // no "Your turn" there (js/turn.js)
    // Lessons and domain pages carry their domain's color (page head, labels, small marks). Every other page uses the first, blue.
    const n = /^(obj|dom)-/.test(h) ? h[4] : 1;
    for (const [k, c] of [['--dom', `var(--d${n})`], ['--tint', `var(--t${n})`], ['--deep', `var(--n${n})`]]) document.documentElement.style.setProperty(k, c);
    $('.top').innerHTML = bar; if (SITE) $('.top').append(...topButtons('index.html')); wireMenu();
    v.innerHTML = html;
    if (h.startsWith('obj-')) afterObjective(h.slice(4));
    const more = pr && !pr.soon && afterPractice(pr, v);
    window.scrollTo({ top: y });
    const title = () => { document.title = (h === 'home' ? '' : (document.querySelector('h1')?.textContent || '') + ' · ') + `${cert.short} study guide`; };
    title();
    if (!more) return;
    const done = more.then(() => { if (mine !== turn) return; title(); if (y && scrollY < y) window.scrollTo({ top: y }); });
    // A practice page can load more of itself, such as its data. The crossfade waits a moment for it, so "Loading…" is seldom seen.
    return Promise.race([done, new Promise(r => setTimeout(r, 350))]);
  };
  await (turn === 1 ? show() : swap(show, 'page'));
  if (y && mine === turn) window.scrollTo({ top: y }); // once more, now that figures and spelled out acronyms have their size
  // Once its list has slid open, bring the current row into view.
  setTimeout(() => $('.side a.on')?.scrollIntoView({ block: 'nearest' }), turn === 1 ? 0 : 300);
}
// The files of a practice page. They are here before the page opens, so it never opens empty.
const FILES = {
  pbq: () => [import('./pbq.js'), cert.pbqs()], labs: () => [import('./labs.js'), cert.labs()], plan: () => [import('./plan.js')],
  exam: () => [import('./exam.js'), cert.bank(), cert.pbqs?.(), cert.cases?.()],
};
const fetchPage = p => Promise.all(p.page ? [p.page(), cert.commands?.(), cert.jobs?.()] : FILES[p.id]?.() || []).catch(() => { }); // a failed file is reported when the page draws
// Pointing at a link to a lesson or a practice page starts loading it, so the press shows it at once.
for (const on of ['pointerover', 'focusin']) addEventListener(on, e => {
  const h = e.target.closest?.('a[href^="#"]')?.hash.slice(1), p = h && PRACTICE.find(x => x.id === h && !x.soon);
  if (p) fetchPage(p); else if (h?.startsWith('obj-') && ready(h.slice(4))) loadLesson(h.slice(4)).catch(() => { });
}, { passive: true });
async function afterPractice({ id: h, page }, v) {
  // A course can bring its own practice page: `page` loads a function that draws into the view.
  if (page) return (await page())(v, cert);
  if (h === 'lab') afterLab();
  if (h === 'ports') afterPorts();
  if (h === 'cards') afterCards();
  if (h === 'review') return afterReview();
  if (h === 'subnet') hydrate($('.view'));
  if (h === 'acronyms') afterAcronyms();
  if (h === 'pbq') return (await import('./pbq.js')).pbqPage(v, cert);
  if (h === 'exam') return (await import('./exam.js')).examPage(v, cert);
  if (h === 'labs') return (await import('./labs.js')).labsPage(v, cert);
  if (h === 'plan') return (await import('./plan.js')).planPage(v, cert);
}
addEventListener('hashchange', route);
/* A press on the menu's row for the page on show goes back to that page's start. Most pages are one screen, so they keep
   what the reader did and scroll up. These have screens of their own inside, and open on their first one again. */
const INSIDE = ['pbq', 'labs', 'exam', 'acronyms'];
/* Draws only the inside of the page, in one step. With route() the whole window would fade out and in again. */
async function restart() {
  const h = here(), v = $('.view'), html = h === 'acronyms' && await acronymsPage();
  if (html) v.innerHTML = html;
  await afterPractice(PRACTICE.find(p => p.id === h), v);
  if (here() === h) { scrollTo(0, 0); place.keep(); }
}
document.addEventListener('click', e => {
  const a = e.target.closest?.('.side a[href^="#"],.top .cname');
  if (!a || e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey || a.hash.slice(1) !== here()) return;
  e.preventDefault();
  openDrawer(false); // on a phone
  if (!INSIDE.includes(here())) { $('.tabs [data-t=learn]:not(.on)')?.click(); return glideToY(0); }
  if ($('.ex-shell') && !confirm('Leave this exam? Your answers in it are lost.')) return;
  restart();
});
addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openSearch(); }
  else if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey && !e.target.closest?.('input,textarea,select,[contenteditable]')) { e.preventDefault(); openSearch(); }
  else if (e.key === 'Escape' && $('.side').classList.contains('open')) openDrawer(false);
});
document.body.insertAdjacentHTML('beforeend', `<div class="pal" role="dialog" aria-label="Search"><div class="box"><input type="search" placeholder="Search objectives, topics${has('ports') ? ', ports' : ''}" aria-label="Search"><div class="res"></div><div class="palf" aria-hidden="true"><span><kbd>↑</kbd><kbd>↓</kbd>Move</span><span><kbd>Enter</kbd>Open</span><span><kbd>Esc</kbd>Close</span></div></div></div><div class="scrim"></div><div class="toast" role="status"></div>`);
$('.scrim').onclick = () => openDrawer(false);
jumpButtons();
// Diagrams measure their text before they draw it, so every weight of the font has to be here first. After a second, start without.
await Promise.race([Promise.all([...document.fonts].map(f => f.load())).catch(() => { }), new Promise(r => setTimeout(r, 1000))]);
route();
if (SITE) {
  // Progress that arrives from another device repaints the summaries, never a quiz in progress.
  if (SYNC_API) startSync(fresh => {
    const top = $('.side').scrollTop; sidebar(here()); $('.side').scrollTop = top;
    if (fresh && here() === 'home') $('.view').innerHTML = home();
    if (fresh && (here() === 'plan' || here() === 'ready')) route();
  });
} else store.connect().then(() => sidebar(here()));
}

// Wide data tables (4+ columns) become one card per row on phones. Each cell gets its column
// name in data-l so CSS can label it; re-run whenever a tool re-renders its table.
function labelTables() {
  for (const t of document.querySelectorAll('table.t, table.ptab')) {
    const hs = [...t.querySelectorAll('thead th')].map(th => th.textContent.trim());
    if (hs.length < 4) continue;
    t.classList.add('stk');
    for (const tr of t.querySelectorAll('tbody tr')) [...tr.children].forEach((td, i) => { if (!td.dataset.l) td.dataset.l = hs[i] || ''; });
  }
  // Wrap each stacked cell's content so the label and value sit in two grid columns.
  for (const td of document.querySelectorAll('table.stk td')) {
    if (td.firstElementChild?.classList.contains('tdv') && td.childNodes.length === 1) continue;
    const w = document.createElement('div'); w.className = 'tdv'; w.append(...td.childNodes); td.append(w);
  }
}
let ltq = 0;
new MutationObserver(() => { if (!ltq) ltq = requestAnimationFrame(() => { ltq = 0; labelTables(); }); }).observe(document.body, { childList: true, subtree: true });
labelTables();

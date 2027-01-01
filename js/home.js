// The site's home page (index.html): every certification, with the reader's progress in each.
import { CERTS } from '../certs/index.js';
import { store } from './store.js';
import { readiness } from './ready.js';
import { BRAND, PAGES, SYNC_API, themeButton } from './site.js';
import { startSync, syncButton } from './sync.js';
import { jumpButtons } from './jump.js';

const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function course(c) {
  const st = store.of(c), done = c.objectives.filter(o => st.done?.[o.id]).length, total = c.objectives.length;
  const R = readiness(c, st), scored = R.objs.some(r => r.n);
  const last = c.objectives.find(o => o.id === st.last?.id), next = last || c.objectives.find(o => c.lessons[o.id]);
  return `<article class="pk-card" data-cert="${c.key}">
<div class="pk-t"><h3><a href="${c.page}#home">${esc(c.short)}</a></h3><span class="pk-code">${esc(c.short === c.code ? c.exam.vendor : `${c.exam.vendor} ${c.code}`)}</span></div>
<p>${esc(c.blurb)}</p>
<dl><div><dt>Lessons</dt><dd>${total}</dd></div><div><dt>Exam time</dt><dd>${c.exam.minutes} min</dd></div><div><dt>To pass</dt><dd>${c.exam.passing}</dd></div></dl>
<div class="pk-prog"><span>${done ? `${done} of ${total} lessons done` : last ? 'Started, no lessons done yet' : 'Not started'}</span><span>${scored ? `${R.overall}% ready` : ''}</span><i><u style="width:${done / total * 100}%"></u></i></div>
<div class="pk-go"><a class="btn pri" href="${c.page}#obj-${next.id}">${last ? 'Continue' : 'Start'} with ${next.id.replace('-', '.')} ${esc(next.title)}</a><a class="btn" href="${c.page}#home">Course home</a></div>
</article>`;
}

function paint() {
  $('.top').innerHTML = `<div class="brand">${BRAND}</div><span class="sp"></span>`;
  if (SYNC_API) $('.top').append(syncButton());
  $('.top').append(themeButton());
  $('#view').innerHTML = `<div class="wrap">
<div class="head"><h1>Pick a certification</h1><p class="lead">Choose what you are studying for. Your progress in each one is kept separately.</p></div>
<h2>Study guides</h2>
<div class="pk-row">${CERTS.map(course).join('')}</div>
<h2>Shorter pages</h2>
<div class="nxrow pk-short">${PAGES.map(p => `<a class="nx" data-cert="${p.key}" href="${p.href}"><small>${p.code}</small><b>${p.name}</b><span>${p.blurb}</span><i><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></i></a>`).join('')}</div>
<p class="pk-note">${store.synced ? 'Progress syncs between your devices.' : 'Progress is saved in this browser.'}</p>
</div>`;
}
paint();
jumpButtons();
if (SYNC_API) startSync(paint);
// Coming back with the browser's Back button can show this page as it was left, with old progress.
addEventListener('pageshow', e => { if (e.persisted) location.reload(); });

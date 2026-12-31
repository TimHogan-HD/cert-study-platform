// The patch queue of lesson 2.1: read a feed, then put four findings in the order in which to fix them.
import { store } from '../../js/store.js';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const REACH = ['Nobody, it is not connected', 'The office network', 'The whole internet'];
const ICON = d => `<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
// The rule of the lesson, as numbers: attacked now, then reachable, then what is on it, then the score.
const rank = f => [f.hit ? 1 : 0, f.reach, f.worth, f.score];
const first = (a, b) => rank(a).findIndex((x, i) => x !== rank(b)[i]);
const ahead = (a, b) => { const i = first(a, b); return i < 0 ? 0 : rank(b)[i] - rank(a)[i]; };

// d: { title, cases: [{ id, t, q, feed: text, start: [ids], list: [{ id, name, on: what is on it, cve, score, sev, reach: 0 to 2, worth: 0 to 3, hit }], note }], end }
export function queue(el, d) {
  const done = id => store.get().labs['queue:' + id];
  let cur = Math.max(0, d.cases.findIndex(c => !done(c.id))), now = [];
  el.innerHTML = `<div class="fig l21"><div class="bar"><b>${esc(d.title)}</b></div>
<div class="kq-task"><div class="kq-nav" role="tablist" aria-label="Cases">${d.cases.map((c, i) => `<button role="tab" data-i="${i}">${i + 1}<span>${esc(c.t)}</span></button>`).join('')}</div><div class="dstk kq-q">${d.cases.map((c, i) => `<div data-q="${i}"><p>${c.q}</p></div>`).join('')}</div></div>
<div class="l21-f"><b>Today's threat feed</b><div class="dstk">${d.cases.map((c, i) => `<div data-f="${i}">${c.feed.map(([cve, x]) => `<p><code>${esc(cve)}</code> ${esc(x)}</p>`).join('')}</div>`).join('')}</div></div>
<ol class="l21-l" data-noacr></ol>
<div class="kq-bar"><button class="btn pri" data-a="check">Check</button><button class="btn" data-a="show">Show answer</button><button class="btn" data-a="reset">Start over</button></div><div class="kq-msg" role="status"></div>${d.end ? `<div class="cap">${d.end}</div>` : ''}</div>`;
  const msg = el.querySelector('.kq-msg'), ol = el.querySelector('.l21-l'), say = (k, h, t) => { msg.className = `kq-msg ${k}`; msg.innerHTML = `<b>${esc(h)}</b><span>${t}</span>`; };
  const idle = () => say('', 'Not checked yet', 'Move the findings with the arrows. The first one is fixed first.');
  const best = c => [...c.list].sort(ahead).map(f => f.id);
  function rows(good = 0, bad = -1) {
    const c = d.cases[cur];
    ol.innerHTML = now.map((id, i) => {
      const f = c.list.find(x => x.id === id);
      return `<li class="${i < good ? 'ok' : i === bad ? 'bad' : ''}"><span class="l21-n">${i + 1}</span><div class="l21-c"><b>${esc(f.name)}</b><dl><div><dt>CVE</dt><dd>${esc(f.cve)}</dd></div><div><dt>CVSS</dt><dd>${f.score.toFixed(1)} ${esc(f.sev)}</dd></div><div><dt>Who can reach it</dt><dd>${REACH[f.reach]}</dd></div><div><dt>What is on it</dt><dd>${esc(f.on)}</dd></div></dl></div>
<div class="l21-m"><button data-m="${i},-1" aria-label="Move ${esc(f.name)} up" ${i ? '' : 'disabled'}>${ICON('M3 10l5-5 5 5')}</button><button data-m="${i},1" aria-label="Move ${esc(f.name)} down" ${i < now.length - 1 ? '' : 'disabled'}>${ICON('M3 6l5 5 5-5')}</button></div></li>`;
    }).join('');
    ol.querySelectorAll('[data-m]').forEach(b => { b.onclick = () => { const [i, by] = b.dataset.m.split(',').map(Number); [now[i], now[i + by]] = [now[i + by], now[i]]; rows(); idle(); const at = ol.children[i + by]; (at.querySelector(`[data-m="${i + by},${by}"]:not(:disabled)`) || at.querySelector('button:not(:disabled)')).focus({ preventScroll: true }); }; });
  }
  function tabs() {
    el.querySelectorAll('.kq-nav button').forEach((b, i) => { b.classList.toggle('on', i === cur); b.classList.toggle('done', !!done(d.cases[i].id)); b.setAttribute('aria-selected', i === cur); });
    el.querySelectorAll('[data-q],[data-f]').forEach(x => { const on = +(x.dataset.q ?? x.dataset.f) === cur; x.classList.toggle('on', on); x.setAttribute('aria-hidden', !on); });
  }
  function go(i) { cur = i; now = [...d.cases[i].start]; tabs(); rows(); idle(); }
  el.querySelectorAll('.kq-nav button').forEach((b, i) => { b.onclick = () => go(i); });
  el.querySelector('[data-a=check]').onclick = () => {
    const c = d.cases[cur], want = best(c), i = now.findIndex((id, k) => id !== want[k]);
    if (i < 0) { if (!done(c.id)) store.set(s => { s.labs['queue:' + c.id] = Date.now(); }); tabs(); rows(now.length); return say('ok', 'Right', c.note); }
    const a = c.list.find(f => f.id === want[i]), b = c.list.find(f => f.id === now[i]), A = `<b>${esc(a.name)}</b>`, B = `<b>${esc(b.name)}</b>`;
    rows(i, i);
    say('bad', `Look at place ${i + 1} again`, `Compare ${B} with ${A}. ` + [
      'Look up both CVE numbers in the feed. Which of the two is used in attacks <b>today</b>?',
      'The feed reports no attack on either of them. So the next question is: who can reach them?',
      'Both are equally easy to reach. So ask what an attacker would find there.',
      'Everything else is equal, so now the score decides.',
    ][first(a, b)]);
  };
  el.querySelector('[data-a=show]').onclick = () => { now = best(d.cases[cur]); rows(); say('tip', 'The finished order', 'Ask the four questions for each neighboring pair, then check.'); };
  el.querySelector('[data-a=reset]').onclick = () => go(cur);
  go(cur);
}

// One flaw, several scores. d: { title, rows: [[what changed, score, severity, colour, why]], end }
export function scorebars(el, d) {
  el.innerHTML = `<div class="fig"><div class="bar"><b>${esc(d.title)}</b></div><div class="l21-b">${d.rows.map(([l, n, s, c, w]) => `<div><p><b>${esc(l)}</b><span>${w}</span></p><i><u style="width:${n * 10}%;--c:${c}"></u></i><b>${n.toFixed(1)} ${esc(s)}</b></div>`).join('')}</div><div class="cap">${d.end}</div></div>`;
}

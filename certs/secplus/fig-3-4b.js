// Figures of lesson 3.4b: RPO and RTO on a time line, a planner for backup and recovery, and which backups a restore needs.
import { store } from '../../js/store.js';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const many = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const span = h => (h >= 48 ? many(Math.round(h / 24), 'day') : h >= 1 ? `${many(Math.floor(h), 'hour')}${h % 1 ? ` ${Math.round(h % 1 * 60)} min` : ''}` : h * 60 >= 1 ? many(Math.round(h * 60), 'minute') : 'A few seconds');

// Hours are counted from the failure: before it is negative. win: hours shown on each side. lost and down can be longer than the window.
function line({ lost, down, rpo, rto, win, gone }) {
  const w = h => Math.min(50, h / win * 50), more = h => h > win;
  return `<div class="l34b-t"><div class="l34b-h"><b>Before</b><b>Failure</b><b>After</b></div>
<div class="l34b-r"><i class="loss" style="right:50%;width:${gone ? 50 : lost === null ? 0 : Math.max(.6, w(lost))}%"></i><i class="down" style="left:50%;width:${down === null ? 0 : Math.max(.6, w(down))}%"></i></div>
<div class="l34b-r ok"><i style="right:50%;width:${Math.max(.6, w(rpo))}%"></i><i style="left:50%;width:${Math.max(.6, w(rto))}%"></i></div>
<div class="l34b-k"><span class="k1">Data lost${gone || more(lost) ? ', and more to the left' : ''}</span><span class="k2">Down${more(down) ? ', and more to the right' : ''}</span><span class="k3">Allowed: RPO to the left, RTO to the right</span></div></div>`;
}

// One failure, drawn. d: { title, lost, down, rpo, rto, win, rows: [[label, value]], end }
export function dayline(el, d) {
  el.innerHTML = `<div class="fig l34b"><div class="bar"><b>${esc(d.title)}</b></div>${line(d)}<dl class="l34b-d">${d.rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl><div class="cap">${d.end}</div></div>`;
}

/* ---------- choose the plan ---------- */
// today: hours since the last copy when it fails. worst: the most that can be lost with this rhythm.
const COPY = { week: ['Every Sunday', 20, 111, 168], night: ['Every night', 60, 15, 24], hour: ['Every hour', 150, .5, 1], live: ['Continuous replication', 600, 0, 0] };
const BACK = { build: ['Buy and rebuild: 5 days', 0, 120], warm: ['Restore at a warm site: 4 hours', 300, 4], hot: ['Switch to a hot site: 5 minutes', 1500, 1 / 12] };
const KEEP = { room: ['On a disk in the server room', 0], cloud: ['In the cloud, can be deleted', 40], lock: ['In the cloud, locked for 30 days', 40] };
const FIELDS = [['copy', 'How often is the data copied?', COPY], ['keep', 'Where are the copies?', KEEP], ['back', 'How does it come back?', BACK]];
const CASES = [
  { id: '34b-pay', t: 'Payroll', ev: 'A water pipe bursts above the server room.', q: 'Payroll may lose <b>1 day</b> of data and be down for <b>8 hours</b>. Find the cheapest plan that is good enough.', rpo: 24, rto: 8, win: 24, room: true, want: ['night', 'warm'], put: 'lock',
    note: 'A nightly copy loses 24 hours at worst, and 4 hours are less than 8. Anything faster would cost more and bring nothing.' },
  { id: '34b-arch', t: 'Old catalogs', ev: 'The same water destroys the archive server.', q: 'The archive hardly changes. It may lose <b>7 days</b> and be down for <b>7 days</b>. Find the cheapest plan.', rpo: 168, rto: 168, win: 168, room: true, want: ['week', 'build'], put: 'cloud',
    note: 'Nobody misses the archive for a week. So a weekly copy is enough, and new hardware can be ordered after the failure.' },
  { id: '34b-shop', t: 'Online shop', ev: 'The data center loses its connection in the December sale.', q: 'The shop may lose <b>1 minute</b> of orders and be down for <b>15 minutes</b>. Which plan does that?', rpo: 1 / 60, rto: .25, win: 1, want: ['live', 'hot'], put: 'lock',
    note: 'Only continuous replication loses less than a minute, and only a hot site is ready in 15. The shop still needs backups too, against deleted data.' },
  { id: '34b-ransom', t: 'Ransomware', ev: 'An attacker with a stolen <b>administrator account</b> deletes every backup within reach. Then all files are encrypted.', q: 'The file server may lose <b>4 hours</b> and be down for <b>8 hours</b>. Find the cheapest plan that survives this.', rpo: 4, rto: 8, win: 24, attack: true, want: ['hour', 'warm'], put: 'lock',
    note: 'Locked copies can\'t be deleted before their date, not even by an administrator. The last clean copy is at most one hour old.' },
];

// d: { title, end }
export function replan(el, d) {
  const done = id => store.get().labs['plan34b:' + id];
  let cur = Math.max(0, CASES.findIndex(c => !done(c.id))), s = {};
  el.innerHTML = `<div class="fig l34b"><div class="bar"><b>${esc(d.title)}</b></div>
<div class="kq-task"><div class="kq-nav" role="tablist" aria-label="Systems">${CASES.map((t, i) => `<button role="tab" data-i="${i}">${i + 1}<span>${t.t}</span></button>`).join('')}</div><div class="dstk kq-q">${CASES.map((t, i) => `<div data-q="${i}"><p>${t.q}</p></div>`).join('')}</div></div>
<div class="dstk l34b-e">${CASES.map((t, i) => `<p data-e="${i}"><b>What happens:</b> ${t.ev}</p>`).join('')}</div>
<div class="l34b-f">${FIELDS.map(([k, t, o]) => `<div><b id="l34b-${k}">${t}</b><div role="radiogroup" aria-labelledby="l34b-${k}">${Object.entries(o).map(([v, x]) => `<button role="radio" data-k="${k}" data-v="${v}"><span>${x[0]}</span><small>$${x[1].toLocaleString('en-US')} a month</small></button>`).join('')}</div></div>`).join('')}</div>
<div class="l34b-o" aria-live="polite"></div>
<div class="kq-bar"><button class="btn pri" data-a="check">Check</button><button class="btn" data-a="show">Show answer</button><button class="btn" data-a="reset">Start over</button></div><div class="kq-msg" role="status"></div>${d.end ? `<div class="cap">${d.end}</div>` : ''}</div>`;
  const msg = el.querySelector('.kq-msg'), say = (k, h, t) => { msg.className = `kq-msg ${k}`; msg.innerHTML = `<b>${esc(h)}</b><span>${t}</span>`; };
  // Is there a copy left to restore from?
  function gone(c) { return (c.room && s.keep === 'room') || (c.attack && (s.keep !== 'lock' || s.copy === 'live')); }
  function draw() {
    const c = CASES[cur], full = s.copy && s.back && s.keep, g = full && gone(c), box = el.querySelector('.l34b-o');
    el.querySelectorAll('.kq-nav button').forEach((b, i) => { b.classList.toggle('on', i === cur); b.classList.toggle('done', !!done(CASES[i].id)); b.setAttribute('aria-selected', i === cur); });
    el.querySelectorAll('[data-q],[data-e]').forEach(x => { const on = +(x.dataset.q ?? x.dataset.e) === cur; x.classList.toggle('on', on); x.setAttribute('aria-hidden', !on); });
    el.querySelectorAll('[data-k]').forEach(b => { const on = s[b.dataset.k] === b.dataset.v; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
    const lost = s.copy ? COPY[s.copy][2] : 0, worst = s.copy ? COPY[s.copy][3] : 0, down = s.back ? BACK[s.back][2] : 0, cost = FIELDS.reduce((n, [k, , o]) => n + (s[k] ? o[s[k]][1] : 0), 0);
    const cell = (l, v, t, ok) => `<div class="${ok === undefined ? '' : ok ? 'ok' : 'bad'}"><span>${l}</span><b>${v}</b><small>${t}</small></div>`;
    box.innerHTML = line({ lost: s.copy ? lost : null, down: s.back ? down : null, rpo: c.rpo, rto: c.rto, win: c.win, gone: g }) + `<div class="l34b-m">${
      cell('Data lost', !full ? 'Choose a plan' : g ? 'Everything' : span(lost), !full ? `Allowed: ${span(c.rpo)}` : g ? 'No clean copy is left' : `At worst: ${span(worst)}. Allowed: ${span(c.rpo)}`, full ? !g && worst <= c.rpo : undefined)}${
      cell('Down for', !full ? 'Choose a plan' : span(down), `Allowed: ${span(c.rto)}`, full ? down <= c.rto : undefined)}${
      cell('Price of the plan', `$${cost.toLocaleString('en-US')}`, 'a month')}</div>`;
  }
  const idle = () => say('', 'Not checked yet', 'Choose one answer in each row, and watch the time line.');
  function why(c) {
    if (!s.copy || !s.keep || !s.back) return ['Not finished', 'Choose one answer in each of the three rows.'];
    if (c.room && s.keep === 'room') return ['The copies are wet too', 'A copy in the same room is lost with the original. Where would it be safe?'];
    if (c.attack && s.copy === 'live') return ['The damage is copied too', 'Replication repeats every change within seconds, also the encrypted files. You need older states to go back to.'];
    if (c.attack && s.keep === 'room') return ['The backups are deleted', 'The disk is within reach of the administrator account. So the attacker reaches it too.'];
    if (c.attack && s.keep === 'cloud') return ['The backups are deleted', 'The cloud is another place, but an administrator can delete there as well. What can an administrator not do?'];
    if (COPY[s.copy][3] > c.rpo) return ['Too much data is lost', `Look to the left of the failure. Lost in the worst case: ${span(COPY[s.copy][3])}. Allowed: ${span(c.rpo)}. Which choice changes that?`];
    if (BACK[s.back][2] > c.rto) return ['Down for too long', `Look to the right of the failure: ${span(BACK[s.back][2])}. Allowed: ${span(c.rto)}. More backups would not change this. What would?`];
    return ['Good enough, but not the cheapest', s.copy !== c.want[0] ? 'The data is copied more often than this system needs. Compare the worst case with the allowed loss.' : 'It is back sooner than this system needs. Compare the downtime with the allowed time.'];
  }
  function go(i) { cur = i; s = {}; draw(); idle(); }
  el.querySelectorAll('.kq-nav button').forEach((b, i) => { b.onclick = () => go(i); });
  el.querySelectorAll('[data-k]').forEach(b => { b.onclick = () => { s[b.dataset.k] = b.dataset.v; draw(); idle(); }; });
  el.querySelector('[data-a=check]').onclick = () => {
    const c = CASES[cur], ok = s.copy === c.want[0] && s.back === c.want[1] && s.keep && !gone(c);
    if (!ok) return say('bad', ...why(c));
    if (!done(c.id)) store.set(x => { x.labs['plan34b:' + c.id] = Date.now(); });
    draw(); say('ok', 'Right', c.note);
  };
  el.querySelector('[data-a=show]').onclick = () => { const c = CASES[cur]; s = { copy: c.want[0], back: c.want[1], keep: c.put }; draw(); say('tip', 'One way to do it', 'Compare the colored bars with the allowed time, then check.'); };
  el.querySelector('[data-a=reset]').onclick = () => go(cur);
  go(cur);
}

// Which backup sets a restore needs. d: { title, days, rows: [[name, [[size 0 to 100, needed, text]], result]], end }
export function sets(el, d) {
  el.innerHTML = `<div class="fig l34b-s"><div class="bar"><b>${esc(d.title)}</b></div><div class="l34b-g">${d.rows.map(([n, cells, res]) => `<div class="n"><b>${esc(n)}</b><span>${res}</span></div><div class="c">${cells.map(([h, need, t], i) => `<div class="${need ? 'need' : ''}"><i><u style="height:${h}%"></u></i><b>${esc(d.days[i])}</b><small>${esc(t)}</small></div>`).join('')}</div>`).join('')}</div><div class="cap">${d.end}</div></div>`;
}

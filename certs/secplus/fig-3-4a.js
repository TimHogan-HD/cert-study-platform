// Figures of lesson 3.4a: break a part of the shop and see what stays up, and how RAID spreads data over disks.
import { store } from '../../js/store.js';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// The layers of the shop, from the visitor down. Every layer has to work, or the shop is down.
const LAYERS = [
  ['net', 'Internet', [['lineA', 'Line A'], ['lineB', 'Line B']]],
  ['lb', 'Load balancer', [['lb1', 'LB-01'], ['lb2', 'LB-02']]],
  ['web', 'Web servers', [['web1', 'WEB-01'], ['web2', 'WEB-02'], ['web3', 'WEB-03'], ['web4', 'WEB-04']]],
  ['db', 'Database cluster', [['db1', 'DB-01'], ['db2', 'DB-02']]],
  ['pow', 'Power', [['util', 'City power'], ['ups', 'UPS'], ['gen', 'Generator'], ['surge', 'Surge protector']]],
  ['site', 'Site', [['chi', 'Chicago'], ['cold', 'Cold site'], ['warm', 'Warm site'], ['hot', 'Hot site']]],
];
const NAME = Object.fromEntries(LAYERS.flatMap(l => l[2]));
const BASE = ['lineA', 'lineB', 'lb1', 'lb2', 'web1', 'web2', 'db1', 'db2', 'util', 'ups', 'gen', 'chi'];
const SITES = { cold: ['cold', '5 days'], warm: ['warm', '3 hours'], hot: ['hot', '5 minutes'] };

// load: the work of all visitors, in percent of one web server. add: parts that can be added. fixed: broken from the start.
const TASKS = [
  { id: '34a-spof', t: 'Weak spot', q: 'One part <b>in this building</b> can take the shop down <b>by itself</b>. Find it, and break only that one.', have: BASE.filter(x => x !== 'lb2'), load: 80, broke: ['lb1'],
    ok: s => s.broken.size === 1 && s.broken.has('lb1'), note: 'The load balancer is a <b>single point of failure</b>. All traffic goes through it, so the two web servers behind it do not help. It needs a partner too.',
    why: s => (!s.broken.size ? 'Nothing is broken yet. Tap a part.' : s.broken.size > 1 ? 'More than one part is broken now. Repair them, and look for one that is enough by itself.' : `${NAME[[...s.broken][0]]} failed, and the shop is still up, because another part took over. Repair it, and try the next one.`) },
  { id: '34a-power', t: 'Power cut', q: 'City power is off for <b>6 hours</b>. Keep the shop up all the time, with as few new parts as possible.', have: BASE.filter(x => !['ups', 'gen'].includes(x)), load: 80, fixed: ['util'], add: ['ups', 'gen', 'surge'], put: ['ups', 'gen'],
    ok: s => s.has.has('ups') && s.has.has('gen') && !s.has.has('surge') && s.broken.size === 1, note: 'The battery of the UPS covers the first seconds, until the generator runs. Then the generator carries the shop for as long as it has fuel.',
    why: s => (s.broken.size > 1 ? 'You broke something else too. Repair it first.' : !s.has.has('ups') && !s.has.has('gen') ? (s.has.has('surge') ? 'A surge protector stops a spike. It holds no energy, so it can\'t run anything.' : 'Nothing replaces the city power yet.') : !s.has.has('gen') ? 'The UPS holds for 15 minutes. What carries the other hours?' : !s.has.has('ups') ? 'The generator needs about 30 seconds to start. What happens to the servers in that time?' : 'The shop stays up, but one of the new parts does nothing in a power cut. Remove it.') },
  { id: '34a-peak', t: 'Busy day', q: 'It is the December sale. The shop has to survive the loss of <b>any one</b> web server. Add as few as you need.', have: BASE, load: 140, add: ['web3', 'web4'], put: ['web3'],
    ok: s => webs(s).length === 3 && !s.broken.size, note: 'Three servers share 140% at 47% each. When one fails, two are left with 70% each. This is <b>N+1</b>: as many as you need, plus one.',
    why: s => (s.broken.size ? 'Repair everything first. Then look at how busy each server is, and work out what happens with one less.' : webs(s).length < 3 ? 'Now break one web server, and look at the other. Two at 70% are 140% for the one that is left.' : 'This survives even two failures. The task asks for one, and every extra server costs money.') },
  { id: '34a-site', t: 'Flood', q: 'Water destroys the server room. The shop may be down for <b>4 hours</b> at most. Choose the cheapest site that is fast enough.', have: BASE, load: 80, fixed: ['chi'], add: ['cold', 'warm', 'hot'], put: ['warm'], one: true,
    ok: s => s.has.has('warm') && s.broken.size === 1, note: 'The warm site is ready in 3 hours here, so it fits. A hot site is faster, but costs more than the business needs. The building itself was the last single point of failure.',
    why: s => (s.broken.size > 1 ? 'You broke something else too. Repair it first.' : s.has.has('hot') ? 'Fast enough, but the most expensive. Is there a cheaper one that is also ready within 4 hours?' : s.has.has('cold') ? 'A cold site has no equipment. Here it takes 5 days until the shop runs.' : 'All parts in the building are gone, also the doubled ones. The shop needs another place.') },
];
const webs = s => ['web1', 'web2', 'web3', 'web4'].filter(x => s.has.has(x) && !s.broken.has(x));

// What each layer does right now: [works, text]
function state(s) {
  const up = k => s.has.has(k) && !s.broken.has(k), r = {}, w = webs(s), busy = w.length ? Math.round(s.load / w.length) : 0, alt = Object.keys(SITES).find(k => up(k));
  r.net = up('lineA') && up('lineB') ? [1, 'Both lines work'] : up('lineA') || up('lineB') ? [1, 'One line carries all'] : [0, 'No way in'];
  r.lb = up('lb1') || up('lb2') ? [1, s.has.has('lb2') && !(up('lb1') && up('lb2')) ? 'The partner took over' : 'Spreads the visitors'] : [0, 'Nobody gets through'];
  r.web = !w.length ? [0, 'No server left'] : busy > 100 ? [0, `Overloaded: ${busy}% each`] : [1, `${busy}% busy each`];
  r.db = up('db1') ? [1, up('db2') ? 'DB-02 stands by' : 'No standby left'] : up('db2') ? [1, 'DB-02 took over'] : [0, 'No database'];
  r.pow = up('util') ? [1, 'City power works'] : up('ups') && up('gen') ? [1, 'UPS first, then generator'] : up('ups') ? [0, 'UPS empty after 15 min'] : up('gen') ? [0, '30 seconds without power'] : [0, 'No power'];
  r.site = up('chi') ? [1, 'The building is fine'] : alt ? [alt !== 'cold', `Moves, ready in ${SITES[alt][1]}`] : [0, 'The building is gone'];
  if (!up('chi')) for (const k of ['net', 'lb', 'web', 'db', 'pow']) r[k] = alt ? [alt !== 'cold', `At the ${alt} site`] : [0, 'Under water'];
  return r;
}

// d: { title, end }
export function breakit(el, d) {
  const done = id => store.get().labs['break:' + id];
  let cur = Math.max(0, TASKS.findIndex(t => !done(t.id))), s;
  el.innerHTML = `<div class="fig l34a"><div class="bar"><b>${esc(d.title)}</b><span class="hintx">Tap a part to break or repair it</span></div>
<div class="kq-task"><div class="kq-nav" role="tablist" aria-label="Tasks">${TASKS.map((t, i) => `<button role="tab" data-i="${i}">${i + 1}<span>${t.t}</span></button>`).join('')}</div><div class="dstk kq-q">${TASKS.map((t, i) => `<div data-q="${i}"><p>${t.q}</p></div>`).join('')}</div></div>
<div class="l34a-s" data-o="shop" aria-live="polite"></div><div class="l34a-l"></div>
<div class="kq-bar"><button class="btn pri" data-a="check">Check</button><button class="btn" data-a="show">Show answer</button><button class="btn" data-a="reset">Start over</button></div><div class="kq-msg" role="status"></div>${d.end ? `<div class="cap">${d.end}</div>` : ''}</div>`;
  const msg = el.querySelector('.kq-msg'), say = (k, h, t) => { msg.className = `kq-msg ${k}`; msg.innerHTML = `<b>${esc(h)}</b><span>${t}</span>`; };
  const idle = () => say('', 'Not checked yet', 'Watch the line above the parts. It says whether customers can still buy. A second tap undoes the first.');
  function part(k) {
    const t = TASKS[cur], add = t.add?.includes(k), has = s.has.has(k), off = s.broken.has(k), stuck = t.fixed?.includes(k), lock = k === 'chi' && !stuck;
    if (!has && !add) return '';
    const away = s.broken.has('chi') && !add && !stuck, alt = Object.keys(SITES).find(x => s.has.has(x));
    const text = away ? (!alt ? 'Lost' : alt === 'cold' ? 'Not there yet' : 'Works there') : !has ? 'Add this' : stuck ? 'Failed' : off ? 'Broken' : add ? 'Added' : k === 'db2' && !s.broken.has('db1') ? 'Standing by' : 'Works';
    return `<button data-p="${k}" class="${!has ? 'add' : off || (away && (!alt || alt === 'cold')) ? 'off' : 'run'}" ${stuck || lock || away ? 'disabled' : ''}><b>${NAME[k]}</b><small>${text}</small></button>`;
  }
  function draw() {
    const r = state(s), bad = LAYERS.find(([k]) => !r[k][0]) && (r.site[0] ? LAYERS.find(([k]) => !r[k][0]) : LAYERS[5]), foc = document.activeElement?.dataset?.p;
    el.querySelectorAll('.kq-nav button').forEach((b, i) => { b.classList.toggle('on', i === cur); b.classList.toggle('done', !!done(TASKS[i].id)); b.setAttribute('aria-selected', i === cur); });
    el.querySelectorAll('[data-q]').forEach((x, i) => { x.classList.toggle('on', i === cur); x.setAttribute('aria-hidden', i !== cur); });
    const shop = el.querySelector('[data-o=shop]'); shop.className = `l34a-s ${bad ? 'bad' : 'ok'}`;
    shop.innerHTML = `<b>${bad ? 'The shop is down' : 'The shop is up'}</b><span>${bad ? `${bad[1]}: ${r[bad[0]][1]}` : !s.has.has('chi') || s.broken.has('chi') ? r.site[1] : s.broken.size ? 'Another part took over' : 'All layers work'}</span>`;
    el.querySelector('.l34a-l').innerHTML = LAYERS.map(([k, l, ps]) => `<div class="${r[k][0] ? 'ok' : 'bad'}"><div class="l34a-n"><b>${l}</b><small>${r[k][1]}</small></div><div class="l34a-p">${ps.map(p => part(p[0])).join('')}</div></div>`).join('');
    el.querySelectorAll('[data-p]').forEach(b => { b.onclick = () => tap(b.dataset.p); });
    if (foc) el.querySelector(`[data-p="${foc}"]`)?.focus({ preventScroll: true });
  }
  function tap(k) {
    const t = TASKS[cur];
    if (t.add?.includes(k)) { if (s.has.has(k)) s.has.delete(k); else { if (t.one) t.add.forEach(x => s.has.delete(x)); s.has.add(k); } }
    else if (s.broken.has(k)) s.broken.delete(k); else s.broken.add(k);
    draw(); idle();
  }
  function go(i) { cur = i; const t = TASKS[i]; s = { has: new Set(t.have), broken: new Set(t.fixed || []), load: t.load }; draw(); idle(); }
  el.querySelectorAll('.kq-nav button').forEach((b, i) => { b.onclick = () => go(i); });
  el.querySelector('[data-a=check]').onclick = () => { const t = TASKS[cur]; if (!t.ok(s)) return say('bad', 'Not yet', t.why(s)); if (!done(t.id)) store.set(x => { x.labs['break:' + t.id] = Date.now(); }); draw(); say('ok', 'Right', t.note); };
  el.querySelector('[data-a=show]').onclick = () => { go(cur); const t = TASKS[cur]; (t.broke || []).forEach(k => s.broken.add(k)); (t.put || []).forEach(k => s.has.add(k)); draw(); say('tip', 'One way to do it', 'Look at what changed in the layers, then check.'); };
  el.querySelector('[data-a=reset]').onclick = () => go(cur);
  go(cur);
}

// How data lies on the disks. d: { title, rows: [[name, how, disks: [[blocks]], usable, survives]], end }. A block that starts with P or Q is parity.
export function raids(el, d) {
  el.innerHTML = `<div class="fig l34a-r"><div class="bar"><b>${esc(d.title)}</b></div><div class="l34a-g" data-noacr>${d.rows.map(([n, how, disks, use, live]) => `<div><b>${esc(n)}</b><span>${esc(how)}</span><div class="l34a-d">${disks.map(x => `<i>${x.map(b => `<u class="${/^[PQ]/.test(b) ? 'p' : ''}">${esc(b)}</u>`).join('')}</i>`).join('')}</div><small>${live}</small><small>${use}</small></div>`).join('')}</div><div class="cap">${d.end}</div></div>`;
}

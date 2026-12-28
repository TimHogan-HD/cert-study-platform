// Lesson 1.1a: a practice version of what Network planner does. Three made-up sites, Microsoft's per-stream figures
// (Recommended tier), and a report that shows which line is too small.
const UP = 0, DOWN = 1, VIDEO = [2.5 + 0.058, 4 + 0.058], AUDIO = [0.058, 0.058], VIEW = 2, CAP = 0.4;
const n1 = x => (Math.round(x * 10) / 10).toFixed(1).replace(/\.0$/, '');

// s: { share, sup, off, exit, cdn, cap }   g: { n: people at the warehouse, own: its own line, view: town hall viewers }
export function report(s, g) {
  const off = Math.min(+s.off, g.n), cap = s.cap === 'none' ? 1e9 : CAP;
  const wh = [UP, DOWN].map(d => off * Math.min(VIDEO[d], cap) + (g.n - off) * AUDIO[d]);
  const hall = g.view ? (s.cdn === 'yes' ? VIEW : g.view * VIEW) : 0, via = s.exit === 'hq';
  const hq = [UP, DOWN].map(d => 25 * VIDEO[d] + (via ? wh[d] : 0) + (d === DOWN ? hall : 0));
  const sup = [UP, DOWN].map(d => 20 * VIDEO[d]);
  const line = (name, mbps, need, used = true) => ({ name, mbps, need, used, may: mbps * s.share / 100, ok: !used || Math.max(...need) <= mbps * s.share / 100 });
  return [line('Head office: internet', 500, hq), line('Warehouse to head office: WAN', 200, wh, via), line('Warehouse: own internet', g.own, wh, !via), line('Support center: internet', +s.sup, sup)];
}

const BASE = { share: '30', sup: '300', off: '4', exit: 'hq', cdn: 'yes', cap: 'none' }, G = { n: 40, own: 200, view: 0 };
const GOALS = [
  { t: 'Size a line', q: 'The support center is new. 20 people are in video meetings at the same time. <b>Order the smallest internet line that is enough.</b>', g: G, s: { sup: '100' }, a: { sup: '300' },
    no: s => (+s.sup === 500 ? 'It fits, but you pay for more than you need. Is there a smaller one that fits?' : +s.sup < 300 ? 'The line itself could carry the meetings. How much of it may Teams use?' : ''), ok: '20 people need 81.2 Mbps down. That is 30% of 270 Mbps, so 300 is the first size that fits.' },
  { t: 'Personas', q: 'All 40 people at the warehouse were planned as office workers, and two lines turned red. In fact <b>only 4 have a desk. The other 36 only make phone calls.</b> Correct the plan.', g: G, s: { off: '40' }, a: { off: '4' },
    no: s => (s.off !== '4' ? 'Set the number of office workers to what the goal says. The others then count as calling only.' : ''), ok: 'A phone call needs 58 Kbps, a video meeting about 4,000 down. The wrong persona made the site look nine times larger.' },
  { t: 'Shared line', q: 'Now 14 people at the warehouse really use video. Their WAN copes, yet a line turns red <b>at another site</b>. Fix it without buying a larger line.', g: G, s: { off: '14' }, a: { exit: 'own' },
    no: s => (s.off !== '14' ? 'These 14 people really use video. Leave the number as it is.' : s.exit === 'hq' ? 'Which way does the warehouse reach the internet? Whose line does it fill on the way?' : ''), ok: 'With its own exit, the warehouse leaves the WAN and the line of the head office alone. The path to Microsoft is shorter too.' },
  { t: 'Town hall', q: '300 people at the head office will watch the town hall from their desks. <b>Make it fit.</b> The event is next week, so no new line can arrive in time.', g: { ...G, view: 300 }, s: { cdn: 'no' }, a: { cdn: 'yes' },
    no: s => (s.cdn !== 'yes' ? 'Everybody watches the same stream. Does it have to come through the line 300 times?' : ''), ok: '300 viewers at 2 Mbps are 600 Mbps. With an eCDN, the building shares the stream inside.' },
  { t: 'Thin line', q: 'The warehouse now has only 20 Mbps, and 14 people use video. <b>Limit them there.</b> At the head office, the same people must keep full quality.', g: { n: 14, own: 20, view: 0 }, s: { off: '14', exit: 'own' }, a: { cap: 'site' },
    no: s => (+s.off < 14 ? 'All 14 use video. Leave the number as it is.' : s.cap === 'user' ? 'The line fits now. But a meeting policy belongs to the person. What happens when that person works at the head office?' : s.cap === 'none' ? 'Something has to limit how much one person may use. Where should that limit apply?' : ''), ok: 'The network roaming policy belongs to the site. 14 people at 400 Kbps need 5.6 of the 6 Mbps that Teams may use.' },
];
const FIELDS = {
  hq: [['cdn', 'Town hall stream', [['no', 'One for each viewer'], ['yes', 'eCDN']]]],
  sup: [['sup', 'Internet line, in Mbps', [['100', '100'], ['200', '200'], ['300', '300'], ['500', '500']]]],
  wh: [['off', 'Office workers, the rest is calling only', [['4', '4'], ['14', '14'], ['40', 'All']]], ['exit', 'Internet egress', [['hq', 'Remote: head office'], ['own', 'Local']]], ['cap', 'Limit of 400 Kbps', [['none', 'None'], ['user', 'On the people'], ['site', 'On the site']]]],
  all: [['share', 'Allowed bandwidth for Teams', [['20', '20%'], ['30', '30%'], ['50', '50%']]]],
};
export function netplan(el) {
  let cur = 0, s;
  const done = new Set();
  const seg = k => FIELDS[k].map(([f, t, o]) => `<div class="l11a-f"><span>${t}</span><div class="seg" role="group" aria-label="${t}">${o.map(([v, x]) => `<button data-k="${f}" data-v="${v}">${x}</button>`).join('')}</div></div>`).join('');
  const facts = f => `<div class="dstk">${GOALS.map((g, i) => `<p data-q="${i}">${f(g.g)}</p>`).join('')}</div>`;
  el.innerHTML = `<div class="fig l11a"><div class="bar"><b>Plan three sites</b><span class="hintx">Which line is too small?</span></div>
<div class="kq-task"><div class="kq-nav" role="tablist" aria-label="Goals">${GOALS.map((g, i) => `<button role="tab" data-i="${i}">${i + 1}<span>${g.t}</span></button>`).join('')}</div><div class="dstk kq-q">${GOALS.map((g, i) => `<div data-q="${i}"><p>${g.q}</p></div>`).join('')}</div></div>
<div class="l11a-s"><div><h4>Head office</h4>${facts(g => `25 people in video meetings${g.view ? `, ${g.view} watch the town hall` : ''}. Internet: 500 Mbps.`)}${seg('hq')}<h4>Support center</h4><p>20 people in video meetings.</p>${seg('sup')}</div>
<div><h4>Warehouse</h4>${facts(g => `${g.n} people in calls and meetings. WAN: 200 Mbps. Own internet: ${g.own} Mbps.`)}${seg('wh')}</div></div>
<div class="l11a-r"><div class="l11a-h"><h4>Report</h4>${seg('all')}</div><div class="l11a-l"></div></div>
<div class="kq-bar"><button class="btn pri" data-a="check">Check</button><button class="btn" data-a="show">Show answer</button><button class="btn" data-a="reset">Start over</button></div><div class="kq-msg" role="status"></div>
<div class="cap">A video meeting counts as 2,558 Kbps up and 4,058 down, a phone call as 58 both ways. The real planner uses its own personas, so its totals differ.</div></div>`;
  const msg = el.querySelector('.kq-msg'), say = (k, h, t) => { msg.className = `kq-msg ${k}`; msg.innerHTML = `<b>${h}</b><span>${t}</span>`; };
  const idle = () => say('', 'Not checked yet', 'Change the plan and watch the report. Then check.');
  function draw() {
    el.querySelectorAll('[data-i]').forEach((b, i) => { b.classList.toggle('on', i === cur); b.classList.toggle('done', done.has(i)); b.setAttribute('aria-selected', i === cur); });
    el.querySelectorAll('[data-q]').forEach(q => q.classList.toggle('on', +q.dataset.q === cur));
    el.querySelectorAll('[data-k]').forEach(b => { const on = s[b.dataset.k] === b.dataset.v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    el.querySelector('.l11a-l').innerHTML = report(s, GOALS[cur].g).map(l => `<div class="${l.used ? (l.ok ? 'ok' : 'bad') : 'off'}"><div><b>${l.name}</b><i>${l.used ? (l.ok ? 'Fits' : 'Too small') : 'Not used'}</i></div><div class="l11a-b" aria-hidden="true"><s style="width:${l.used ? Math.min(100, Math.max(...l.need) / l.mbps * 100) : 0}%"></s><u style="left:${s.share}%"></u></div><p>${l.used ? `Needs <b>${n1(l.need[1])}</b> down, ${n1(l.need[0])} up. Teams may use <b>${n1(l.may)}</b> of ${l.mbps} Mbps.` : `No Teams traffic. The line has ${l.mbps} Mbps.`}</p></div>`).join('');
  }
  const go = i => { cur = i; s = { ...BASE, ...GOALS[i].s }; draw(); idle(); };
  function test() {
    const g = GOALS[cur], start = { ...BASE, ...g.s }, own = g.no(s); if (own) return own;
    if (s.share !== '30') return 'Teams may use 30% of each line. A larger share takes bandwidth away from everything else.';
    if (Object.keys(s).some(k => !(k in g.a) && s[k] !== start[k])) return 'Something else changed that was fine before. Start over, and change only one thing.';
    return report(s, g.g).every(l => l.ok) ? '' : 'One line in the report is still too small.';
  }
  el.querySelectorAll('[data-i]').forEach((b, i) => { b.onclick = () => go(i); });
  el.querySelectorAll('[data-k]').forEach(b => { b.onclick = () => { s[b.dataset.k] = b.dataset.v; draw(); idle(); }; });
  el.querySelector('[data-a=check]').onclick = () => { const bad = test(); if (!bad) done.add(cur); draw(); say(bad ? 'bad' : 'ok', bad ? 'Not yet' : 'Right', bad || GOALS[cur].ok); };
  el.querySelector('[data-a=show]').onclick = () => { s = { ...BASE, ...GOALS[cur].s, ...GOALS[cur].a }; draw(); say('tip', 'One answer', 'Compare it with the start, then check it.'); };
  el.querySelector('[data-a=reset]').onclick = () => go(cur);
  go(0);
}

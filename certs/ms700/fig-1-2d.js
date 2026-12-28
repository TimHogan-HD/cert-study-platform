// Lesson 1.2d: the barrier board. Three segments, one policy each, and the job that applies them. People then try to
// chat, stay in a team, and share a file, and each attempt is judged by the policies of both sides.
const SEG = [['fin', 'Finance', 'Farid, Mona'], ['mkt', 'Marketing', 'Hugo, Ines'], ['sup', 'Support', 'Kira, Liam']];
const NAME = Object.fromEntries(SEG.map(x => [x[0], x[1]]));
const OF = { Farid: 'fin', Mona: 'fin', Hugo: 'mkt', Ines: 'mkt', Kira: 'sup', Liam: 'sup' };
const TYPE = [['', 'No policy'], ['block', 'Block'], ['allow', 'Allow only']];
const TEAM = [['open', 'Open'], ['implicit', 'Implicit'], ['owner', 'Owner Moderated']];
const none = () => ({ type: '', to: [], on: true });
const P = (type, to, on = true) => ({ type, to, on });

// What the policy of a's segment says about b. Only applied, active policies count. Someone without a segment is always reachable.
const may = (s, a, b) => { const p = s.live?.[OF[a]]; if (!p || !p.type || !p.on || !OF[b]) return true; return p.type === 'allow' ? p.to.includes(OF[b]) : !p.to.includes(OF[b]); };
// Both directions together: yes, no, or half, which Microsoft does not support.
export const pair = (s, a, b) => { const x = may(s, a, b), y = may(s, b, a); return x && y ? 'yes' : x || y ? 'half' : 'no'; };
const side = (s, a, b) => `The policy of ${NAME[OF[may(s, a, b) ? b : a]]} says no, and ${NAME[OF[may(s, a, b) ? a : b]]} has no matching one.`;
const talk = (s, a, b) => { const v = pair(s, a, b); return [v, v === 'yes' ? 'Works' : v === 'no' ? 'Blocked' : 'One-sided', v === 'yes' ? (OF[a] === OF[b] ? 'Same segment, and nothing forbids it.' : OF[a] && OF[b] ? 'No applied policy stands between them.' : 'IT has no segment, so no policy names Dan.') : v === 'no' ? 'Both sides say no.' : OF[a] === OF[b] ? '' : side(s, a, b)]; };
const TRY = [
  ['fh', 'Farid chats with Hugo', s => talk(s, 'Farid', 'Hugo')],
  ['old', 'Old 1:1 chat of Farid and Hugo', s => { const v = pair(s, 'Farid', 'Hugo'); return [v, { yes: 'Works', no: 'Read-only', half: 'One-sided' }[v], { yes: 'They can go on writing.', no: 'They can read it, but not write.', half: 'Without the second policy, nothing here is reliable.' }[v]]; }],
  ['kl', 'Kira chats with Liam', s => { const v = pair(s, 'Kira', 'Liam'); return v === 'yes' ? talk(s, 'Kira', 'Liam') : ['no', 'Blocked', 'Support may reach only the segments in its list. Is Support in it?']; }],
  ['kf', 'Kira chats with Farid', s => talk(s, 'Kira', 'Farid')],
  ['kh', 'Kira chats with Hugo', s => talk(s, 'Kira', 'Hugo')],
  ['df', 'Dan from IT chats with Farid', s => talk(s, 'Dan', 'Farid')],
  ['team', 'Farid and Hugo are both in the old team', s => {
    const all = [['Farid', 'Hugo'], ['Farid', 'Liam'], ['Hugo', 'Liam']].map(x => pair(s, ...x));
    if (s.team === 'open') return ['yes', 'Works', 'Open checks nobody.'];
    if (s.team === 'owner') { const v = all[1] === 'yes' && all[2] === 'yes'; return v ? ['yes', 'Works', 'Both may talk to the owner, Liam. That is enough.'] : ['no', 'Not both', 'One of them may not talk to the owner, Liam.']; }
    return all[0] === 'yes' ? ['yes', 'Works', 'The members may talk to each other.'] : all[0] === 'half' ? ['half', 'One-sided', 'Without the second policy, nothing here is reliable.'] : ['no', 'Not both', 'Implicit wants members who may all talk to each other.'];
  }],
  ['file', 'Farid shares a file with Hugo', s => (s.sp ? talk(s, 'Farid', 'Hugo') : ['yes', 'Works', 'Barriers are off in SharePoint and OneDrive.'])],
];
const see = (s, k) => TRY.find(x => x[0] === k)[2](s)[0];
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const wall = () => ({ fin: P('block', ['mkt']), mkt: P('block', ['fin']), sup: none() });
const start = (pol, o = {}) => ({ pol, live: structuredClone(pol), team: 'open', sp: false, ...o });
const late = s => (same(s.pol, s.live) ? '' : 'Your policies are ready. But has anybody applied them?');
const GOALS = [
  { t: 'Half a wall', q: '<b>Finance and Marketing may not talk to each other.</b> There is a policy, but Microsoft support says that this setup is not valid. Finish it. Support stays free.',
    s: start({ fin: P('block', ['mkt']), mkt: none(), sup: none() }), a: { pol: wall(), live: wall() },
    test: s => (see(s, 'fh') !== 'no' ? late(s) || 'Each policy speaks for one segment only. Who has not said no yet?' : see(s, 'kf') !== 'yes' || see(s, 'kh') !== 'yes' ? 'Support should stay free to talk to both.' : late(s)), ok: 'Two segments, two policies. Now neither side can start a chat, and the old one is read-only.' },
  { t: 'No effect', q: 'Both policies were made an hour ago. <b>Farid and Hugo still chat.</b> Do not change whom they block.',
    s: start({ fin: P('block', ['mkt']), mkt: P('block', ['fin'], false), sup: none() }, { live: null }), a: { pol: wall(), live: wall() },
    test: s => (!s.pol.fin.on || !s.pol.mkt.on ? 'Look at the state of each policy.' : see(s, 'fh') !== 'no' ? late(s) || 'The two policies should still block each other.' : late(s)), ok: 'Two switches were missing. A policy has to be active, and then somebody has to apply all policies.' },
  { t: 'Allow only', q: 'Support works with secret customer data. <b>Its people may talk only among themselves and with Finance.</b> Repair what the last admin left.',
    s: start({ fin: none(), mkt: none(), sup: P('allow', ['fin']) }), a: { pol: { fin: none(), mkt: P('block', ['sup']), sup: P('allow', ['fin', 'sup']) }, live: { fin: none(), mkt: P('block', ['sup']), sup: P('allow', ['fin', 'sup']) } },
    test: s => (see(s, 'kl') !== 'yes' ? late(s) || 'Kira cannot even reach Liam. Who is missing in the list?' : see(s, 'kf') !== 'yes' ? late(s) || 'Support still needs Finance.' : see(s, 'kh') !== 'no' ? late(s) || 'Support says no to Marketing. Does Marketing say no to Support?' : see(s, 'fh') !== 'yes' ? 'Nobody asked for a wall between Finance and Marketing.' : late(s)), ok: 'An allow list must name its own segment too. And the other side still needs a policy.' },
  { t: 'Old things', q: 'The wall between Finance and Marketing is applied. But both sides still meet in a <b>team from before</b>, and they <b>share files</b>. Close both gaps.',
    s: start(wall()), a: { team: 'implicit', sp: true },
    test: s => (see(s, 'fh') !== 'no' ? late(s) || 'The wall between Finance and Marketing should stay.' : see(s, 'team') !== 'no' ? 'Teams made before the barrier have a mode that checks nobody.' : see(s, 'file') !== 'no' ? 'The policies do not reach SharePoint and OneDrive by themselves.' : late(s)), ok: 'Old teams stay Open until you change them, and SharePoint and OneDrive have a switch of their own.' },
  { t: 'One project', q: 'Farid and Hugo must work in <b>one team</b> for a project, led by Liam from Support. <b>The wall stays,</b> and it also stays on for files.',
    s: start(wall(), { team: 'implicit', sp: true }), a: { team: 'owner' },
    test: s => (see(s, 'fh') !== 'no' || !s.sp ? late(s) || 'The wall should stay, for chats and for files.' : see(s, 'team') !== 'yes' ? 'Which mode looks only at the owner?' : s.team === 'open' ? 'Open would let anybody in, also people whom Liam may not reach.' : late(s)), ok: 'Owner Moderated compares each member only with the owner. Liam may talk to both sides, so he can bring them together.' },
];
export function barrierboard(el) {
  let cur = 0, s; const done = new Set();
  const seg = (attr, opts, label) => `<div class="seg" role="group" aria-label="${label}">${opts.map(([v, t]) => `<button ${attr}="${v}">${t}</button>`).join('')}</div>`;
  el.innerHTML = `<div class="fig l12d"><div class="bar"><b>Build a wall between departments</b><span class="hintx">One policy for each segment</span></div>
<div class="kq-task"><div class="kq-nav" role="tablist" aria-label="Goals">${GOALS.map((g, i) => `<button role="tab" data-i="${i}">${i + 1}<span>${g.t}</span></button>`).join('')}</div><div class="dstk kq-q">${GOALS.map((g, i) => `<div data-q="${i}"><p>${g.q}</p></div>`).join('')}</div></div>
<div class="l12d-p">${SEG.map(([k, t, who]) => `<div data-seg="${k}"><h4>${t}<small>${who}</small></h4>${seg('data-type', TYPE, `Policy of ${t}`)}<div class="l12d-c" role="group" aria-label="Segments in the policy of ${t}">${SEG.map(([v, n]) => `<button data-to="${v}">${n}</button>`).join('')}</div>${seg('data-on', [['1', 'Active'], ['', 'Inactive']], `State of the policy of ${t}`)}</div>`).join('')}
<div class="l12d-a"><button class="btn" data-a="apply">Apply all policies</button><span></span></div></div>
<div class="l12d-m"><div><span>Mode of the old team, owner Liam</span>${seg('data-team', TEAM, 'Mode of the old team')}</div><div><span>Barriers in SharePoint and OneDrive</span>${seg('data-sp', [['', 'Off'], ['1', 'On']], 'Barriers in SharePoint and OneDrive')}</div></div>
<ul class="l12d-t" aria-label="What people try">${TRY.map(([k, t]) => `<li data-try="${k}"><b>${t}</b><i></i><span></span></li>`).join('')}</ul>
<div class="kq-bar"><button class="btn pri" data-a="check">Check</button><button class="btn" data-a="show">Show answer</button><button class="btn" data-a="reset">Start over</button></div><div class="kq-msg" role="status"></div>
<div class="cap">Here, applying takes a second. In real life it starts within 30 minutes and then handles about 5,000 people an hour.</div></div>`;
  const msg = el.querySelector('.kq-msg'), say = (k, h, t) => { msg.className = `kq-msg ${k}`; msg.innerHTML = `<b>${h}</b><span>${t}</span>`; };
  const mark = (b, on) => { b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); };
  function draw() {
    el.querySelectorAll('[data-i]').forEach((b, i) => { b.classList.toggle('on', i === cur); b.classList.toggle('done', done.has(i)); b.setAttribute('aria-selected', i === cur); });
    el.querySelectorAll('[data-q]').forEach((q, i) => q.classList.toggle('on', i === cur));
    el.querySelectorAll('[data-seg]').forEach(r => { const k = r.dataset.seg, p = s.pol[k];
      r.querySelectorAll('[data-type]').forEach(b => mark(b, b.dataset.type === p.type));
      r.querySelectorAll('[data-to]').forEach(b => { mark(b, !!p.type && p.to.includes(b.dataset.to)); b.disabled = !p.type || (p.type === 'block' && b.dataset.to === k); });
      r.querySelectorAll('[data-on]').forEach(b => { mark(b, !!p.type && p.on === !!b.dataset.on); b.disabled = !p.type; }); });
    el.querySelectorAll('[data-team]').forEach(b => mark(b, b.dataset.team === s.team));
    el.querySelectorAll('[data-sp]').forEach(b => mark(b, s.sp === !!b.dataset.sp));
    const fresh = same(s.pol, s.live), a = el.querySelector('.l12d-a'); a.classList.toggle('wait', !fresh); a.lastElementChild.textContent = fresh ? 'These policies are applied.' : 'Changes are not applied yet.';
    TRY.forEach(([k, , f]) => { const [v, h, t] = f(s), li = el.querySelector(`[data-try=${k}]`); li.className = v; li.children[1].textContent = h; li.children[2].textContent = t; });
  }
  const idle = () => say('', 'Not checked yet', 'Change the settings and watch what people can do. Then check.');
  const go = i => { cur = i; s = structuredClone(GOALS[i].s); draw(); idle(); };
  const on = (q, f) => el.querySelectorAll(q).forEach(b => { b.onclick = () => { f(b, s.pol[b.closest('[data-seg]')?.dataset.seg]); draw(); idle(); }; });
  el.querySelectorAll('[data-i]').forEach((b, i) => { b.onclick = () => go(i); });
  on('[data-type]', (b, p) => { const k = b.closest('[data-seg]').dataset.seg; p.type = b.dataset.type; if (!p.type) Object.assign(p, none()); else if (p.type === 'block') p.to = p.to.filter(x => x !== k); });
  on('[data-to]', (b, p) => { const v = b.dataset.to; p.to = SEG.map(x => x[0]).filter(x => (x === v ? !p.to.includes(x) : p.to.includes(x))); });
  on('[data-on]', (b, p) => { p.on = !!b.dataset.on; });
  on('[data-team]', b => { s.team = b.dataset.team; });
  on('[data-sp]', b => { s.sp = !!b.dataset.sp; });
  on('[data-a=apply]', () => { s.live = structuredClone(s.pol); });
  el.querySelector('[data-a=check]').onclick = () => { const bad = GOALS[cur].test(s); if (!bad) done.add(cur); draw(); say(bad ? 'bad' : 'ok', bad ? 'Not yet' : 'Right', bad || GOALS[cur].ok); };
  el.querySelector('[data-a=show]').onclick = () => { s = { ...structuredClone(GOALS[cur].s), ...structuredClone(GOALS[cur].a) }; draw(); say('tip', 'One answer', 'Compare it with the start, then check it.'); };
  el.querySelector('[data-a=reset]').onclick = () => go(cur);
  go(0);
}

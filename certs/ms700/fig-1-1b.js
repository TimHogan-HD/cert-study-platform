// Lesson 1.1b, two figures. mediapath: firewall and routing decisions, and the path that each kind of Teams traffic
// then takes. nettest: read the result of a network test, and say what is wrong and what to do.
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const RULES = [
  ['names', 'Teams names', 'TCP 443 to <code>*.teams.microsoft.com</code> and the others', [['no', 'Blocked'], ['yes', 'Allowed']]],
  ['media', 'Teams media', 'UDP 3478 to 3481 to <code>52.112.0.0/14</code> and <code>52.122.0.0/15</code>', [['no', 'Blocked'], ['yes', 'Allowed']]],
  ['high', 'High ports', 'UDP 50,000 to 50,059 to any address', [['no', 'Blocked'], ['yes', 'Allowed']]],
  ['sbc', 'Phone line (SBC)', 'TCP 5061, and UDP media, to <code>52.112.0.0/14</code> and <code>52.120.0.0/14</code>', [['no', 'Blocked'], ['yes', 'Allowed']]],
  ['vpn', 'Home workers', 'How Teams media leaves a laptop at home', [['all', 'All in the VPN'], ['split', 'Split tunnel']]],
  ['insp', 'TLS inspection', 'The proxy opens and reads web traffic', [['on', 'Also Teams'], ['off', 'Not Teams']]],
];
// What happens to each kind of traffic: [state, path, what people notice]
export function paths(s) {
  const no = ['bad', 'No path', 'Nobody can sign in.'], on = s.names === 'yes', udp = s.media === 'yes';
  return [
    ['Sign-in and chat', on ? ['ok', 'TCP 443', 'Works.'] : no],
    ['Call inside one office', !on ? no : ['ok', 'UDP, straight from PC to PC', 'Clear. It never leaves the office.']],
    ['Meeting from the office', !on ? no : udp ? ['ok', 'UDP 3478 to 3481', 'Clear sound and video.'] : ['warn', 'TCP 443 instead of UDP', 'It connects, but voices sound robotic.']],
    ['Meeting from home', !on ? no : s.vpn === 'split' ? ['ok', 'UDP, straight from home', 'Clear. Only other traffic uses the VPN.'] : ['warn', udp ? 'VPN, office, then UDP' : 'VPN, office, then TCP 443', 'A detour. People talk over each other.']],
    ['Watching a town hall', !on ? no : s.insp === 'off' ? ['ok', 'TCP 443', 'Smooth. This stream never uses UDP.'] : ['warn', 'TCP 443, by the proxy', 'The stream stops and starts.']],
    ['Call to a phone number', !on ? no : s.sbc === 'yes' ? ['ok', 'TCP 5061, then UDP media', 'The call goes out on your own line.'] : ['bad', 'No path', 'Microsoft cannot reach your SBC.']],
  ];
}
const GOOD = { names: 'yes', media: 'yes', high: 'no', sbc: 'yes', vpn: 'split', insp: 'off' };
const GOALS = [
  { t: 'Nothing starts', q: 'A new shop opened with strict rules. Somebody read that "Teams needs UDP" and allowed only that. <b>Nobody can sign in.</b>', s: { names: 'no' }, no: s => (s.names === 'no' ? 'Look at sign-in first. Which protocol carries sign-in, chat and the set-up of a call?' : ''), ok: 'Media uses UDP, but every call starts with signaling over TCP 443. Without it, there is nothing to carry.' },
  { t: 'Robotic', q: 'At another shop, chat works and calls connect. But in every meeting, <b>voices sound robotic</b>. The internet line is almost empty.', s: { media: 'no' }, no: s => (s.media === 'no' ? 'Look at the path of the meeting. Which one would Teams rather take, and what stops it?' : ''), ok: 'Teams had fallen back to TCP 443. It repairs lost packets by waiting for them, and live sound cannot wait.' },
  { t: 'Home', q: 'Calls are fine in the office. At home, the same people <b>talk over each other</b>. Their laptops send everything through the company VPN.', s: { vpn: 'all' }, no: s => (s.vpn === 'all' ? 'The firewall is fine, because the office works. Which way does the sound of a home worker take?' : ''), ok: 'Only the media leaves the tunnel. Chat and files can stay in the VPN, because a short delay does not hurt them.' },
  { t: 'Town hall', q: 'Meetings are perfect, but for viewers at the head office <b>the town hall stops and starts</b>. The line has enough room.', s: { insp: 'on' }, no: s => (s.insp === 'on' ? 'A town hall is a stream over TCP 443. What does the proxy do with such traffic?' : ''), ok: 'The proxy had to open and read the stream of each viewer. Exempt the addresses of the streams from proxy and inspection.' },
  { t: 'Phone line', q: '<b>Calls to phone numbers fail.</b> They should leave through your own SBC. A colleague opened the high ports as a test. Open what is missing, and close what Teams does not need.', s: { sbc: 'no', high: 'yes' }, no: s => (s.sbc === 'no' ? 'Microsoft must reach your SBC, with signaling and with sound. Is there a rule for it?' : s.high === 'yes' ? 'Compare the paths with and without the high ports. Does any of them use that rule?' : ''), ok: '50,000 to 50,059 are the ports where a client starts. A firewall rule needs the ports at Microsoft, 3478 to 3481.' },
];
const NAV = (list, label) => `<div class="kq-nav" role="tablist" aria-label="${label}">${list.map((g, i) => `<button role="tab" data-i="${i}">${i + 1}<span>${g.t}</span></button>`).join('')}</div>`;
const BAR = '<div class="kq-bar"><button class="btn pri" data-a="check">Check</button><button class="btn" data-a="show">Show answer</button><button class="btn" data-a="reset">Start over</button></div><div class="kq-msg" role="status"></div>';
const sayer = el => { const msg = el.querySelector('.kq-msg'); return (k, h, t) => { msg.className = `kq-msg ${k}`; msg.innerHTML = `<b>${h}</b><span>${t}</span>`; }; };
const nav = (el, cur, done) => el.querySelectorAll('[data-i]').forEach((b, i) => { b.classList.toggle('on', i === cur); b.classList.toggle('done', done.has(i)); b.setAttribute('aria-selected', i === cur); });

export function mediapath(el) {
  let cur = 0, s;
  const done = new Set();
  el.innerHTML = `<div class="fig l11b" data-noacr><div class="bar"><b>Which path does it take?</b><span class="hintx">Firewall and routing at Contoso</span></div>
<div class="kq-task">${NAV(GOALS, 'Goals')}<div class="dstk kq-q">${GOALS.map((g, i) => `<div data-q="${i}"><p>${g.q}</p></div>`).join('')}</div></div>
<div class="l11b-f">${RULES.map(([k, n, t, o]) => `<div><p><b>${n}</b>${t}</p><div class="seg" role="group" aria-label="${n}">${o.map(([v, x]) => `<button data-k="${k}" data-v="${v}">${x}</button>`).join('')}</div></div>`).join('')}</div>
<div class="l11b-p"></div>${BAR}<div class="cap">Outgoing traffic only. Replies come back on the same connection.</div></div>`;
  const say = sayer(el), idle = () => say('', 'Not checked yet', 'Change the rules and watch the paths. Then check.');
  function draw() {
    nav(el, cur, done);
    el.querySelectorAll('[data-q]').forEach((q, i) => q.classList.toggle('on', i === cur));
    el.querySelectorAll('[data-k]').forEach(b => { const on = s[b.dataset.k] === b.dataset.v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    el.querySelector('.l11b-p').innerHTML = paths(s).map(([n, [k, p, t]]) => `<div class="${k}"><b>${n}</b><strong>${p}</strong><span>${t}</span></div>`).join('');
  }
  const go = i => { cur = i; s = { ...GOOD, ...GOALS[i].s }; draw(); idle(); };
  el.querySelectorAll('[data-i]').forEach((b, i) => { b.onclick = () => go(i); });
  el.querySelectorAll('[data-k]').forEach(b => { b.onclick = () => { s[b.dataset.k] = b.dataset.v; draw(); idle(); }; });
  el.querySelector('[data-a=check]').onclick = () => {
    const bad = GOALS[cur].no(s) || (s.high === 'yes' ? 'The high ports are open to any address now, and no path uses that rule.' : Object.keys(GOOD).some(k => s[k] !== GOOD[k]) ? 'Something changed that was fine before. Look for a path that is not green, or start over.' : '');
    if (!bad) done.add(cur); draw(); say(bad ? 'bad' : 'ok', bad ? 'Not yet' : 'Right', bad || GOALS[cur].ok);
  };
  el.querySelector('[data-a=show]').onclick = () => { s = { ...GOOD }; draw(); say('tip', 'One answer', 'Compare it with the start, then check it.'); };
  el.querySelector('[data-a=reset]').onclick = () => go(cur);
  go(0);
}

// d: { title, items: [{ t, q, out: text, find: [[text, right, why wrong]], act: the same, ok }], end }
export function nettest(el, d) {
  let cur = 0;
  const done = new Set(), pick = d.items.map(() => ({}));
  const list = (i, k, h) => `<div role="radiogroup" aria-label="${h}"><h4>${h}</h4>${d.items[i][k].map(([t], j) => `<button role="radio" data-p="${i}" data-g="${k}" data-j="${j}">${esc(t)}</button>`).join('')}</div>`;
  el.innerHTML = `<div class="fig l11b-n" data-noacr><div class="bar"><b>${esc(d.title)}</b></div><div class="kq-task">${NAV(d.items, 'Reports')}</div>
<div class="dstk">${d.items.map((x, i) => `<div data-q="${i}"><p>${x.q}</p><pre class="ps-o" tabindex="0">${esc(x.out)}</pre><div class="l11b-o">${list(i, 'find', 'What does it say?')}${list(i, 'act', 'What do you do?')}</div></div>`).join('')}</div>${BAR}${d.end ? `<div class="cap">${d.end}</div>` : ''}</div>`;
  const say = sayer(el), idle = () => say('', 'Not checked yet', 'Read the report. Choose one answer on each side.');
  function draw() {
    nav(el, cur, done);
    el.querySelectorAll('[data-q]').forEach((q, i) => { q.classList.toggle('on', i === cur); });
    el.querySelectorAll('[data-p]').forEach(b => { const on = pick[b.dataset.p][b.dataset.g] === +b.dataset.j; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
  }
  const go = i => { cur = i; draw(); idle(); };
  el.querySelectorAll('[data-i]').forEach((b, i) => { b.onclick = () => go(i); });
  el.querySelectorAll('[data-p]').forEach(b => { b.onclick = () => { pick[b.dataset.p][b.dataset.g] = +b.dataset.j; draw(); idle(); }; });
  el.querySelector('[data-a=check]').onclick = () => {
    const x = d.items[cur], s = pick[cur], w = ['find', 'act'].find(k => !x[k][s[k]]?.[1]);
    if (!w) done.add(cur); draw();
    say(w ? 'bad' : 'ok', w ? 'Not yet' : 'Right', w ? (s[w] === undefined ? `Choose an answer under "${w === 'find' ? 'What does it say?' : 'What do you do?'}"` : x[w][s[w]][2]) : x.ok);
  };
  el.querySelector('[data-a=show]').onclick = () => { for (const k of ['find', 'act']) pick[cur][k] = d.items[cur][k].findIndex(o => o[1]); draw(); say('tip', 'One answer', 'Find the line that proves it, then check.'); };
  el.querySelector('[data-a=reset]').onclick = () => { pick[cur] = {}; go(cur); };
  go(0);
}

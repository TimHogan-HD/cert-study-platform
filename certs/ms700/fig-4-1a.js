// Lesson 4.1a: five complaints about call quality. The reader chooses where to look, reads the numbers against
// Microsoft's limits, and names who is affected and why. All values are made up.
const TOOLS = [['live', 'User page: in progress'], ['past', 'User page: completed'], ['cqd', 'Call Quality Dashboard']];
const SCOPE = [['one', 'One person'], ['site', 'One site'], ['all', 'The whole company']];
const CAUSE = [['wifi', 'Weak Wi-Fi'], ['cpu', 'An overloaded PC'], ['udp', 'UDP is blocked at the site'], ['old', 'A bad Teams version'], ['far', 'The network of the other person'], ['line', 'The internet line is too small'], ['ms', 'An outage at Microsoft']];
const ME = who => ['', who, 'Target', 'Others'];
// A view is a text (nothing to see here), or { cols, rows: [[label, ...cells]], note }. A cell that starts with ! is out of range.
const over = 'The meeting is over. Without Teams Premium, live values are there only while it runs.';
const CASES = [
  { t: 'Mona', q: 'The board meeting is running. Mona writes: "You all sound like robots." <b>Find out why, now.</b>', a: { tool: 'live', scope: 'one', cause: 'wifi' },
    live: { cols: ME('Mona'), rows: [['Jitter', '!48 ms', 'Under 30 ms', '6 ms'], ['Packet loss', '3.1%', 'Under 5%', '0.2%'], ['Round-trip time', '62 ms', 'Under 500 ms', '55 ms'], ['CPU', '31%', 'Under 80%', '27%'], ['Wi-Fi signal', '!-72 dBm', '-64 or better', 'Cable']], note: 'The page updates every minute.' },
    past: 'Nothing here yet. A finished meeting appears 30 minutes to 2 hours after its end.', cqd: 'Nothing here yet. The data arrives about 30 minutes after the end of a call.',
    why: { tool: 'The meeting is still running. Which of the three shows values during a meeting?', scope: 'Compare Mona with the others in the same meeting.', cause: 'Two of Mona\'s values are outside the target. One of them can explain the other.' }, ok: 'Jitter makes voices robotic, and a weak signal makes jitter. Mona can move closer to the access point, or use a cable.' },
  { t: 'Kira', q: 'Kira says: "In the training yesterday, everything froze. <b>My colleagues in the same room were fine.</b>"', a: { tool: 'past', scope: 'one', cause: 'cpu' },
    live: over, past: { cols: ME('Kira'), rows: [['Jitter', '9 ms', 'Under 30 ms', '8 ms'], ['Packet loss', '0.2%', 'Under 5%', '0.2%'], ['Round-trip time', '41 ms', 'Under 500 ms', '40 ms'], ['CPU', '!97%', 'Under 80%', '34%'], ['Connection', 'Cable', '', 'Cable']], note: 'The issue is listed with the area Compute.' },
    cqd: { cols: ['Building', 'Poor audio', 'Target', 'Setup failures'], rows: [['Support center', '1.6%', 'Under 3%', '0.3%'], ['Head office', '1.5%', 'Under 3%', '0.2%']], note: 'One bad PC disappears among thousands of good streams.' },
    why: { tool: 'You need one person and one finished meeting. Which page is made for that?', scope: 'What do the values of the others say?', cause: 'The network values of Kira are as good as those of the others. Which value is not?' }, ok: 'The network was fine. The PC was too busy to handle the video in time. Close other programs, or replace the PC.' },
  { t: 'Shop 12', q: 'Three people at shop 12 complained this month about choppy meetings. Other shops are quiet. <b>Is there a pattern?</b>', a: { tool: 'cqd', scope: 'site', cause: 'udp' },
    live: over, past: { cols: ME('Ben'), rows: [['Jitter', '!37 ms', 'Under 30 ms', '7 ms'], ['Packet loss', '!6.2%', 'Under 5%', '0.3%'], ['Round-trip time', '96 ms', 'Under 500 ms', '51 ms'], ['CPU', '35%', 'Under 80%', '30%'], ['Connection', 'Cable', '', 'Cable']], note: 'One person in one meeting. It does not show if all of shop 12 is like this.' },
    cqd: { cols: ['Building', 'Poor audio', 'Target', 'Streams over TCP'], rows: [['Shop 11', '1.4%', 'Under 3%', '2%'], ['Shop 12', '!11.8%', 'Under 3%', '!96%'], ['Shop 13', '1.7%', 'Under 3%', '3%'], ['All shops', '1.9%', 'Under 3%', '4%']], note: 'Setup failures are normal everywhere, about 0.3%.' },
    why: { tool: 'You are looking for a pattern over many people and weeks. Which one groups calls by building?', scope: 'Compare the rows. How many of them are out of range?', cause: 'What is different about the way the streams of this shop travel?' }, ok: 'Media should run over UDP. At shop 12 almost all of it fell back to TCP, so the firewall there blocks UDP 3478 to 3481.' },
  { t: 'Everywhere', q: 'For some weeks, complaints about bad sound come <b>from every office</b>. Nobody sees what they have in common.', a: { tool: 'cqd', scope: 'all', cause: 'old' },
    live: over, past: { cols: ME('Liam'), rows: [['Jitter', '!41 ms', 'Under 30 ms', '9 ms'], ['Packet loss', '1.1%', 'Under 5%', '0.2%'], ['Round-trip time', '58 ms', 'Under 500 ms', '52 ms'], ['CPU', '44%', 'Under 80%', '30%'], ['Connection', 'Cable', '', 'Cable']], note: 'The sound was bad, but this page cannot tell what Liam shares with the others.' },
    cqd: { cols: ['Group', 'Poor audio', 'Target', 'Streams over TCP'], rows: [['Head office', '!5.8%', 'Under 3%', '3%'], ['Support center', '!6.1%', 'Under 3%', '2%'], ['Shops', '!5.9%', 'Under 3%', '4%'], ['Version of October', '!12.7%', 'Under 3%', '3%'], ['Version of December', '1.4%', 'Under 3%', '3%']], note: 'The same calls, grouped by building and then by client version.' },
    why: { tool: 'You need to group many calls by different properties, not to read one of them.', scope: 'Look at the first three rows. Is one building worse than the others?', cause: 'The buildings are all alike. In which grouping does the problem split into good and bad?' }, ok: 'A cause shows itself where the groups differ. People with the older version have the problem in every building. Update them.' },
  { t: 'Farid', q: 'Farid says: "I could hardly understand our partner in the call yesterday. <b>Please fix my Teams.</b>"', a: { tool: 'past', scope: 'one', cause: 'far' },
    live: over, past: { cols: ['', 'Farid', 'Target', 'Partner'], rows: [['Jitter', '7 ms', 'Under 30 ms', '!61 ms'], ['Packet loss', '0.3%', 'Under 5%', '!14%'], ['Round-trip time', '48 ms', 'Under 500 ms', '210 ms'], ['CPU', '28%', 'Under 80%', '39%'], ['Connection', 'Cable', '', 'Wi-Fi']], note: 'A call between two people. In meetings, details of people from other companies are hidden.' },
    cqd: { cols: ['Building', 'Poor audio', 'Target', 'Setup failures'], rows: [['Head office', '1.5%', 'Under 3%', '0.2%'], ['Support center', '1.6%', 'Under 3%', '0.3%']], note: 'Nothing unusual. It does not show this one call.' },
    why: { tool: 'You need one call of one person, and it is finished.', scope: 'The offices are fine. How many people in this call had bad values?', cause: 'Whose values are out of range? Read the names above the columns.' }, ok: 'The stream was bad before it reached Contoso. Nothing on Farid\'s side can repair it. The partner should use a cable or another network.' },
];
export function callcase(el) {
  let cur = 0, s = {};
  const done = new Set();
  const seg = (k, h, o) => `<div class="l41a-s"><h4>${h}</h4><div role="radiogroup" aria-label="${h}">${o.map(([v, t]) => `<button role="radio" data-k="${k}" data-v="${v}">${t}</button>`).join('')}</div></div>`;
  const cell = x => (x[0] === '!' ? `<td class="x">${x.slice(1)}</td>` : `<td>${x}</td>`);
  const view = v => (typeof v === 'string' ? `<p class="l41a-no">${v}</p>` : `<table><thead><tr>${v.cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${v.rows.map(([h, ...c]) => `<tr><th scope="row">${h}</th>${c.map(cell).join('')}</tr>`).join('')}</tbody></table><p>${v.note}</p>`);
  el.innerHTML = `<div class="fig l41a" data-noacr><div class="bar"><b>Five complaints</b><span class="hintx">Where do you look, and what is it?</span></div>
<div class="kq-task"><div class="kq-nav" role="tablist" aria-label="Complaints">${CASES.map((c, i) => `<button role="tab" data-i="${i}">${i + 1}<span>${c.t}</span></button>`).join('')}</div><div class="dstk kq-q">${CASES.map((c, i) => `<div data-q="${i}"><p>${c.q}</p></div>`).join('')}</div></div>
${seg('tool', '1. Where do you look?', TOOLS)}<div class="dstk l41a-v"><div data-w0><p class="l41a-no">Choose a place to look. You can change it at any time.</p></div>${CASES.map((c, i) => TOOLS.map(([t]) => `<div data-view="${i}-${t}">${view(c[t])}</div>`).join('')).join('')}</div>
${seg('scope', '2. Who is affected?', SCOPE)}${seg('cause', '3. What is the most likely cause?', CAUSE)}
<div class="kq-bar"><button class="btn pri" data-a="check">Check</button><button class="btn" data-a="show">Show answer</button><button class="btn" data-a="reset">Start over</button></div><div class="kq-msg" role="status"></div>
<div class="cap">All values are made up. The live targets and the 3% goal for poor audio streams are Microsoft's.</div></div>`;
  const msg = el.querySelector('.kq-msg'), say = (k, h, t) => { msg.className = `kq-msg ${k}`; msg.innerHTML = `<b>${h}</b><span>${t}</span>`; };
  const idle = () => say('', 'Not checked yet', 'Compare each value with its target. Then answer all three questions.');
  function draw() {
    el.querySelectorAll('[data-i]').forEach((b, i) => { b.classList.toggle('on', i === cur); b.classList.toggle('done', done.has(i)); b.setAttribute('aria-selected', i === cur); });
    el.querySelectorAll('[data-q]').forEach((q, i) => q.classList.toggle('on', i === cur));
    el.querySelectorAll('[data-k]').forEach(b => { const on = s[b.dataset.k] === b.dataset.v; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
    el.querySelector('[data-w0]').classList.toggle('on', !s.tool);
    el.querySelectorAll('[data-view]').forEach(v => v.classList.toggle('on', v.dataset.view === `${cur}-${s.tool}`));
    el.querySelector('.l41a').classList.toggle('mark', !!s.mark);
  }
  const go = i => { cur = i; s = {}; draw(); idle(); };
  el.querySelectorAll('[data-i]').forEach((b, i) => { b.onclick = () => go(i); });
  el.querySelectorAll('[data-k]').forEach(b => { b.onclick = () => { s[b.dataset.k] = b.dataset.v; s.mark = false; draw(); idle(); }; });
  el.querySelector('[data-a=check]').onclick = () => {
    const c = CASES[cur], bad = ['tool', 'scope', 'cause'].find(k => s[k] !== c.a[k]);
    if (!bad) { done.add(cur); s.mark = true; }
    draw(); say(bad ? 'bad' : 'ok', bad ? `Not yet: question ${['tool', 'scope', 'cause'].indexOf(bad) + 1}` : 'Right', bad ? c.why[bad] : c.ok);
  };
  el.querySelector('[data-a=show]').onclick = () => { s = { ...CASES[cur].a, mark: true }; draw(); say('tip', 'The answer', 'The values out of range are marked. Find the reason, then check.'); };
  el.querySelector('[data-a=reset]').onclick = () => go(cur);
  go(0);
}

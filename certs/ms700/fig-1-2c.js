// Lesson 1.2c: the retention timeline. Two policies act on a chat message, a channel message and a file, and the reader
// sees how long each one is visible, only hidden, and when it is gone. Times are those of Microsoft's timer jobs.
const LOC = [['chat', 'Teams chats'], ['chan', 'Teams channel messages'], ['one', 'OneDrive accounts'], ['mail', 'Exchange mailboxes']];
const TEAMS = ['chat', 'chan'];
const ACT = [['', 'Off'], ['keep', 'Keep'], ['del', 'Delete'], ['both', 'Keep, then delete']];
const DAYS = [[30, '30 days'], [365, '1 year'], [2555, '7 years']];
const name = d => (DAYS.find(x => x[0] === d) || [0, `${d} days`])[1];
const ITEMS = [['chat', 'Chat message'], ['chan', 'Channel message'], ['one', 'File shared in the chat']];

// What happens to one item: seen, hidden and gone are days (Infinity: for good), and text says it in words.
export function life(s, item) {
  const on = s.p.map((x, i) => ({ ...x, n: i + 1 })).filter(x => x.act && x.loc.includes(item)), file = item === 'one';
  const keep = Math.max(0, ...on.filter(x => x.act !== 'del').map(x => x.days)), del = Math.min(Infinity, ...on.filter(x => x.act !== 'keep').map(x => x.days));
  const why = on.length ? `${on.map(x => `Policy ${x.n} ${{ keep: 'keeps it', del: 'deletes it after', both: 'keeps it, then deletes it, at' }[x.act]} ${name(x.days)}`).join('. ')}.` : 'No policy covers it.';
  const r = { keep, del, why };
  if (s.user) {
    const until = Math.max(keep, 5);
    if (!on.length) return { ...r, seen: 5, hidden: 5, t: ['Until day 5, when the sender deletes it', file ? 'Recycle bin, 93 days' : 'No policy keeps a copy', file ? 'Day 98' : 'No fixed date'] };
    if (file) return { ...r, seen: 5, hidden: keep > 5 ? keep : 5, t: ['Until day 5, when the sender deletes it', keep > 5 ? `A copy in the Preservation Hold library, until ${name(keep)}` : 'Recycle bin, 93 days', keep > 5 ? `93 days in the recycle bin after ${name(keep)}` : 'Day 98'] };
    return { ...r, seen: 5, hidden: until, t: ['Until day 5, when the sender deletes it', keep > 27 ? `In the hidden folder, at least until ${name(keep)}` : 'About 21 days later it goes to the hidden folder', keep > 27 ? `1 to 7 days after ${name(keep)}` : 'Day 28 to 34'] };
  }
  if (del === Infinity) return { ...r, seen: Infinity, hidden: Infinity, t: ['As long as nobody deletes it', keep ? `Only if somebody deletes it: a copy until ${name(keep)}` : 'Not needed', 'Never by a policy'] };
  if (file) { const end = Math.max(del, keep); return { ...r, seen: end, hidden: end, t: [`Until ${name(end)}, plus up to 7 days`, 'Recycle bin, 93 days. eDiscovery does not search it', '93 days later'] }; }
  const wait = keep > del;
  return { ...r, seen: del, hidden: Math.max(del, keep), t: [`Until ${name(del)}, plus 1 to 7 days`, wait ? `Until ${name(keep)}, because a policy still keeps it` : 'At least 1 day', wait ? `1 to 7 days after ${name(keep)}` : `3 to 15 days after ${name(del)}`] };
}
const pol = (act, days, ...loc) => ({ act, days, loc }), OFF = () => pol('', 365);
const L = (s, i) => life(s, i);
const GOALS = [
  { t: 'No effect', q: 'A month ago you made Policy 1. <b>Chats and channel messages should leave Teams after 30 days.</b> They are all still there. Repair the policy.',
    s: { user: false, p: [pol('del', 30, 'mail'), OFF()] }, a: { p: [pol('del', 30, 'chat', 'chan'), OFF()] },
    test: s => (L(s, 'chat').del !== 30 ? 'Teams copies messages into mailboxes. Does a policy for Exchange mailboxes cover them?' : L(s, 'chan').del !== 30 ? 'The chats will go. What about the messages in channels?' : L(s, 'chat').keep > 30 || L(s, 'chan').keep > 30 ? 'Another policy keeps the messages for longer.' : ''), ok: 'Messages follow only the Teams locations. The file stays, because no policy covers it.' },
  { t: 'And a file', q: 'Chats must leave Teams after 30 days. <b>The contracts shared in them must be kept for 7 years,</b> even if somebody deletes one.',
    s: { user: false, p: [pol('del', 30, 'chat'), OFF()] }, a: { p: [pol('del', 30, 'chat'), pol('keep', 2555, 'one')] },
    test: s => (L(s, 'chat').del !== 30 || L(s, 'chat').keep > 30 ? 'The chat message should still go after 30 days.' : L(s, 'one').keep !== 2555 ? 'Where does a file live that was shared in a chat? It needs a policy of its own.' : L(s, 'one').del < 2555 ? 'Something deletes the file too early.' : ''), ok: 'Two policies, because Teams locations and other locations never share one. After 30 days the file is there, but the message about it is not.' },
  { t: 'Two policies', q: 'Policy 1 deletes chats after 1 year, and that stays. Now the auditors must be able to <b>find every chat for 7 years.</b> Users should not see it that long.',
    s: { user: false, p: [pol('del', 365, 'chat'), OFF()] }, a: { p: [pol('del', 365, 'chat'), pol('keep', 2555, 'chat')] },
    test: s => { const r = L(s, 'chat'); return r.keep !== 2555 ? 'What keeps the message for the auditors after the first year?' : r.del !== 365 ? 'Now users see the chat for longer than a year. Policy 1 should stay.' : ''; }, ok: 'Both policies count. The message leaves Teams after a year, but retention wins over deletion, so the hidden copy stays for 7 years.' },
  { t: 'Deleted', q: 'Hugo sends a message and deletes it on day 5. <b>The compliance team must still find chats for 1 year.</b> After that, nothing has to be deleted.',
    s: { user: true, p: [OFF(), OFF()] }, a: { p: [pol('keep', 365, 'chat'), OFF()] },
    test: s => { const r = L(s, 'chat'); return !s.user ? 'Hugo still deletes his message. Switch that back on.' : r.keep < 365 ? 'After day 5, does any policy keep the original?' : r.keep > 365 ? 'That keeps the message longer than asked.' : r.del !== Infinity ? 'This also deletes the chats that nobody touched. The goal does not ask for that.' : ''; }, ok: 'A keep policy does not stop Hugo. It puts the original where only compliance tools find it.' },
];
const pos = d => (d === Infinity ? 100 : d <= 30 ? d / 30 * 24 : d <= 365 ? 24 + (d - 30) / 335 * 30 : 54 + (d - 365) / 2190 * 34);
export function retentionline(el) {
  let cur = 0, s; const done = new Set();
  const seg = (i, k, opts, label) => `<div class="seg" role="group" aria-label="${label}">${opts.map(([v, t]) => `<button data-p="${i}" data-k="${k}" data-v="${v}">${t}</button>`).join('')}</div>`;
  el.innerHTML = `<div class="fig l12c"><div class="bar"><b>What happens to a message and a file?</b><span class="hintx">Both policies apply to everybody</span></div>
<div class="kq-task"><div class="kq-nav" role="tablist" aria-label="Goals">${GOALS.map((g, i) => `<button role="tab" data-i="${i}">${i + 1}<span>${g.t}</span></button>`).join('')}</div><div class="dstk kq-q">${GOALS.map((g, i) => `<div data-q="${i}"><p>${g.q}</p></div>`).join('')}</div></div>
<div class="l12c-p">${[0, 1].map(i => `<div><h4>Policy ${i + 1}</h4>${seg(i, 'act', ACT, `What policy ${i + 1} does`)}<span>For how long</span>${seg(i, 'days', DAYS, `Period of policy ${i + 1}`)}<span>Locations</span><div class="l12c-l" role="group" aria-label="Locations of policy ${i + 1}">${LOC.map(([v, t]) => `<button data-p="${i}" data-loc="${v}">${t}</button>`).join('')}</div></div>`).join('')}</div>
<div class="l12c-u"><span>What does the sender do?</span><div class="seg" role="group" aria-label="What does the sender do?"><button data-u="">Nothing</button><button data-u="1">Deletes both on day 5</button></div></div>
<div class="l12c-r"><div class="l12c-x" aria-hidden="true"><i style="left:0">Sent</i><i style="left:24%">30 days</i><i style="left:54%">1 year</i><i style="left:88%">7 years</i></div>${ITEMS.map(([k, t]) => `<div data-item="${k}"><h4>${t}</h4><div class="l12c-b" aria-hidden="true"><i></i><i></i></div><dl><div><dt><i></i>Users see it</dt><dd></dd></div><div><dt><i></i>${k === 'one' ? 'Out of sight' : 'Hidden folder'}</dt><dd></dd></div><div><dt><i></i>Gone for good</dt><dd></dd></div></dl><p></p></div>`).join('')}</div>
<div class="kq-bar"><button class="btn pri" data-a="check">Check</button><button class="btn" data-a="show">Show answer</button><button class="btn" data-a="reset">Start over</button></div><div class="kq-msg" role="status"></div>
<div class="cap">The time line is not to scale. Choosing a Teams location switches the other locations off, as in the real policy page.</div></div>`;
  const msg = el.querySelector('.kq-msg'), say = (k, h, t) => { msg.className = `kq-msg ${k}`; msg.innerHTML = `<b>${h}</b><span>${t}</span>`; };
  const mark = (b, on) => { b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); };
  function draw() {
    el.querySelectorAll('[data-i]').forEach((b, i) => { b.classList.toggle('on', i === cur); b.classList.toggle('done', done.has(i)); b.setAttribute('aria-selected', i === cur); });
    el.querySelectorAll('[data-q]').forEach((q, i) => q.classList.toggle('on', i === cur));
    el.querySelectorAll('[data-k]').forEach(b => { const p = s.p[b.dataset.p]; mark(b, String(p[b.dataset.k]) === b.dataset.v); if (b.dataset.k === 'days') b.disabled = !p.act; });
    el.querySelectorAll('[data-loc]').forEach(b => { const p = s.p[b.dataset.p]; mark(b, p.loc.includes(b.dataset.loc)); b.disabled = !p.act; });
    el.querySelectorAll('[data-u]').forEach(b => mark(b, s.user === !!b.dataset.u));
    for (const [k] of ITEMS) {
      const box = el.querySelector(`[data-item=${k}]`), r = life(s, k), [a, b] = box.querySelectorAll('.l12c-b i');
      a.style.width = `${pos(r.seen)}%`; b.style.left = `${pos(r.seen)}%`; b.style.width = `${Math.max(r.t[2].startsWith('Never') ? 0 : 3, pos(r.hidden) - pos(r.seen))}%`;
      box.querySelectorAll('dd').forEach((x, i) => { x.textContent = r.t[i]; }); box.querySelector('p').textContent = r.why;
    }
  }
  const idle = () => say('', 'Not checked yet', 'Change the policies and watch the three items. Then check.');
  const go = i => { cur = i; s = structuredClone(GOALS[i].s); draw(); idle(); };
  el.querySelectorAll('[data-i]').forEach((b, i) => { b.onclick = () => go(i); });
  el.querySelectorAll('[data-k]').forEach(b => { b.onclick = () => { const { p, k, v } = b.dataset; s.p[p][k] = k === 'days' ? +v : v; draw(); idle(); }; });
  el.querySelectorAll('[data-loc]').forEach(b => { b.onclick = () => { const p = s.p[b.dataset.p], v = b.dataset.loc, kind = TEAMS.includes(v); p.loc = p.loc.includes(v) ? p.loc.filter(x => x !== v) : [...p.loc.filter(x => TEAMS.includes(x) === kind), v]; draw(); idle(); }; });
  el.querySelectorAll('[data-u]').forEach(b => { b.onclick = () => { s.user = !!b.dataset.u; draw(); idle(); }; });
  el.querySelector('[data-a=check]').onclick = () => { const bad = GOALS[cur].test(s); if (!bad) done.add(cur); draw(); say(bad ? 'bad' : 'ok', bad ? 'Not yet' : 'Right', bad || GOALS[cur].ok); };
  el.querySelector('[data-a=show]').onclick = () => { s = { ...structuredClone(GOALS[cur].s), ...structuredClone(GOALS[cur].a) }; draw(); say('tip', 'One answer', 'Compare it with the start, then check it.'); };
  el.querySelector('[data-a=reset]').onclick = () => go(cur);
  go(0);
}

// Three labels side by side: what each can set on a team, a meeting, and a file.
const LABELS = [
  ['On a team', 'Groups & sites', 'Who gets into the room', ['Public or private, or the owner decides', 'Whether owners may add guests', 'Sharing of its SharePoint site with outsiders', 'Access from unmanaged devices: full, web only, or none', 'An extra sign-in rule for the site (authentication context)', 'Whether search shows a private team', 'With whom its channels may be shared', 'The label for its channel meetings and chat'], 'It does not label or encrypt the files in the team.'],
  ['On a meeting', 'Files, Emails and Meetings', 'What may happen in the room', ['Who skips the lobby', 'Who can present', 'Who can record and transcribe, and automatic recording', 'End-to-end encryption', 'Watermarks on shared screens and video', 'Chat on, off, or only during the meeting', 'No copying of chat, captions, and transcript', 'A check for sensitive content on a shared screen'], 'It cannot stop a screenshot.'],
  ['On a file', 'Files', 'The document itself, wherever it goes', ['Encryption, and who can open it', 'What each person can do with it', 'Markings: header, footer, watermark'], 'A copy outside the team stays protected. That is what the other two cannot do.', 'Strength'],
];
export function labeltrio(el) {
  el.innerHTML = `<div class="fig l12c-t"><div class="bar"><b>One label idea, three places</b></div><div>${LABELS.map(([h, scope, idea, a, no, w = 'Limit']) => `<div><h4>${h}</h4><p>${idea}</p><small>Scope: ${scope.replace('&', '&amp;')}</small><ul>${a.map(x => `<li>${x}</li>`).join('')}</ul><p class="l12c-no"><b>${w}:</b> ${no}</p></div>`).join('')}</div></div>`;
}

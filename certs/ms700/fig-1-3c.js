// Lesson 1.3c: the storage map. The reader gets one item from Teams at a time, and finds the place that holds it.
const PLACES = [
  ['Exchange Online', 'Mailboxes', [['mMona', "Mona's mailbox", 'Mona\'s mail, calendar, contacts, and voicemail, and the copy of the chats with Mona.'], ['mFarid', "Farid's mailbox", 'Farid\'s mail, calendar, contacts, and voicemail, and the copy of the chats with Farid.'], ['mFin', 'Group mailbox of Finance', 'The copy of what people post in the channels of Finance.']]],
  ['SharePoint', 'Sites', [['sFin', 'Team site of Finance', 'One folder for each standard channel of Finance.'], ['sAudit', 'Site of the private channel Audit', 'Only the files of that private channel.'], ['sSup', 'Site of the shared channel Suppliers', 'Only the files of that shared channel in Project Falcon.']]],
  ['OneDrive', 'Files of one person', [['oMona', "Mona's OneDrive", 'Files that Mona shared in chats, whiteboards Mona started, and recordings of meetings Mona organized.'], ['oFarid', "Farid's OneDrive", 'Files that Farid shared in chats, whiteboards Farid started, and the recordings that belong to Farid.']]],
];
const ALL = Object.fromEntries(PLACES.flatMap(p => p[2].map(([k, n, h]) => [k, [n, h]])));
// t: short name, w: where it happened in Teams, q: the item, a: places that count, hint, ok
const ITEMS = [
  { t: 'Chat', w: 'Chat: Mona and Farid', q: 'Farid writes to Mona in a chat. <b>Where do you search for a copy of the message?</b>', a: ['mFarid', 'mMona'], hint: 'A chat belongs to no team. Whose mailboxes are left?', ok: 'Each person in the chat has a copy, in a hidden folder. So both mailboxes are right.' },
  { t: 'Chat file', w: 'Chat: Mona and Farid', q: 'In the same chat, Farid shares <b>Budget.xlsx</b>. <b>Where is the file?</b>', a: ['oFarid'], hint: 'A chat has no site. Who shared the file?', ok: 'One file, in the OneDrive of the person who shared it. Mona only got access.' },
  { t: 'Post', w: 'Finance > General > Posts', q: 'Mona posts a message in the channel General. <b>Where do you search for a copy of it?</b>', a: ['mFin'], hint: 'A channel message is for the team, so the copy is not in the mailbox of one person.', ok: 'Standard channels use the group mailbox of the team.' },
  { t: 'Channel file', w: 'Finance > General > Files', q: 'Farid uploads <b>Forecast.xlsx</b> to the channel General. <b>Where is the file?</b>', a: ['sFin'], hint: 'General is a standard channel. Its files belong to the team, not to a person.', ok: 'It is in the folder General, in the library of the team site.' },
  { t: 'Private file', w: 'Finance > Audit (private) > Files', q: 'Mona uploads <b>Findings.docx</b> to the private channel Audit. <b>Where is the file?</b>', a: ['sAudit'], hint: 'Not everybody in Finance may see it. Would that work in a place that is open to the whole team?', ok: 'A private channel has a site of its own. A search of the team site finds nothing.' },
  { t: 'Private post', w: 'Finance > Audit (private) > Posts', q: 'Mona posts a message in the private channel Audit. The company has been moved to the new storage. <b>Where do you search for a copy of it?</b>', a: ['mFin'], hint: 'That was right before the change in late 2025, or it is a place for files. Now all channels of a team work alike.', ok: 'Since the change in late 2025, private channels use the group mailbox too. Older material says: the mailbox of each member.' },
  { t: 'Recording', w: 'Meeting, planned by Mona', q: 'Mona planned a meeting, but was ill. Farid led it and selected Record. <b>Where is the recording?</b>', a: ['oMona'], hint: 'Pressing Record does not decide it for a meeting. Whose meeting is it?', ok: 'The organizer\'s OneDrive, in the folder Recordings, even if the organizer never joined.' },
  { t: 'Call', w: 'Call: Mona calls Farid', q: 'Mona calls Farid. During the call, Farid selects Record. <b>Where is the recording?</b>', a: ['oFarid'], hint: 'A call has no organizer. What decides instead?', ok: 'For calls, it is the person who selected Record. Meetings follow the organizer.' },
  { t: 'Channel meeting', w: 'Finance > General > Meeting', q: 'The team meets in the channel General, and Mona records it. <b>Where is the recording?</b>', a: ['sFin'], hint: 'This meeting belongs to a channel, not to a person.', ok: 'It is stored like a channel file: in Documents, in a folder named Recordings.' },
  { t: 'Voicemail', w: 'Calls > Voicemail', q: 'A customer leaves Mona a voicemail. <b>Where is it?</b>', a: ['mMona'], hint: 'Think of it as a mail with a sound file. Who receives it?', ok: 'Voicemail, calendar, and contacts live in the person\'s Exchange mailbox.' },
  { t: 'Whiteboard', w: 'Meeting, planned by Mona', q: 'In a meeting that Mona planned, Farid starts a whiteboard on a laptop. <b>Where is it?</b>', a: ['oFarid'], hint: 'It does not follow the organizer, as a recording does. Who made it?', ok: 'A whiteboard is a file of the person who starts it. Boards from Surface Hubs and Teams Rooms are an exception.' },
  { t: 'Shared file', w: 'Project Falcon > Suppliers (shared) > Files', q: 'Hugo uploads <b>Prices.xlsx</b> to the shared channel Suppliers. <b>Where is the file?</b>', a: ['sSup'], hint: 'People from outside the team can open this channel. They must not see the files of a whole team.', ok: 'A shared channel has a site of its own, as a private channel does.' },
];
export function whereis(el) {
  let cur = 0, sel = null; const done = new Set();
  el.innerHTML = `<div class="fig l13c"><div class="bar"><b>Where did it go?</b><span class="hintx"></span></div>
<div class="kq-task"><div class="kq-nav" role="tablist" aria-label="Items">${ITEMS.map((x, i) => `<button role="tab" data-i="${i}" title="${x.t}">${i + 1}<span>${x.t}</span></button>`).join('')}</div>
<div class="dstk kq-q">${ITEMS.map((x, i) => `<div data-q="${i}"><p class="l13c-w">${x.w.replace(/>/g, '&gt;')}</p><p>${x.q}</p></div>`).join('')}</div></div>
<div class="l13c-m">${PLACES.map(([n, s, a]) => `<div role="group" aria-label="${n}"><h4>${n}<small>${s}</small></h4>${a.map(([k, t]) => `<button data-p="${k}" aria-pressed="false">${t}</button>`).join('')}</div>`).join('')}</div>
<div class="kq-msg" role="status"></div>
<div class="kq-bar"><button class="btn pri" data-a="next">Next item</button><button class="btn" data-a="show">Show answer</button><button class="btn" data-a="reset">Start over</button></div>
<div class="cap">Messages are <b>live</b> in the chat service of Teams, for every chat and channel. For them, this map shows the copy that you can search.</div></div>`;
  const msg = el.querySelector('.kq-msg'), say = (k, h, t) => { msg.className = `kq-msg ${k}`; msg.innerHTML = `<b>${h}</b><span>${t}</span>`; };
  function draw() {
    const x = ITEMS[cur], ok = sel && x.a.includes(sel);
    el.querySelector('.hintx').textContent = `${done.size} of ${ITEMS.length} found`;
    el.querySelectorAll('[data-i]').forEach((b, i) => { b.classList.toggle('on', i === cur); b.classList.toggle('done', done.has(i)); b.setAttribute('aria-selected', i === cur); });
    el.querySelectorAll('[data-q]').forEach((q, i) => q.classList.toggle('on', i === cur));
    el.querySelectorAll('[data-p]').forEach(b => { const k = b.dataset.p; b.className = ok && x.a.includes(k) ? 'ok' : k === sel ? 'bad' : ''; b.setAttribute('aria-pressed', k === sel); });
    if (!sel) say('', 'Tap the place', 'A wrong place tells you what it really holds.');
    else if (ok) say('ok', x.a.map(k => ALL[k][0]).join(' and '), x.ok); else say('bad', 'Not here', `${ALL[sel][1]} ${x.hint}`);
  }
  const choose = k => { sel = k; if (ITEMS[cur].a.includes(k)) done.add(cur); draw(); }, go = i => { cur = i; sel = null; draw(); };
  el.querySelectorAll('[data-i]').forEach((b, i) => { b.onclick = () => go(i); });
  el.querySelectorAll('[data-p]').forEach(b => { b.onclick = () => choose(b.dataset.p); });
  el.querySelector('[data-a=next]').onclick = () => go((cur + 1) % ITEMS.length);
  el.querySelector('[data-a=show]').onclick = () => choose(ITEMS[cur].a[0]);
  el.querySelector('[data-a=reset]').onclick = () => { done.clear(); go(0); };
  draw();
}

// Figure for lesson 2.1f: one Sentinel incident, worked from the queue to the closing note.
// Every choice takes effect on the record, right or wrong, and the review at the end reads the record back.
// Loaded on first use, because tools/check.js reads the lessons without a page.
const save = key => import('../../js/store.js').then(({ store }) => store.set(s => { s.labs[key] ||= Date.now(); }));

const ME = 'You', NORA = 'Nora Lind';
// one: a single choice. set: tick all that apply. sort: give each piece of evidence a side.
// Option: [text, right, what happens, change to the record]
export const STEPS = [
  { t: 'Take it', kind: 'one', q: 'Tuesday, 08:30. Your shift starts. This incident came from a Sentinel rule on Monday at 18:05, and nobody has it. What do you do first?', o: [
    ['Read the logs first, and take it once you are sure', false, 'A colleague opens the same incident ten minutes later. Two people now do the same work, and the queue says that nobody does.', {}],
    ['Assign it to yourself and set it to In progress', true, 'Everyone can see that it is being worked on, and by whom. Its alerts get the same owner.', { owner: ME, status: 'In progress' }],
    ['Assign it to Nora Lind, who worked last night', false, 'Nora went home at 07:00. The incident now looks taken, so nobody else opens it. That is worse than no owner.', { owner: NORA }],
  ] },
  { t: 'Read it', kind: 'sort', q: 'The alert says: FILE-01 sent far more data than usual. The entity pages and logs give you these four facts. Which belong to an attack, and which are normal?', sides: ['Attack', 'Normal'], o: [
    ['203.0.113.91', 'Got 3.9 GB from FILE-01 on Monday, 17:34 to 17:52. The firewall never saw this address before.', 0, 'A new address, a lot of data, and minutes before the files were locked.'],
    ['192.0.2.90', 'Gets about 1 GB from FILE-01 every weekday at 01:42.', 1, 'Same time, about the same size, each weekday. This is the backup.'],
    ['svc-backup on FILE-01, Monday 16:21', 'Signed in over Remote Desktop, from JUMP-02.', 0, 'The backup job never uses Remote Desktop. A person did this.'],
    ['svc-backup on FILE-01, 01:29', 'Signs in every weekday as a batch job, on FILE-01 itself.', 1, 'This is how a scheduled job signs in.'],
  ], good: { read: '3.9 GB sent to 203.0.113.91' } },
  { t: 'Join it', kind: 'one', q: 'Another incident is about the locked files on FILE-01. It names the same server and account. Nora owns it, and you own this one. Correlation is on for the Sentinel rule, but Defender has not joined them. What now?', o: [
    ['Resolve this one as a duplicate', false, 'Its alerts are resolved with it, and a resolved incident can no longer be merged. The 3.9 GB is missing from the main story.', { status: 'Resolved', part: 'Nothing' }],
    ['Select both and merge them now', false, 'Refused. Incidents with two different owners are not merged. That is also why Defender did not do it by itself.', { part: 'Nothing' }],
    ['Move the alert over, and leave this incident empty', false, 'The alert arrives, but your notes and the activity log stay behind. Microsoft advises to merge instead, because that keeps everything.', { part: 'Alert moved, history lost' }],
    ['Agree with Nora that you lead, clear the owner there, then merge', true, 'With one owner left, the merge works. Alerts, entities, and tags are together now. Defender decides which number stays.', { part: 'Merged with the FILE-01 incident', owner: ME, status: 'In progress' }],
  ] },
  { t: 'Stop it', kind: 'set', n: 2, q: 'Defender disabled svc-backup last night. You found the same outside address in the Microsoft Graph logs: the app Invoice Sync called from it at 08:30 today. Choose the two actions that close what is still open.', o: [
    ['Run the playbook on the incident that blocks 203.0.113.91 at the firewall', true, 'The firewall is not a Microsoft product, so the block goes through a Sentinel playbook.'],
    ['Block 192.0.2.90 as well, to be safe', false, 'That is where the backups are. You need them today to repair FILE-01.'],
    ['Reset the password of Priya once more', false, 'Invoice Sync signs in with a secret of its own. No user password stops it.'],
    ['Disable the app Invoice Sync in Microsoft Entra ID', true, 'It still reads mail every 30 minutes. This ends it.'],
    ['Nothing: attack disruption already took care of it', false, 'It contained an account. The app and the address were not part of that.'],
  ], good: { act: 'Address blocked, app disabled' }, bad: { act: 'Something is still open' } },
  { t: 'Share it', kind: 'set', n: 3, q: 'Others must help now. Choose the three tasks that you would write in the case.', o: [
    ['Look into the app', false, 'What exactly, by whom, and until when? Nobody will pick this up.'],
    ['Ana: list which files were in the 3.9 GB. Today, 12:00', true, 'The company may have to tell customers, so this has a deadline.'],
    ['Sam: find out who approved Invoice Sync, and which mailboxes it read. Today, 11:00', true, 'One person, one question, one time.'],
    ['Everyone: be careful this week', false, 'It has no end, so it can never be done. Put it in a message.'],
    ['Tom: restore FILE-01 from the backup of Monday 01:42, after cleanup. Today, 17:00', true, 'It names the copy from before the attack, and the order of work.'],
  ], good: { tasks: '3, each with a name and a time' }, bad: { tasks: 'Unclear' } },
  { t: 'Link it', kind: 'one', q: 'You learned something: the nightly backup nearly hid the theft. A better rule needs two weeks of work. Where do you keep track of that?', o: [
    ['Leave this incident open for two more weeks', false, 'The attack is over, but the queue says it is not. Your time to close looks bad, for work that is not a response.', { link: 'Nothing' }],
    ['Make a generic case and link this incident to it', true, 'Generic cases are for work outside of a response. The link lets anyone jump back to the reason.', { link: 'Generic case: better upload rule' }],
    ['Write it in a comment here', false, 'Once the incident is closed, nobody reads its comments. A comment has no owner and no due date.', { link: 'Nothing' }],
  ] },
  { t: 'Close it', kind: 'one', q: 'It is Tuesday, 10:00. The address is blocked and the app is off. How do you close?', o: [
    ['Now: True positive. The tasks can be finished later', false, 'Closing resolves all alerts, and the case leaves the queue. Nobody looks at three open tasks in a closed case.', { status: 'Resolved', cls: 'True positive, tasks still open' }],
    ['When the tasks are done: Informational, expected activity', false, 'That is for tests and for known harmless work. The next time this happens, someone finds your verdict and closes it too.', { status: 'Resolved', cls: 'Informational, expected activity' }],
    ['When the tasks are done: False positive, because svc-backup is a normal account', false, 'The account is normal, but its use was not. A false positive says that the rule was wrong, and it was right.', { status: 'Resolved', cls: 'False positive' }],
    ['When the tasks are done: True positive, multistage attack, with a closing note', true, 'The verdict, the kind of threat, and a note about what was done. Similar incidents and reports build on this.', { status: 'Resolved', cls: 'True positive, multistage attack' }],
  ] },
];
const FIELDS = [['status', 'Status', 'Active'], ['owner', 'Assigned to', 'Nobody'], ['read', 'Finding', 'None yet'], ['part', 'Merged', 'No'], ['act', 'Response', 'None yet'], ['tasks', 'Tasks', 'None'], ['link', 'Linked case', 'None'], ['cls', 'Classification', 'Not set']];

export function caserun(el, d) {
  let cur = 0, a = {};
  const ok = i => { const s = STEPS[i], x = a[i]; return s.kind === 'one' ? !!s.o[x]?.[1] : !!x?.done && (s.kind === 'sort' ? s.o.every((o, k) => x.v[k] === o[2]) : s.o.every((o, k) => o[1] === !!x.v[k])); };
  const taken = i => (STEPS[i].kind === 'one' ? a[i] !== undefined : !!a[i]?.done);
  const step = (s, i) => `<div data-s="${i}"><p class="l21f-q">${s.q}</p>${s.kind === 'one'
    ? `<div class="l21f-o">${s.o.map((o, k) => `<button data-k="${k}" aria-pressed="false">${o[0]}</button>`).join('')}</div><div class="dstk l21f-r"><p data-r="-1" class="on">Your choice takes effect at once. You can still choose again.</p>${s.o.map((o, k) => `<p data-r="${k}">${o[2]}</p>`).join('')}</div>`
    : s.kind === 'sort' ? `<div class="l21f-e">${s.o.map((o, k) => `<div data-e="${k}"><div><b>${o[0]}</b><p>${o[1]}</p><p class="why">${o[3]}</p></div><div class="seg">${s.sides.map((x, n) => `<button data-k="${k}" data-n="${n}" aria-pressed="false">${x}</button>`).join('')}</div></div>`).join('')}</div>`
      : `<div class="l21f-e set">${s.o.map((o, k) => `<div data-e="${k}"><button data-k="${k}" aria-pressed="false"><i></i><span>${o[0]}</span></button><p class="why">${o[2]}</p></div>`).join('')}</div>`}
${s.kind === 'one' ? '' : `<div class="l21f-c"><button class="btn pri" data-a="check">Check</button><span></span></div>`}</div>`;
  el.innerHTML = `<div class="fig l21f"><div class="bar"><b>${d.title}</b></div><div class="kq-task"><div class="kq-nav" role="tablist" aria-label="Steps">${[...STEPS.map(s => s.t), 'Review'].map((t, i) => `<button role="tab" data-i="${i}">${i + 1}<span>${t}</span></button>`).join('')}</div></div>
<div class="l21f-2"><div class="dstk l21f-s">${STEPS.map(step).join('')}<div data-s="${STEPS.length}"><p class="l21f-q">What the next analyst reads in your record</p><ol class="l21f-v">${STEPS.map(s => `<li><b>${s.t}</b><span></span></li>`).join('')}</ol><p class="l21f-end"></p></div></div>
<aside><h4>Large upload from a server</h4><p>Source: Microsoft Sentinel. Severity: High</p><dl>${FIELDS.map(([k, t]) => `<div><dt>${t}</dt><dd data-f="${k}"></dd></div>`).join('')}</dl></aside></div>
<div class="kq-bar"><button class="btn" data-a="next">Next step</button><button class="btn" data-a="reset">Start over</button></div></div>`;
  const pane = i => el.querySelector(`[data-s="${i}"]`);
  function draw() {
    el.querySelectorAll('[data-i]').forEach((b, i) => { b.classList.toggle('on', i === cur); b.classList.toggle('done', i < STEPS.length && ok(i)); b.setAttribute('aria-selected', i === cur); });
    el.querySelectorAll('[data-s]').forEach((x, i) => { x.classList.toggle('on', i === cur); x.setAttribute('aria-hidden', i !== cur); });
    const rec = Object.fromEntries(FIELDS.map(f => [f[0], f[2]]));
    STEPS.forEach((s, i) => {
      const p = pane(i), x = a[i];
      if (s.kind === 'one') {
        if (x !== undefined) Object.assign(rec, s.o[x][3]);
        p.querySelectorAll('.l21f-o button').forEach((b, k) => { b.className = k === x ? (s.o[k][1] ? 'ok' : 'bad') : ''; b.setAttribute('aria-pressed', k === x); });
        p.querySelectorAll('[data-r]').forEach(r => { const k = +r.dataset.r, on = k === (x ?? -1); r.className = `${on ? 'on ' : ''}${k >= 0 ? (s.o[k][1] ? 'ok' : 'bad') : ''}`; });
        return;
      }
      if (x?.done) Object.assign(rec, ok(i) ? s.good : s.bad || {});
      p.querySelectorAll('[data-e]').forEach((e, k) => {
        const v = x?.v[k], hit = s.kind === 'sort' ? v === s.o[k][2] : s.o[k][1] === !!v, shown = x?.done && (s.kind === 'sort' || v || ok(i));
        e.className = shown ? (hit ? (s.kind === 'set' && !v ? 'show' : 'show ok') : 'show bad') : '';
        e.querySelectorAll('button').forEach(b => { const on = s.kind === 'sort' ? +b.dataset.n === v : !!v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
      });
      const n = s.kind === 'sort' ? s.o.filter((o, k) => x?.v[k] === o[2]).length : s.o.filter((o, k) => o[1] && x?.v[k]).length, extra = s.kind === 'set' ? s.o.filter((o, k) => !o[1] && x?.v[k]).length : 0;
      p.querySelector('.l21f-c span').textContent = !x?.done ? '' : ok(i) ? 'All right.' : `${n} of ${s.n || s.o.length} right${extra ? `, ${extra} too many` : ''}. Change it and check again.`;
    });
    FIELDS.forEach(([k, , none]) => { const x = el.querySelector(`[data-f="${k}"]`); x.textContent = rec[k]; x.className = rec[k] === none ? 'none' : ''; });
    const good = STEPS.filter((s, i) => ok(i)).length;
    el.querySelectorAll('.l21f-v li').forEach((li, i) => { li.className = !taken(i) ? '' : ok(i) ? 'ok' : 'bad'; li.lastElementChild.textContent = !taken(i) ? 'Not done yet' : ok(i) ? ['Taken at once', 'Backup and theft told apart', 'One attack, one incident', 'Address and app both stopped', 'Three clear tasks', 'Later work has its own case', 'Closed with a useful verdict'][i] : 'Go back and read what happened'; });
    el.querySelector('.l21f-end').textContent = good === STEPS.length ? 'A clean record. The next shift could carry on from any line of it.' : `${good} of ${STEPS.length} steps are as they should be.`;
    el.querySelector('[data-a=next]').disabled = cur === STEPS.length;
    if (good === STEPS.length) save('case:21f');
  }
  el.querySelectorAll('[data-i]').forEach((b, i) => { b.onclick = () => { cur = i; draw(); }; });
  STEPS.forEach((s, i) => {
    const p = pane(i);
    p.querySelectorAll('[data-k]').forEach(b => { b.onclick = () => {
      const k = +b.dataset.k;
      if (s.kind === 'one') a[i] = k; else { const x = a[i] || { v: {} }; x.v[k] = s.kind === 'sort' ? +b.dataset.n : !x.v[k]; x.done = false; a[i] = x; }
      draw();
    }; });
    const c = p.querySelector('[data-a=check]'); if (c) c.onclick = () => { (a[i] ||= { v: {} }).done = true; draw(); };
  });
  el.querySelector('[data-a=next]').onclick = () => { cur++; draw(); };
  el.querySelector('[data-a=reset]').onclick = () => { cur = 0; a = {}; draw(); };
  draw();
}

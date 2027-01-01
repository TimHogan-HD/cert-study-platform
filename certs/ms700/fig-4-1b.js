// Lesson 4.1b: the report desk. Eight reports about one company. The reader chooses the report that can answer a question,
// and reads the answer from it. The numbers fit those of the practice console (js/teams/cmds-monitor.js).
const A = 'Teams admin center';
const REPORTS = [
  ['usage', 'Teams usage', A, ['Team', 'Active users', 'Guests', 'Posts'], [['Shop Floor', '3', '0', '104'], ['Marketing', '2', '0', '41'], ['Finance', '1', '0', '3'], ['Support Desk', '3', '0', '152'], ['Project Falcon', '4', '1', '68']], 'It counts activity inside teams. No names, no storage, no history of deletions.'],
  ['user', 'Teams user activity', A, ['User', 'Channel posts', 'Chats', 'Calls'], [['Kira Patel', '74', '61', '58'], ['Hugo Martin', '38', '97', '4'], ['Dan Whitlock', '12', '205', '34'], ['Farid Nasser', '0', '412', '25'], ['Omar Farah', '0', '0', '0']], 'One row for each person who was active. It does not show teams, apps, or single meetings.'],
  ['app', 'App usage', A, ['App', 'Made by', 'Active users', 'Teams'], [['Planner', 'Microsoft', '9', '4'], ['Floor Survey', 'Third party', '3', '1'], ['Rota Helper', 'Contoso', '6', '1'], ['Whiteboard', 'Microsoft', '5', '2']], 'It counts people and teams for each app. It does not say who they are.'],
  ['client', 'Teams desktop client usage', A, ['User', 'Platform', 'Version', 'Ring'], [['Kira Patel', 'Windows', 'December', 'Production'], ['Hugo Martin', 'Mac', 'December', 'Production'], ['Dan Whitlock', 'Windows', 'December', 'Public Preview'], ['Omar Farah', 'Windows', 'August', 'Production']], 'It shows which version of the desktop app each person has, and nothing about their work.'],
  ['groups', 'Groups activity', 'Microsoft 365 admin center', ['Group', 'Members', 'Outside', 'Site storage'], [['Shop Floor', '4', '0', '18,200 MB'], ['Marketing', '2', '0', '212,400 MB'], ['Finance', '2', '0', '9,600 MB'], ['Support Desk', '3', '0', '31,500 MB'], ['Project Falcon', '5', '2', '47,900 MB']], 'One row for the group behind each team. It has a mark for deleted groups, but not the name of who did it.'],
  ['audit', 'Audit', 'Purview portal', ['Date', 'User', 'Activity', 'Team'], [['Dec 7, 11:32', 'Hugo Martin', 'Added members', 'Project Falcon'], ['Dec 2, 14:21', 'Ines Costa', 'Deleted team', 'Web Shop Ideas'], ['Nov 18, 09:12', 'Noor Aziz', 'Deleted team', 'Policy Test'], ['Oct 6, 15:30', 'Ines Costa', 'Created team', 'Web Shop Ideas']], 'It names each action and its author. It does not count usage, and it has no storage.'],
  ['guest', 'Inactive guests', 'Entra admin center', ['Guest', 'Company', 'Last sign-in', 'Days ago'], [['Lena Vogel', 'Litware', 'Aug 28', '108'], ['Pat Jensen', 'Fabrikam', 'Dec 11', '3']], 'It knows only guests and their last sign-in.'],
  ['attend', 'Attendance', 'Organizer, in the meeting', ['Name', 'First join', 'Last leave', 'In meeting'], [['Ana Lima', '08:55', '11:02', '2 h 7 min'], ['Ben Okafor', '09:04', '10:20', '1 h 16 min'], ['Carla Reyes', '08:59', '11:01', '2 h 2 min']], 'It covers one meeting: Ana\'s training. Only its organizer can open it.'],
];
const R = Object.fromEntries(REPORTS.map(r => [r[0], r]));
const CASES = [
  { t: 'Gone', q: 'Hugo writes: "Our team Web Shop Ideas has disappeared." <b>Who deleted it?</b>', a: ['audit', 0], o: ['Ines Costa', 'Noor Aziz', 'Hugo Martin', 'No report can tell'], no: 'Read the row with the right activity <b>and</b> the right team.', ok: 'Only the audit log knows who. You now have 30 days from the deletion to restore the team.' },
  { t: 'Storage', q: 'Your manager asks which team <b>fills the most storage</b>.', a: ['groups', 1], o: ['Support Desk', 'Marketing', 'Project Falcon', 'Shop Floor'], no: 'Compare the last column. The team that writes the most is not always the one that stores the most.', ok: 'Files live in the SharePoint site of the team, so Teams reports have no such column. The active sites in SharePoint would show it too.' },
  { t: 'Farid', q: 'Finance has only one active user in its team. Mona asks: <b>"Does Farid not use Teams at all?"</b>', a: ['user', 2], o: ['He never opens Teams', 'He only reads channels', 'He uses chats and calls', 'He only uses the web app'], no: 'Read Farid\'s row from left to right. Which numbers are high?', ok: 'The team report counts people who are active <b>inside a team</b>. Farid works in chats, so only the user report sees him.' },
  { t: 'App', q: 'Contoso pays for the app Floor Survey. <b>Is it used by many people?</b>', a: ['app', 3], o: ['Yes, 9 people in 4 teams', 'Yes, 6 people in one team', 'No, nobody has installed it', 'No, 3 people in one team'], no: 'Look for the row of this app, then read users and teams.', ok: 'The report covers apps from Microsoft, other makers, and your own. Apps that somebody only uploaded for a test are missing.' },
  { t: 'Guests', q: 'Security wants to know which guest has <b>not signed in for 90 days</b>.', a: ['guest', 0], o: ['Lena Vogel', 'Pat Jensen', 'Both of them', 'Neither of them'], no: 'Read the last column, and compare it with 90.', ok: 'The team report shows one active guest in Project Falcon, but not which one. Sign-ins belong to Entra.' },
  { t: 'Training', q: 'Ana planned a safety training. Ben says he stayed until the end. <b>When did he leave?</b>', a: ['attend', 1], o: ['At 09:04', 'At 10:20', 'At 11:02', 'He never joined'], no: 'There are two times in Ben\'s row. Which one is the end?', ok: 'You cannot open this report as an administrator, so ask Ana. Your own source is Ben\'s user page, under Meetings &amp; calls.' },
];
export function reportdesk(el) {
  let cur = 0, s = {};
  const done = new Set();
  el.innerHTML = `<div class="fig mon l41b" data-noacr><div class="bar"><b>Choose the right report</b><span class="hintx">Six questions, eight reports</span></div>
<div class="kq-task"><div class="kq-nav" role="tablist" aria-label="Questions">${CASES.map((c, i) => `<button role="tab" data-i="${i}">${i + 1}<span>${c.t}</span></button>`).join('')}</div><div class="dstk kq-q">${CASES.map((c, i) => `<div data-q="${i}"><p>${c.q}</p></div>`).join('')}</div></div>
<div class="mon-s"><h4>1. Which report can answer it?</h4><div class="l41b-r" role="radiogroup" aria-label="Report">${REPORTS.map(([k, n, w]) => `<button role="radio" data-r="${k}">${n}<small>${w}</small></button>`).join('')}</div></div>
<div class="dstk mon-v"><div data-v=""><p class="mon-no">Open a report. You can look at as many as you like.</p></div>${REPORTS.map(([k, , , cols, rows, note]) => `<div data-v="${k}"><table><thead><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map(([h, ...c]) => `<tr><th scope="row">${h}</th>${c.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table><p>${note}</p></div>`).join('')}</div>
<div class="mon-s"><h4>2. What is the answer?</h4><div class="dstk">${CASES.map((c, i) => `<div data-o="${i}" role="radiogroup" aria-label="Answer">${c.o.map((t, k) => `<button role="radio" data-k="${k}">${t}</button>`).join('')}</div>`).join('')}</div></div>
<div class="kq-bar"><button class="btn pri" data-a="check">Check</button><button class="btn" data-a="show">Show answer</button><button class="btn" data-a="reset">Start over</button></div><div class="kq-msg" role="status"></div>
<div class="cap">Made-up numbers for the last 30 days. The real reports have more columns.</div></div>`;
  const msg = el.querySelector('.kq-msg'), say = (k, h, t) => { msg.className = `kq-msg ${k}`; msg.innerHTML = `<b>${h}</b><span>${t}</span>`; };
  const idle = () => say('', 'Not checked yet', 'Read the column heads first. They tell you what a report knows.');
  function draw() {
    el.querySelectorAll('[data-i]').forEach((b, i) => { b.classList.toggle('on', i === cur); b.classList.toggle('done', done.has(i)); b.setAttribute('aria-selected', i === cur); });
    el.querySelectorAll('[data-q]').forEach((q, i) => q.classList.toggle('on', i === cur));
    el.querySelectorAll('[data-r]').forEach(b => { const on = s.r === b.dataset.r; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
    el.querySelectorAll('[data-v]').forEach(v => v.classList.toggle('on', v.dataset.v === (s.r || '')));
    el.querySelectorAll('[data-o]').forEach((o, i) => { o.classList.toggle('on', i === cur); o.querySelectorAll('button').forEach((b, k) => { const on = i === cur && s.k === k; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); }); });
  }
  const go = i => { cur = i; s = {}; draw(); idle(); };
  el.querySelectorAll('[data-i]').forEach((b, i) => { b.onclick = () => go(i); });
  el.querySelectorAll('[data-r]').forEach(b => { b.onclick = () => { s.r = b.dataset.r; draw(); idle(); }; });
  el.querySelectorAll('[data-o] button').forEach(b => { b.onclick = () => { s.k = +b.dataset.k; draw(); idle(); }; });
  el.querySelector('[data-a=check]').onclick = () => {
    const c = CASES[cur], [r, k] = c.a;
    if (s.r !== r) return say('bad', 'Not this report', s.r ? R[s.r][5] : 'Open a report first.');
    if (s.k !== k) return say('bad', 'The right report', s.k === undefined ? 'Now read the answer from it.' : c.no);
    done.add(cur); draw(); say('ok', 'Right', c.ok);
  };
  el.querySelector('[data-a=show]').onclick = () => { const [r, k] = CASES[cur].a; s = { r, k }; draw(); say('tip', 'The answer', 'Find it in the table, then check.'); };
  el.querySelector('[data-a=reset]').onclick = () => go(cur);
  go(0);
}

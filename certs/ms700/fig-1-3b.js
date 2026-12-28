// Lesson 1.3b: which policy wins. The reader sets direct and group assignments, and sees what two people get and why.
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const F = 'Shop Floor Meetings', M = 'Manager Meetings', E = 'Executive Meetings';
const SHOW = [['Who skips the lobby', 'lobby'], ['Can record', 'rec'], ['Can plan a private meeting', 'plan']];
const SET = { Global: { lobby: 'My company and guests', rec: 'Yes', plan: 'Yes' }, [F]: { lobby: 'My company and guests', rec: 'No', plan: 'No' }, [M]: { lobby: 'Trusted companies too', rec: 'Yes', plan: 'Yes' }, [E]: { lobby: 'Only invited people', rec: 'No', plan: 'Yes' } };
const PEOPLE = { ana: ['Ana', 'store manager', ['All Retail', 'Retail Managers']], ben: ['Ben', 'sales associate', ['All Retail']] };
// Groups in the order of their rank, and one direct policy for each person ('' is none).
export function resolve(s, who) {
  const all = s[who] ? [['Direct', s[who]]] : [];
  s.order.forEach((k, i) => { const [g, p] = k === 'floor' ? [s.floor, F] : ['Retail Managers', M]; if (PEOPLE[who][2].includes(g)) all.push([`${g}, rank ${i + 1}`, p]); });
  return [...all, ['Org-wide default', 'Global']];
}
const GOALS = [
  { t: 'Two groups', q: 'Ana is in both groups and gets the policy of the shop floor. <b>Give every store manager Manager Meetings, today and in future.</b> Ben keeps Shop Floor Meetings.', s: { order: ['floor', 'mgr'], floor: 'All Retail', ana: '', ben: '' }, a: { order: ['mgr', 'floor'] },
    test: s => (resolve(s, 'ana')[0][1] !== M ? 'Look at who is first in the list of groups. Ana is in both.' : s.ana ? 'Ana is right now, but the next store manager will not be. Leave the work to the groups.' : s.ben || resolve(s, 'ben')[0][1] !== F ? 'Ben should still get Shop Floor Meetings, through his group.' : ''), ok: 'The lower number wins. Ben is not in Retail Managers, so nothing changes for him.' },
  { t: 'Old assignment', q: 'The ranks are right, yet Ana still gets Shop Floor Meetings. Somebody assigned it to her in a batch last year. <b>Make her follow her groups.</b>', s: { order: ['mgr', 'floor'], floor: 'All Retail', ana: F, ben: '' }, a: { ana: '' },
    test: s => (resolve(s, 'ana')[0][1] !== M ? 'Which source stands above every group?' : s.ana ? 'She has the right policy, but it is still direct. When she changes jobs, it stays with her.' : s.order[0] !== 'mgr' || s.floor !== 'All Retail' ? 'The groups were fine. Put them back.' : ''), ok: 'A batch makes direct assignments. No rank can beat them, so they have to go.' },
  { t: 'Nobody gets it', q: 'Shop Floor Meetings is assigned to Store Network, a group that holds only the <b>group</b> All Retail. Ben gets Global. <b>Make the policy reach the shop staff.</b>', s: { order: ['mgr', 'floor'], floor: 'Store Network', ana: '', ben: '' }, a: { floor: 'All Retail' },
    test: s => (resolve(s, 'ben')[0][1] !== F ? 'Is Ben himself a member of Store Network?' : s.ben ? 'Ben is fixed, his colleagues are not. Choose the right group instead.' : resolve(s, 'ana')[0][1] !== M ? 'Ana should still get Manager Meetings.' : ''), ok: 'Only direct members of a group count. A group inside a group is ignored, without any warning.' },
  { t: 'One exception', q: 'Ana stands in for the finance chief for a month. <b>She alone needs Executive Meetings.</b> Nobody else may notice.', s: { order: ['mgr', 'floor'], floor: 'All Retail', ana: '', ben: '' }, a: { ana: E },
    test: s => (s.ana !== E ? 'It is one person, for a short time. What beats both groups?' : s.ben || s.order[0] !== 'mgr' || s.floor !== 'All Retail' ? 'Something else changed too. Start over.' : ''), ok: 'One person, one reason, one month: that is what a direct assignment is for. Note the end date.' },
];
export function policywins(el) {
  let cur = 0, s;
  const done = new Set(), opt = [['', 'None'], [F, 'Shop Floor'], [M, 'Manager'], [E, 'Executive']];
  el.innerHTML = `<div class="fig l13b"><div class="bar"><b>Which policy wins?</b><span class="hintx">Meeting policies at Contoso</span></div>
<div class="kq-task"><div class="kq-nav" role="tablist" aria-label="Goals">${GOALS.map((g, i) => `<button role="tab" data-i="${i}">${i + 1}<span>${g.t}</span></button>`).join('')}</div><div class="dstk kq-q">${GOALS.map((g, i) => `<div data-q="${i}"><p>${g.q}</p></div>`).join('')}</div></div>
<div class="l13b-in"><div><h4>Assigned to groups, by rank</h4><ol class="l13b-g"></ol></div><div class="l13b-d"><h4>Assigned directly</h4>${Object.entries(PEOPLE).map(([k, [n, job]]) => `<div><span>${n}, ${job}</span><div class="seg" role="group" aria-label="Direct policy for ${n}">${opt.map(([v, t]) => `<button data-k="${k}" data-v="${esc(v)}">${t}</button>`).join('')}</div></div>`).join('')}</div></div>
<div class="l13b-r">${Object.keys(PEOPLE).map(k => `<div data-p="${k}"></div>`).join('')}</div>
<div class="kq-bar"><button class="btn pri" data-a="check">Check</button><button class="btn" data-a="show">Show answer</button><button class="btn" data-a="reset">Start over</button></div><div class="kq-msg" role="status"></div>
<div class="cap">Read each person from top to bottom. The first line wins, and the whole policy counts. Nothing is mixed in from the lines below.</div></div>`;
  const msg = el.querySelector('.kq-msg'), say = (k, h, t) => { msg.className = `kq-msg ${k}`; msg.innerHTML = `<b>${h}</b><span>${t}</span>`; };
  function draw() {
    el.querySelectorAll('[data-i]').forEach((b, i) => { b.classList.toggle('on', i === cur); b.classList.toggle('done', done.has(i)); b.setAttribute('aria-selected', i === cur); });
    el.querySelectorAll('[data-q]').forEach((q, i) => q.classList.toggle('on', i === cur));
    el.querySelectorAll('.l13b-d [data-k]').forEach(b => { const on = s[b.dataset.k] === b.dataset.v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    el.querySelector('.l13b-g').innerHTML = s.order.map((k, i) => `<li><i>${i + 1}</i><div><b>${k === 'floor' ? F : M}</b>${k === 'floor' ? s.floor : 'Retail Managers'}</div>${i ? '<button class="btn" data-up>Move up</button>' : '<span>First</span>'}${k === 'floor' ? `<div class="seg" role="group" aria-label="Group">${['All Retail', 'Store Network'].map(g => `<button data-g="${g}" class="${s.floor === g ? 'on' : ''}" aria-pressed="${s.floor === g}">${g}</button>`).join('')}</div>` : ''}</li>`).join('');
    el.querySelector('[data-up]').onclick = () => { s.order.reverse(); draw(); idle(); };
    el.querySelectorAll('[data-g]').forEach(b => { b.onclick = () => { s.floor = b.dataset.g; draw(); idle(); }; });
    for (const [k, [n]] of Object.entries(PEOPLE)) {
      const r = resolve(s, k), win = r[0][1];
      el.querySelector(`[data-p=${k}]`).innerHTML = `<h4>${n} gets ${win}</h4><ol>${[0, 1, 2, 3].map(i => (r[i] ? `<li class="${i ? '' : 'win'}">${r[i][0]}<b>${r[i][1]}</b></li>` : '<li class="none">No other source</li>')).join('')}</ol><dl>${SHOW.map(([t, x]) => `<dt>${t}</dt><dd>${SET[win][x]}</dd>`).join('')}</dl>`;
    }
  }
  const idle = () => say('', 'Not checked yet', 'Change the assignments, and watch both people. Then check.');
  const go = i => { cur = i; s = structuredClone(GOALS[i].s); draw(); idle(); };
  el.querySelectorAll('[data-i]').forEach((b, i) => { b.onclick = () => go(i); });
  el.querySelectorAll('.l13b-d [data-k]').forEach(b => { b.onclick = () => { s[b.dataset.k] = b.dataset.v; draw(); idle(); }; });
  el.querySelector('[data-a=check]').onclick = () => { const bad = GOALS[cur].test(s); if (!bad) done.add(cur); draw(); say(bad ? 'bad' : 'ok', bad ? 'Not yet' : 'Right', bad || GOALS[cur].ok); };
  el.querySelector('[data-a=show]').onclick = () => { s = { ...structuredClone(GOALS[cur].s), ...GOALS[cur].a }; draw(); say('tip', 'One answer', 'Compare it with the start, then check it.'); };
  el.querySelector('[data-a=reset]').onclick = () => go(cur);
  go(0);
}

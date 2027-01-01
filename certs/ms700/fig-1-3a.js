// Lesson 1.3a: one life of a group, from the request to the last day on which it can be restored. The reader sets the rules,
// and sees at once what happens to one group.
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const WHO = { ines: { n: 'Ines', dept: 'Marketing', in: true }, ben: { n: 'Ben', dept: 'Retail', in: false }, ga: { n: 'A Global Administrator', dept: 'IT', in: true, free: true } };
const list = w => w.split(',').map(x => x.trim()).filter(Boolean);
// A blocked word counts only as a whole word, in any case.
export const blocked = (name, words) => list(words).find(w => new RegExp(`(^|[^\\p{L}\\p{N}])${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[^\\p{L}\\p{N}])`, 'iu').test(name));
export const fullName = (s, by) => (by.free ? s.name.trim() : s.pat.replace('[GroupName]', s.name.trim()).replace('[Department]', by.dept));
// The whole life for one set of rules. Every stage: [kind, headline, text]. kind: ok, warn, bad, or off when it is never reached.
export function life(s) {
  const by = WHO[s.by], L = +s.life, name = fullName(s, by), off = ['off', 'Not reached', 'The life ended earlier.'], r = {};
  const may = s.who === 'all' || by.in;
  r.make = may ? ['ok', `${by.n} can create it`, s.who === 'all' ? 'Everybody can. That is the default.' : by.free ? 'This role can still create groups in admin centers, but not in the Teams client.' : 'Ines is a member of Group Creators.'] : ['bad', 'Refused', 'Ben is not in Group Creators, but can still join teams, and even own one that others made.'];
  if (!may) return { ...r, name: off, use: off, warn: off, end: off, state: 'refused' };
  const word = by.free ? '' : blocked(s.name, s.words);
  r.name = !s.name.trim() ? ['bad', 'No name yet', 'Type a name.'] : word ? ['bad', `"${word}" is blocked`, 'Teams shows the word, and the group is not made.'] : name.length > 63 ? ['bad', `${name.length} characters`, 'The whole name may have 63.'] : ['ok', name, by.free ? 'Global Administrators are exempt: no pattern, no blocked words.' : `${name.length} of 63 characters. The email alias follows the policy too.`];
  if (r.name[0] === 'bad') return { ...r, use: off, warn: off, end: off, state: 'refused' };
  if (!L) return { ...r, use: ['warn', 'It never expires', 'Without a policy, dead teams stay until somebody deletes them.'], warn: ['off', 'No mails', 'Nothing expires, so nobody is asked.'], end: ['off', 'Still there', 'Nobody ever asks if it is still needed.'], state: 'forever' };
  if (s.visit === '300' && L > 300) return { ...r, use: ['ok', `Renewed for ${L} more days`, `The visit on day 300 counts. About 35 days before day ${L}, Entra renews it by itself.`], warn: ['off', 'No mails', 'An active group renews without asking anybody.'], end: ['off', 'Still there', 'The next period begins.'], state: 'alive' };
  r.use = ['warn', `Day ${L - 35}: nobody has visited`, 'So the group is not renewed by itself, and the mails begin.'];
  const mails = `Mails on days ${L - 30}, ${L - 15}, and ${L - 1}`;
  if (s.visit === 'late') return { ...r, warn: ['ok', `Day ${L - 10}: one visit saves it`, 'Two mails were out. The visit still counts, because it came before the end.'], end: ['off', 'Still there', 'The next period begins.'], state: 'alive' };
  if (s.owner === 'renew') return { ...r, warn: ['ok', `Day ${L - 30}: the owner renews it`, 'One mail was enough. Teams shows the owner a notice too.'], end: ['off', 'Still there', 'The next period begins.'], state: 'alive' };
  if (s.owner === 'none' && s.alt === 'yes') return { ...r, warn: ['ok', `Day ${L - 30}: your team gets the mail`, 'It goes to the address for groups with no owner. You renew it, and find a new owner.'], end: ['off', 'Still there', 'The next period begins.'], state: 'alive' };
  r.warn = s.owner === 'none' ? ['bad', mails, 'They reach nobody. There is no owner, and no address for such groups.'] : ['bad', mails, 'The owner ignores all three.'];
  r.end = s.back === '12' ? ['ok', `Deleted on day ${L + 1}, restored`, 'Day 12 of 30. Team, files, mailbox, and plan come back within 24 hours.'] : ['bad', `Deleted on day ${L + 1}, and gone`, 'After 30 days nothing can restore it. No setting makes this longer.'];
  return { ...r, state: s.back === '12' ? 'restored' : 'gone' };
}
const PAT = [['[GroupName]', 'No pattern'], ['GRP_[GroupName]', 'GRP_[GroupName]'], ['GRP_[GroupName]_[Department]', 'GRP_[GroupName]_[Department]']];
// key, who decides (you or people), label, choices ('' for a text field)
const STAGES = [
  ['make', 'Creation', [['who', 1, 'Who may create groups', [['all', 'Everyone'], ['grp', 'Members of Group Creators']]], ['by', 0, 'Who asks for a team', [['ines', 'Ines, Marketing'], ['ben', 'Ben, Retail'], ['ga', 'Global Administrator']]]]],
  ['name', 'Name', [['pat', 1, 'Naming policy', PAT], ['words', 1, 'Blocked words, with commas', ''], ['name', 0, 'The name they type', '']]],
  ['use', 'Use', [['life', 1, 'Group lifetime', [['0', 'Off'], ['180', '180 days'], ['365', '365 days']]], ['visit', 0, 'Channel visits', [['none', 'Nobody'], ['300', 'One, on day 300'], ['late', 'One, 10 days before the end']]]]],
  ['warn', 'Warnings', [['alt', 1, 'Address for groups with no owner', [['no', 'Empty'], ['yes', 'teams-admins@contoso.com']]], ['owner', 0, 'The owner', [['renew', 'Renews'], ['ignore', 'Ignores the mails'], ['none', 'Has left']]]]],
  ['end', 'Deletion', [['back', 0, 'Somebody misses it', [['12', '12 days after deletion'], ['41', '41 days after deletion']]]]],
];
const BASE = { who: 'all', by: 'ines', pat: '[GroupName]', words: 'CEO', name: 'Launch', life: '0', visit: 'none', alt: 'no', owner: 'ignore', back: '12' };
const GOALS = [
  { t: 'Creation', q: 'Shop staff made 30 teams last month. <b>Only the members of Group Creators should create teams.</b> Try it with Ben and with Ines.', s: { by: 'ben' }, a: { who: 'grp' },
    test: s => (life({ ...s, by: 'ben', name: 'Launch' }).make[0] !== 'bad' ? 'Ben can still create a team. Which rule is about him?' : ''), ok: 'Ben is refused, Ines is not. In real life, wait 30 minutes or more before you test.' },
  { t: 'Name', q: 'Every name should begin with <b>GRP_</b> and end with the <b>department</b>. The names <b>Payroll</b> and <b>PayrollHelp</b> must be refused. CEO stays blocked.', s: { name: 'PayrollHelp' }, a: { pat: PAT[2][0], words: 'CEO, Payroll, PayrollHelp' },
    test: s => (s.pat !== PAT[2][0] ? 'Look at the finished name. Does it have both parts?' : !blocked('Payroll', s.words) ? 'Payroll is not refused yet.' : !blocked('PayrollHelp', s.words) ? 'Payroll is refused, but PayrollHelp is not. Only whole words count.' : !blocked('CEO', s.words) ? 'CEO is no longer blocked. Your list replaced the old one.' : ''), ok: 'Blocked words match whole words only, so each form needs its own entry. Up to 5,000 fit.' },
  { t: 'Unused', q: 'Teams that nobody opens should disappear by themselves. But Finance opens its year-end team <b>only once, on day 300</b>, and it must survive <b>without any help</b>.', s: { visit: '300' }, a: { life: '365' },
    test: s => (life({ ...s, by: 'ines', name: 'Launch', visit: 'none', owner: 'ignore' }).state === 'forever' ? 'Dead teams still stay forever.' : s.life !== '365' ? 'With 180 days, the visit on day 300 comes too late. Follow the days in the life above.' : ''), ok: 'One visit in the whole period is enough. The lifetime must be longer than the longest normal pause.' },
  { t: 'No owner', q: 'An owner left the company. The mails about the team reached nobody, and it was missed 41 days after deletion. <b>Keep expiration, but make sure that this cannot happen again.</b>', s: { life: '365', owner: 'none', back: '41' }, a: { alt: 'yes' },
    test: s => (s.life === '0' ? 'Now nothing is ever cleaned up. Keep the policy, and repair the warnings.' : s.alt !== 'yes' ? 'Where do the mails go when there is no owner?' : ''), ok: 'The mails now reach people who can act. The old team is still gone: 41 days is more than 30.' },
];
export function grouplife(el) {
  let cur = 0, s; const done = new Set();
  const seg = (k, o, t) => `<div class="l13a-seg" role="group" aria-label="${esc(t)}">${o.map(([v, x]) => `<button data-k="${k}" data-v="${esc(v)}">${esc(x)}</button>`).join('')}</div>`;
  el.innerHTML = `<div class="fig l13a"><div class="bar"><b>The life cycle of a group</b><span class="hintx">Change a rule, and follow the group down</span></div>
<div class="kq-task"><div class="kq-nav" role="tablist" aria-label="Goals">${GOALS.map((g, i) => `<button role="tab" data-i="${i}">${i + 1}<span>${g.t}</span></button>`).join('')}</div><div class="dstk kq-q">${GOALS.map((g, i) => `<div data-q="${i}"><p>${g.q}</p></div>`).join('')}</div></div>
<ol class="l13a-l">${STAGES.map(([k, t, f]) => `<li data-s="${k}"><h4>${t}</h4><div class="l13a-c">${f.map(([x, you, l, o]) => `<div class="${you ? 'you' : ''}"><span><b>${you ? 'Your rule' : 'What happens'}</b>${l}</span>${o ? seg(x, o, l) : `<input data-t="${x}" aria-label="${l}" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="90">`}</div>`).join('')}</div><div class="l13a-o" aria-live="polite"></div></li>`).join('')}</ol>
<div class="kq-bar"><button class="btn pri" data-a="check">Check</button><button class="btn" data-a="show">Show answer</button><button class="btn" data-a="reset">Start over</button></div><div class="kq-msg" role="status"></div>
<div class="cap">Goals are about <b>your rules</b>. Use the other choices to test them.</div></div>`;
  const msg = el.querySelector('.kq-msg'), say = (k, h, t) => { msg.className = `kq-msg ${k}`; msg.innerHTML = `<b>${h}</b><span>${t}</span>`; };
  const idle = () => say('', 'Not checked yet', 'Change your rules, read the life of the group, then check.');
  function draw() {
    el.querySelectorAll('[data-i]').forEach((b, i) => { b.classList.toggle('on', i === cur); b.classList.toggle('done', done.has(i)); b.setAttribute('aria-selected', i === cur); });
    el.querySelectorAll('[data-q]').forEach((q, i) => q.classList.toggle('on', i === cur));
    el.querySelectorAll('[data-k]').forEach(b => { const on = s[b.dataset.k] === b.dataset.v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    el.querySelectorAll('[data-t]').forEach(x => { if (x.value !== s[x.dataset.t]) x.value = s[x.dataset.t]; });
    const r = life(s);
    el.querySelectorAll('[data-s]').forEach(li => { const [k, h, t] = r[li.dataset.s]; li.className = k; li.querySelector('.l13a-o').innerHTML = `<b>${esc(h)}</b><span>${esc(t)}</span>`; });
  }
  const go = i => { cur = i; s = { ...BASE, ...GOALS[i].s }; draw(); idle(); };
  el.querySelectorAll('[data-i]').forEach((b, i) => { b.onclick = () => go(i); });
  el.querySelectorAll('[data-k]').forEach(b => { b.onclick = () => { s[b.dataset.k] = b.dataset.v; draw(); idle(); }; });
  el.querySelectorAll('[data-t]').forEach(x => { x.oninput = () => { s[x.dataset.t] = x.value; draw(); idle(); }; });
  el.querySelector('[data-a=check]').onclick = () => { const bad = GOALS[cur].test(s); if (!bad) done.add(cur); draw(); say(bad ? 'bad' : 'ok', bad ? 'Not yet' : 'Right', bad || GOALS[cur].ok); };
  el.querySelector('[data-a=show]').onclick = () => { s = { ...BASE, ...GOALS[cur].s, ...GOALS[cur].a }; draw(); say('tip', 'One answer', 'Compare your rules with it, then check.'); };
  el.querySelector('[data-a=reset]').onclick = () => go(cur);
  go(0);
}

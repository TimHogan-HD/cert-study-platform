// Lesson 4.4: tune one alert rule on a day of failed sign-ins, and see at once what it finds, misses, and gets wrong.
import { tasks } from './fig-tasks.js';

// [id, time, what the investigation found, most failures for one account, failures from one address, attack?, from inside?]
const E = [
  ['in', '02:14', 'WS-SALES-03 guesses the password of svc-backup', 9, 9, 1, 1],
  ['lena', '08:02', 'Lena, first day after the holidays', 4, 4, 0, 1],
  ['dana', '09:15', 'Dana, Caps Lock was on', 6, 6, 0, 1],
  ['scan', '10:00', 'The company\'s vulnerability scanner', 5, 60, 0, 1],
  ['kiosk', '11:10', 'Shared PC in the store, six people', 3, 14, 0, 1],
  ['sam', '11:30', 'Sam\'s phone, still with the old password', 18, 18, 0, 1],
  ['brute', '13:05', '203.0.113.80 tries passwords for Omar', 45, 45, 1, 0],
  ['spray', '14:20', '198.51.100.23 tries one password on 30 accounts', 1, 30, 1, 0],
];
const T = [
  { id: 'limit', t: 'Limit', q: 'The rule rings at 3 failures, all day long. Raise the limit: <b>find both</b> password guessers, with <b>at most one</b> false alarm.', need: ['in', 'brute'], max: 1, start: { by: 'acct', n: 3, ex: 'none' }, show: { by: 'acct', n: 8, ex: 'none' },
    note: 'Between 7 and 9, Dana and Lena stay quiet, and both guessers ring. Sam\'s phone still rings: there, repair the <b>cause</b> and enter the new password.' },
  { id: 'spray', t: 'Counting', q: 'One attack is still missed: <b>one password on 30 accounts</b>. Change the rule so that it finds <b>all three</b> attacks, with at most three false alarms.', need: ['in', 'brute', 'spray'], max: 3, start: { by: 'acct', n: 8, ex: 'none' }, show: { by: 'addr', n: 8, ex: 'none' },
    note: 'For each account, there was only one failure. No limit finds that. Only when you count by <b>address</b>, the 30 tries become visible.' },
  { id: 'ex', t: 'Exception', q: 'Your own scanner rings every morning. Silence it <b>without missing an attack</b>.', need: ['in', 'brute', 'spray'], max: 2, start: { by: 'addr', n: 8, ex: 'none' }, show: { by: 'addr', n: 8, ex: 'scan' },
    note: 'One address, on this one rule: the smallest exception that works. Write down who asked for it and why, and look at it again in some months.' },
];
const VAL = (s, e) => (s.by === 'addr' ? e[4] : e[3]), OUT = (s, e) => s.ex === 'off' || (s.ex === 'scan' && e[0] === 'scan') || (s.ex === 'in' && e[6]), RINGS = (s, e) => !OUT(s, e) && VAL(s, e) >= s.n;
const btn = (k, v, t) => `<button data-k="${k}" data-v="${v}" aria-pressed="false">${t}</button>`;
const PANEL = `<div class="fm-f"><div><div class="fm-l"><b>Count failures</b><small>Within 10 minutes</small></div><div class="fm-o">${btn('by', 'acct', 'For each account')}${btn('by', 'addr', 'From each address')}</div></div>
<div><div class="fm-l"><b>Alert from</b><small class="l44-n"></small></div><input type="range" min="1" max="60" data-k="n" aria-label="Number of failures that raises an alert"></div>
<div><div class="fm-l"><b>Exception</b></div><div class="fm-o">${btn('ex', 'none', 'None')}${btn('ex', 'scan', 'The scanner, on this rule')}${btn('ex', 'in', 'All addresses inside')}${btn('ex', 'off', 'Turn the rule off')}</div></div></div>
<div class="l44-s">${[['tp', 'Attacks found'], ['fn', 'Attacks missed'], ['fp', 'False alarms'], ['tn', 'Rightly quiet']].map(([k, t]) => `<div class="${k}"><b></b><span>${t}</span></div>`).join('')}</div>
<p class="exw-h">Monday, December 14: what the rule makes of it</p>
<ol class="l44-e">${E.map(e => `<li><time>${e[1]}</time><span>${e[2]}</span><i><u></u><s></s></i><b></b><em></em></li>`).join('')}</ol>`;
const NAME = { in: 'The guesser on WS-SALES-03', brute: 'The attack on Omar', spray: 'The attack on 30 accounts' };

function check(s, i) {
  const t = T[i], miss = t.need.filter(id => !RINGS(s, E.find(e => e[0] === id))), wrong = E.filter(e => !e[5] && RINGS(s, e));
  if (miss.length) {
    const e = E.find(x => x[0] === miss[0]);
    return { h: `${NAME[miss[0]]} is missed`, t: s.ex === 'off' ? 'A rule that is off finds nothing. The alarms are gone, and so is your view.' : OUT(s, e) ? 'It came from <b>inside</b>, and your exception covers all inside addresses. How small can the exception be?' : miss[0] === 'spray' && s.by === 'acct' ? 'Each account has only <b>one</b> failure. No limit can find that. What do the 30 tries have in common?' : `It has only ${VAL(s, e)} failures. Your limit is higher.` };
  }
  if (wrong.length > t.max) return { h: `${wrong.length} false alarms`, t: i === 2 && wrong.some(e => e[0] === 'scan') && s.ex === 'none' ? 'The attacks are found. But the scanner still rings, and a higher limit would lose an attack first. What else can you change?' : i === 0 && s.by === 'addr' ? 'Counting by address also brings in the scanner and the shared PC. Go back to counting for each account.' : 'The attacks are found. The limit can be a bit higher before you lose one.' };
  return { ok: true, t: t.note };
}

export function tuner(el, d) {
  tasks(el, { cls: 'l44', title: d.title, hint: 'The result changes as you move', key: 'tune', end: d.end, idle: 'Change the rule and watch the four numbers. Then check.',
    tasks: T.map(t => ({ id: `44-${t.id}`, t: t.t, q: t.q, panel: PANEL })), fresh: i => ({ ...T[i].start }), show: i => ({ ...T[i].show }), check,
    paint(p, s) {
      const n = { tp: 0, fn: 0, fp: 0, tn: 0 }, r = p.querySelector('input[type=range]'); if (+r.value !== s.n) r.value = s.n;
      p.querySelector('.l44-n').textContent = `${s.n} failure${s.n === 1 ? '' : 's'}`;
      p.querySelectorAll('.l44-e li').forEach((li, k) => {
        const e = E[k], on = RINGS(s, e), key = e[5] ? (on ? 'tp' : 'fn') : on ? 'fp' : 'tn'; n[key]++; li.className = key;
        li.querySelector('u').style.width = `${VAL(s, e) / 60 * 100}%`; li.querySelector('s').style.left = `${s.n / 60 * 100}%`; li.querySelector('b').textContent = VAL(s, e);
        li.querySelector('em').textContent = OUT(s, e) && !e[5] ? 'Excepted' : { tp: 'Found', fn: 'Missed', fp: 'False alarm', tn: 'Quiet' }[key];
      });
      for (const k in n) p.querySelector(`.l44-s .${k} b`).textContent = n[k];
    } });
}

// The log path of lesson 1.3c: one firewall message, seven places to look, six broken set-ups.
// The output of every check is worked out from the state of the path, so a repair changes what each check shows.
import { store } from '../../js/store.js';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const GOOD = { dest: true, listen: true, agent: true, host: 'LOG-01', level: 'LOG_NOTICE', twice: false };
const LINE = '<165>Dec 14 13:06:00 FW-EDGE-01 CEF:0|Fortinet|Fortigate|7.6|0000000013|\n  traffic:forward accept|3|act=accept src=10.20.2.154 dst=203.0.113.80 dpt=443';

const handed = s => s.dest && s.listen;        // the daemon passes on what it receives. The agent then drops what no rule asks for
// [place, what you do there, output and meaning for a state, does the message get through here?]
export const CHECKS = [
  ['Firewall', 'Read its log settings', s => [`FW-EDGE-01 > Log settings
Log server        ${s.dest ? '10.20.5.10  (LOG-01)' : '10.20.5.9'}
Port              514
Format            CEF
Facility          local4
Allowed traffic   level notice
Blocked traffic   level warning`, s.dest ? 'The firewall sends to LOG-01, which is the forwarder.' : 'LOG-01 has the address 10.20.5.10. Compare that with the log server here.'], s => s.dest],
  ['Port 514', 'Watch what reaches LOG-01', s => [`$ sudo tcpdump -i any port 514 -A -vv
${s.dest ? `IP FW-EDGE-01 > LOG-01.514: UDP\n${LINE}` : 'listening on any, link-type LINUX_SLL2\n(nothing arrives)'}`, s.dest ? 'The message reaches the machine. tcpdump sees it even if no program is there to take it.' : 'Nothing reaches LOG-01. Look before this point, not after it.'], s => s.dest],
  ['Syslog daemon', 'Is a program listening?', s => [`$ netstat -lnptv
Proto  Local address    State   Program
tcp    0.0.0.0:22       LISTEN  sshd
${s.listen ? 'tcp    0.0.0.0:514      LISTEN  rsyslogd\n' : ''}${s.agent ? 'tcp    127.0.0.1:28330  LISTEN  mdsd' : ''}`.trimEnd(), s.listen ? 'rsyslogd is the syslog daemon. It listens on port 514 for other machines.' : 'No program listens on port 514. The daemon handles only the logs of LOG-01 itself.'], s => s.listen],
  ['Port 28330', 'Watch the handover to the agent', s => [`$ sudo tcpdump -i any port 28330 -A -vv
${!handed(s) ? 'listening on any, link-type LINUX_SLL2\n(nothing arrives)' : s.agent ? `IP localhost > localhost.28330: tcp\n${LINE}` : 'IP localhost > localhost.28330: tcp, connection refused\nIP localhost > localhost.28330: tcp, connection refused'}`, !handed(s) ? 'The daemon passes nothing to the agent.' : s.agent ? 'The daemon passes the message to the Azure Monitor Agent.' : 'The daemon tries to pass the message on, but nobody answers.'], s => handed(s) && s.agent],
  ['Agent', 'Is the Azure Monitor Agent running?', s => [`$ sudo systemctl status azuremonitoragent.service
Active: ${s.agent ? 'active (running)' : 'failed'}
$ df -h /
Size  Used  Avail  Use%  Mounted on
${s.agent ? '64G   21G   43G    33%   /' : '64G   64G   0      100%  /'}`, s.agent ? 'The agent runs, and the disk has room.' : 'The agent has stopped. The second command shows a reason.'], s => s.agent],
  ['Collection rule', 'Open the data collection rule', s => [`Data collection rule: dcr-firewall-cef
Resources    ${s.host}
Collect      local4, minimum level ${s.level}
Stream       Microsoft-CommonSecurityLog

Data collection rule: dcr-linux-syslog
Resources    LOG-01, WEB-01
Collect      auth, cron${s.twice ? ', local4' : ''}, minimum level LOG_INFO
Stream       Microsoft-Syslog`, 'Three things to compare with the firewall: which machine, which facility, and which level.'], s => s.host === 'LOG-01' && s.level === 'LOG_NOTICE' && !s.twice],
  ['Tables', 'Search both tables', s => { const all = CHECKS.slice(0, 6).every(c => c[3](s)); return [`CommonSecurityLog | where DeviceName == "FW-EDGE-01"
${all || s.twice ? '13:06:00  accept  10.20.2.154  203.0.113.80\n13:09:41  deny    198.51.100.23  192.0.2.10' : s.level !== 'LOG_NOTICE' ? '13:09:41  deny    198.51.100.23  192.0.2.10' : 'No rows'}

Syslog | where Facility == "local4"
${s.twice ? '13:06:00  CEF:0|Fortinet|Fortigate|7.6|0000000013|traff...\n13:09:41  CEF:0|Fortinet|Fortigate|7.6|0000000014|traff...' : 'No rows'}`, all ? 'One row for each message, in the right table.' : s.twice ? 'Every message is stored in both tables.' : s.level !== 'LOG_NOTICE' ? 'Blocked connections are here. Allowed ones are not.' : 'The message is not here. Work back along the path to where you last saw it.']; }, s => CHECKS.slice(0, 6).every(c => c[3](s))],
];

// [button, why it does not help in a given case]. The last two never help.
export const FIXES = {
  dest: ['Firewall: send the logs to 10.20.5.10', () => 'The firewall already sends to LOG-01. You can see it arrive on port 514.'],
  listen: ['LOG-01: run the forwarder installer script', c => (c === 'dest' ? 'The script makes the daemon listen, and it already does. Nothing reaches LOG-01 to be heard.' : 'The script makes the daemon listen on port 514. The list of listening programs shows that it already does.')],
  agent: ['LOG-01: free disk space and start the agent', () => 'The agent is running, and the disk is one third full.'],
  host: ['CEF rule: choose LOG-01 under Resources', c => (c === 'twice' || c === 'level' ? 'The rule already covers LOG-01. That is why some rows arrive.' : 'LOG-01 is already the machine in the rule.')],
  level: ['CEF rule: lower the minimum level to LOG_NOTICE', () => 'The minimum level is already LOG_NOTICE, so allowed and blocked traffic both pass.'],
  twice: ['Syslog rule: stop collecting local4', () => 'The Syslog rule does not collect local4. Only the CEF rule does.'],
  drop: ['Syslog rule: delete it', c => (c === 'twice' ? 'The double rows would stop, and so would the sign-in logs of WEB-01. Take out only the part you do not need.' : 'That rule collects the logs of the Linux servers. You would lose them, and the firewall would still be silent.')],
  onfw: ['Firewall: install the Azure Monitor Agent on it', () => 'A firewall appliance cannot run the agent. That is the reason for having a forwarder.'],
};
export const CASES = [
  ['listen', 'Never worked', 'LOG-01 is a new forwarder. The agent and both rules are in place, but no firewall message has ever arrived.', { listen: false }, 'The message reached port 514, but no program was listening. The installer script prepares the daemon to take messages from other machines and pass them to the agent.'],
  ['dest', 'New firewall', 'The firewall was replaced on Friday. Since then there is not one row from it. The Linux servers still report.', { dest: false }, 'Nothing arrived on port 514, so everything after that point was innocent. The new firewall still had the address of an old log server.'],
  ['agent', 'Stopped at night', 'All rows stopped at 03:12 last night, from the firewall and the Linux servers. Nobody changed a setting.', { agent: false }, 'A full disk stops the agent. Set the daemon to keep fewer local log files, or it will happen again.'],
  ['host', 'Rule made again', 'A colleague deleted the CEF rule by mistake and made a new one. Since then the firewall is silent.', { host: 'WEB-01' }, 'The rule must name the machine where the agent runs and the messages arrive. That is the forwarder, not the firewall and not another server.'],
  ['level', 'Only half', 'Blocked connections show up in the table. Allowed ones never do, and you need them to see where a laptop connected.', { level: 'LOG_WARNING' }, 'A rule keeps the chosen level and everything more severe. Notice is less severe than warning, so allowed traffic was left out.'],
  ['twice', 'Double cost', 'The firewall logs now cost twice as much. The amount of traffic is the same as before.', { twice: true }, 'Both rules collected local4, so each message went to both tables. Give CEF its own facility, and leave it out of the Syslog rule.'],
];

// d: { title }
export function logpath(el, d) {
  const key = c => 'path:13c-' + c[0], done = c => store.get().labs[key(c)];
  let cur = Math.max(0, CASES.findIndex(c => !done(c))), s, seen, at;
  el.innerHTML = `<div class="fig l13c"><div class="bar"><b>${esc(d.title)}</b><span class="hintx">Practice version</span></div>
<div class="kq-task"><div class="kq-nav" role="tablist" aria-label="Cases">${CASES.map((c, i) => `<button role="tab" data-i="${i}">${i + 1}<span>${c[1]}</span></button>`).join('')}</div><div class="dstk kq-q">${CASES.map((c, i) => `<div data-q="${i}"><p>${c[2]}</p></div>`).join('')}</div></div>
<div class="l13c-2"><div><h4>1. Follow the message</h4><ol>${CHECKS.map((c, i) => `<li><button data-c="${i}"><i></i><span><b>${c[0]}</b><small>${c[1]}</small></span></button></li>`).join('')}</ol></div>
<div class="l13c-o"><pre tabindex="0" aria-label="Output"></pre><p role="status"></p></div></div>
<div class="l13c-f"><h4>2. Repair one thing</h4><div>${Object.entries(FIXES).map(([k, f]) => `<button data-f="${k}">${f[0]}</button>`).join('')}</div></div>
<div class="kq-bar"><button class="btn" data-a="hint">Hint</button><button class="btn" data-a="reset">Start over</button></div><div class="kq-msg" role="status"></div></div>`;
  const pre = el.querySelector('pre'), mean = el.querySelector('.l13c-o p'), msg = el.querySelector('.kq-msg');
  const say = (k, h, t) => { msg.className = `kq-msg ${k}`; msg.innerHTML = `<b>${esc(h)}</b><span>${esc(t)}</span>`; };
  function draw() {
    el.querySelectorAll('[data-i]').forEach((b, i) => { b.classList.toggle('on', i === cur); b.classList.toggle('done', !!done(CASES[i])); b.setAttribute('aria-selected', i === cur); });
    el.querySelectorAll('[data-q]').forEach((q, i) => { q.classList.toggle('on', i === cur); q.setAttribute('aria-hidden', i !== cur); });
    el.querySelectorAll('[data-c]').forEach((b, i) => { const on = seen.has(i); b.className = `${i === at ? 'on' : ''}${on ? (CHECKS[i][3](s) ? ' ok' : ' bad') : ''}`; b.setAttribute('aria-pressed', i === at); });
    if (at < 0) { pre.textContent = 'Choose a place on the path to look at.'; mean.textContent = 'A green mark means the message is fine at that point. A red one means it is not.'; } else { const [o, m] = CHECKS[at][2](s); pre.textContent = o; mean.textContent = m; }
    pre.scrollTop = 0;
  }
  function go(i) { cur = i; s = { ...GOOD, ...CASES[i][3] }; seen = new Set(); at = -1; draw(); say('', `Case ${i + 1} of ${CASES.length}`, 'Look first. Then choose the one repair that fits what you saw.'); }
  el.querySelectorAll('[data-i]').forEach((b, i) => { b.onclick = () => go(i); });
  el.querySelectorAll('[data-c]').forEach((b, i) => { b.onclick = () => { seen.add(i); at = i; draw(); }; });
  el.querySelectorAll('[data-f]').forEach(b => { b.onclick = () => {
    const c = CASES[cur], f = b.dataset.f;
    if (CHECKS[6][3](s)) return say('ok', 'Already repaired', 'Choose the next case, or start this one over.');
    if (f !== c[0]) return say('bad', 'That does not repair it', FIXES[f][1](c[0]));
    s = { ...GOOD }; at = 6; CHECKS.forEach((_, i) => seen.add(i));
    if (!done(c)) store.set(x => { x.labs[key(c)] = Date.now(); });
    draw(); say('ok', 'Repaired. The message is in the table', c[4]);
  }; });
  el.querySelector('[data-a=hint]').onclick = () => { const i = CHECKS.findIndex(c => !c[3](s)); if (i < 0) return say('ok', 'Nothing is broken', 'Choose the next case.'); at = i; seen.add(i); draw(); say('tip', `Look at: ${CHECKS[i][0]}`, 'This is the first place on the path where something is wrong.'); };
  el.querySelector('[data-a=reset]').onclick = () => go(cur);
  go(cur);
}

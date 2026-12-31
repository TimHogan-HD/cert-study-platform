// The hardening screen of lesson 4.1b: choose the settings of a device, then attack it and try to work with it.
import { store } from '../../js/store.js';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// f: settings [key, name, options [[value, text]], value at the start]. want: one good set.
// t: tests [kind (risk or work), text, passes?, what happens when it fails]
const DEVICES = [
  { id: '41b-laptop', tab: 'Laptop', name: 'WS-SALES-03', q: 'Lena travels with this laptop. Harden it, so that <b>all attacks fail</b> and Lena can still work.',
    f: [
      ['disk', 'Disk encryption', [['off', 'Off'], ['on', 'On']], 'off'],
      ['admin', 'Lena\'s account', [['admin', 'Administrator'], ['user', 'Standard user']], 'admin'],
      ['fw', 'Host firewall, incoming', [['off', 'Off'], ['on', 'On, block unasked'], ['all', 'Block both ways']], 'off'],
      ['old', 'Old file sharing (SMB 1)', [['on', 'On'], ['off', 'Off']], 'on'],
      ['upd', 'Updates', [['ask', 'When Lena agrees'], ['auto', 'Automatic']], 'ask'],
    ],
    want: { disk: 'on', admin: 'user', fw: 'on', old: 'off', upd: 'auto' },
    t: [
      ['risk', 'A thief takes out the disk and reads it', s => s.disk === 'on', 'Without encryption, any other computer can read the disk. No password is asked.'],
      ['risk', 'A bad attachment tries to install a driver', s => s.admin === 'user', 'It runs with Lena\'s rights, and those are the rights of an administrator.'],
      ['risk', 'Somebody in the hotel Wi-Fi scans for open services', s => s.fw !== 'off' && s.old === 'off', 'An open service answers. Close what nobody needs, and let the firewall refuse the rest.'],
      ['risk', 'A web page uses a hole that was closed last month', s => s.upd === 'auto', 'The update has waited for weeks, because it asked at a bad moment.'],
      ['work', 'Lena opens the customer system in the browser', s => s.fw !== 'all', 'The firewall also blocks what Lena starts. Only unasked traffic from outside has to stop.'],
    ],
    note: 'Each setting closes one door: theft, rights, open services, and old holes. No single one would have been enough.' },
  { id: '41b-kiosk', tab: 'Store terminal', name: 'KIOSK-01', q: 'Customers search for books on this terminal. It has <b>one program</b> and stands in the store all day. Harden it.',
    f: [
      ['app', 'Application control', [['none', 'None'], ['block', 'Block list'], ['allow', 'Allow list']], 'none'],
      ['usb', 'USB storage', [['on', 'Allowed'], ['off', 'Blocked']], 'on'],
      ['lock', 'Group Policy: screen lock', [['dom', '15 minutes, from the domain'], ['ou', 'None, from the OU Kiosks']], 'dom'],
      ['net', 'Reaches in the network', [['all', 'Everything'], ['shop', 'Only the catalog'], ['no', 'Nothing']], 'all'],
      ['log', 'Alert when a setting changes', [['off', 'Off'], ['on', 'On']], 'off'],
    ],
    want: { app: 'allow', usb: 'off', lock: 'ou', net: 'shop', log: 'on' },
    t: [
      ['risk', 'Somebody starts an unknown program', s => s.app === 'allow', 'A block list stops only what is on it, and nobody knows this program yet. Without a list, everything runs.'],
      ['risk', 'Somebody plugs in a USB stick', s => s.usb === 'off', 'The stick opens. On a device for the public, nobody needs that.'],
      ['risk', 'From here, somebody looks for the file server', s => s.net !== 'all', 'A public terminal reaches FS-01. It needs to talk to one system only.'],
      ['risk', 'Somebody changes a setting at night, and nobody notices', s => s.log === 'on', 'It stays changed for months. Hardening without an alert wears off.'],
      ['work', 'A customer searches for a book', s => s.net !== 'no', 'The catalog does not answer. The terminal needs exactly this one connection.'],
      ['work', 'It is 11 in the morning, and nobody has touched it for an hour', s => s.lock === 'ou', 'The screen is locked, and customers have no password. Which policy is closer to this device?'],
    ],
    note: 'One program and one connection: that is the perfect case for an allow list. The policy of the OU wins, because it is closer than the one of the domain.' },
  { id: '41b-phone', tab: 'Private phone', name: 'Sam\'s own phone', q: 'Sam reads work email on a <b>private</b> phone. Tomorrow it is lost on a train. Protect the company, and respect Sam\'s photos.',
    f: [
      ['mdm', 'Management (MDM)', [['no', 'Not enrolled'], ['yes', 'Enrolled']], 'no'],
      ['box', 'Work and private data', [['mix', 'Together'], ['sep', 'Separate work area']], 'mix'],
      ['pin', 'Screen lock', [['none', 'Sam decides'], ['six', '6 digits needed']], 'none'],
      ['root', 'Jailbroken or rooted phone', [['ok', 'Accept'], ['deny', 'Block work data']], 'ok'],
      ['lost', 'When it is lost', [['call', 'Call the number'], ['sel', 'Selective wipe'], ['full', 'Full wipe']], 'call'],
    ],
    want: { mdm: 'yes', box: 'sep', pin: 'six', root: 'deny', lost: 'sel' },
    t: [
      ['risk', 'The finder opens the phone', s => s.pin === 'six' && s.mdm === 'yes', 'The phone opens at once. A rule about the lock works only when the phone is enrolled and the rule is on.'],
      ['risk', 'The finder looks for company email', s => s.mdm === 'yes' && s.lost !== 'call', 'The email is still on it. Only an enrolled phone obeys a wipe command.'],
      ['risk', 'An app on a jailbroken phone reads the work area', s => s.mdm === 'yes' && s.root === 'deny', 'A jailbreak removes the walls between apps. Such a phone should get no company data.'],
      ['risk', 'A private app uploads the company contacts', s => s.box === 'sep' && s.mdm === 'yes', 'Work and private data are together, so every app sees both. What would separate them?'],
      ['work', 'Sam finds the phone again. Are the photos still there?', s => s.lost !== 'full', 'A full wipe resets the whole phone. It is not the company\'s phone.'],
    ],
    note: 'The company controls its own area, and not the rest of the phone. For a lost <b>company</b> phone, a full wipe would be right.' },
  { id: '41b-linux', tab: 'Web server', name: 'WEB-01, Linux', q: 'WEB-01 runs the online shop on Linux and is open to the internet. Harden it, and keep the shop running.',
    f: [
      ['se', 'SELinux', [['dis', 'Disabled'], ['per', 'Permissive'], ['enf', 'Enforcing']], 'per'],
      ['ssh', 'Sign-in over SSH', [['root', 'As root, with password'], ['key', 'Own account, with key'], ['none', 'Turned off']], 'root'],
      ['tel', 'Telnet service', [['on', 'Running'], ['off', 'Disabled']], 'on'],
      ['perm', 'Rights on the web files', [['777', 'Everybody may write'], ['755', 'Only the owner may write']], '777'],
      ['mon', 'Logs', [['loc', 'Only on the server'], ['cen', 'Also sent to the log system']], 'loc'],
    ],
    want: { se: 'enf', ssh: 'key', tel: 'off', perm: '755', mon: 'cen' },
    t: [
      ['risk', 'A hacked web service tries to read files in /home', s => s.se === 'enf', 'The attempt succeeds. Permissive only writes it into the log, and Disabled not even that.'],
      ['risk', 'Somebody guesses the password of root', s => s.ssh !== 'root', 'Every server has an account named root, so only the password is left to guess.'],
      ['risk', 'Somebody records a Telnet sign-in', s => s.tel === 'off', 'Telnet sends the password in plain text. SSH does the same job, encrypted.'],
      ['risk', 'Another program changes the start page', s => s.perm === '755', 'Every account on the server may write the web files.'],
      ['risk', 'The attacker deletes the logs', s => s.mon === 'cen', 'The only copy is gone. A central copy is out of reach.'],
      ['work', 'Nora signs in to update the shop', s => s.ssh !== 'none', 'Nobody can sign in, so the shop gets no more updates. That makes it less safe, not safer.'],
    ],
    note: 'SELinux is the second wall: even a hacked web service reaches only files with the right label. The other settings keep attackers from getting that far.' },
];

// d: { title, end }
export function harden(el, d) {
  const done = id => store.get().labs['harden:' + id];
  let cur = Math.max(0, DEVICES.findIndex(t => !done(t.id))), s = {}, shown = false;
  el.innerHTML = `<div class="fig l41b"><div class="bar"><b>${esc(d.title)}</b><span class="hintx" data-o="name"></span></div>
<div class="kq-task"><div class="kq-nav" role="tablist" aria-label="Devices">${DEVICES.map((t, i) => `<button role="tab" data-i="${i}">${i + 1}<span>${t.tab}</span></button>`).join('')}</div><div class="dstk kq-q">${DEVICES.map((t, i) => `<div data-q="${i}"><p>${t.q}</p></div>`).join('')}</div></div>
<h4>Settings</h4><div class="l41b-f" data-noacr></div>
<h4>What happens to the device</h4><div class="l41b-t" aria-live="polite"></div>
<div class="kq-bar"><button class="btn pri" data-a="check">Check</button><button class="btn" data-a="show">Show answer</button><button class="btn" data-a="reset">Start over</button></div><div class="kq-msg" role="status"></div>${d.end ? `<div class="cap">${d.end}</div>` : ''}</div>`;
  const msg = el.querySelector('.kq-msg'), say = (k, h, t) => { msg.className = `kq-msg ${k}`; msg.innerHTML = `<b>${esc(h)}</b><span>${t}</span>`; };
  const idle = () => say('', 'Not checked yet', 'Read what will happen to the device, choose the settings, then check.');
  function tests() {
    const c = DEVICES[cur];
    el.querySelector('.l41b-t').innerHTML = c.t.map(([k, l, ok]) => { const good = ok(s); return `<div class="${shown ? (good ? 'ok' : 'bad') : ''}"><i class="${k}">${k === 'risk' ? 'Attack' : 'Work'}</i><span>${esc(l)}</span><b>${!shown ? 'Not tested' : k === 'risk' ? (good ? 'Fails' : 'Succeeds') : good ? 'Works' : 'Broken'}</b></div>`; }).join('');
  }
  function draw() {
    const c = DEVICES[cur];
    el.querySelector('[data-o=name]').textContent = c.name;
    el.querySelectorAll('.kq-nav button').forEach((b, i) => { b.classList.toggle('on', i === cur); b.classList.toggle('done', !!done(DEVICES[i].id)); b.setAttribute('aria-selected', i === cur); });
    el.querySelectorAll('[data-q]').forEach((x, i) => { x.classList.toggle('on', i === cur); x.setAttribute('aria-hidden', i !== cur); });
    el.querySelector('.l41b-f').innerHTML = c.f.map(([k, l, o]) => `<div><b id="l41b-${k}">${esc(l)}</b><div role="radiogroup" aria-labelledby="l41b-${k}">${o.map(([v, t]) => `<button role="radio" data-k="${k}" data-v="${v}">${esc(t)}</button>`).join('')}</div></div>`).join('');
    el.querySelectorAll('[data-k]').forEach(b => { b.onclick = () => { s[b.dataset.k] = b.dataset.v; shown = false; mark(); tests(); idle(); }; });
    mark(); tests();
  }
  const mark = () => el.querySelectorAll('[data-k]').forEach(b => { const on = s[b.dataset.k] === b.dataset.v; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
  function go(i) { cur = i; s = Object.fromEntries(DEVICES[i].f.map(f => [f[0], f[3]])); shown = false; draw(); idle(); }
  el.querySelectorAll('.kq-nav button').forEach((b, i) => { b.onclick = () => go(i); });
  el.querySelector('[data-a=check]').onclick = () => {
    const c = DEVICES[cur], bad = c.t.filter(t => !t[2](s)); shown = true;
    if (!bad.length && !done(c.id)) { store.set(x => { x.labs['harden:' + c.id] = Date.now(); }); el.querySelectorAll('.kq-nav button')[cur].classList.add('done'); }
    tests();
    if (bad.length) return say('bad', `${c.t.length - bad.length} of ${c.t.length} go well`, `<b>${esc(bad[0][1])}:</b> ${bad[0][3]}`);
    say('ok', 'Right', c.note);
  };
  el.querySelector('[data-a=show]').onclick = () => { s = { ...DEVICES[cur].want }; shown = false; mark(); tests(); say('tip', 'One way to do it', 'Compare each setting with the list below it, then check.'); };
  el.querySelector('[data-a=reset]').onclick = () => go(cur);
  go(cur);
}

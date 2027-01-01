// Lesson 4.2a: six people whose Teams does not work. The reader runs tests one at a time, then names the cause and the next step.
// A right guess without the test that proves it is not accepted.
const TESTS = [['web', 'Try the other client, web or desktop'], ['near', 'Ask people nearby'], ['msg', 'Read the exact message'], ['ver', 'Check the version'], ['health', 'Look at Teams client health'], ['log', 'Look at the Entra sign-in log']];
const CAUSE = [['path', 'The way to the updates is blocked'], ['cache', 'Old data in the local cache'], ['ca', 'A Conditional Access policy'], ['av', 'Security software disturbs Teams'], ['cookie', 'The browser blocks cookies'], ['gpo', 'Users may not install packages'], ['pw', 'An expired password'], ['ms', 'An outage at Microsoft']];
const STEP = [['net', 'Open the network path for updates'], ['clear', 'Collect logs, quit Teams, empty its cache folder'], ['dev', 'Use a managed device, or ask who owns the rule'], ['ex', 'Exclude Teams and WebView2 from scanning'], ['allow', 'Allow cookies for the Microsoft domains'], ['boot', 'Install for all users with the bootstrapper'], ['re', 'Reinstall Teams'], ['reset', 'Reset the password']];
const CASES = [
  { t: 'Ben', q: 'Ben in shop 12: "Teams shows a page about an old version and does <b>not let me in</b>."', a: ['path', 'net'], need: 'health',
    f: { web: 'Teams on the web works.', near: 'All 14 PCs in shop 12 show the same page. Other shops are fine.', msg: '"Update now, contact your admin, or continue on the web."', ver: 'Four months old. The other shops have this month\'s version.', health: 'Update failures on 14 devices: Timed out, 0x80072EE2.', log: 'All sign-ins succeed.' },
    why: { cause: 'One site is affected, and its updates time out. What do these PCs share?', step: 'The new version cannot reach these PCs. Would the next one?', need: 'You know that the version is old. Which test shows why the updates fail?' }, ok: 'One shop and a timeout point to its proxy or firewall. A new installation would be old again after three months.' },
  { t: 'Omar', q: 'Omar: "I still see <b>old profile pictures</b> of three people. Everything else works."', a: ['cache', 'clear'], need: 'web',
    f: { web: 'On the web, Omar sees the new pictures.', near: 'His colleagues see the new pictures.', msg: 'There is no message.', ver: 'The newest version.', health: 'No crashes and no failures on his PC.', log: 'All sign-ins succeed.' },
    why: { cause: 'The service has the right pictures. Where are the old ones kept?', step: 'Which step removes only the stored copies?', need: 'Is the old picture on his PC, or at Microsoft? One test tells you.' }, ok: 'Pictures are one of the few things that live in the cache. The logs lie in the same folder, so save them first.' },
  { t: 'Hugo', q: 'Hugo works from home on his own laptop: "Teams does not sign me in. It says <b>0xCAA20004</b>."', a: ['ca', 'dev'], need: 'log',
    f: { web: 'The web says: "You can\'t access this right now."', near: 'Ines works from home too, on a company PC. She gets in.', msg: 'Code 0xCAA20004.', ver: 'The newest version.', health: 'Nothing. His laptop is not listed.', log: 'Failure 53003. Conditional Access: Require managed device, failure.' },
    why: { cause: 'The password was accepted, and then something said no. What says no after the password?', step: 'The rule works as planned. What can Hugo do without breaking it?', need: 'The code gives you a direction. Which place names the policy?' }, ok: 'The log has the name of the rule. Deleting the cache or changing the password would not touch it.' },
  { t: 'Kira', q: 'Kira: "Since Tuesday, Teams <b>closes by itself</b>, several times a day."', a: ['av', 'ex'], need: 'health',
    f: { web: 'Teams on the web is stable.', near: 'Several people in the support center have it, on different PCs.', msg: 'The window just disappears, without a message.', ver: 'The newest version. The PCs without crashes have it too.', health: 'Crashes on 58 devices, up from 2. All of them got new antivirus software on Tuesday.', log: 'All sign-ins succeed.' },
    why: { cause: 'The version is the same on good and bad PCs. What is different on the 58?', step: 'What does Microsoft advise first for any crash?', need: 'You need the bigger picture: how many devices, and what do they share?' }, ok: 'For crashes, first exclude Teams and WebView2 in antivirus and data loss prevention tools. Then look at the crash itself.' },
  { t: 'Farid', q: 'Farid uses Teams in the browser: "I sign in, and it <b>asks me to sign in again</b>, forever."', a: ['cookie', 'allow'], need: 'web',
    f: { web: 'The desktop app signs in at once.', near: 'His colleagues use Teams in their browsers without trouble.', msg: 'No code. The sign-in page comes back.', ver: 'The newest Edge.', health: 'Nothing. The page covers desktop apps only.', log: 'Every sign-in succeeds, about one a second.' },
    why: { cause: 'Entra lets him in each time, but the browser forgets it. What does a browser use to remember?', step: 'What must the browser be allowed to keep?', need: 'Is it his account, or this browser? One test tells you.' }, ok: 'The account is fine, because the desktop app works. The browser may not store the proof of the sign-in.' },
  { t: 'Carla', q: 'Carla has a new PC and no admin rights: "I <b>cannot install</b> Teams."', a: ['gpo', 'boot'], need: 'msg',
    f: { web: 'Teams on the web works.', near: 'Everybody with a new PC has it. Dan could install it with an administrator account.', msg: '"Due to org policy, you can\'t install the new Teams."', ver: 'Not installed.', health: 'Nothing. There is no app yet.', log: 'All sign-ins succeed.' },
    why: { cause: 'Who can install, and who cannot?', step: 'Which way needs no rights from the user?', need: 'You cannot know the reason before you have read what Windows says.' }, ok: 'An administrator, or Intune, installs it once for everybody. Making users local administrators would open much more than Teams.' },
];
export function helpdesk(el) {
  let cur = 0, s;
  const done = new Set(), seg = (k, h, o) => `<div class="mon-s"><h4>${h}</h4><div role="radiogroup" aria-label="${h}">${o.map(([v, t]) => `<button role="radio" data-k="${k}" data-v="${v}">${t}</button>`).join('')}</div></div>`;
  el.innerHTML = `<div class="fig mon l42a" data-noacr><div class="bar"><b>Solve sign-in and app problems</b><span class="hintx">Test first, then decide</span></div>
<div class="kq-task"><div class="kq-nav" role="tablist" aria-label="Cases">${CASES.map((c, i) => `<button role="tab" data-i="${i}">${i + 1}<span>${c.t}</span></button>`).join('')}</div><div class="dstk kq-q">${CASES.map((c, i) => `<div data-q="${i}"><p>${c.q}</p></div>`).join('')}</div></div>
<div class="mon-s"><h4>1. Test</h4><ul class="l42a-t">${TESTS.map(([k, t]) => `<li><button data-t="${k}" aria-pressed="false">${t}</button><div class="dstk"><p data-f="" class="on">Not tested</p>${CASES.map((c, i) => `<p data-f="${i}">${c.f[k]}</p>`).join('')}</div></li>`).join('')}</ul></div>
${seg('cause', '2. What is the cause?', CAUSE)}${seg('step', '3. What do you do?', STEP)}
<div class="kq-bar"><button class="btn pri" data-a="check">Check</button><button class="btn" data-a="show">Show answer</button><button class="btn" data-a="reset">Start over</button></div><div class="kq-msg" role="status"></div>
<div class="cap">Before each test, say what you expect from it. A good test splits the possible causes into two halves.</div></div>`;
  const msg = el.querySelector('.kq-msg'), say = (k, h, t) => { msg.className = `kq-msg ${k}`; msg.innerHTML = `<b>${h}</b><span>${t}</span>`; };
  const idle = () => say('', 'Not checked yet', 'Run as few tests as you can, but enough to be sure.');
  function draw() {
    el.querySelectorAll('[data-i]').forEach((b, i) => { b.classList.toggle('on', i === cur); b.classList.toggle('done', done.has(i)); b.setAttribute('aria-selected', i === cur); });
    el.querySelectorAll('[data-q]').forEach((q, i) => q.classList.toggle('on', i === cur));
    el.querySelectorAll('[data-t]').forEach(b => { const on = s.ran.has(b.dataset.t); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.nextElementSibling.querySelectorAll('[data-f]').forEach(p => p.classList.toggle('on', p.dataset.f === (on ? String(cur) : ''))); });
    el.querySelectorAll('[data-k]').forEach(b => { const on = s[b.dataset.k] === b.dataset.v; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
  }
  const go = i => { cur = i; s = { ran: new Set() }; draw(); idle(); };
  el.querySelectorAll('[data-i]').forEach((b, i) => { b.onclick = () => go(i); });
  el.querySelectorAll('[data-t]').forEach(b => { b.onclick = () => { s.ran.add(b.dataset.t); draw(); idle(); }; });
  el.querySelectorAll('[data-k]').forEach(b => { b.onclick = () => { s[b.dataset.k] = b.dataset.v; draw(); idle(); }; });
  el.querySelector('[data-a=check]').onclick = () => {
    const c = CASES[cur], [cause, step] = c.a;
    if (!s.ran.size) return say('bad', 'No test yet', 'So far you only have the words of the user. Test something.');
    if (s.cause !== cause) return say('bad', 'Not the cause', c.why.cause);
    if (!s.ran.has(c.need)) return say('bad', 'Can you prove it?', c.why.need);
    if (s.step !== step) return say('bad', 'Right cause, wrong step', c.why.step);
    done.add(cur); draw(); say('ok', `Right, with ${s.ran.size} test${s.ran.size > 1 ? 's' : ''}`, c.ok);
  };
  el.querySelector('[data-a=show]').onclick = () => { const c = CASES[cur]; s = { ran: new Set(TESTS.map(t => t[0])), cause: c.a[0], step: c.a[1] }; draw(); say('tip', 'The answer', 'Read the six results and find the one that proves it. Then check.'); };
  el.querySelector('[data-a=reset]').onclick = () => go(cur);
  go(0);
}

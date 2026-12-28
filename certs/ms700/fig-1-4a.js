// Lesson 1.4a: external access between two companies, decided by both sides, and the sharing levels of SharePoint and OneDrive.
// board() and outways() are used by 1.4b and 1.4c too.

/* ---------- a figure with goals: the reader changes the settings, then checks ---------- */
// d: { cls, title, hint, idle, cap, html, goals: [{ t, q, s: start, a: what the answer changes, test: state => what is wrong or '', ok }], draw(state, root, checked) }.
// A button with data-set="path=value" sets that value, and data-tog="path=value" adds it to or takes it from a list.
export function board(el, d) {
  let cur = 0, s; const done = new Set();
  el.innerHTML = `<div class="fig l14 ${d.cls}"><div class="bar"><b>${d.title}</b><span class="hintx">${d.hint}</span></div>
<div class="kq-task"><div class="kq-nav" role="tablist" aria-label="Goals">${d.goals.map((g, i) => `<button role="tab" data-i="${i}">${i + 1}<span>${g.t}</span></button>`).join('')}</div><div class="dstk kq-q">${d.goals.map((g, i) => `<div data-q="${i}"><p>${g.q}</p></div>`).join('')}</div></div>
<div data-body>${d.html}</div>
<div class="kq-bar"><button class="btn pri" data-a="check">Check</button><button class="btn" data-a="show">Show answer</button><button class="btn" data-a="reset">Start over</button></div><div class="kq-msg" role="status"></div><div class="cap">${d.cap}</div></div>`;
  const msg = el.querySelector('.kq-msg'), body = el.querySelector('[data-body]'), say = (k, h, t) => { msg.className = `kq-msg ${k}`; msg.innerHTML = `<b>${h}</b><span>${t}</span>`; };
  const at = path => { const p = path.split('.'), k = p.pop(); return [p.reduce((o, x) => o[x], s), k]; };
  const idle = () => say('', 'Not checked yet', d.idle);
  function draw(checked) {
    el.querySelectorAll('[data-i]').forEach((b, i) => { b.classList.toggle('on', i === cur); b.classList.toggle('done', done.has(i)); b.setAttribute('aria-selected', i === cur); });
    el.querySelectorAll('[data-q]').forEach((q, i) => { q.classList.toggle('on', i === cur); q.setAttribute('aria-hidden', i !== cur); });
    d.draw(s, body, checked);
    body.querySelectorAll('[data-set],[data-tog]').forEach(b => { const [path, v] = (b.dataset.set || b.dataset.tog).split('='), [o, k] = at(path), on = b.dataset.tog ? o[k].includes(v) : String(o[k]) === v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  }
  body.onclick = e => {
    const b = e.target.closest('[data-set],[data-tog]'); if (!b || b.disabled) return;
    const [path, v] = (b.dataset.set || b.dataset.tog).split('='), [o, k] = at(path);
    if (b.dataset.tog) o[k] = o[k].includes(v) ? o[k].filter(x => x !== v) : [...o[k], v]; else o[k] = v === 'true' ? true : v === 'false' ? false : /^\d+$/.test(v) ? +v : v;
    draw(); idle(); body.querySelector(`[data-${b.dataset.tog ? 'tog' : 'set'}="${path}=${v}"]`)?.focus({ preventScroll: true });
  };
  const go = i => { cur = i; s = structuredClone(d.goals[i].s); draw(); idle(); };
  el.querySelectorAll('[data-i]').forEach((b, i) => { b.onclick = () => go(i); });
  el.querySelector('[data-a=check]').onclick = () => { const g = d.goals[cur], bad = g.test(s); if (!bad) done.add(cur); draw(true); say(bad ? 'bad' : 'ok', bad ? 'Not yet' : 'Right', bad || g.ok); };
  el.querySelector('[data-a=show]').onclick = () => { s = structuredClone(d.goals[cur].s); for (const [p, v] of Object.entries(d.goals[cur].a)) { const [o, k] = at(p); o[k] = structuredClone(v); } draw(); say('tip', 'One answer', 'Compare it with the start, then check it.'); };
  el.querySelector('[data-a=reset]').onclick = () => go(cur);
  go(0);
}
export const seg = (path, opts, label) => `<div class="seg" role="group" aria-label="${label}">${opts.map(([v, t]) => `<button data-set="${path}=${v}">${t}</button>`).join('')}</div>`;

/* ---------- the three ways to work with outsiders, one for each lesson ---------- */
const WAYS = [
  ['Talk', 'External access', 'Like a <b>phone call</b>. Pat stays at Fabrikam, and you talk.', 'No account with you', 'Chat, calls, meetings', '1.4a'],
  ['Let in', 'Guest access', 'Like a <b>visitor badge</b>. Pat walks around in your building.', 'A guest account with you', 'Whole teams, with files', '1.4b'],
  ['Share a room', 'Shared channel', 'Like a <b>room with two doors</b>. Pat enters from the Fabrikam side.', 'No account with you', 'One channel, with its files', '1.4c'],
];
export const outways = at => el => {
  el.innerHTML = `<div class="fig l14-w"><div class="bar"><b>Three ways to work with outsiders</b><span class="hintx">From talking to sharing</span></div><ol>${WAYS.map(([v, n, t, acc, get, l], i) => `<li class="${i === at ? 'on' : ''}"><small>Lesson ${l}${i === at ? ', this one' : ''}</small><h4>${v}: ${n.toLowerCase()}</h4><p>${t}</p><dl><dt>Account</dt><dd>${acc}</dd><dt>Reaches</dt><dd>${get}</dd></dl></li>`).join('')}</ol></div>`;
};

/* ---------- 1.4a: will the chat get through? ---------- */
const ORG = [['all', 'Allow all'], ['allow', 'Allow only'], ['block', 'Block only']], POL = [['org', 'Use organization settings'], ['all', 'Allow all'], ['allow', 'Allow only'], ['block', 'Block only'], ['none', 'Block all']];
const CO = { c: ['Contoso', 'contoso.com', 'Mona', ['fabrikam.com', 'litware.com']], f: ['Fabrikam', 'fabrikam.com', 'Pat', ['contoso.com', 'litware.com']] };
const byList = (mode, list, dom) => mode === 'all' || (mode === 'allow' ? list.includes(dom) : mode === 'block' ? !list.includes(dom) : false);
// One side's decision for one person and one outside domain: [allowed, the setting that decided].
export function side(co, dom, own) {
  if (!co.on) return [false, 'The switch for the organization is off'];
  if (own && co.pm !== 'org') return [byList(co.pm, co.pl, dom), `${own}'s own policy decides`];
  return [byList(co.mode, co.list, dom), 'The organization settings decide'];
}
const OPEN = [true, 'Litware allows everybody'];
export const chats = s => ({ mp: [side(s.c, 'fabrikam.com', 'Mona'), side(s.f, 'contoso.com', 'Pat')], bp: [side(s.c, 'fabrikam.com'), side(s.f, 'contoso.com', 'Pat')], ml: [side(s.c, 'litware.com', 'Mona'), OPEN], bl: [side(s.c, 'litware.com'), OPEN] });
const NAMES = { mp: ['Mona', 'Pat', 'Fabrikam'], bp: ['Ben', 'Pat', 'Fabrikam'], ml: ['Mona', 'Lena', 'Litware'], bl: ['Ben', 'Lena', 'Litware'] };
const want = (s, w) => { const c = chats(s); for (const [k, yes] of Object.entries(w)) { const ok = c[k].every(x => x[0]), [a, b, co] = NAMES[k]; if (yes && !ok) { const i = c[k].findIndex(x => !x[0]); return `${a} and ${b} still cannot chat. Look at the ${i ? co : 'Contoso'} side: ${c[k][i][1].toLowerCase()}.`; } if (!yes && ok) return `${a} can reach ${b}, and should not. Which setting lets ${a} out?`; } return ''; };
const C = (x = {}) => ({ on: true, mode: 'all', list: [], pm: 'org', pl: [], ...x }), same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const G = [
  { t: 'One side is open', q: 'Contoso allows everybody, yet nobody at Contoso can reach Pat. <b>Make both chats with Pat work.</b> Fabrikam wants to keep a list of its partners.', s: { c: C(), f: C({ mode: 'allow', list: ['litware.com'] }) }, a: { 'f.list': ['litware.com', 'contoso.com'] } },
  { t: 'Only one partner', q: 'Mona sees figures that nobody may leak. <b>She may chat with Fabrikam and no other company.</b> Everybody else at Contoso keeps talking to all partners.', s: { c: C(), f: C() }, a: { 'c.pm': 'allow', 'c.pl': ['fabrikam.com'] } },
  { t: 'Nobody but Mona', q: 'Only Mona may talk to outsiders, and only to Fabrikam. A colleague switched external access off and gave Mona a policy. <b>Now Mona cannot chat either. Repair it.</b>', s: { c: C({ on: false, pm: 'allow', pl: ['fabrikam.com'] }), f: C() }, a: { 'c.on': true, 'c.mode': 'allow', 'c.list': [] } },
  { t: 'Only Pat is silent', q: 'Contoso and Fabrikam have each other on their lists. All of Fabrikam answers, except Pat. <b>Find the setting and repair it.</b>', s: { c: C({ mode: 'allow', list: ['fabrikam.com', 'litware.com'] }), f: C({ mode: 'allow', list: ['contoso.com'], pm: 'none' }) }, a: { 'f.pm': 'org' } },
];
const T = [
  s => (!same(s.c, G[0].s.c) ? 'Contoso already allows everybody. Whose list does not know Contoso?' : want(s, { mp: 1, bp: 1 }) || (s.f.mode !== 'allow' || !s.f.list.includes('litware.com') ? 'It works, but Fabrikam wanted to keep its list, with Litware on it.' : '')),
  s => want(s, { mp: 1, ml: 0, bp: 1, bl: 1 }) || (!same(s.f, G[1].s.f) ? 'Fabrikam was fine. Put it back.' : ''),
  s => want(s, { mp: 1, ml: 0, bp: 0, bl: 0 }) || (!same(s.f, G[2].s.f) ? 'Fabrikam was fine. Put it back.' : ''),
  s => (!same(s.c, G[3].s.c) ? 'Contoso reaches all others at Fabrikam, so its side is fine. Put it back.' : want(s, { mp: 1, bp: 1 }) || (s.f.mode !== 'allow' || !same(s.f.list, ['contoso.com']) ? 'The organization settings of Fabrikam were fine. Put them back.' : '')),
];
const OK = ['Both companies must allow each other. You cannot repair this alone: call the other administrator.', 'A custom policy replaces the organization settings for that person, in both directions.', 'The switch is a ceiling: off means off for everybody. An empty allow list is not. It blocks everybody without a policy of their own.', 'Each side checks its organization <b>and</b> its person. If one person is affected, look at that person\'s policy.'];
G.forEach((g, i) => { g.test = T[i]; g.ok = OK[i]; });
const panel = k => { const [n, , p, doms] = CO[k], chips = path => `<div class="l14a-d">${doms.map(x => `<button data-tog="${path}=${x}">${x}</button>`).join('')}</div>`; return `<div class="l14a-co" data-co="${k}"><h4>${n}</h4><b>External access for the organization</b>${seg(`${k}.on`, [['true', 'On'], ['false', 'Off']], `${n}: external access`)}<b>Domains for the organization</b>${seg(`${k}.mode`, ORG, `${n}: domains`)}${chips(`${k}.list`)}<b>${p}'s external access policy</b>${seg(`${k}.pm`, POL, `${p}: policy`)}${chips(`${k}.pl`)}</div>`; };
export function fedsim(el) {
  board(el, { cls: 'l14a', title: 'Will the chat get through?', hint: 'You run both companies', idle: 'Change the settings, and watch the four chats. Then check.', goals: G,
    cap: 'Ben has no policy of his own, so the organization settings count for him. Lena works at Litware, which allows everybody.',
    html: `<div class="l14a-in">${panel('c')}${panel('f')}</div><div class="l14a-r"></div>`,
    draw(s, root) {
      for (const k of ['c', 'f']) { const co = s[k], box = root.querySelector(`[data-co=${k}]`); box.querySelectorAll('[data-tog]').forEach(b => { const pol = b.dataset.tog.startsWith(`${k}.pl`), m = pol ? co.pm : co.mode; b.disabled = !['allow', 'block'].includes(m); }); }
      root.querySelector('.l14a-r').innerHTML = Object.entries(chats(s)).map(([k, two]) => { const [a, b, co] = NAMES[k], ok = two.every(x => x[0]); return `<div class="${ok ? 'ok' : 'bad'}"><h4>${a} and ${b}<span>${ok ? 'Gets through' : 'Blocked'}</span></h4><ul>${two.map(([yes, why], i) => `<li class="${yes ? 'ok' : 'bad'}"><b>${i ? co : 'Contoso'} ${yes ? 'allows it' : 'blocks it'}</b>${why}</li>`).join('')}</ul></div>`; }).join('');
    } });
}

/* ---------- 1.4a: who opens the file? ---------- */
// Levels from open to closed. A site and OneDrive are never more open than SharePoint for the organization.
export const LEVEL = ['Anyone', 'New and existing guests', 'Existing guests', 'Only people in your organization'];
const WHO = [['Somebody with a forwarded link', 'does not sign in', 0], ['Nadia at Fabrikam', 'never invited before', 1], ['Pat at Fabrikam', 'already a guest at Contoso', 2], ['Ana at Contoso', 'a colleague with access', 3]];
export function spshare(el) {
  const s = { org: 0, od: 0, site: 1 }, row = (k, h, t) => `<div><div><b>${h}</b><small>${t}</small></div>${seg(k, LEVEL.map((l, i) => [i, l]), h)}</div>`;
  el.innerHTML = `<div class="fig l14 l14a-s"><div class="bar"><b>Who can open the file?</b><span class="hintx">Move the three settings</span></div><div class="l14a-l">${row('org', 'SharePoint, the whole organization', 'The upper limit for the other two')}${row('site', 'The site of one team', 'Files in its channels')}${row('od', 'OneDrive, the whole organization', 'Files in chats')}</div><div class="l14a-t"><table class="t"><thead><tr><th>Person</th><th>File in the team</th><th>File in OneDrive</th></tr></thead><tbody></tbody></table></div><div class="cap dstk"><div>Nothing is held back. The site and OneDrive use their own setting.</div><div>The organization is now stricter than the site or OneDrive was. The options above the limit are not available, and the stricter level counts.</div></div></div>`;
  const draw = () => {
    const eff = { org: s.org, od: Math.max(s.org, s.od), site: Math.max(s.org, s.site) }, cell = (l, n) => (l <= n ? '<b class="y">Opens</b>' : '<b class="n">Blocked</b>');
    el.querySelectorAll('[data-set]').forEach(b => { const [k, v] = b.dataset.set.split('='), on = eff[k] === +v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.disabled = k !== 'org' && +v < s.org; });
    el.querySelector('tbody').innerHTML = WHO.map(([n, t, l]) => `<tr><td>${n}<small>${t}</small></td><td>${cell(eff.site, l)}</td><td>${cell(eff.od, l)}</td></tr>`).join('');
    const held = eff.od !== s.od || eff.site !== s.site; el.querySelectorAll('.cap>div').forEach((x, i) => x.classList.toggle('on', !!i === held));
  };
  el.querySelectorAll('[data-set]').forEach(b => { b.onclick = () => { const [k, v] = b.dataset.set.split('='); s[k] = +v; draw(); }; });
  draw();
}

// The crypto bench of lesson 1.3a. It uses the browser's own cryptography (Web Crypto), so every hash, key and signature is real.
import { store } from '../../js/store.js';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const S = globalThis.crypto?.subtle, enc = s => new TextEncoder().encode(s);
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const sha = async s => hex(await S.digest('SHA-256', enc(s)));
const MSG = 'Pay $500 to Parcels Inc', SECRET = 'Door code: 4471', ORDER = 'Pay $500 to Parcels Inc', FORGED = 'Pay $9,500 to Parcels Inc';
const KEYS = [['', 'Choose a key'], ['danaPub', "Dana's public key"], ['danaPriv', "Dana's private key"], ['omarPub', "Omar's public key"], ['omarPriv', "Omar's private key"]];
const oneChange = (a, b) => a.length === b.length && [...a].filter((c, i) => c !== b[i]).length === 1;

const TASKS = [
  { id: '13a-hash', t: 'Fingerprint', q: 'Change <b>exactly one character</b> of the message. How much of the hash changes?', show: s => { s.text = 'Pay $900 to Parcels Inc'; },
    ok: s => oneChange(MSG, s.text), note: s => `${s.diff} of 64 characters are different, although you changed only one. A hash does not show <b>how much</b> has changed, only <b>that</b> something has.`,
    why: s => (s.text === MSG ? 'The message is still the original, so the hash is the same. The same input always gives the same hash.' : 'You changed more than one character. The hash is still 64 characters long, whatever you type. Go back and change just one.') },
  { id: '13a-salt', t: 'Salt', q: 'Dana and Omar chose the <b>same password</b>. Make their stored hashes different, without changing a password.', show: s => { s.a = s.b = 'Winter2026!'; s.salt = true; },
    ok: s => s.a === s.b && s.a && s.salt, note: () => 'Each user gets their own random salt, and it is hashed together with the password. A thief can no longer see who shares a password, and a ready-made list of hashes is useless.',
    why: s => (s.a !== s.b ? 'Now the passwords differ. But you can\'t choose passwords for your users. What can the <b>system</b> add?' : s.a ? 'The two hashes are the same, so a thief sees at once that these two share a password. What could you add to each password?' : 'The passwords are empty.') },
  { id: '13a-lock', t: 'Encrypt', q: 'Dana sends Omar a door code. <b>Only Omar</b> may read it. Which key locks it, and which one opens it?', show: s => { s.lock = 'omarPub'; s.open = 'omarPriv'; },
    ok: s => s.lock === 'omarPub' && s.open === 'omarPriv', note: () => 'Anybody can lock with Omar\'s public key. Only Omar\'s private key opens it, and it never leaves Omar.',
    why: s => (!s.lock || !s.open ? 'Choose both keys first.' : s.lock === 'danaPriv' ? 'What Dana\'s private key locks, Dana\'s <b>public</b> key opens, and everybody has that one. That is no secret.' : s.lock === 'omarPriv' ? 'Dana does not have Omar\'s private key. If Dana did, it would not be private.' : s.lock === 'danaPub' ? 'Only Dana\'s private key opens this, so Omar can\'t read it. Whose key pair should you use?' : 'That lock is right. But only the <b>other half</b> of the same pair opens it.') },
  { id: '13a-sign', t: 'Sign', q: 'Dana sends a payment order. Omar must be sure that it is <b>from Dana</b> and <b>unchanged</b>. Which keys?', show: s => { s.sign = 'danaPriv'; s.check = 'danaPub'; s.tamper = false; },
    ok: s => s.sign === 'danaPriv' && s.check === 'danaPub', note: s => (s.tamper ? 'The keys are right, and the check fails, because somebody changed the amount on the way. This is what a signature is for.' : 'Only Dana can sign with Dana\'s private key, and everybody can check it. Now let somebody change the amount, and look at the result.'),
    why: s => (!s.sign || !s.check ? 'Choose both keys first.' : /Pub/.test(s.sign) ? 'Everybody has a public key, so everybody could have made this signature. It proves nothing.' : s.sign === 'omarPriv' ? 'Then the order is signed by Omar. It must prove that it came from <b>Dana</b>.' : 'The signature is right. Omar checks it with the <b>other half</b> of the pair that made it, and Omar can only have the public half.') },
];

export function bench(el, d) {
  const done = id => store.get().labs['bench:' + id], fresh = () => ({ text: MSG, a: 'Winter2026!', b: 'Winter2026!', salt: false, lock: '', open: '', sign: '', check: '', tamper: false, diff: 0 });
  let cur = Math.max(0, TASKS.findIndex(t => !done(t.id))), s = fresh(), K = null, salts = [], turn = 0;
  const sel = (k, l) => `<label>${l}<select data-k="${k}">${KEYS.map(([v, t]) => `<option value="${v}">${esc(t)}</option>`).join('')}</select></label>`;
  el.innerHTML = `<div class="fig l13a"><div class="bar"><b>${esc(d.title)}</b><span class="hintx">Real cryptography, in your browser</span></div>
<div class="kq-task"><div class="kq-nav" role="tablist" aria-label="Tasks">${TASKS.map((t, i) => `<button role="tab" data-i="${i}">${i + 1}<span>${t.t}</span></button>`).join('')}</div><div class="dstk kq-q">${TASKS.map((t, i) => `<div data-q="${i}"><p>${t.q}</p></div>`).join('')}</div></div>
<div class="dstk l13a-p">
<div data-p="0"><label>Message<input data-k="text" maxlength="60" autocomplete="off" spellcheck="false"></label><div class="l13a-l">SHA-256 of the original<div class="l13a-x fix" data-o="h0"></div></div><div class="l13a-l">SHA-256 of your message<div class="l13a-x fix" data-o="h1"></div></div></div>
<div data-p="1"><div class="two"><label>Dana's password<input data-k="a" maxlength="40" autocomplete="off" spellcheck="false"></label><label>Omar's password<input data-k="b" maxlength="40" autocomplete="off" spellcheck="false"></label></div><label class="tick"><input type="checkbox" data-k="salt">Add a random salt to each password before hashing</label><div class="l13a-l">What the system stores for Dana<div class="l13a-x fix" data-o="s0"></div></div><div class="l13a-l">What the system stores for Omar<div class="l13a-x fix" data-o="s1"></div></div></div>
<div data-p="2"><div class="two">${sel('lock', 'Dana locks the message with')}${sel('open', 'Omar opens it with')}</div><div class="l13a-l">What travels over the network<div class="l13a-x fix" data-o="c0"></div></div><div class="l13a-l">What Omar sees<div class="l13a-x" data-o="c1"></div></div></div>
<div data-p="3"><div class="two">${sel('sign', 'Dana signs with')}${sel('check', 'Omar checks with')}</div><label class="tick"><input type="checkbox" data-k="tamper">Somebody changes the amount on the way</label><div class="l13a-l">What arrives, with its signature<div class="l13a-x fix" data-o="g0"></div></div><div class="l13a-l">Result of the check<div class="l13a-x" data-o="g1"></div></div></div>
</div>
<div class="kq-bar"><button class="btn pri" data-a="check">Check</button><button class="btn" data-a="show">Show answer</button><button class="btn" data-a="reset">Start over</button></div><div class="kq-msg" role="status"></div>${d.end ? `<div class="cap">${d.end}</div>` : ''}</div>`;
  const msg = el.querySelector('.kq-msg'), say = (k, h, t) => { msg.className = `kq-msg ${k}`; msg.innerHTML = `<b>${esc(h)}</b><span>${t}</span>`; };
  const put = (k, h) => { el.querySelector(`[data-o="${k}"]`).innerHTML = h; }, check = el.querySelector('[data-a=check]');
  const idle = () => say('', 'Not checked yet', 'Try it, and watch the results change. Then check.');
  if (!S) { check.disabled = el.querySelector('[data-a=show]').disabled = true; return say('bad', 'Not available here', 'Browsers offer cryptography only on pages opened over HTTPS.'); }

  // Two real key pairs for each person: one to encrypt (RSA-OAEP), one to sign (ECDSA).
  const keys = () => (K ||= (async () => { const rsa = () => S.generateKey({ name: 'RSA-OAEP', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['encrypt', 'decrypt']), ec = () => S.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']); const [dr, or, de, oe] = await Promise.all([rsa(), rsa(), ec(), ec()]); return { dana: { rsa: dr, ec: de }, omar: { rsa: or, ec: oe } }; })());
  const who = k => k.slice(0, 4), priv = k => /Priv/.test(k);

  const WORK = [
    async () => { const a = await sha(MSG), b = await sha(s.text); s.diff = [...b].filter((c, i) => c !== a[i]).length; return () => { put('h0', a); put('h1', [...b].map((c, i) => (c === a[i] ? c : `<mark>${c}</mark>`)).join('')); }; },
    async () => { const one = async (p, i) => (s.salt ? `salt ${salts[i]}<br>hash ${await sha(salts[i] + p)}` : `hash ${await sha(p)}`), a = await one(s.a, 0), b = await one(s.b, 1); return () => { put('s0', a); put('s1', b); }; },
    async () => {
      if (!s.lock) return () => { put('c0', esc(SECRET)); put('c1', 'Choose the keys.'); };
      // A private key can't encrypt in Web Crypto, and what it locked would be open to everybody.
      const k = await keys();
      if (priv(s.lock)) return () => { put('c0', `Locked with a private key. The matching public key opens it, and everybody has that.`); put('c1', s.open === `${who(s.lock)}Pub` ? `${esc(SECRET)} (so can everybody else)` : 'Unreadable.'); };
      const c = await S.encrypt({ name: 'RSA-OAEP' }, k[who(s.lock)].rsa.publicKey, enc(SECRET));
      const p = priv(s.open) ? await S.decrypt({ name: 'RSA-OAEP' }, k[who(s.open)].rsa.privateKey, c).then(x => new TextDecoder().decode(x), () => null) : null;
      return () => { put('c0', `${hex(c).slice(0, 96)}...`); put('c1', !s.open ? 'Choose a key to open it.' : p ? esc(p) : 'Unreadable. This key does not open it.'); };
    },
    async () => {
      const got = s.tamper ? FORGED : ORDER;
      if (!s.sign) return () => { put('g0', `${esc(got)}<br>No signature yet`); put('g1', 'Choose the keys.'); };
      if (!priv(s.sign)) return () => { put('g0', `${esc(got)}<br>No signature: a public key can\'t sign`); put('g1', 'Nothing to check.'); };
      const k = await keys(), alg = { name: 'ECDSA', hash: 'SHA-256' }, g = await S.sign(alg, k[who(s.sign)].ec.privateKey, enc(ORDER));
      const ok = s.check && !priv(s.check) && await S.verify(alg, k[who(s.check)].ec.publicKey, g, enc(got));
      return () => { put('g0', `${esc(got)}<br>signature ${hex(g).slice(0, 64)}...`); put('g1', !s.check ? 'Choose a key to check with.' : ok ? `Valid: signed with ${who(s.sign) === 'dana' ? "Dana's" : "Omar's"} private key, and unchanged.` : 'Not valid. The key does not fit, or the message was changed.'); };
    },
  ];
  // The buttons wait until the results on screen belong to the current input.
  async function work() { const me = ++turn; check.disabled = true; const show = await WORK[cur](); if (me !== turn) return; show(); check.disabled = false; }
  function draw() {
    el.querySelectorAll('.kq-nav button').forEach((b, i) => { b.classList.toggle('on', i === cur); b.classList.toggle('done', !!done(TASKS[i].id)); b.setAttribute('aria-selected', i === cur); });
    el.querySelectorAll('[data-q],[data-p]').forEach(x => { const on = +(x.dataset.q ?? x.dataset.p) === cur; x.classList.toggle('on', on); x.setAttribute('aria-hidden', !on); });
    el.querySelectorAll('[data-k]').forEach(x => { if (x.type === 'checkbox') x.checked = s[x.dataset.k]; else if (x.value !== s[x.dataset.k]) x.value = s[x.dataset.k]; });
    return work();
  }
  function go(i) { cur = i; s = fresh(); salts = [0, 1].map(() => hex(crypto.getRandomValues(new Uint8Array(8)))); draw(); idle(); }
  el.querySelectorAll('[data-k]').forEach(x => { x.oninput = () => { s[x.dataset.k] = x.type === 'checkbox' ? x.checked : x.value; work(); idle(); }; });
  el.querySelectorAll('.kq-nav button').forEach((b, i) => { b.onclick = () => go(i); });
  check.onclick = () => { const t = TASKS[cur]; if (!t.ok(s)) return say('bad', 'Not yet', t.why(s)); if (!done(t.id)) { store.set(x => { x.labs['bench:' + t.id] = Date.now(); }); el.querySelectorAll('.kq-nav button')[cur].classList.add('done'); } say('ok', 'Right', t.note(s)); };
  el.querySelector('[data-a=show]').onclick = () => { TASKS[cur].show(s); draw(); say('tip', 'One way to do it', 'Look at the results, then check them.'); };
  el.querySelector('[data-a=reset]').onclick = () => go(cur);
  go(cur);
}

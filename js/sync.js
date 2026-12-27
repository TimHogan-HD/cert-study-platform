// Progress sync for the public site. A device creates a sync code or enters another device's, and
// every device with that code shares one copy of the progress, kept by api/progress.js. The code is
// the whole sign-in: no account, no email.
import { store } from './store.js';
import { merge, same } from './merge.js';
import { SYNC_API } from './site.js';

const KEY = 'certstudy.sync.v1';
const ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'; // no I, L, O or U, so a code copied by hand survives
const newCode = () => [...crypto.getRandomValues(new Uint8Array(16))].map(n => ALPHABET[n & 31]).join('');
const tidy = s => s.toUpperCase().replace(/[^0-9A-Z]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1');
const pretty = code => code.match(/.{4}/g).join('-');
const copy = x => JSON.parse(JSON.stringify(x));
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } };

// { code, version, base, at }: base is the server's copy at that version, at is when we last agreed.
let link = null, busy = false, again = false, timer = null, problem = '', repaint = () => { };

async function call(method, code, body) {
  const text = body && JSON.stringify(body);
  const res = await fetch(SYNC_API, {
    method, cache: 'no-store', body: text,
    headers: { Authorization: `Bearer ${code}`, ...(text && { 'Content-Type': 'application/json' }) },
    keepalive: !!text && text.length < 30000, // lets a save outlive the page; browsers cap these at 64 KB
  });
  if (![200, 404, 409].includes(res.status)) throw Object.assign(new Error('sync failed'), { status: res.status });
  return { status: res.status, ...(await res.json()) };
}

// Take in the server's copy. Returns whether it changed anything here.
function absorb({ version, data }) {
  const mine = store.all(), next = merge(link.base, mine, data), changed = !same(next, mine);
  link.version = version; link.base = copy(data); // a copy, or later edits would change base too
  store.replace(next);
  return changed;
}

async function sync(pull) {
  clearTimeout(timer);
  if (!link) return;
  if (busy) { again = true; return; }
  busy = true;
  const at = link, before = problem;
  let fresh = false;
  try {
    if (pull) {
      const r = await call('GET', at.code);
      if (link !== at) return;
      if (r.status === 200) fresh = absorb(r);
      else { link.version = 0; link.base = null; } // expired on the server: this device puts it back
    }
    for (let i = 0; i < 5 && !same(store.all(), link.base); i++) {
      const sent = copy(store.all()), r = await call('PUT', at.code, { version: link.version, data: sent });
      if (link !== at) return;
      if (r.status === 200) { link.version = r.version; link.base = sent; }
      else if (r.status === 409) fresh = absorb(r) || fresh;
      else { link.version = 0; link.base = null; }
    }
    link.at = Date.now(); problem = '';
    store.replace(store.all());
  } catch (e) {
    if (link === at) problem = e.status === 413 ? 'Your saved progress is too large to sync.' : 'Can’t reach sync right now. Your progress is safe in this browser and will sync later.';
  } finally {
    busy = false;
    if (again) { again = false; sync(true); }
  }
  if (fresh || problem !== before) repaint(fresh);
  paint();
}

function connect(code, version, base) {
  link = { code, version, base, at: Date.now() };
  problem = ''; store.synced = true;
}
async function create() {
  const code = newCode(), sent = copy(store.all());
  const { status, version } = await call('PUT', code, { version: 0, data: sent });
  if (status !== 200) throw new Error('sync failed');
  connect(code, version, sent);
  store.replace(store.all()); repaint(false); sync();
}
async function join(code) {
  const r = await call('GET', code);
  if (r.status === 404) return false;
  connect(code, r.version, null);
  absorb(r); repaint(true); sync();
  return true;
}
function leave() {
  link = null; problem = ''; store.synced = false;
  try { localStorage.removeItem(KEY); } catch (e) { }
  repaint(false);
}

export function startSync(onChange) {
  repaint = onChange;
  link = read(); store.synced = !!link;
  store.attach({
    save() { if (link) localStorage.setItem(KEY, JSON.stringify(link)); },
    changed() { if (link) { clearTimeout(timer); timer = setTimeout(sync, 2500); } },
  });
  document.addEventListener('visibilitychange', () => sync(document.visibilityState === 'visible'));
  addEventListener('online', () => sync(true));
  // Another tab connected or disconnected. Its saves are its own; this tab catches up through the server.
  addEventListener('storage', e => {
    if (e.key !== KEY) return;
    const other = read();
    if (other?.code === link?.code) return;
    link = other && { ...other, version: 0, base: null };
    store.synced = !!link; repaint(false); paint(); sync(true);
  });
  repaint(false);
  sync(true);
}

// ---------- the dialog ----------
let box = null, note = '';
export function syncButton() {
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'themebtn'; b.dataset.a = 'sync';
  b.textContent = problem ? 'Sync paused' : link ? 'Sync settings' : 'Sync devices';
  b.onclick = () => {
    if (!box) {
      box = document.createElement('dialog');
      box.className = 'syncbox'; box.setAttribute('aria-labelledby', 'syncttl');
      box.onclick = e => { if (e.target === box) box.close(); };
      document.body.append(box);
    }
    note = ''; paint(true); box.showModal(); sync(true);
  };
  return b;
}
const ago = t => { const m = Math.round((Date.now() - t) / 6e4); return m < 1 ? 'just now' : m < 60 ? `${m} min ago` : new Date(t).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }); };

// A background sync repaints only the status line, so it can't wipe a half-typed code.
function paint(full) {
  if (!box) return;
  const status = problem || note || (link ? `Last synced ${ago(link.at)}.` : '');
  if (!full && box.dataset.on === String(!!link)) { box.querySelector('.syncst').textContent = status; return; }
  box.dataset.on = !!link;
  box.innerHTML = `<div class="syncin"><h2 id="syncttl">Sync your devices</h2>${link
    ? `<p>On your other device, open this site, choose <b>Sync devices</b>, and enter this code.</p>
<div class="synccode"><code>${pretty(link.code)}</code><button class="btn sm" data-a="copy">Copy</button></div>
<p class="syncnote">Treat it like a password: anyone with the code can see and change your progress.</p>
<p class="syncst" role="status"></p>
<div class="syncrow"><button class="btn" data-a="leave">Disconnect this device</button><button class="btn pri" data-a="close">Done</button></div>`
    : `<p>Keep the same progress on your phone and computer. No account needed.</p>
<h3>First device</h3>
<button class="btn pri" data-a="create">Create a sync code</button>
<h3>Already have a code?</h3>
<form class="syncrow"><input aria-label="Sync code" placeholder="XXXX-XXXX-XXXX-XXXX" autocomplete="off" autocapitalize="characters" spellcheck="false"><button class="btn">Connect</button></form>
<p class="syncnote">Progress already on this device is kept and combined.</p>
<p class="syncst" role="status"></p>
<div class="syncrow"><button class="btn" data-a="close">Close</button></div>`}</div>`;
  box.querySelector('.syncst').textContent = status;
  const on = (a, f) => { const b = box.querySelector(`[data-a=${a}]`); if (b) b.onclick = () => f(b); };
  const say = t => { note = t; box.querySelector('.syncst').textContent = t; };
  const attempt = async f => {
    const bs = box.querySelectorAll('.btn'); bs.forEach(b => { b.disabled = true; }); say('Connecting…');
    try { say(await f() || ''); } catch (e) { say(e.status === 429 ? 'Too many codes created today. Try again tomorrow.' : 'Can’t reach sync right now. Try again in a minute.'); }
    bs.forEach(b => { b.disabled = false; }); paint();
  };
  on('close', () => box.close());
  on('copy', async b => { try { await navigator.clipboard.writeText(pretty(link.code)); b.textContent = 'Copied'; } catch (e) { say('Copying is blocked here. Select the code instead.'); } });
  on('leave', () => { leave(); note = 'Disconnected. Your progress is still saved in this browser.'; paint(); });
  on('create', () => attempt(create));
  const form = box.querySelector('form');
  if (form) form.onsubmit = e => {
    e.preventDefault();
    const code = tidy(form.querySelector('input').value);
    if (code.length !== 16 || [...code].some(c => !ALPHABET.includes(c))) return say('A sync code has 16 letters and numbers.');
    attempt(async () => (await join(code) ? '' : 'No progress is saved under that code. Check it and try again.'));
  };
}

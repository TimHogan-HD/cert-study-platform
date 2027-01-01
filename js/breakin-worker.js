// The server of the break-in labs: the site's code, as the reader left it, with what it needs: a real SQLite database
// (vendor/sqljs, MIT) for the login, a practice disk for the downloads, and a browser with cookies for the account page.
// Everything lives in this worker, in the reader's own tab. A worker has no access to the page or to saved progress, and
// the page can stop it when edited code never ends. Each run gets a fresh server, so nothing can be broken for good.
const KIND = self.name; // login, files or forge
if (KIND === 'login') importScripts('../vendor/sqljs/sql-wasm.js');

/* A short SHA-256, because the one of the browser can't answer at once, and login.js should stay free of await. */
const K = [], H0 = [];
for (let n = 2; K.length < 64; n++) {
  let prime = true;
  for (let i = 2; i * i <= n; i++) if (n % i === 0) prime = false;
  if (!prime) continue;
  const frac = x => ((x - Math.floor(x)) * 2 ** 32) | 0;
  if (H0.length < 8) H0.push(frac(Math.sqrt(n)));
  K.push(frac(Math.cbrt(n)));
}
function hash(text) {
  const b = [...new TextEncoder().encode(String(text))], bits = b.length * 8, h = [...H0], rot = (x, n) => (x >>> n) | (x << (32 - n));
  b.push(128); while (b.length % 64 !== 56) b.push(0);
  b.push(0, 0, 0, 0, bits >>> 24, (bits >>> 16) & 255, (bits >>> 8) & 255, bits & 255);
  for (let p = 0; p < b.length; p += 64) {
    const w = [];
    for (let i = 0; i < 64; i++) {
      if (i < 16) w[i] = (b[p + i * 4] << 24) | (b[p + i * 4 + 1] << 16) | (b[p + i * 4 + 2] << 8) | b[p + i * 4 + 3];
      else { const x = w[i - 15], y = w[i - 2]; w[i] = (w[i - 16] + (rot(x, 7) ^ rot(x, 18) ^ (x >>> 3)) + w[i - 7] + (rot(y, 17) ^ rot(y, 19) ^ (y >>> 10))) | 0; }
    }
    let [A, B, C, D, E, F, G, H] = h;
    for (let i = 0; i < 64; i++) {
      const t1 = (H + (rot(E, 6) ^ rot(E, 11) ^ rot(E, 25)) + ((E & F) ^ (~E & G)) + K[i] + w[i]) | 0, t2 = ((rot(A, 2) ^ rot(A, 13) ^ rot(A, 22)) + ((A & B) ^ (A & C) ^ (B & C))) | 0;
      H = G; G = F; F = E; E = (D + t1) | 0; D = C; C = B; B = A; A = (t1 + t2) | 0;
    }
    [A, B, C, D, E, F, G, H].forEach((x, i) => { h[i] = (h[i] + x) | 0; });
  }
  return h.map(x => (x >>> 0).toString(16).padStart(8, '0')).join('').slice(0, 12); // cut short, to fit on the screen
}

const ready = KIND === 'login' ? initSqlJs({ locateFile: f => `../vendor/sqljs/${f}` }) : Promise.resolve();
const broken = e => ({ codeError: `${e.name}: ${e.message}` });
const words = x => (typeof x === 'string' ? x : '');

/* ---------- login: a database ---------- */
function login(SQL, { code, form, data: d }) {
  const db = new SQL.Database(), log = [];
  db.run(d.create);
  for (const row of d.rows) db.run(d.insert, row.map(x => (x?.hash === undefined ? x : hash(x.hash))));
  const api = {
    get(sql, values) {
      const q = { sql: String(sql), values: values === undefined ? null : [].concat(values).map(v => (v == null ? null : String(v))), rows: [] };
      log.push(q);
      try {
        const st = db.prepare(q.sql);
        if (q.values) st.bind(q.values);
        while (q.rows.length < 50 && st.step()) q.rows.push(st.getAsObject());
        st.free();
      } catch (e) { q.error = e.message; throw Object.assign(new Error(e.message), { db: true }); }
      return q.rows[0];
    },
  };
  let out;
  try {
    const got = new Function('form', 'db', 'hash', 'signIn', `"use strict";\n${code}`)(form, api, hash, user => ({ user }));
    out = got?.user ? { user: JSON.parse(JSON.stringify(got.user)) } : { text: words(got) };
  } catch (e) { out = e.db ? { dbError: e.message } : broken(e); }
  db.close();
  return { ...out, log };
}

// Where the input stands in the command: the same code runs again with marks as input, and the marks show the place.
function trace(SQL, job, out) {
  const email = 'zqEmailqz', password = 'zqPasswordqz', marked = login(SQL, { ...job, form: { email, password } }).log;
  out.log.forEach((q, i) => {
    const sql = marked[i]?.sql || '', a = sql.indexOf(email);
    q.glued = a >= 0 || sql.includes(password);
    q.at = a >= 0 && q.sql.startsWith(job.form.email, a) ? a : -1;
  });
  return out;
}

/* ---------- files: a disk ---------- */
function resolve(path) {
  const out = [];
  for (const x of String(path).split('/')) { if (x === '..') out.pop(); else if (x && x !== '.') out.push(x); }
  return `/${out.join('/')}`;
}
function files({ code, form, data: { disk, home, closed } }) {
  const log = [], file = new URLSearchParams(`file=${form.file.split('#')[0]}`).get('file'); // as a server reads the address: %2e is a dot
  const api = {
    read(path) {
      const q = { path: String(path), real: resolve(path) }; log.push(q);
      q.found = Object.hasOwn(disk, q.real) && !/\/$/.test(q.path); q.denied = q.found && closed.includes(q.real);
      if (q.denied) throw Object.assign(new Error('Permission denied'), { denied: q.real });
      return q.found ? disk[q.real] : null;
    },
    list(folder) { const f = `${resolve(folder)}/`; return Object.keys(disk).filter(p => p.startsWith(f) && !p.slice(f.length).includes('/')).map(p => p.slice(f.length)); },
  };
  let out;
  try { out = { text: words(new Function('form', 'files', 'resolve', `"use strict";\n${code}`)({ file }, api, resolve)) }; } catch (e) { out = e.denied ? { denied: e.denied, text: 'You may not read this file' } : broken(e); }
  // Judged by what was sent, so it does not matter how the code got there.
  const got = log.filter(q => q.found && !q.denied && out.text?.includes(disk[q.real])).map(q => q.real);
  return { ...out, input: file, log, leak: got.find(p => !p.startsWith(home)), sent: got.find(p => p.startsWith(home)) };
}

/* ---------- forge: a browser with cookies, and a shop ---------- */
const id = () => [...crypto.getRandomValues(new Uint8Array(4))].map(x => x.toString(16).padStart(2, '0')).join('');
const siteOf = origin => new URL(origin).hostname.split('.').slice(-2).join('.'); // all names under birchline.example are one site
function forge({ code, form: f, data: w }) {
  if (f.nothing) return { nothing: true, log: [] };
  const users = w.users.map(u => ({ ...u, session: id(), token: id() })), [her, attacker] = users, before = her.email;
  const shop = {}, jar = []; let who = null;
  const setCookie = (name, value, settings = '') => { if (who === her) jar.push({ name: String(name), value: String(value), set: String(settings).toLowerCase().split(';').map(x => x.trim()) }); };
  const findUser = s => users.find(u => u.session === s);
  const fields = u => Object.entries(shop.form?.(u) || {}).map(([k, v]) => [k, String(v)]);
  try {
    new Function('shop', 'setCookie', 'findUser', `"use strict";\n${code}`)(shop, setCookie, findUser);
    for (who of [her, attacker]) shop.signIn?.(who);
    const url = new URL(f.url), sent = [...(f.fields || []), ...(f.own ? fields(her) : f.token ? fields(attacker) : [])];
    if (f.method === 'GET' && f.fields) url.search = new URLSearchParams(sent);
    if (url.hostname !== new URL(w.shop).hostname) return { elsewhere: url.hostname, log: [] };
    // The browser's rules for cookies. Without a SameSite setting it does what Chrome does, which is Lax.
    const cross = siteOf(f.from) !== siteOf(w.shop), ask = { method: f.method, target: url.pathname + url.search, origin: f.method === 'POST' ? f.from : '', body: f.method === 'POST' ? String(new URLSearchParams(sent)) : '' };
    const cookies = {};
    for (const c of jar) {
      const same = (c.set.find(x => x.startsWith('samesite')) || 'samesite=lax').split('=')[1]?.trim(), safe = c.set.includes('secure');
      if (same === 'none' && !safe) ask.held = 'No cookie: the browser refuses SameSite=None without Secure.';
      else if (safe && url.protocol !== 'https:') ask.held = 'No cookie: it is Secure, and this address is not https.';
      else if (cross && same === 'strict') ask.held = 'Strict: a request from another website gets no cookie.';
      else if (cross && same !== 'none' && !(f.top && f.method === 'GET')) ask.held = `Lax: a ${f.top ? 'POST form' : 'picture'} on another website gets no cookie.`;
      else cookies[c.name] = c.value;
    }
    ask.cookie = Object.entries(cookies).map(([k, v]) => `${k}=${v}`).join('; ');
    if (ask.cookie) delete ask.held;
    let text = 'Page not found';
    if (url.pathname === w.save) {
      const body = Object.fromEntries([...url.searchParams, ...(f.method === 'POST' ? sent : [])]);
      text = words(shop.save?.({ method: f.method, cookies, form: body, headers: { origin: ask.origin || undefined } }));
    } else if (url.pathname === w.page) text = Object.values(cookies).includes(her.session) ? `Hello, ${her.name}` : 'Please sign in first';
    return { request: ask, text, email: String(her.email ?? ''), changed: her.email !== before, home: text === `Hello, ${her.name}`, log: [] };
  } catch (e) { return { ...broken(e), log: [] }; }
}

onmessage = async ({ data: { id, job } }) => {
  let out;
  try { const SQL = await ready; out = KIND === 'login' ? trace(SQL, job, login(SQL, job)) : (KIND === 'files' ? files : forge)(job); } catch (e) { out = { codeError: e.message, log: [] }; }
  postMessage({ id, out });
};
ready.then(() => postMessage({ ready: true }), e => postMessage({ failed: e.message }));

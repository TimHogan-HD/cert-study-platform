// The server of the break-in lab: a real SQLite database (vendor/sqljs, MIT) and the site's code, as the reader left it.
// Everything lives in this worker, in the reader's own tab. A worker has no access to the page or to saved progress, and
// the page can stop it when edited code never ends. Each run gets a fresh database, so nothing can be broken for good.
importScripts('../vendor/sqljs/sql-wasm.js');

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

const ready = initSqlJs({ locateFile: f => `../vendor/sqljs/${f}` });

function run(SQL, { code, form, db: d }) {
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
    out = got?.user ? { user: JSON.parse(JSON.stringify(got.user)) } : { text: typeof got === 'string' ? got : '' };
  } catch (e) { out = e.db ? { dbError: e.message } : { codeError: `${e.name}: ${e.message}` }; }
  db.close();
  return { ...out, log };
}

// Where the input stands in the command: the same code runs again with marks as input, and the marks show the place.
function trace(SQL, job, out) {
  const email = 'zqEmailqz', password = 'zqPasswordqz', marked = run(SQL, { ...job, form: { email, password } }).log;
  out.log.forEach((q, i) => {
    const sql = marked[i]?.sql || '', a = sql.indexOf(email);
    q.glued = a >= 0 || sql.includes(password);
    q.at = a >= 0 && q.sql.startsWith(job.form.email, a) ? a : -1;
  });
  return out;
}

onmessage = async ({ data }) => {
  let out;
  try { const SQL = await ready; out = trace(SQL, data.job, run(SQL, data.job)); } catch (e) { out = { codeError: e.message, log: [] }; }
  postMessage({ id: data.id, out });
};
ready.then(() => postMessage({ ready: true }), e => postMessage({ failed: e.message }));

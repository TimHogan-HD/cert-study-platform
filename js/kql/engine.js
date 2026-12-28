// A small Kusto Query Language (KQL) engine for practice, run entirely in the browser.
// run(text, db) reads a query and returns { cols, rows, stages, render }. The query is checked in full before any
// row is read, so mistakes show the way they do in the portal. Messages follow Microsoft's own parser, plus a hint.
// db is { now, tables: { Name: { cols: [[name, type]], rows: [[...]] } } }. Dates and time spans are milliseconds.
export class KqlError extends Error {
  constructor(message, tok, hint) { super(message); this.at = tok?.s ?? 0; this.end = tok?.e ?? 0; this.hint = hint || ''; }
}
const fail = (m, tok, hint) => { throw new KqlError(m, tok, hint); };

/* ---------- text to tokens ---------- */
const UNIT = { d: 864e5, day: 864e5, days: 864e5, h: 36e5, hr: 36e5, hour: 36e5, hours: 36e5, m: 6e4, min: 6e4, minute: 6e4, minutes: 6e4, s: 1e3, sec: 1e3, second: 1e3, seconds: 1e3, ms: 1 };
const OPS = ['==', '!=', '=~', '!~', '<=', '>=', '..', '|', '(', ')', '[', ']', '{', '}', ',', ';', ':', '.', '=', '<', '>', '+', '-', '*', '/', '%', '$'];
export function lex(src) {
  const out = []; let i = 0;
  const push = (k, v, e) => { out.push({ k, v, s: i, e }); i = e; };
  while (i < src.length) {
    const rest = src.slice(i); let m;
    if (m = rest.match(/^\s+/)) { i += m[0].length; continue; }
    if (rest.startsWith('//')) { const n = src.indexOf('\n', i); const e = n < 0 ? src.length : n; out.push({ k: 'note', v: '', s: i, e }); i = e; continue; }
    if (m = rest.match(/^@?["']/)) {
      const raw = m[0].length === 2, q = m[0].at(-1); let j = i + m[0].length, v = '';
      for (; j < src.length && src[j] !== q && src[j] !== '\n'; j++) {
        if (src[j] === '\\' && !raw) { j++; v += { n: '\n', t: '\t', r: '\r' }[src[j]] ?? src[j] ?? ''; } else v += src[j];
        if (raw && src[j + 1] === q && src[j + 2] === q) { v += q; j += 2; }
      }
      if (src[j] !== q) { out.push({ k: 'str', v, s: i, e: j, open: q }); i = j; continue; }
      push('str', v, j + 1); continue;
    }
    if (m = rest.match(/^(\d+(?:\.\d+)?)([a-zA-Z]+)\b/)) {
      if (m[2] in UNIT) { push('span', +m[1] * UNIT[m[2]], i + m[0].length); continue; }
      push('badspan', m[0], i + m[0].length); continue;
    }
    if (m = rest.match(/^\d+(\.\d+)?/)) { push('num', m[0], i + m[0].length); continue; }
    if (m = rest.match(/^!(in~|in|has_cs|hasprefix_cs|hassuffix_cs|hasprefix|hassuffix|has|contains_cs|contains|startswith_cs|startswith|endswith_cs|endswith|between)(?![\w])/)) { push('op', m[0], i + m[0].length); continue; }
    if (m = rest.match(/^in~/)) { push('id', 'in~', i + 3); continue; }
    if (m = rest.match(/^(project-away|project-keep|project-rename|project-reorder|mv-expand|mv-apply|make-series|parse-where|parse-kv|sample-distinct|top-nested)\b/)) { push('id', m[0], i + m[0].length); continue; }
    if (m = rest.match(/^\$?[A-Za-z_]\w*/)) { push('id', m[0], i + m[0].length); continue; }
    const op = OPS.find(o => rest.startsWith(o));
    push(op ? 'op' : 'bad', op || src[i], i + (op ? op.length : 1));
  }
  return out;
}

/* ---------- types and values ---------- */
const NUM = { int: 1, long: 2, real: 3 };
const isNum = t => t in NUM;
const wider = (a, b) => (NUM[a] > NUM[b] ? a : b);
const TYPES = ['string', 'int', 'long', 'real', 'bool', 'datetime', 'timespan', 'dynamic'];
const nil = v => v === null || v === undefined;
const pad = (n, w = 2) => String(n).padStart(w, '0');
const spanText = v => {
  const a = Math.abs(v), d = Math.floor(a / 864e5), ms = a % 1e3;
  return `${v < 0 ? '-' : ''}${d ? d + '.' : ''}${pad(Math.floor(a / 36e5) % 24)}:${pad(Math.floor(a / 6e4) % 60)}:${pad(Math.floor(a / 1e3) % 60)}${ms ? '.' + pad(Math.round(ms), 3) : ''}`;
};
// Text form of a value: `show` is for the results table, `text` is what tostring() returns.
export const show = (v, t) => (nil(v) ? '' : t === 'datetime' ? new Date(v).toISOString().replace('T', ' ').replace(/(\.000)?Z$/, '') : t === 'bool' ? (v ? 'True' : 'False') : text(v, t));
const text = (v, t) => (nil(v) ? '' : t === 'datetime' ? new Date(v).toISOString().replace(/\.(\d+)Z$/, '.$10000Z') : t === 'timespan' ? spanText(v) : t === 'real' && Number.isInteger(v) ? v.toFixed(1) : typeof v === 'object' ? JSON.stringify(v) : String(v));
const parseDate = s => { const m = String(s).trim().match(/^(\d{4}-\d\d-\d\d)(?:[T ](\d\d:\d\d)(:\d\d(?:\.\d+)?)?)?Z?$/); const v = m ? Date.parse(`${m[1]}T${m[2] || '00:00'}${m[3] || ':00'}Z`) : NaN; return isNaN(v) ? null : v; };
const toNum = (v, t) => { if (nil(v) || v === '' || typeof v === 'object') return null; const n = t === 'bool' || typeof v === 'boolean' ? +v : Number(v); return isNaN(n) ? null : n; };
const keyOf = v => (typeof v === 'object' && v ? JSON.stringify(v) : typeof v + v);
const compare = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

/* ---------- text operators ---------- */
const word = c => c !== undefined && /[A-Za-z0-9]/.test(c);
// A whole-word search: a match must not touch another letter or digit on the sides asked for.
function term(v, q, left, right) {
  if (q === '') return true;
  for (let i = v.indexOf(q); i >= 0; i = v.indexOf(q, i + 1)) if ((!left || !word(q[0]) || !word(v[i - 1])) && (!right || !word(q.at(-1)) || !word(v[i + q.length]))) return true;
  return false;
}
const TEXT = {
  has: (v, q) => term(v, q, 1, 1), hasprefix: (v, q) => term(v, q, 1, 0), hassuffix: (v, q) => term(v, q, 0, 1),
  contains: (v, q) => v.includes(q), startswith: (v, q) => v.startsWith(q), endswith: (v, q) => v.endsWith(q),
};
const regex = (s, tok, flags = '') => { try { const i = s.startsWith('(?i)'); return new RegExp(i ? s.slice(4) : s, flags + (i ? 'i' : '')); } catch { return fail('The regular expression is not valid.', tok); } };

/* ---------- functions: [argument kinds, result type, function]. Kinds: s text, n number, d date, t span, y dynamic, b bool, a any. A trailing ? is optional, * repeats ---------- */
const same = a => a.find(x => x.t !== 'null')?.t || 'string';
const cidr = r => { const [ip, n = 32] = r.split('/'); return [ip4(ip), +n]; };
const ip4 = s => { const p = String(s).split('.'); return p.length === 4 && p.every(x => /^\d{1,3}$/.test(x) && +x < 256) ? p.reduce((a, x) => a * 256 + +x, 0) : null; };
const inRange = (ip, r) => { const v = ip4(ip), [b, n] = cidr(r); return v === null || b === null ? null : Math.floor(v / 2 ** (32 - n)) === Math.floor(b / 2 ** (32 - n)); };
const PART = { day: 864e5, hour: 36e5, minute: 6e4, second: 1e3, millisecond: 1 };
const floor = (v, s) => (nil(v) || !s ? null : Math.floor(v / s) * s);
const json = v => { if (typeof v !== 'string') return v; try { return JSON.parse(v); } catch { return v; } };
const FN = {
  tolower: ['a', 'string', v => text(v).toLowerCase()], toupper: ['a', 'string', v => text(v).toUpperCase()], strlen: ['a', 'long', v => text(v).length],
  strcat: ['a*', 'string', null], substring: ['s n n?', 'string', (s, a, n) => { const b = a < 0 ? Math.max(0, s.length + a) : a; return s.slice(b, nil(n) ? undefined : b + n); }],
  indexof: ['s s', 'long', (s, q) => s.indexOf(q)], reverse: ['s', 'string', s => [...s].reverse().join('')],
  split: ['s s n?', 'dynamic', (s, d, i) => { const a = d ? s.split(d) : [s]; return nil(i) ? a : i < a.length ? [a[i]] : []; }],
  replace_string: ['s s s', 'string', (s, a, b) => s.split(a).join(b)], replace_regex: ['s s s', 'string', (s, r, b) => s.replace(regex(r, null, 'g'), b.replace(/\\(\d)/g, '$$$1'))],
  trim: ['s s', 'string', (r, s) => s.replace(regex(`^(?:${r})`), '').replace(regex(`(?:${r})$`), '')],
  extract: ['s n s', 'string', (r, g, s) => s.match(regex(r))?.[g] ?? ''], countof: ['s s', 'long', (s, q) => (q ? s.split(q).length - 1 : 0)],
  strcat_array: ['y s', 'string', (a, d) => (Array.isArray(a) ? a.map(x => text(x)).join(d) : '')],
  base64_decode_tostring: ['s', 'string', s => { try { return new TextDecoder().decode(Uint8Array.from(atob(s), c => c.charCodeAt(0))); } catch { return ''; } }],
  url_decode: ['s', 'string', s => { try { return decodeURIComponent(s); } catch { return s; } }],
  parse_json: ['a', 'dynamic', json], todynamic: ['a', 'dynamic', json],
  parse_url: ['s', 'dynamic', s => { try { const u = new URL(s); return { Scheme: u.protocol.slice(0, -1), Host: u.hostname, Port: u.port, Path: u.pathname, 'Query Parameters': Object.fromEntries(u.searchParams), Fragment: u.hash.slice(1) }; } catch { return { Scheme: '', Host: '', Port: '', Path: s, 'Query Parameters': {}, Fragment: '' }; } }],
  array_length: ['y', 'long', a => (Array.isArray(a) ? a.length : null)], set_has_element: ['y a', 'bool', (a, v) => (Array.isArray(a) ? a.includes(v) : null)],
  bag_keys: ['y', 'dynamic', o => (o && typeof o === 'object' ? Object.keys(o) : null)],
  bin: ['a a', a => (isNum(a[0].t) ? wider(a[0].t, a[1].t) : a[0].t), floor], floor: ['a a', a => (isNum(a[0].t) ? wider(a[0].t, a[1].t) : a[0].t), floor],
  startofday: ['d', 'datetime', v => floor(v, 864e5)], hourofday: ['d', 'int', v => new Date(v).getUTCHours()], dayofweek: ['d', 'timespan', v => new Date(v).getUTCDay() * 864e5],
  datetime_diff: ['s d d', 'long', (p, a, b) => { const u = PART[p.toLowerCase()]; return u ? Math.floor(a / u) - Math.floor(b / u) : null; }],
  datetime_part: ['s d', 'int', (p, v) => { const d = new Date(v); return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate(), hour: d.getUTCHours(), minute: d.getUTCMinutes(), second: d.getUTCSeconds() }[p.toLowerCase()] ?? null; }],
  datetime_add: ['s n d', 'datetime', (p, n, d) => (PART[p.toLowerCase()] ? d + n * PART[p.toLowerCase()] : null)],
  format_datetime: ['d s', 'string', (v, f) => { const D = new Date(v), H = D.getUTCHours(); return f.replace(/yyyy|MM|dd|HH|hh|mm|ss|tt/g, k => ({ yyyy: D.getUTCFullYear(), MM: pad(D.getUTCMonth() + 1), dd: pad(D.getUTCDate()), HH: pad(H), hh: pad(H % 12 || 12), mm: pad(D.getUTCMinutes()), ss: pad(D.getUTCSeconds()), tt: H < 12 ? 'AM' : 'PM' }[k])); }],
  round: ['n n?', 'real', (v, d = 0) => Math.round(v * 10 ** d) / 10 ** d], abs: ['n', a => a[0].t, Math.abs],
  ipv4_is_private: ['s', 'bool', ip => (ip4(ip) === null ? null : ['10.0.0.0/8', '172.16.0.0/12', '192.168.0.0/16'].some(r => inRange(ip, r)))],
  ipv4_is_in_range: ['s s', 'bool', inRange], ipv4_is_in_any_range: ['s a*', 'bool', (ip, ...r) => (ip4(ip) === null ? null : r.flat().some(x => inRange(ip, x)))],
  has_ipv4: ['s s', 'bool', (s, ip) => (s.match(/\d+(?:\.\d+){3}/g) || []).includes(ip)], has_any_ipv4: ['s a*', 'bool', (s, ...ips) => (s.match(/\d+(?:\.\d+){3}/g) || []).some(x => ips.flat().includes(x))],
  extract_all: ['s s', 'dynamic', (r, s) => [...s.matchAll(regex(r, null, 'g'))].map(m => (m.length > 2 ? m.slice(1) : m[1] ?? m[0]))],
  array_slice: ['y n n', 'dynamic', (a, i, j) => (Array.isArray(a) ? a.slice(i, j === -1 ? undefined : j + 1) : null)], array_index_of: ['y a', 'long', (a, v) => (Array.isArray(a) ? a.indexOf(v) : null)],
  array_concat: ['y*', 'dynamic', (...a) => a.flat()], array_sum: ['y', 'real', a => (Array.isArray(a) ? total(a.filter(x => typeof x === 'number')) : null)],
  array_sort_asc: ['y', 'dynamic', a => (Array.isArray(a) ? [...a].sort(compare) : null)], array_sort_desc: ['y', 'dynamic', a => (Array.isArray(a) ? [...a].sort((x, y) => compare(y, x)) : null)],
  endofday: ['d', 'datetime', v => floor(v, 864e5) + 864e5 - 1], startofweek: ['d', 'datetime', v => floor(v, 864e5) - new Date(v).getUTCDay() * 864e5], startofmonth: ['d', 'datetime', v => { const d = new Date(v); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth()); }],
  monthofyear: ['d', 'int', v => new Date(v).getUTCMonth() + 1], dayofmonth: ['d', 'int', v => new Date(v).getUTCDate()], unixtime_seconds_todatetime: ['n', 'datetime', v => v * 1e3],
  sqrt: ['n', 'real', Math.sqrt], pow: ['n n', 'real', Math.pow],
  geo_distance_2points: ['n n n n', 'real', (x1, y1, x2, y2) => { const R = Math.PI / 180, h = Math.sin((y2 - y1) * R / 2) ** 2 + Math.cos(y1 * R) * Math.cos(y2 * R) * Math.sin((x2 - x1) * R / 2) ** 2; return 2 * 6371008.8 * Math.asin(Math.sqrt(h)); }],
};
// Dates and time spans inside a dynamic value are kept as text, as in the real service.
const boxed = (v, t) => (t === 'datetime' || t === 'timespan' ? text(v, t) : v ?? null);
// These see nulls and argument types themselves: name: [min, max, result type, (values, args) => value].
const FNT = {
  iff: [3, 3, a => same(a.slice(1)), v => (v[0] ? v[1] : v[2])], coalesce: [2, 64, same, v => v.find(x => !nil(x) && x !== '') ?? null],
  case: [3, 65, a => same(a.filter((x, i) => i % 2 || i === a.length - 1)), v => { for (let i = 0; i < v.length - 1; i += 2) if (v[i]) return v[i + 1]; return v.at(-1); }],
  isempty: [1, 1, () => 'bool', ([v]) => nil(v) || v === ''], isnotempty: [1, 1, () => 'bool', ([v]) => !nil(v) && v !== ''],
  isnull: [1, 1, () => 'bool', ([v]) => nil(v)], isnotnull: [1, 1, () => 'bool', ([v]) => !nil(v)],
  not: [1, 1, () => 'bool', ([v]) => (nil(v) ? null : !v)],
  tostring: [1, 1, () => 'string', ([v], a) => text(v, a[0].t)],
  toint: [1, 1, () => 'int', ([v], a) => { const n = toNum(v, a[0].t); return n === null ? null : Math.trunc(n); }], tolong: [1, 1, () => 'long', ([v], a) => { const n = toNum(v, a[0].t); return n === null ? null : Math.trunc(n); }],
  toreal: [1, 1, () => 'real', ([v], a) => toNum(v, a[0].t)], todouble: [1, 1, () => 'real', ([v], a) => toNum(v, a[0].t)],
  tobool: [1, 1, () => 'bool', ([v]) => (typeof v === 'boolean' ? v : typeof v === 'number' ? v !== 0 : /^(true|1)$/i.test(v) ? true : /^(false|0)$/i.test(v) ? false : null)],
  min_of: [2, 64, a => (isNum(a[0].t) ? a.map(x => x.t).reduce(wider) : a[0].t), v => v.filter(x => !nil(x)).reduce((a, b) => (b < a ? b : a))], max_of: [2, 64, a => (isNum(a[0].t) ? a.map(x => x.t).reduce(wider) : a[0].t), v => v.filter(x => !nil(x)).reduce((a, b) => (b > a ? b : a))],
  pack_array: [1, 64, () => 'dynamic', (v, a) => v.map((x, i) => boxed(x, a[i].t))],
  bag_pack: [2, 64, () => 'dynamic', (v, a) => Object.fromEntries(v.flatMap((x, i) => (i % 2 ? [] : [[text(x), boxed(v[i + 1], a[i + 1]?.t)]])))], strcat_delim: [2, 64, () => 'string', ([d, ...v], a) => v.map((x, i) => text(x, a[i + 1].t)).join(d)],
  todatetime: [1, 1, () => 'datetime', ([v], a) => (a[0].t === 'datetime' ? v : nil(v) ? null : parseDate(v))],
};
FNT.iif = FNT.iff; FNT.pack = FNT.bag_pack;

/* ---------- aggregates: [argument kinds, result type, default name, (rows, ...argument functions) => value] ---------- */
const vals = (rows, f) => { const o = []; for (const r of rows) { const v = f(r); if (!nil(v)) o.push(v); } return o; };
const uniq = a => { const s = new Map(); for (const v of a) { const k = keyOf(v); if (!s.has(k)) s.set(k, v); } return [...s.values()]; };
const total = a => a.reduce((x, y) => x + y, 0);
const avg = a => (a.length ? total(a) / a.length : null);
const pct = (a, p) => { if (!a.length) return null; const s = [...a].sort((x, y) => x - y); return s[Math.max(0, Math.ceil(p / 100 * s.length) - 1)]; };
const first = a => a[0].t;
const AGG = {
  count: ['', 'long', 'count_', r => r.length], countif: ['b', 'long', 'countif_', (r, t) => r.filter(x => t(x)).length],
  dcount: ['a n?', 'long', 'dcount_', (r, f) => uniq(vals(r, f)).length], count_distinct: ['a', 'long', 'count_distinct_', (r, f) => uniq(vals(r, f)).length],
  dcountif: ['a b n?', 'long', 'dcountif_', (r, f, t) => uniq(vals(r.filter(x => t(x)), f)).length],
  sum: ['n', first, 'sum_', (r, f) => total(vals(r, f))], sumif: ['n b', first, 'sumif_', (r, f, t) => total(vals(r.filter(x => t(x)), f))],
  avg: ['n', 'real', 'avg_', (r, f) => avg(vals(r, f))], avgif: ['n b', 'real', 'avgif_', (r, f, t) => avg(vals(r.filter(x => t(x)), f))],
  min: ['a', first, 'min_', (r, f) => vals(r, f).reduce((a, b) => (a === null || b < a ? b : a), null)], max: ['a', first, 'max_', (r, f) => vals(r, f).reduce((a, b) => (a === null || b > a ? b : a), null)],
  stdev: ['n', 'real', 'stdev_', (r, f) => { const a = vals(r, f), m = avg(a); return a.length > 1 ? Math.sqrt(total(a.map(x => (x - m) ** 2)) / (a.length - 1)) : a.length ? 0 : null; }],
  make_set: ['a n?', 'dynamic', 'set_', (r, f, n) => uniq(vals(r, f)).slice(0, n?.() ?? undefined)], make_list: ['a n?', 'dynamic', 'list_', (r, f, n) => vals(r, f).slice(0, n?.() ?? undefined)],
  make_set_if: ['a b n?', 'dynamic', 'set_', (r, f, t, n) => uniq(vals(r.filter(x => t(x)), f)).slice(0, n?.() ?? undefined)],
  make_bag: ['y n?', 'dynamic', 'bag_', (r, f) => Object.assign({}, ...vals(r, f).reverse())],
  take_any: ['a', first, '', (r, f) => vals(r, f)[0] ?? null], percentile: ['n n', first, 'percentile_', (r, f, p) => pct(vals(r, f), p())],
};
const KIND = { s: ['string'], n: ['int', 'long', 'real'], d: ['datetime'], t: ['timespan'], b: ['bool'], y: ['dynamic'] };
const KNAME = { s: 'string', n: 'int, long or real', d: 'datetime', t: 'timespan', b: 'bool', y: 'dynamic' };

// Real KQL that this console does not run. Naming it is kinder than calling it a mistake.
const LATER = ['parse-kv', 'mv-apply', 'find', 'scan', 'invoke', 'externaldata', 'top-nested', 'sample', 'sample-distinct', 'as', 'facet', 'partition', 'reduce', 'fork', 'consume', 'series_fit_line', 'series_stats', 'series_decompose', 'parse_user_agent', 'parse_command_line', 'parse_path', 'geo_info_from_ip_address', 'column_ifexists', 'hash_sha256', 'parse_ipv4', 'ingestion_time'];
const OPERATORS = ['where', 'filter', 'project', 'project-away', 'project-keep', 'project-rename', 'project-reorder', 'extend', 'summarize', 'distinct', 'count', 'take', 'limit', 'top', 'sort', 'order', 'join', 'lookup', 'union', 'mv-expand', 'getschema', 'render', 'parse', 'parse-where', 'make-series', 'serialize', 'search', 'evaluate'];
const WINDOW = ['prev', 'next', 'row_number', 'row_cumsum'];
const COMPARE = ['==', '!=', '=~', '!~', '<', '>', '<=', '>=', 'has', 'has_cs', 'hasprefix', 'hasprefix_cs', 'hassuffix', 'hassuffix_cs', 'contains', 'contains_cs', 'startswith', 'startswith_cs', 'endswith', 'endswith_cs', 'in', 'in~', 'has_any', 'has_all', 'between', 'matches'];
export const WORDS = { ops: new Set([...OPERATORS, ...LATER.slice(0, LATER.indexOf('series_fit_line')), 'let', 'by', 'on', 'kind', 'asc', 'desc', 'and', 'or', 'nulls', 'print', 'datatable', 'range', 'to', 'typeof', 'with', 'from', 'step', 'default', ...COMPARE]), fns: new Set([...Object.keys(FN), ...Object.keys(FNT), ...Object.keys(AGG), 'arg_max', 'arg_min', 'percentiles', 'series_decompose_anomalies', 'toscalar', 'materialize', ...WINDOW, 'ago', 'now', 'datetime', 'dynamic', ...LATER.slice(LATER.indexOf('series_fit_line'))]), later: LATER };

function near(name, list) {
  const n = name.toLowerCase(), hit = list.find(x => x.toLowerCase() === n);
  if (hit) return hit;
  let best = null, score = Math.max(1, Math.floor(name.length / 4)) + 1;
  for (const x of list) {
    const b = x.toLowerCase(); if (Math.abs(b.length - n.length) >= score) continue;
    let row = [...Array(b.length + 1).keys()];
    for (let i = 1; i <= n.length; i++) { const nx = [i]; for (let j = 1; j <= b.length; j++) nx[j] = Math.min(row[j] + 1, nx[j - 1] + 1, row[j - 1] + (n[i - 1] !== b[j - 1])); row = nx; }
    if (row[b.length] < score) { score = row[b.length]; best = x; }
  }
  return best;
}
const didYou = (name, list) => { const n = near(name, list); return !n ? '' : n.toLowerCase() === name.toLowerCase() ? `Names are case-sensitive. Write ${n}.` : `Did you mean ${n}?`; };

/* ---------- anomalies in a series ---------- */
// A shorter form of the real function: the usual level is the average, plus a repeating daily or weekly shape when there is
// one, and the score says how far a point sits outside the normal spread (Tukey's fence on the 10th to 90th percentile).
function decompose(a, limit) {
  if (!Array.isArray(a) || a.length < 3) return null;
  const x = a.map(v => +v || 0), n = x.length, mid = v => pct(v, 50);
  let shape = null, best = .5;
  for (const k of [7, 24, 168]) {
    if (n < 2 * k) continue;
    const s = Array.from({ length: k }, (_, i) => mid(x.filter((_, j) => j % k === i))), m = avg(x), v0 = total(x.map(v => (v - m) ** 2)), v1 = total(x.map((v, j) => (v - s[j % k]) ** 2));
    if (v0 && 1 - v1 / v0 > best) { best = 1 - v1 / v0; shape = j => s[j % k]; }
  }
  const level = mid(x), base = x.map((_, j) => (shape ? shape(j) : level)), rest = x.map((v, j) => v - base[j]), lo = pct(rest, 10), hi = pct(rest, 90), gap = Math.max(hi - lo, Math.abs(level) * .1, 1);
  const score = rest.map(v => (v > hi ? (v - hi) / gap : v < lo ? (v - lo) / gap : 0));
  return [score.map(v => (v >= limit ? 1 : v <= -limit ? -1 : 0)), score.map(v => Math.round(v * 100) / 100), base];
}

/* ---------- reading a query ---------- */
export function run(src, db) {
  const T = lex(src).filter(t => t.k !== 'note'), end = { k: 'end', v: '', s: src.length, e: src.length };
  let p = 0, at = null;                  // at: { rows, i } is the row being worked on, for prev() and next()
  const lets = new Map();                // name -> { scalar } or { table }
  const walk = (rows, f) => { const was = at, out = []; try { for (let i = 0; i < rows.length; i++) { at = { rows, i }; out.push(f(rows[i], i)); } } finally { at = was; } return out; };
  const peek = (n = 0) => T[p + n] || end, next = () => T[p++] || end;
  const is = (v, n = 0) => peek(n).k !== 'str' && peek(n).v === v, eat = v => is(v) && next();
  const want = (v, hint) => eat(v) || fail(`Expected: ${v}`, peek(), hint);
  const ident = what => { const t = next(); if (t.k !== 'id') fail(`Expected: ${what}`, t); return t; };
  const tableNames = () => [...Object.keys(db.tables), ...[...lets].filter(x => x[1].table).map(x => x[0])];
  for (const t of T) {
    if (t.open) fail(`Missing: ${t.open}`, t, 'Close the quote at the end of the text.');
    if (t.k === 'badspan') fail('A value of type timespan expected.', t, /w(eeks?)?$/.test(t.v) ? `There is no unit for weeks. Write ${parseFloat(t.v) * 7}d.` : 'Use d, h, m, s, or ms.');
    if (t.k === 'bad') fail(`Unexpected: ${t.v}`, t, t.v === '&' ? 'Write and, not &&.' : t.v === '!' ? 'Write not( ... ) around the test, or use != or !has.' : '');
  }

  /* ----- expressions. Each compiles to { t: type, f: row => value, name: default column name } ----- */
  // cx: { cols, agg } where agg means "directly inside summarize", so columns are only allowed inside an aggregate.
  const expr = cx => or(cx);
  function or(cx) { let a = and(cx); while (is('or')) { const t = next(), b = and(cx); bools(a, b, t); const x = a; a = { t: 'bool', f: r => { const l = x.f(r); return l === true ? true : (n => (n === true ? true : nil(l) || nil(n) ? null : false))(b.f(r)); } }; } return a; }
  function and(cx) { let a = cmp(cx); while (is('and')) { const t = next(), b = cmp(cx); bools(a, b, t); const x = a; a = { t: 'bool', f: r => { const l = x.f(r); return l === false ? false : (n => (n === false ? false : nil(l) || nil(n) ? null : true))(b.f(r)); } }; } return a; }
  const bools = (a, b, t) => { for (const x of [a, b]) if (x.t !== 'bool' && x.t !== 'dynamic') fail(`The operator '${t.v}' is not defined for the operand types ${a.t} and ${b.t}.`, x.tok || t, 'Each side of and / or must be a full test, such as FileName == "cmd.exe".'); };
  function cmp(cx) {
    const a = add(cx), t = peek(), op = String(t.v);
    if (t.k === 'str' || t.k === 'num') return a;
    const neg = op[0] === '!' && op !== '!=' && op !== '!~', o = neg ? op.slice(1) : op;
    if (!COMPARE.includes(o)) return a;
    next();
    const flip = f => ({ t: 'bool', f: neg ? r => { const v = f(r); return nil(v) ? v : !v; } : f });
    const isText = (x, l = a, m = x) => { if (x.t !== 'string' && x.t !== 'dynamic') fail(`The operator '${op}' is not defined for the operand types ${l.t} and ${x === a ? 'string' : m.t}.`, t, `${op} works on text. ${isNum(x.t) ? 'Use == for numbers.' : 'Wrap the value in tostring() first.'}`); };
    if (o === 'in' || o === 'in~' || o === 'has_any' || o === 'has_all') {
      want('(', `Write the list in brackets: ${op} ("a", "b").`);
      const items = []; do { const x = expr({ ...cx }); items.push(x); if (o === 'in' && !loose(a, x)) fail(`The operator '${op}' is not defined for the operand types ${a.t} and ${x.t}.`, x.tok || t); } while (eat(','));
      want(')');
      const list = r => items.flatMap(x => { const v = x.f(r); return x.t === 'dynamic' && Array.isArray(v) ? v : [v]; });
      if (o !== 'in') isText(a);
      const low = v => text(v).toLowerCase();
      if (o === 'in') return flip(r => { const v = a.f(r); return list(r).some(x => alike(v, x)); });
      if (o === 'in~') return flip(r => { const v = low(a.f(r)); return list(r).some(x => low(x) === v); });
      return flip(r => { const v = low(a.f(r)); return list(r)[o === 'has_any' ? 'some' : 'every'](x => TEXT.has(v, low(x))); });
    }
    if (o === 'between') {
      want('('); const lo = add(cx); want('..', 'Write both ends: between (1 .. 5).'); const hi = add(cx); want(')');
      if (!comparable(a, lo) || !(comparable(a, hi) || (a.t === 'datetime' && hi.t === 'timespan'))) fail(`The operator '${op}' is not defined for the operand types ${a.t} and ${lo.t}.`, t);
      return flip(r => { const v = a.f(r), l = lo.f(r); let h = hi.f(r); if (nil(v) || nil(l) || nil(h)) return null; if (hi.t === 'timespan' && a.t === 'datetime') h += l; return v >= l && v <= h; });
    }
    if (o === 'matches') { eat('regex') || fail('Expected: regex', peek()); isText(a); const b = add(cx); isText(b); return flip(r => regex(b.f(r), b.tok).test(text(a.f(r)))); }
    const b = add(cx);
    if (o === '=~' || o === '!~') { isText(a); isText(b); return { t: 'bool', f: r => (text(a.f(r)).toLowerCase() === text(b.f(r)).toLowerCase()) === (o === '=~') }; }
    if (/^[a-z]/.test(o)) {
      isText(a); isText(b);
      const cs = o.endsWith('_cs'), fn = TEXT[cs ? o.slice(0, -3) : o];
      return flip(cs ? r => fn(text(a.f(r)), text(b.f(r))) : r => fn(text(a.f(r)).toLowerCase(), text(b.f(r)).toLowerCase()));
    }
    if (!(o[1] === '=' && /[=!]/.test(o[0]) ? loose(a, b) : comparable(a, b))) fail(`The operator '${op}' is not defined for the operand types ${a.t} and ${b.t}.`, t,
      a.t === 'datetime' && b.t === 'string' ? 'Write the date as datetime(2026-12-14).' : isNum(a.t) && b.t === 'string' ? 'This column holds a number, so leave out the quotes.' : a.t === 'string' && isNum(b.t) ? 'This column holds text, so put the number in quotes.' : '');
    if ((a.t === 'dynamic' || b.t === 'dynamic') && /[=!]/.test(o[0])) { const f = r => { const x = a.f(r), y = b.f(r); return nil(x) || nil(y) ? false : text(x) === text(y); }; return { t: 'bool', f: o === '==' ? f : r => !f(r) }; }
    if (o === '==') return { t: 'bool', f: r => { const x = a.f(r), y = b.f(r); return !nil(x) && alike(x, y); } };
    if (o === '!=') return { t: 'bool', f: r => { const x = a.f(r), y = b.f(r); return nil(x) && nil(y) ? false : !alike(x, y); } };
    const test = { '<': c => c < 0, '>': c => c > 0, '<=': c => c <= 0, '>=': c => c >= 0 }[o];
    return { t: 'bool', f: r => { const x = a.f(r), y = b.f(r); return nil(x) || nil(y) ? null : test(compare(x, y)); } };
  }
  const comparable = (a, b) => a.t === b.t || (isNum(a.t) && isNum(b.t)) || a.t === 'dynamic' || b.t === 'dynamic';
  // Kusto lets == compare a number or a bool with text, as in ResultType == 0.
  const PLAIN = ['string', 'int', 'long', 'real', 'bool'], loose = (a, b) => comparable(a, b) || (a.t === 'datetime' && b.t === 'string') || (PLAIN.includes(a.t) && PLAIN.includes(b.t));
  const alike = (x, y) => (typeof x === 'number' && typeof y === 'string' && /^\d{4}-/.test(y) ? x === parseDate(y) : typeof x === typeof y ? x === y : nil(x) || nil(y) || x === '' || y === '' ? false : typeof x === 'object' || typeof y === 'object' ? text(x) === text(y) : /^(true|false)$/i.test(x) && /^(true|false)$/i.test(y) ? String(x).toLowerCase() === String(y).toLowerCase() : Number(x) === Number(y));
  function add(cx) {
    let a = mul(cx);
    while (is('+') || is('-')) {
      const t = next(), b = mul(cx), x = a, plus = t.v === '+';
      const rt = isNum(a.t) && isNum(b.t) ? wider(a.t, b.t) : a.t === 'datetime' && b.t === 'timespan' ? 'datetime' : a.t === 'timespan' && b.t === 'timespan' ? 'timespan' : !plus && a.t === 'datetime' && b.t === 'datetime' ? 'timespan' : plus && a.t === 'timespan' && b.t === 'datetime' ? 'datetime' : null;
      if (!rt) fail(`The operator '${t.v}' is not defined for the operand types ${a.t} and ${b.t}.`, t, a.t === 'string' || b.t === 'string' ? 'To join text, use strcat(a, b).' : '');
      a = { t: rt, f: r => { const l = x.f(r), m = b.f(r); return nil(l) || nil(m) ? null : plus ? l + m : l - m; } };
    }
    return a;
  }
  function mul(cx) {
    let a = unary(cx);
    while (is('*') || is('/') || is('%')) {
      const t = next(), b = unary(cx), x = a, o = t.v;
      const spans = a.t === 'timespan' && b.t === 'timespan' && o === '/', scale = o !== '%' && a.t === 'timespan' && isNum(b.t);
      if (!(isNum(a.t) && isNum(b.t)) && !spans && !scale) fail(`The operator '${o}' is not defined for the operand types ${a.t} and ${b.t}.`, t);
      const rt = spans ? 'real' : scale ? 'timespan' : wider(a.t, b.t), whole = rt === 'int' || rt === 'long';
      a = { t: rt, f: r => { const l = x.f(r), m = b.f(r); if (nil(l) || nil(m)) return null; if (o === '*') return l * m; if (o === '%') return m ? ((l % m) + Math.abs(m)) % Math.abs(m) : null; return whole ? (m ? Math.trunc(l / m) : null) : l / m; } };
    }
    return a;
  }
  function unary(cx) {
    if (is('-')) { const t = next(), a = unary(cx); if (!isNum(a.t) && a.t !== 'timespan') fail(`The operator '-' is not defined for the operand type ${a.t}.`, t); return { t: a.t, f: r => { const v = a.f(r); return nil(v) ? null : -v; }, tok: t }; }
    let a = atom(cx);
    while (is('.') || is('[')) {
      const t = next(); let key, k = null;
      if (t.v === '.') { k = ident('name').v; key = () => k; } else { const e = expr(cx); want(']'); key = e.f; k = e.lit; }
      if (a.t !== 'dynamic') fail(`The operator '${t.v}' is not defined for the operand type ${a.t}.`, t, a.t === 'string' ? 'This column is text. Turn it into an object first with parse_json().' : '');
      const x = a;
      a = { t: 'dynamic', name: x.name && typeof k === 'string' ? `${x.name}_${k}` : x.name && typeof k === 'number' ? `${x.name}_${k}` : null, tok: x.tok, f: r => { const o = x.f(r), i = key(r); return nil(o) || typeof o !== 'object' ? null : (typeof i === 'number' && i < 0 ? o[o.length + i] : o[i]) ?? null; } };
    }
    return a;
  }
  const lit = (t, v, tok) => ({ t, f: () => v, lit: v, tok });
  function literalJson() {
    const t = next();
    if (t.v === '[') { const a = []; while (!is(']')) { a.push(literalJson()); if (!eat(',')) break; } want(']'); return a; }
    if (t.v === '{') { const o = {}; while (!is('}')) { const k = next().v; want(':'); o[k] = literalJson(); if (!eat(',')) break; } want('}'); return o; }
    if (t.v === '-') return -next().v;
    return t.k === 'str' ? t.v : t.k === 'num' ? +t.v : { true: true, false: false, null: null }[t.v] ?? fail('Missing expression', t);
  }
  function atom(cx) {
    const t = next();
    if (t.k === 'str') return lit('string', t.v, t);
    if (t.k === 'num') return lit(t.v.includes('.') ? 'real' : 'long', +t.v, t);
    if (t.k === 'span') return lit('timespan', t.v, t);
    if (t.v === '(') { const e = expr(cx); want(')', 'Close the bracket.'); return { ...e, name: null, tok: e.tok || t }; }
    if (t.k !== 'id') fail('Missing expression', t, 'Something is missing here, such as a column name or a value.');
    if (t.v === 'true' || t.v === 'false') return lit('bool', t.v === 'true', t);
    if (is('(') && !(t.v === 'by')) return call(t, cx);
    const col = cx.cols?.findIndex(c => c.n === t.v) ?? -1;
    if (col >= 0) {
      if (cx.agg) fail(`The name '${t.v}' is not an aggregate or scalar function.`, t, `summarize needs a calculation here, such as max(${t.v}). To group by the column, put it after by.`);
      return { t: cx.cols[col].t, f: r => r[col], name: t.v, tok: t };
    }
    if (FN[t.v] || FNT[t.v] || AGG[t.v] && t.v !== 'count' || t.v === 'ago' || t.v === 'now') fail(`The function '${t.v}' requires an argument list.`, t, `Put brackets after the name: ${t.v === 'ago' ? 'ago(1d)' : `${t.v}( )`}.`);
    const l = lets.get(t.v);
    if (l && l.table) fail(`The name '${t.v}' is a table, and a single value is needed here.`, t);
    if (l) return { ...l.scalar, tok: t };
    return unknown(t, cx.cols || []);
  }
  function unknown(t, cols) {
    if (['by', 'on', 'asc', 'desc'].includes(t.v)) fail('Missing expression', t, `Something is missing before ${t.v}, such as a column name or a closing bracket.`);
    const names = cols.map(c => c.n);
    const swap = { TimeGenerated: 'Timestamp', Timestamp: 'TimeGenerated' }[t.v];
    fail(`The name '${t.v}' does not refer to any known column, table, variable or function.`, t,
      swap && names.includes(swap) ? `This table's time column is ${swap}. ${swap === 'Timestamp' ? 'Defender tables use Timestamp, Sentinel tables use TimeGenerated.' : 'Sentinel tables use TimeGenerated, Defender tables use Timestamp.'}`
      : t.v === 'count' && names.includes('count_') ? 'The column made by count() is called count_. Better: name it yourself, as in Total = count().'
      : didYou(t.v, names) || (Object.values(db.tables).some(x => x.cols.some(c => c[0] === t.v)) ? 'That column is not available at this step. An earlier project or summarize may have removed it, or it belongs to another table.' : 'If this is text, put it in quotes.'));
  }
  const args = cx => { want('('); const a = []; if (!is(')')) do a.push(expr(cx)); while (eat(',')); want(')', 'Close the bracket.'); return a; };
  function check(name, spec, a, t) {
    const kinds = spec ? spec.split(' ') : [], rep = kinds.at(-1)?.endsWith('*'), min = kinds.filter(k => !k.endsWith('?')).length;
    if (a.length < min || (!rep && a.length > kinds.length)) fail(`The function '${name}' expects ${min === kinds.length ? min : `${min} to ${kinds.length}`} argument${min === 1 && kinds.length === 1 ? '' : 's'}.`, t);
    a.forEach((x, i) => { const k = (kinds[i] || kinds.at(-1))[0]; if (k !== 'a' && !KIND[k].includes(x.t)) fail(`A value of type ${KNAME[k]} expected.`, x.tok || t, k === 's' ? 'Wrap it in tostring() first.' : k === 'd' && x.t === 'string' ? 'Write the date as datetime(2026-12-14).' : k === 'b' ? 'Give a test, such as ResultType != "0".' : ''); });
  }
  function call(t, cx) {
    const n = t.v;
    if (n === 'datetime') { want('('); const s = peek().s; while (!is(')') && peek().k !== 'end') next(); const e = peek().s; want(')'); const raw = src.slice(s, e).trim().replace(/^["']|["']$/g, ''), v = raw === 'null' ? null : parseDate(raw); if (v === null && raw !== 'null') fail('The date is not valid.', t, 'Write it as datetime(2026-12-14) or datetime(2026-12-14 08:30).'); return lit('datetime', v, t); }
    if (n === 'dynamic') { want('('); const v = literalJson(); want(')'); return lit('dynamic', v, t); }
    if (TYPES.includes(n) && is('null', 1)) { next(); next(); want(')'); return lit(n, null, t); }
    if (n === 'ago' || n === 'now') {
      const a = args(cx), x = a[0]; if (x && x.t !== 'timespan') fail('A value of type timespan expected.', x.tok || t, 'Write a length of time, such as ago(1d) or ago(12h).'); if (n === 'ago' && !x) fail("The function 'ago' expects 1 argument.", t, 'Write how far back to look, such as ago(1d).');
      return { t: 'datetime', f: r => db.now + (x ? (n === 'ago' ? -1 : 1) * x.f(r) : 0), tok: t };
    }
    if (AGG[n] || n === 'arg_max' || n === 'arg_min' || n === 'percentiles') {
      if (!cx.agg) fail(`The aggregate function '${n}' is not allowed in this context.`, t, `${n}() works on many rows at once, so it belongs in summarize.`);
      const inner = { cols: cx.cols };
      if (n === 'percentiles') { const [x, ...ps] = args(inner); if (!x || !ps.length) fail("The function 'percentiles' expects at least 2 arguments.", t); return { list: ps.map(q => ({ t: x.t === 'int' ? 'long' : x.t, name: `percentile_${x.name}_${q.lit}`, f: rows => pct(vals(rows, x.f), q.lit) })), tok: t }; }
      if (!AGG[n]) return best(t, inner);
      const [spec, type, name, f] = AGG[n], a = args(inner); check(n, spec, a, t);
      if (/^make_(set|list)/.test(n) && /^(datetime|timespan)$/.test(a[0].t)) { const x = a[0]; a[0] = { ...x, f: r => { const v = x.f(r); return nil(v) ? null : text(v, x.t); } }; }
      return { t: typeof type === 'function' ? type(a) : type, f: rows => f(rows, ...a.map(x => x.f)), name: name.endsWith('_') && !['count_', 'countif_'].includes(name) ? (a[0].name ? name + a[0].name + (n === 'percentile' ? `_${a[1].lit}` : '') : name) : name || a[0].name, tok: t };
    }
    if (FNT[n]) {
      const [min, max, type, f] = FNT[n], a = args(cx); if (a.length < min || a.length > max) fail(`The function '${n}' expects ${min === max ? min : `at least ${min}`} argument${min === 1 ? '' : 's'}.`, t);
      if ((n === 'iff' || n === 'iif' || n === 'case' || n === 'not') && a[0].t !== 'bool') fail('A value of type bool expected.', a[0].tok || t);
      return { t: type(a), f: r => f(a.map(x => x.f(r)), a), name: /^to/.test(n) ? a[0].name : null, tok: t };
    }
    if (n === 'toscalar') { want('('); const q = query(); want(')'); return { t: q.cols[0].t, f: once(() => q.rows()[0]?.[0] ?? null), tok: t }; }
    if (WINDOW.includes(n)) return windowed(t, args(cx), cx);
    if (n === 'series_decompose_anomalies') { const a = args(cx); check(n, 'y n? n? s? n? s? n?', a, t); const base = `${n}_${a[0].name || ''}`, f = r => decompose(a[0].f(r), a[1]?.f(r) ?? 1.5); return { list: ['ad_flag', 'ad_score', 'baseline'].map((k, i) => ({ t: 'dynamic', name: `${base}_${k}`, f: r => f(r)?.[i] ?? null })), tok: t }; }
    if (n === 'strcat') { const a = args(cx); return { t: 'string', f: r => a.map(x => text(x.f(r), x.t)).join(''), tok: t }; }
    if (FN[n]) {
      const [spec, type, f] = FN[n], a = args(cx); check(n, spec, a, t);
      if (/^(bin|floor)$/.test(n) && !(a[0].t === 'datetime' ? a[1].t === 'timespan' : a[0].t === a[1].t || (isNum(a[0].t) && isNum(a[1].t)))) fail(`The function '${n}' cannot round ${a[0].t} to ${a[1].t}.`, a[1].tok || t, a[0].t === 'datetime' ? 'Give a length of time, such as bin(Timestamp, 1h).' : '');
      return { t: typeof type === 'function' ? type(a) : type, f: r => { const v = a.map(x => x.f(r)); return nil(v[0]) && spec !== 'a*' ? null : f(...v); }, name: n === 'strlen' && a[0].name ? `strlen_${a[0].name}` : /^(bin|floor|split|parse_json|todynamic)$/.test(n) ? a[0].name : null, tok: t };
    }
    if (LATER.includes(n)) fail(`${n}() is real KQL, but this practice console does not have it.`, t);
    return fail(`The name '${n}' does not refer to any known function.`, t, didYou(n, [...WORDS.fns]) || (COMPARE.includes(n) ? `Put the column first: Column ${n} "text".` : ''));
  }
  function windowed(t, a, cx) {
    const n = t.v;
    if (cx.sorted === false) fail(`Function '${n}' cannot be invoked in current context. Details: the row set must be serialized.`, t, `${n}() needs rows in a known order. Put sort by before this step.`);
    if (n === 'prev' || n === 'next') { check(n, 'a n? a?', a, t); return { t: a[0].t, tok: t, f: r => { if (!at) return null; const z = at.rows[at.i + (n === 'prev' ? -1 : 1) * (a[1]?.f(r) ?? 1)]; return z ? a[0].f(z) : a[2]?.f(r) ?? (a[0].t === 'string' ? '' : null); } }; }
    check(n, n === 'row_number' ? 'n? b?' : 'n b?', a, t);
    let of = null, out = [];
    const f = r => { if (!at) return null; if (of !== at.rows) { const { rows } = at; let v = null; out = walk(rows, x => { const again = v === null || a[1]?.f(x) === true; v = n === 'row_number' ? (again ? a[0]?.f(x) ?? 1 : v + 1) : (again ? 0 : v) + (a[0].f(x) ?? 0); return v; }); of = rows; } return out[at.i]; };
    return { t: n === 'row_number' ? 'long' : a[0].t, f, tok: t };
  }
  // arg_max and arg_min keep a whole row, so they make several columns.
  function best(t, cx) {
    want('('); const by = expr(cx), keep = [];
    while (eat(',')) { if (eat('*')) keep.push('*'); else keep.push(expr(cx)); }
    want(')');
    const sign = t.v === 'arg_max' ? 1 : -1, pick = rows => { let b = null, bv = null; for (const r of rows) { const v = by.f(r); if (!nil(v) && (bv === null || compare(v, bv) * sign > 0)) { b = r; bv = v; } } return b || rows[0]; };
    return { many: true, pick, by, keep, t: by.t, f: () => null, tok: t };
  }

  /* ----- tables. A step is { cols: [{ n, t }], rows: () => [[...]] } ----- */
  const named = (cx, used) => {           // "New = expression" or just an expression
    const t = peek(); let name = null;
    if (t.k === 'id' && is('=', 1)) { name = t.v; p += 2; }
    let names = null, k = 1;
    if (t.v === '(' && t.k === 'op') { while (peek(k).k === 'id' && is(',', k + 1)) k += 2; if (peek(k).k === 'id' && is(')', k + 1) && is('=', k + 2)) { names = T.slice(p + 1, p + k + 1).filter(x => x.k === 'id').map(x => x.v); p += k + 3; } }
    const e = expr(cx);
    if (is('=')) fail('Expected: ,', peek(), 'To name a column, put the new name first: New = Old.');
    return { e, name, names, tok: t, used };
  };
  const listOf = f => { const a = [f()]; while (eat(',')) a.push(f()); const t = peek(); if (t.k === 'id' && !['by', 'on', 'to', 'step', 'with'].includes(t.v) && !OPERATORS.includes(t.v)) fail('Expected: ,', t, 'Put a comma between items, and by before the columns to group on.'); return a; };
  // Some functions make several columns. (A, B, C) = names them all, and one name goes to the first.
  const many = x => (!x.e.list ? [x] : x.e.list.map((e, i) => ({ ...x, e, name: x.names ? x.names[i] ?? null : i ? null : x.name })).slice(0, x.names?.length));
  const dup = (cols, n) => { let k = n, i = 0; while (cols.some(c => c.n === k)) k = n + ++i; return k; };
  const auto = items => { let i = 0; return items.map(x => x.name || x.e.name || `Column${++i}`); };
  const colAt = (cols, t) => { const i = cols.findIndex(c => c.n === t.v); if (i < 0) unknown(t, cols); return i; };
  const once = f => { let v; return () => v || (v = f()); };
  // Column lists that allow wildcards: Name, Pre*, *fix
  const pattern = cols => {
    let s = '', a = peek(); while (peek().k === 'id' || is('*')) { const t = peek(); if (s && t.s !== T[p - 1].e) break; s += t.v; next(); }
    if (!s) fail('Expected: column name', a);
    if (!s.includes('*')) return [colAt(cols, a)];
    const re = new RegExp(`^${s.replace(/\*/g, '.*')}$`); return cols.map((c, i) => (re.test(c.n) ? i : -1)).filter(i => i >= 0);
  };
  const option = (name, f) => { if (is(name) && is('=', 1)) { p += 2; return f ? f() : next().v; } return undefined; };

  function source() {
    const t = peek();
    if (t.v === '(' && t.k === 'op') { next(); const q = query(); want(')', 'Close the bracket.'); return q; }
    if (t.v === 'union' && t.k === 'id') { next(); return union(null); }
    if (t.v === 'search') { next(); return search(null); }
    if (t.v === 'materialize' && is('(', 1)) { p += 2; const q = query(); want(')'); return q; }
    if (t.v === 'range' && t.k === 'id') {
      next(); const n = ident('column name').v; want('from'); const a = expr({ cols: [] }); want('to'); const b = expr({ cols: [] }); want('step'); const s = expr({ cols: [] });
      return { cols: [{ n, t: a.t }], sorted: true, rows: () => { const out = [], by = s.f([]), z = b.f([]); for (let v = a.f([]); by > 0 && v <= z && out.length < 1e5; v += by) out.push([v]); return out; } };
    }
    if (t.v === 'print') { next(); const items = listOf(() => named({ cols: [] })); let i = 0; const cols = items.map(x => ({ n: x.name || x.e.name || `print_${i++}`, t: x.e.t })); return { cols, rows: () => [items.map(x => x.e.f([]))] }; }
    if (t.v === 'datatable') {
      next(); want('('); const cols = listOf(() => { const n = ident('column name').v; want(':'); return { n, t: next().v }; }); want(')'); want('[');
      const v = []; while (!is(']')) { v.push(expr({ cols: [] }).f([])); if (!eat(',')) break; } want(']');
      return { cols, rows: () => Array.from({ length: Math.floor(v.length / cols.length) }, (_, i) => v.slice(i * cols.length, (i + 1) * cols.length)) };
    }
    if (t.k === 'end') fail('The query is empty.', t, 'Start with a table name, such as DeviceProcessEvents.');
    if (t.k !== 'id') fail('Expected: table name', t, t.v === '|' ? 'A query starts with a table name. The first pipe comes after it.' : 'A query starts with a table name.');
    next();
    const l = lets.get(t.v); if (l?.table) return l.table;
    const tb = Object.hasOwn(db.tables, t.v) && db.tables[t.v];
    if (tb) return { cols: tb.cols.map(([n, ty]) => ({ n, t: ty })), rows: () => tb.rows };
    if (LATER.includes(t.v)) fail(`${t.v} is real KQL, but this practice console does not have it.`, t);
    if (OPERATORS.includes(t.v)) fail('The operator cannot be the first operator in a query.', t, 'Start with a table name, then a pipe.');
    return fail(`The name '${t.v}' does not refer to any known table, tabular variable or function.`, t, didYou(t.v, tableNames()) || 'Open the table list to see what this practice data holds.');
  }

  function query(stages) {
    const s0 = peek().s; let q = source(); q = { ...q, rows: once(q.rows) };
    const mark = from => stages?.push({ text: src.slice(from, T[p - 1].e), cols: q.cols, rows: q.rows });
    mark(s0);
    while (is('|')) { const s = next().s; q = step(q); q = { ...q, rows: once(q.rows) }; mark(s); if (q.render) break; }
    return q;
  }

  function step(q) {
    const t = next(), { cols, rows } = q, o = t.v, cx = { cols, sorted: !!q.sorted || o === 'serialize' };
    if (t.k === 'end') fail('Query operator expected.', t, 'Something must follow the pipe. Remove the last pipe or add a step.');
    if (t.k === 'str' || !OPERATORS.includes(o)) {
      if (LATER.includes(o)) fail(`${o} is real KQL, but this practice console does not have it.`, t);
      fail('Query operator expected.', t, didYou(String(o), OPERATORS) || (FN[o] || AGG[o] ? `${o}() is a function. After a pipe comes a step such as where or summarize.` : 'After a pipe comes a step such as where, project, or summarize.'));
    }
    switch (o) {
      case 'where': case 'filter': {
        if (is('|') || peek().k === 'end') fail('Missing expression', peek(), 'Add a test after where, such as where ActionType == "LogonFailed".');
        const e = expr(cx);
        if (is('=')) fail('The expression must have the type bool.', peek(), 'A single = gives something a name. To compare, use == or =~.');
        if (e.t !== 'bool' && e.t !== 'dynamic') fail('The expression must have the type bool.', e.tok || t, 'where needs a test that is true or false.');
        return { cols, rows: () => { const all = rows(), ok = walk(all, r => e.f(r) === true); return all.filter((_, i) => ok[i]); }, sorted: q.sorted };
      }
      case 'project': case 'extend': case 'serialize': {
        if (o === 'serialize' && (is('|') || is(')') || is(';') || peek().k === 'end')) return { cols, rows, sorted: true };
        const items = listOf(() => named(cx)).flatMap(many), names = auto(items);
        if (o === 'project') { const out = []; items.forEach((x, i) => { if (out.some(c => c.n === names[i]) && (x.name || cols.some(c => c.n === x.tok.v))) fail(`A column with the name '${names[i]}' is already declared.`, x.tok, 'Give one of them another name: New = Column.'); out.push({ n: dup(out, names[i]), t: x.e.t }); }); return { cols: out, rows: () => walk(rows(), r => items.map(x => x.e.f(r))), sorted: q.sorted }; }
        const out = [...cols], to = names.map((n, i) => { const c = { n, t: items[i].e.t }; let k = out.findIndex(z => z.n === n); if (k < 0) k = out.length; out[k] = c; return k; });
        return { cols: out, rows: () => walk(rows(), r => { const z = [...r]; items.forEach((x, i) => { z[to[i]] = x.e.f(r); }); return z; }), sorted: q.sorted || o === 'serialize' };
      }
      case 'project-away': case 'project-keep': case 'project-reorder': {
        const hit = listOf(() => pattern(cols)).flat(), all = cols.map((_, i) => i);
        const ix = o === 'project-away' ? all.filter(i => !hit.includes(i)) : o === 'project-keep' ? all.filter(i => hit.includes(i)) : [...new Set([...hit, ...all])];
        return { cols: ix.map(i => cols[i]), rows: () => rows().map(r => ix.map(i => r[i])), sorted: q.sorted };
      }
      case 'project-rename': {
        const out = cols.map(c => ({ ...c }));
        listOf(() => { const n = ident('new name').v; want('=', 'Write New = Old.'); out[colAt(cols, next())].n = n; });
        return { cols: out, rows, sorted: q.sorted };
      }
      case 'distinct': {
        if (eat('*')) return { cols, rows: () => group(rows(), r => r).map(g => g[0]) };
        const items = listOf(() => named(cx)), names = auto(items);
        return { cols: items.map((x, i) => ({ n: names[i], t: x.e.t })), rows: () => group(rows(), r => items.map(x => x.e.f(r))).map(g => g.key) };
      }
      case 'count': return { cols: [{ n: 'Count', t: 'long' }], rows: () => [[rows().length]] };
      case 'take': case 'limit': { const n = whole(cx, o); return { cols, rows: () => rows().slice(0, n), sorted: q.sorted }; }
      case 'top': { const n = whole(cx, o); want('by', `Say what to rank by: top ${n} by Timestamp.`); const k = [order(cx)]; return { cols, rows: () => sorted(rows(), k).slice(0, n), sorted: true }; }
      case 'sort': case 'order': { want('by', 'Write sort by, then a column.'); const k = listOf(() => order(cx)); return { cols, rows: () => sorted(rows(), k), sorted: true }; }
      case 'getschema': return { cols: [{ n: 'ColumnName', t: 'string' }, { n: 'ColumnOrdinal', t: 'long' }, { n: 'DataType', t: 'string' }, { n: 'ColumnType', t: 'string' }], rows: () => cols.map((c, i) => [c.n, i, `System.${{ int: 'Int32', long: 'Int64', real: 'Double', bool: 'SByte', datetime: 'DateTime', timespan: 'TimeSpan', dynamic: 'Object' }[c.t] || 'String'}`, c.t]) };
      case 'summarize': return summarize(q, t);
      case 'join': case 'lookup': return join(q, o, t);
      case 'union': return union(q);
      case 'mv-expand': return expand(q);
      case 'parse': case 'parse-where': return parse(q, o);
      case 'make-series': return series(q);
      case 'search': return search(q);
      case 'evaluate': return evaluate(q);
      default: { const k = ident('chart type').v; if (eat('with')) { want('('); while (peek().k !== 'end' && !is(')')) next(); want(')'); } else while (peek().k === 'id' && is('=', 1)) p += 3; if (is('|')) fail('render must be the last step.', peek(), 'Move render to the end of the query.'); return { cols, rows, render: k, sorted: q.sorted }; }
    }
  }
  const whole = (cx, o) => { const t = peek(), e = add({ cols: [] }); if (!isNum(e.t)) fail('A value of type long expected.', t, `Write how many rows: ${o} 10.`); return e.f([]); };
  function order(cx) {
    const e = expr(cx), asc = eat('asc') ? true : (eat('desc'), false); let first = asc;
    if (e.t === 'dynamic') fail("The value of type 'dynamic' is not allowed in this context.", e.tok, 'Wrap it in tostring() first.');
    if (eat('nulls')) { const w = next().v; if (w !== 'first' && w !== 'last') fail('Expected: first or last', peek(-1)); first = w === 'first'; }
    return { f: e.f, asc, first };
  }
  const sorted = (rows, keys) => rows.map(r => [keys.map(k => k.f(r)), r]).sort((a, b) => {
    for (let i = 0; i < keys.length; i++) { const x = a[0][i], y = b[0][i]; if (nil(x) || nil(y)) { if (nil(x) && nil(y)) continue; return nil(x) === keys[i].first ? -1 : 1; } const c = compare(x, y); if (c) return keys[i].asc ? c : -c; }
    return 0;
  }).map(x => x[1]);
  function group(rows, key) { const m = new Map(); for (const r of rows) { const k = key(r), s = k.map(keyOf).join('\u0001'); let g = m.get(s); if (!g) { g = []; g.key = k; m.set(s, g); } g.push(r); } return [...m.values()]; }

  function summarize({ cols, rows }, t) {
    const aggs = is('by') ? [] : listOf(() => named({ cols, agg: true })).flatMap(many);
    const keys = eat('by') ? listOf(() => named({ cols })) : [];
    if (!aggs.length && !keys.length) fail('Missing expression', peek(), 'Say what to work out, such as summarize count() by DeviceName.');
    for (const k of keys) if (k.e.t === 'dynamic') fail("The value of type 'dynamic' is not allowed in this context.", k.e.tok || t, 'Wrap it in tostring() to group by it.');
    const kn = auto(keys), out = kn.map((n, i) => ({ n, t: keys[i].e.t })), make = [];
    let i = 0;
    for (const x of aggs) {
      if (!x.e.many) { out.push({ n: dup(out, x.name || x.e.name || `Column${++i}`), t: x.e.t }); make.push(g => [x.e.f(g)]); continue; }
      const { by, keep, pick } = x.e, parts = [[x.name || by.name || 'Column1', by]];
      for (const k of keep) if (k === '*') cols.forEach((c, j) => { if (!kn.includes(c.n) && !parts.some(z => z[0] === c.n)) parts.push([c.n, { t: c.t, f: r => r[j] }]); }); else parts.push([k.name || 'Column1', k]);
      parts.forEach(([n, e]) => out.push({ n: dup(out, n), t: e.t }));
      make.push(g => { const r = pick(g); return parts.map(([, e]) => (r ? e.f(r) : null)); });
    }
    return { cols: out, rows: () => { const g = keys.length ? group(rows(), r => keys.map(k => k.e.f(r))) : [Object.assign([...rows()], { key: [] })]; return g.map(x => [...x.key, ...make.flatMap(m => m(x))]); } };
  }

  const KINDS = ['innerunique', 'inner', 'leftouter', 'rightouter', 'fullouter', 'leftanti', 'anti', 'leftantisemi', 'rightanti', 'rightantisemi', 'leftsemi', 'rightsemi'];
  function join(L, o, tok) {
    let kind = o === 'lookup' ? 'leftouter' : 'innerunique';
    while (peek().k === 'id' && is('=', 1) || is('hint')) { if (eat('hint')) { want('.'); next(); want('='); next(); continue; } const k = next(); next(); const v = next(); if (k.v === 'kind') { kind = v.v; if (!KINDS.includes(kind)) fail(`Expected one of: ${KINDS.join(', ')}`, v, didYou(String(kind), KINDS)); } }
    const R = source(); want('on', 'Say which column links the two tables: on AccountName.');
    const pairs = listOf(() => {
      const t = next();
      if (t.v === '$left' || t.v === '$right') {
        const side = x => { want('.'); const c = next(); return { side: x.v, c, i: colAt(x.v === '$left' ? L.cols : R.cols, c) }; };
        const a = side(t); want('==', 'Only == is allowed after on.'); const z = next(); if (z.v !== '$left' && z.v !== '$right') fail('Expected: $left or $right', z, 'Write $left.Name == $right.Name.'); const b = side(z);
        if (a.side === b.side) fail('One side must be $left and the other $right.', z); return a.side === '$left' ? [a.i, b.i, a.c] : [b.i, a.i, b.c];
      }
      const l = L.cols.findIndex(c => c.n === t.v), r = R.cols.findIndex(c => c.n === t.v);
      if (l < 0 || r < 0) fail(`The column '${t.v}' must exist on both sides of the join.`, t, `It is missing on the ${l < 0 ? 'left' : 'right'}. If the names differ, write $left.Name == $right.OtherName.`);
      return [l, r, t];
    });
    for (const [l, r, t] of pairs) if (!comparable(L.cols[l], R.cols[r])) fail(`The join columns have different types: ${L.cols[l].t} and ${R.cols[r].t}.`, t);
    const rk = pairs.map(x => x[1]), lk = pairs.map(x => x[0]), RR = once(R.rows);
    const keep = R.cols.map((_, i) => i).filter(i => o === 'join' || !rk.includes(i));
    const key = ix => r => { const v = ix.map(i => r[i]); return v.some(nil) ? null : v.map(keyOf).join('\u0001'); };
    const LK = key(lk), RK = key(rk), side = kind.startsWith('right') && kind !== 'rightouter' ? 'right' : /anti|semi/.test(kind) ? 'left' : '';
    if (side) {
      const [A, B, ak, bk] = side === 'left' ? [L.rows, RR, LK, RK] : [RR, L.rows, RK, LK], hit = !kind.includes('anti');
      return { cols: side === 'left' ? L.cols : R.cols, rows: () => { const s = new Set(B().map(bk)); return A().filter(r => { const k = ak(r); return (k !== null && s.has(k)) === hit; }); } };
    }
    const cols = [...L.cols]; keep.forEach(i => cols.push({ n: dup(cols, R.cols[i].n), t: R.cols[i].t }));
    return { cols, rows: () => {
      const m = new Map(); for (const r of RR()) { const k = RK(r); if (!m.has(k)) m.set(k, []); m.get(k).push(r); }
      const out = [], seen = new Set(), none = c => c.map(x => (x.t === 'string' ? '' : null)), used = new Set();
      for (const l of L.rows()) {
        const k = LK(l); if (kind === 'innerunique') { if (seen.has(k)) continue; seen.add(k); }
        const hits = k === null ? null : m.get(k);
        if (hits) { used.add(k); for (const r of hits) out.push([...l, ...keep.map(i => r[i])]); if (out.length > 200000) fail('Query stopped due to excessive resource consumption.', tok, 'The join makes too many rows. Filter both sides first.'); }
        else if (kind === 'leftouter' || kind === 'fullouter') out.push([...l, ...none(keep.map(i => R.cols[i]))]);
      }
      if (kind === 'rightouter' || kind === 'fullouter') for (const r of RR()) if (!used.has(RK(r))) out.push([...none(L.cols), ...keep.map(i => r[i])]);
      return out;
    } };
  }

  function union(q) {
    let kind = 'outer', src0 = null;
    while (peek().k === 'id' && is('=', 1)) { const k = next().v; next(); const v = next().v; if (k === 'kind') kind = v; if (k === 'withsource') src0 = v; }
    const parts = q ? [['', q]] : [];
    listOf(() => {
      const t = peek();
      if (t.k === 'id' && is('*', 1) && peek(1).s === t.e) { p += 2; const hit = Object.keys(db.tables).filter(n => n.startsWith(t.v)); if (!hit.length) fail(`No table name starts with ${t.v}.`, t); hit.forEach(n => parts.push([n, { cols: db.tables[n].cols.map(([a, b]) => ({ n: a, t: b })), rows: () => db.tables[n].rows }])); } else parts.push([t.k === 'id' ? t.v : '', source()]);
    });
    const types = new Map(); for (const [, x] of parts) for (const c of x.cols) { if (!types.has(c.n)) types.set(c.n, new Set()); types.get(c.n).add(c.t); }
    const nameOf = c => (types.get(c.n).size > 1 ? `${c.n}_${c.t}` : c.n), out = src0 ? [{ n: src0, t: 'string' }] : [];
    for (const [, x] of parts) for (const c of x.cols) if (!out.some(z => z.n === nameOf(c)) && (kind !== 'inner' || parts.every(y => y[1].cols.some(z => z.n === c.n && z.t === c.t)))) out.push({ n: nameOf(c), t: c.t });
    return { cols: out, rows: () => parts.flatMap(([n, x]) => { const at = out.map((c, i) => (src0 && !i ? -2 : x.cols.findIndex(z => nameOf(z) === c.n))); return x.rows().map(r => at.map((i, j) => (i === -2 ? n : i < 0 ? (out[j].t === 'string' ? '' : null) : r[i]))); }) };
  }

  function expand({ cols, rows }) {
    const items = listOf(() => { const x = named({ cols }); let t = 'dynamic'; if (eat('to')) { want('typeof'); want('('); t = next().v; want(')'); } if (x.e.t !== 'dynamic') fail('The expression must have the type dynamic.', x.tok, 'mv-expand opens up a list. This column holds a single value.'); return { ...x, to: t }; });
    const names = auto(items), out = [...cols], at = names.map((n, i) => { let k = out.findIndex(c => c.n === n); if (k < 0) k = out.length; out[k] = { n, t: items[i].to }; return k; });
    const cast = (v, t) => (t === 'string' ? text(v) : t === 'dynamic' ? v : t === 'datetime' ? parseDate(v) : toNum(v));
    return { cols: out, rows: () => rows().flatMap(r => {
      const a = items.map(x => { const v = x.e.f(r); return Array.isArray(v) ? v : v && typeof v === 'object' ? Object.entries(v).map(([k, z]) => ({ [k]: z })) : [v]; }), n = Math.max(1, ...a.map(x => x.length));
      return Array.from({ length: n }, (_, i) => { const z = [...r]; a.forEach((v, j) => { z[at[j]] = nil(v[i]) ? (items[j].to === 'string' ? '' : null) : cast(v[i], items[j].to); }); return z; });
    }) };
  }

  // parse Column with "text" Name:type "text" *
  function parse({ cols, rows, sorted }, o) {
    const kind = option('kind') || 'simple'; option('flags'); const e = expr({ cols }); want('with', 'Write parse Column with, then the pattern.');
    if (e.t !== 'string') fail('A value of type string expected.', e.tok, 'parse reads text. Wrap the column in tostring() first.');
    let re = '', open = false; const got = [], esc = s => (kind === 'regex' ? s : s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    while (!is('|') && !is(')') && !is(';') && peek().k !== 'end') {
      const t = next();
      if (t.v === '*' && t.k === 'op') { re += '[\\s\\S]*?'; open = true; } else if (t.k === 'str') { re += esc(t.v); open = false; } else if (t.k === 'id') { let ty = 'string'; if (eat(':')) { ty = next().v; if (!TYPES.includes(ty)) fail('Expected: type name', peek(-1), `Use one of: ${TYPES.join(', ')}.`); } got.push({ n: t.v, t: ty, tok: t }); re += isNum(ty) ? '\\s*(-?[\\d.]+)' : '([\\s\\S]*?)'; open = false; } else fail('Expected: text in quotes, a column name, or *', t, 'A pattern is text and names in turn: "from " Sender " to " *.');
    }
    if (!got.length) fail('Expected: column name', peek(), 'The pattern needs at least one name for what to take out.');
    const rx = regex(`^${re}${open ? '' : '$'}`, e.tok), out = [...cols], to = got.map(c => { let k = out.findIndex(z => z.n === c.n); if (k < 0) k = out.length; out[k] = { n: c.n, t: c.t }; return k; });
    const cast = (v, t) => (t === 'string' ? v : t === 'datetime' ? parseDate(v) : t === 'dynamic' ? json(v) : toNum(v)), none = t => (t === 'string' ? '' : null);
    return { cols: out, sorted, rows: () => rows().flatMap(r => { const m = text(e.f(r)).match(rx); if (!m && o === 'parse-where') return []; const z = [...r]; got.forEach((c, i) => { z[to[i]] = m ? cast(m[i + 1], c.t) : none(c.t); }); return [z]; }) };
  }
  // make-series fills every time slot, also the empty ones, and keeps each group on one row.
  function series({ cols, rows }) {
    const aggs = listOf2(() => { const x = named({ cols, agg: true }); if (x.e.many || x.e.list) fail('make-series needs a function that gives one value.', x.tok); let d = 0; if (eat('default')) { want('='); d = expr({ cols: [] }).f([]); } return { ...x, d }; });
    want('on', 'Say which time column to use: on Timestamp.'); const ax = expr({ cols }), one = () => expr({ cols: [] });
    let a = null, b = null, s; if (eat('from')) a = one(); if (eat('to')) b = one(); want('step', 'Say how wide each slot is: step 1h.'); s = one();
    if (!(ax.t === 'datetime' ? s.t === 'timespan' : isNum(ax.t) && isNum(s.t))) fail(`The step does not fit a column of type ${ax.t}.`, s.tok, 'Give a length of time, such as step 1h.');
    const keys = eat('by') ? listOf(() => named({ cols })) : [], kn = auto(keys);
    const out = kn.map((n, i) => ({ n, t: keys[i].e.t })); let i = 0;
    for (const x of aggs) out.push({ n: dup(out, x.name || x.e.name || `Column${++i}`), t: 'dynamic' });
    out.push({ n: dup(out, ax.name || 'Column1'), t: 'dynamic' });
    return { cols: out, rows: () => {
      const all = rows().filter(r => !nil(ax.f(r))), v = all.map(r => ax.f(r)), w = s.f([]), lo = a ? a.f([]) : floor(Math.min(...v), w), hi = b ? b.f([]) : floor(Math.max(...v), w) + 1, n = all.length ? Math.max(0, Math.ceil((hi - lo) / w)) : 0;
      if (n > 1e5) fail('Query stopped due to excessive resource consumption.', s.tok, 'There are too many time slots. Use a longer step.');
      const inside = all.filter(r => { const x = ax.f(r); return x >= lo && x < hi; }), axis = Array.from({ length: n }, (_, k) => boxed(lo + k * w, ax.t));
      return (keys.length ? group(inside, r => keys.map(k => k.e.f(r))) : [Object.assign(inside, { key: [] })]).map(g => { const slot = Array.from({ length: n }, () => []); g.forEach(r => slot[Math.floor((ax.f(r) - lo) / w)].push(r)); return [...g.key, ...aggs.map(x => slot.map(z => (z.length ? x.e.f(z) : x.d))), axis]; });
    } };
  }
  const listOf2 = f => { const a = [f()]; while (eat(',')) a.push(f()); return a; };
  // search looks in every column of every table, unless it is told which.
  function search(q) {
    option('kind'); let parts;
    if (!q && eat('in')) { want('('); parts = listOf(() => { const t = ident('table name'); if (!Object.hasOwn(db.tables, t.v)) fail(`The name '${t.v}' does not refer to any known table, tabular variable or function.`, t, didYou(t.v, tableNames())); return t.v; }); want(')'); }
    const from = q ? [['', q]] : (parts || Object.keys(db.tables)).map(n => [n, { cols: db.tables[n].cols.map(([a, b]) => ({ n: a, t: b })), rows: () => db.tables[n].rows }]);
    const all = [{ n: '$table', t: 'string' }]; for (const [, x] of from) for (const c of x.cols) if (!all.some(z => z.n === c.n)) all.push(c);
    const has = (v, w) => { const t = text(v).toLowerCase(); return w.includes('*') ? new RegExp(w.toLowerCase().split('*').map(x => x.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('.*')).test(t) : term(t, w.toLowerCase(), 1, 1); };
    const cx = { cols: all }, any = () => { let a = both(); while (eat('or')) { const x = a, y = both(); a = r => x(r) || y(r); } return a; }, both = () => { let a = unit(); while (eat('and')) { const x = a, y = unit(); a = r => x(r) && y(r); } return a; };
    const unit = () => {
      const t = peek();
      if (t.k === 'str' && (peek(1).k === 'end' || is('and', 1) || is('or', 1) || is(')', 1) || is('|', 1) || is(';', 1))) { next(); return r => r.some((v, i) => i && !nil(v) && v !== '' && has(v, t.v)); }
      if (t.v === '(' && t.k === 'op') { next(); const e = any(); want(')'); return e; }
      if (t.k === 'id' && is(':', 1)) { const i = colAt(all, t); p += 2; const w = next(); return r => has(r[i], text(w.v)); }
      const e = cmp(cx); if (e.t !== 'bool') fail('The expression must have the type bool.', e.tok || t, 'Give text in quotes, or a test such as UrlCount > 0.'); return r => e.f(r) === true;
    };
    const test = any();
    return { cols: all, rows: () => from.flatMap(([n, x]) => { const ix = all.map(c => x.cols.findIndex(z => z.n === c.n)); return x.rows().map(r => ix.map((i, j) => (!j ? n : i < 0 ? (all[j].t === 'string' ? '' : null) : r[i]))); }).filter(test) };
  }
  // Only the bag_unpack plugin: every key of an object becomes a column.
  function evaluate({ cols, rows }) {
    const t = ident('plugin name'); if (t.v !== 'bag_unpack') fail(`The plugin ${t.v} is real KQL, but this practice console does not have it.`, t, 'It runs bag_unpack(Column).');
    want('('); const c = next(), i = colAt(cols, c); if (cols[i].t !== 'dynamic') fail('The expression must have the type dynamic.', c, 'Turn the text into an object first with parse_json().'); const pre = eat(',') ? next().v : ''; want(')');
    const all = rows(), names = [...new Set(all.flatMap(r => (r[i] && typeof r[i] === 'object' && !Array.isArray(r[i]) ? Object.keys(r[i]) : [])))], rest = cols.map((_, k) => k).filter(k => k !== i);
    const types = names.map(n => { const v = all.map(r => r[i]?.[n]).filter(x => !nil(x)); return v.every(x => typeof x === 'string') ? 'string' : v.every(x => typeof x === 'boolean') ? 'bool' : v.every(Number.isInteger) ? 'long' : v.every(x => typeof x === 'number') ? 'real' : 'dynamic'; });
    return { cols: [...rest.map(k => cols[k]), ...names.map((n, k) => ({ n: pre + n, t: types[k] }))], rows: () => all.map(r => [...rest.map(k => r[k]), ...names.map((n, k) => r[i]?.[n] ?? (types[k] === 'string' ? '' : null))]) };
  }

  /* ----- statements ----- */
  while (is('let')) {
    next(); const n = ident('name'); want('=');
    if (is('(') && (is(')', 1) || is(':', 2))) fail('Functions made with let are real KQL, but this practice console does not have them.', peek());
    const t = peek(), tab = (t.k === 'id' && !is('(', 1) && (Object.hasOwn(db.tables, t.v) || lets.get(t.v)?.table)) || ['union', 'print', 'datatable', 'range', 'search', 'materialize'].includes(t.v) && t.k === 'id';
    // A misspelled table followed by a pipe should be reported as a table, not as a value.
    if (tab || (t.k === 'id' && is('|', 1))) { const q = query(); lets.set(n.v, { table: q }); } else { const e = expr({ cols: [] }); lets.set(n.v, { scalar: { t: e.t, f: () => e.f([]), lit: e.lit } }); }
    want(';', 'A let line must end with a semicolon.');
    while (eat(';'));
  }
  if (peek().k === 'end' && lets.size) fail('The query has no table to show.', end, 'After the let lines, add the query itself.');
  const stages = [], q = query(stages);
  eat(';');
  if (peek().k !== 'end') {
    const t = peek();
    fail(OPERATORS.includes(t.v) ? 'Expected: |' : `'${t.v}' is not expected here.`, t, OPERATORS.includes(t.v) ? `Put a pipe before ${t.v}.` : t.v === '=' ? 'To compare, use == or =~.' : t.v === ')' ? 'There is no opening bracket for this one.' : 'A pipe, a comma, or an operator such as == may be missing before it.');
  }
  const done = stages.map(s => ({ text: s.text, cols: s.cols, rows: s.rows() }));
  return { cols: q.cols, rows: done.at(-1).rows, stages: done, render: q.render };
}

// A small PowerShell for the practice console of the Teams course: variables, pipelines, script blocks, foreach,
// lists, hash tables, and the usual formatting. It knows no cmdlets about Teams; those come in as `cmds` (see cmds.js).

import { readCsv, writeCsv } from '../net/ps-files.js';

export class PsError extends Error { constructor(msg, hint = '', line = 0) { super(msg); this.hint = hint; this.line = line; } }
const low = s => String(s).toLowerCase();

/* ---------- parser ---------- */
const STOP = new Set(['|', ';', '\n', ')', '}', ',']);
export function parse(src) {
  let i = 0;
  const line = () => src.slice(0, i).split('\n').length;
  const fail = (m, h) => { throw new PsError(m, h, line()); };
  // Spaces, a backtick at the end of a line, and comments. Line breaks only where they mean nothing.
  function ws(nl) {
    for (;;) {
      if (/[ \t\r]/.test(src[i] || '') || (nl && src[i] === '\n')) i++;
      else if (src[i] === '`' && /^`[ \t\r]*\n/.test(src.slice(i))) i = src.indexOf('\n', i) + 1;
      else if (src[i] === '#') { while (i < src.length && src[i] !== '\n') i++; } else return;
    }
  }
  const eat = (c, nl = true) => { ws(nl); if (src[i] !== c) fail(`Missing '${c}'.`, 'A bracket or quote was opened and never closed.'); i++; };
  function block(end) {
    const out = [];
    for (;;) {
      ws(true); while (src[i] === ';') { i++; ws(true); }
      if (i >= src.length) { if (end) fail(`Missing '${end}'.`, 'A bracket was opened and never closed.'); return out; }
      if (src[i] === end) { i++; return out; }
      if (src[i] === '}' || src[i] === ')') fail(`Unexpected token '${src[i]}'.`, 'There is one closing bracket too many.');
      const at = line(), s = statement(); s.line = at; out.push(s);
      ws(); if (i < src.length && ![';', '\n', end].includes(src[i])) fail(`Unexpected token '${src.slice(i).split(/\s/)[0]}'.`, 'Put each command on its own line, or join two with a pipe.');
    }
  }
  function statement() {
    const as = /^\$([A-Za-z_]\w*)\s*=(?!=)/.exec(src.slice(i));
    if (as) { i += as[0].length; ws(true); return { k: 'set', name: low(as[1]), value: pipeline() }; }
    const fe = /^foreach\s*\(\s*\$(\w+)\s+in\s+/i.exec(src.slice(i));
    if (fe) { i += fe[0].length; const list = pipeline(); eat(')'); eat('{'); return { k: 'each', name: low(fe[1]), list, body: block('}') }; }
    if (/^if\s*\(/i.test(src.slice(i))) {
      i += 2; eat('('); const test = pipeline(); eat(')'); eat('{'); const yes = block('}'), at = i; ws(true);
      if (/^else\s*\{/i.test(src.slice(i))) { i = src.indexOf('{', i) + 1; return { k: 'if', test, yes, no: block('}') }; }
      i = at; return { k: 'if', test, yes, no: [] };
    }
    return pipeline();
  }
  function pipeline() {
    const parts = [];
    for (;;) {
      ws(parts.length > 0);
      parts.push(/[$(@"'\d![]/.test(src[i] || '') || /^-not\b/i.test(src.slice(i)) ? { k: 'expr', e: expr() } : command());
      ws(); if (src[i] !== '|') return { k: 'pipe', parts };
      i++;
    }
  }
  function command() {
    const m = /^(\?|%|[A-Za-z][\w-]*)/.exec(src.slice(i));
    if (!m) fail(i >= src.length ? 'An empty pipe is not allowed.' : `Unexpected token '${src[i]}'.`, 'A command starts with a name such as Get-Team.');
    i += m[0].length;
    const c = { k: 'cmd', name: m[0], pos: [], named: [], line: line() };
    for (;;) {
      ws();
      if (i >= src.length || STOP.has(src[i])) return c;
      const p = /^-([A-Za-z]\w*)(:?)/.exec(src.slice(i));
      if (p) {
        i += p[0].length; if (!p[2]) ws();
        const more = i < src.length && !STOP.has(src[i]) && !/^-[A-Za-z]/.test(src.slice(i));
        c.named.push([p[1], more ? list(arg) : null]);
      } else c.pos.push(list(arg));
    }
  }
  function list(item) {
    const a = [item()];
    for (;;) { ws(); if (src[i] !== ',') return a.length > 1 ? { k: 'list', a } : a[0]; i++; ws(true); a.push(item()); }
  }
  // A value after a cmdlet: like an expression, but plain words need no quotes.
  function arg() {
    if (/[$("'{]/.test(src[i]) || /^@[({]/.test(src.slice(i))) return postfix();
    let j = i; while (j < src.length && !/[\s;|,)}]/.test(src[j])) j++;
    if (j === i) fail(`Unexpected token '${src[i] ?? 'end of line'}'.`);
    const w = src.slice(i, j); i = j;
    return { k: 'val', v: /^-?\d+(\.\d+)?$/.test(w) ? +w : w };
  }
  function postfix() {
    let e = primary();
    for (;;) {
      const p = /^\.([A-Za-z_]\w*)/.exec(src.slice(i));
      if (p) { i += p[0].length; if (src[i] === '(') fail(`Methods such as .${p[1]}() do not run in this practice console.`); e = { k: 'prop', e, p: p[1] }; } else if (src[i] === '[') { i++; const n = expr(); eat(']'); e = { k: 'at', e, n }; } else return e;
    }
  }
  function quoted(q) {
    let s = '', parts = []; i++;
    for (;;) {
      if (i >= src.length) fail(`The string is missing the end: ${q}.`, 'Text that starts with a quote needs the same quote at its end.');
      const c = src[i];
      if (c === q) { if (src[i + 1] === q) { s += q; i += 2; continue; } i++; break; }
      if (q === '"' && c === '`') { s += src[i + 1]; i += 2; continue; }
      if (q === '"' && c === '$') {
        if (src[i + 1] === '(') { i += 2; if (s) parts.push({ k: 'val', v: s }); s = ''; const p = pipeline(); eat(')'); parts.push({ k: 'sub', p }); continue; }
        const v = /^\$(\w+)/.exec(src.slice(i));
        if (v) { if (s) parts.push({ k: 'val', v: s }); s = ''; parts.push({ k: 'var', name: low(v[1]) }); i += v[0].length; continue; }
      }
      s += c; i++;
    }
    if (!parts.length) return { k: 'val', v: s };
    if (s) parts.push({ k: 'val', v: s });
    return { k: 'text', parts };
  }
  function primary() {
    ws();
    const c = src[i], rest = src.slice(i);
    if (c === '"' || c === "'") return quoted(c);
    if (c === '$') { const v = /^\$(\w+)/.exec(rest); if (!v) fail('Unexpected token \'$\'.'); i += v[0].length; return { k: 'var', name: low(v[1]) }; }
    if (c === '(') { i++; ws(true); const p = pipeline(); eat(')'); return { k: 'sub', p }; }
    if (rest.startsWith('@(')) { i += 2; return { k: 'arr', body: block(')') }; }
    if (rest.startsWith('@{')) {
      i += 2; const pairs = [];
      for (;;) {
        ws(true); while (src[i] === ';') { i++; ws(true); }
        if (src[i] === '}') { i++; return { k: 'hash', pairs }; }
        const m = /^(?:"([^"]*)"|'([^']*)'|([\w.@-]+))\s*=\s*/.exec(src.slice(i));
        if (!m) fail('The hash literal was incomplete.', 'Write it as @{ Name = "value"; Other = $true }.');
        i += m[0].length; pairs.push([m[1] ?? m[2] ?? m[3], pipeline()]);
      }
    }
    if (c === '{') { i++; return { k: 'block', body: block('}') }; }
    const n = /^-?\d+(\.\d+)?/.exec(rest);
    if (n) { i += n[0].length; return { k: 'val', v: +n[0] }; }
    if (c === '[') fail('Type names such as [int] do not run in this practice console.');
    fail(`Unexpected token '${rest.split(/\s/)[0] || 'end of line'}'.`, 'Text needs quotes here.');
  }
  function unary() { ws(); const m = /^(-not\b|!)/i.exec(src.slice(i)); if (m) { i += m[0].length; return { k: 'not', e: unary() }; } return list(postfix); }
  const OPS = /^-(c|i)?(eq|ne|gt|ge|lt|le|like|notlike|match|notmatch|contains|notcontains|in|notin)\b/i;
  function cmp() { const l = unary(); ws(); const m = OPS.exec(src.slice(i)); if (!m) return l; i += m[0].length; return { k: 'cmp', op: low(m[2]), l, r: unary() }; }
  function expr() { let l = cmp(); for (;;) { ws(); const m = /^-(and|or)\b/i.exec(src.slice(i)); if (!m) return l; i += m[0].length; ws(true); l = { k: low(m[1]), l, r: cmp() }; } }
  return block('');
}

/* ---------- values ---------- */
export const wild = p => new RegExp('^' + String(p).replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.') + '$', 'i');
export const visible = o => Object.keys(o).filter(k => !k.startsWith('__'));
export const get = (o, k) => {
  if (o == null) return null;
  if (Array.isArray(o)) { if (/^(count|length)$/i.test(k)) return o.length; return o.map(x => get(x, k)).flat(); }
  if (typeof o !== 'object') return /^length$/i.test(k) ? String(o).length : /^count$/i.test(k) ? 1 : null;
  const key = Object.keys(o).find(x => low(x) === low(k));
  return key ? o[key] : /^count$/i.test(k) ? 1 : null;
};
export const show = v => (v == null ? '' : Array.isArray(v) ? `{${v.map(show).join(', ')}}` : typeof v === 'object' ? v.__str ?? `@{${visible(v).map(k => `${k}=${show(v[k])}`).join('; ')}}` : typeof v === 'boolean' ? (v ? 'True' : 'False') : String(v));
const truth = v => (Array.isArray(v) ? v.length > 1 || (v.length === 1 && truth(v[0])) : !!v);
const list = v => (v == null ? [] : Array.isArray(v) ? v : [v]);
function compare(op, a, b) {
  if (op.startsWith('not')) return !compare(op.slice(3), a, b);
  if (op === 'ne') return !compare('eq', a, b);
  if (op === 'contains') return list(a).some(x => compare('eq', x, b));
  if (op === 'in') return list(b).some(x => compare('eq', x, a));
  if (Array.isArray(a)) return a.some(x => compare(op, x, b));
  if (op === 'like') return wild(b).test(show(a));
  if (op === 'match') { try { return new RegExp(b, 'i').test(show(a)); } catch { throw new PsError(`The pattern "${b}" is not a valid regular expression.`); } }
  if (b === null || a === null || a === undefined) { const same = (a ?? null) === (b ?? null); return op === 'eq' ? same : false; }
  const num = typeof a === 'number' || typeof b === 'number', x = num ? +a : low(show(a)), y = num ? +b : low(show(b));
  return { eq: x === y, gt: x > y, ge: x >= y, lt: x < y, le: x <= y }[op];
}

/* ---------- running ---------- */
const COMMON = ['WhatIf', 'Confirm', 'ErrorAction', 'Verbose', 'Force'];
// Runs a script. cmds: { lowercase name: { name, module, params: [names], run(args, input, ctx) } }. ctx keeps variables and the tenant.
// Returns { out: [text blocks or lists of objects], last: objects shown last }.
export function run(src, cmds, ctx) {
  const out = []; ctx.vars ||= {};
  // Lines of Write-Host in a row stay together.
  let host = -1; const say = s => { if (host >= 0 && host === out.length - 1) out[host] += `\n${s}`; else host = out.push(s) - 1; };
  const val = (n, it) => {
    switch (n.k) {
      case 'val': return n.v;
      case 'var': {
        if (n.name === 'true') return true; if (n.name === 'false') return false; if (n.name === 'null') return null;
        if (n.name === '_' || n.name === 'psitem') return it;
        if (!(n.name in ctx.vars)) throw new PsError(`The variable '$${n.name}' has no value.`, 'Set it on an earlier line, or check the spelling.');
        return ctx.vars[n.name];
      }
      case 'text': return n.parts.map(p => show(val(p, it))).join('');
      case 'list': return n.a.map(x => val(x, it));
      case 'arr': return n.body.flatMap(s => stmt(s, it));
      case 'hash': return Object.fromEntries(n.pairs.map(([k, p]) => [k, one(pipe(p, it), p)]));
      case 'block': return n;
      case 'sub': return one(pipe(n.p, it));
      case 'prop': return get(val(n.e, it), n.p);
      case 'at': return list(val(n.e, it)).at(val(n.n, it));
      case 'not': return !truth(val(n.e, it));
      case 'and': return truth(val(n.l, it)) && truth(val(n.r, it));
      case 'or': return truth(val(n.l, it)) || truth(val(n.r, it));
      case 'cmp': return compare(n.op, val(n.l, it), val(n.r, it));
    }
  };
  // A pipeline that gives one thing is that thing; @( ) always stays a list.
  const one = (a, p) => (p?.parts?.[0]?.e?.k === 'arr' && p.parts.length === 1 ? a : a.length === 1 ? a[0] : a.length ? a : null);
  const body = (b, it) => (b.k === 'block' ? b.body.flatMap(s => stmt(s, it)) : []);
  function stmt(s, it) {
    if (s.k === 'set') { ctx.vars[s.name] = one(pipe(s.value, it), s.value); return []; }
    if (s.k === 'each') { const r = []; for (const x of list(one(pipe(s.list, it)))) { ctx.vars[s.name] = x; r.push(...s.body.flatMap(b => stmt(b, it))); } return r; }
    if (s.k === 'if') return (truth(one(pipe(s.test, it))) ? s.yes : s.no).flatMap(b => stmt(b, it));
    return pipe(s, it);
  }
  function pipe(p, it) {
    let cur = null;
    for (const part of p.parts) cur = part.k === 'expr' ? list(val(part.e, it)) : command(part, cur, it);
    return cur;
  }
  function command(c, input, it) {
    const n = low(c.name), basic = BASIC[ALIAS[n] || n];
    try {
      if (basic) {
        const a = bind(c, basic.params, it), does = CHANGES[ALIAS[n] || n];
        if (a.WhatIf && does) { out.push(`What if: Performing the operation "${does}" on target "${a.Path ?? a.FilePath}".`); return []; }
        return basic(a, input || [], { body, val, ctx, cmds, piped: input !== null, out, say });
      }
      const cmd = cmds[n];
      if (!cmd) throw new PsError(`The term '${c.name}' is not recognized as the name of a cmdlet.`, near(c.name, cmds));
      if (cmd.module && !ctx.connected.has(cmd.module)) throw new PsError(`You are not connected. Run ${MODULES[cmd.module]} first.`, `${cmd.name} needs a signed-in session.`);
      const a = bind(c, cmd.params, it, cmd);
      if (a.WhatIf) { out.push(`What if: Performing the operation "${cmd.name}" on target "${list(a.Identity ?? a.GroupId ?? a.DisplayName ?? a.UserId ?? input ?? 'the tenant').map(o => show(get(o, 'DisplayName') ?? o)).join(', ')}".`); return []; }
      return list(cmd.run(a, input, ctx));
    } catch (e) { if (e instanceof PsError && !e.line) e.line = c.line; throw e; }
  }
  // Matches what was typed to the parameters of the cmdlet. As in PowerShell, a clear beginning of a name is enough.
  function bind(c, params, it, cmd) {
    const a = {}, names = [...params, ...COMMON];
    for (const [k, v] of c.named) {
      const hits = names.filter(p => low(p) === low(k)), pre = hits.length ? hits : names.filter(p => low(p).startsWith(low(k)));
      if (!pre.length) throw new PsError(`A parameter cannot be found that matches parameter name '${k}'.`, `${near(k, Object.fromEntries(params.map(p => [low(p), { name: p }])))} The real ${cmd?.name || c.name} may have more parameters than this practice version.`);
      if (pre.length > 1) throw new PsError(`The parameter name '${k}' is ambiguous. It could be ${pre.map(p => `-${p}`).join(' or ')}.`, 'Type more of the name.');
      a[pre[0]] = v === null ? true : val(v, it);
    }
    const free = params.filter(p => !(p in a));
    c.pos.forEach((v, i) => { if (!free[i]) throw new PsError(`A positional parameter cannot be found that accepts argument '${show(val(v, it))}'.`, 'Name the parameter, and put text with spaces in quotes.'); a[free[i]] = val(v, it); });
    return a;
  }
  let last = [];
  for (const s of parse(src)) {
    const r = stmt(s, null);
    if (r.length) { last = r; out.push(r); }
  }
  return { out, last };
}
const MODULES = { teams: 'Connect-MicrosoftTeams', graph: 'Connect-MgGraph', exchange: 'Connect-ExchangeOnline', purview: 'Connect-IPPSSession', sharepoint: 'Connect-SPOService' };

// "Did you mean": the known name with the fewest edits.
function near(name, known) {
  const a = low(name), dist = b => { let d = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { let p = d[0]; d[0] = i; for (let j = 1; j <= b.length; j++) { const t = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, p + (a[i - 1] === b[j - 1] ? 0 : 1)); p = t; } } return d[b.length]; };
  const best = Object.entries(known).map(([k, c]) => [dist(k), c.name]).sort((x, y) => x[0] - y[0])[0];
  return best && best[0] <= Math.max(2, a.length / 4) ? `Did you mean ${best[1]}?` : 'Check the spelling.';
}

/* ---------- the commands every PowerShell has ---------- */
const ALIAS = { '?': 'where-object', where: 'where-object', '%': 'foreach-object', foreach: 'foreach-object', select: 'select-object', sort: 'sort-object', group: 'group-object', measure: 'measure-object', ft: 'format-table', fl: 'format-list', echo: 'write-output', write: 'write-output', gcm: 'get-command', help: 'get-help', man: 'get-help', gm: 'get-member', gmo: 'get-module', gal: 'get-alias', diff: 'compare-object', compare: 'compare-object', ipcsv: 'import-csv', epcsv: 'export-csv', gc: 'get-content', cat: 'get-content', type: 'get-content', sc: 'set-content', ac: 'add-content', dir: 'get-childitem', ls: 'get-childitem', gci: 'get-childitem', del: 'remove-item', rm: 'remove-item', ri: 'remove-item', sls: 'select-string', sleep: 'start-sleep', cls: 'clear-host', clear: 'clear-host' };
const cmd = (params, f) => Object.assign(f, { params });
const pick = (o, props) => { const r = { __id: o?.__id }; for (const p of props) for (const k of /[*?]/.test(p) ? visible(o).filter(x => wild(p).test(x)) : [p]) r[typeof o === 'object' && o ? visible(o).find(x => low(x) === low(k)) || k : k] = get(o, k); return r; };
// Files of the practice folder, by name: a list of rows (CSV) or a list of lines (text).
const fileName = p => low(p).split(/[\\/]/).pop();
const CHANGES = { 'remove-item': 'Remove File', 'set-content': 'Set Content', 'add-content': 'Add Content', 'out-file': 'Output to File', 'export-csv': 'Export-Csv' };
const needs = (v, cmdlet, what, eg) => { if (v === undefined || v === null || v === true) throw new PsError(`${cmdlet} needs ${what}.`, `For example: ${eg}`); return v; };
function open(p, ctx) {
  const all = ctx.files ||= {}, f = all[fileName(p)];
  if (!f) throw new PsError(`Cannot find path '${p}' because it does not exist.`, `This practice folder holds ${Object.keys(all).join(', ')}.`);
  return f;
}
const textOf = f => (f.length && typeof f[0] === 'object' ? writeCsv(f, visible(f[0]), show).split('\n') : f.map(show));
const plain = v => (Array.isArray(v) ? v.map(plain) : v && typeof v === 'object' ? Object.fromEntries(visible(v).map(k => [k, plain(v[k])])) : v);
const asText = items => format(items, 200).replace(/[\u0001\u0002]/g, '').split('\n');
const titled = k => k.replace(/(^|-)(\w)/g, (m, a, b) => a + b.toUpperCase()).replace('Foreach', 'ForEach').replace('Childitem', 'ChildItem').replace('policy', 'Policy');
const SOURCE = { teams: 'MicrosoftTeams', graph: 'Microsoft.Graph', exchange: 'ExchangeOnlineManagement', purview: 'ExchangeOnlineManagement', sharepoint: 'Microsoft.Online.SharePoint.PowerShell' };
const row = (id, o) => ({ __id: id, ...o });
const BASIC = {
  'where-object': cmd(['FilterScript', 'Property', 'Value', 'EQ', 'NE', 'Like', 'NotLike', 'Match', 'GT', 'LT', 'GE', 'LE', 'In', 'Contains'], (a, input, { body, val, ctx }) => {
    if (a.FilterScript?.k === 'block') return input.filter(o => truth(body(a.FilterScript, o)));
    const op = ['EQ', 'NE', 'Like', 'NotLike', 'Match', 'GT', 'LT', 'GE', 'LE', 'In', 'Contains'].find(k => k in a), prop = a.Property ?? a.FilterScript;
    if (!prop) throw new PsError('Where-Object needs a test.', 'For example: Where-Object { $_.Visibility -eq "Public" }.');
    return input.filter(o => (op ? compare(low(op), get(o, prop), a[op] === true && 'Value' in a ? a.Value : a[op]) : truth(get(o, prop))));
  }),
  'foreach-object': cmd(['Process'], (a, input, { body }) => input.flatMap(o => (a.Process?.k === 'block' ? body(a.Process, o) : list(get(o, a.Process))))),
  'select-object': cmd(['Property', 'ExpandProperty', 'First', 'Last', 'Unique'], (a, input) => {
    let r = a.First ? input.slice(0, a.First) : a.Last ? input.slice(-a.Last) : input;
    if (a.ExpandProperty) return r.flatMap(o => list(get(o, a.ExpandProperty)));
    if (a.Property) r = r.map(o => pick(o, list(a.Property)));
    if (a.Unique) { const seen = new Set(); r = r.filter(o => { const k = typeof o === 'object' ? JSON.stringify(visible(o).map(p => o[p])) : o; return !seen.has(k) && seen.add(k); }); }
    return r;
  }),
  'sort-object': cmd(['Property', 'Descending', 'Unique'], (a, input) => { const ps = list(a.Property), key = (o, p) => (p ? get(o, p) : o), c = (x, y) => { for (const p of ps.length ? ps : [null]) { const u = key(x, p), v = key(y, p); if (compare('lt', u, v)) return -1; if (compare('gt', u, v)) return 1; } return 0; }; const r = [...input].sort(c); return a.Descending ? r.reverse() : r; }),
  'group-object': cmd(['Property'], (a, input) => { const m = new Map(); for (const o of input) { const k = show(get(o, a.Property)); m.set(k, [...(m.get(k) || []), o]); } return [...m].map(([Name, g]) => ({ __id: Name, Count: g.length, Name, Group: g })); }),
  'measure-object': cmd(['Property', 'Sum', 'Average', 'Maximum', 'Minimum'], (a, input) => { const v = a.Property ? input.map(o => +get(o, a.Property)) : [], r = { __id: 'measure', __list: 1, Count: input.length }; if (a.Sum) r.Sum = v.reduce((x, y) => x + y, 0); if (a.Average) r.Average = v.reduce((x, y) => x + y, 0) / v.length; if (a.Maximum) r.Maximum = Math.max(...v); if (a.Minimum) r.Minimum = Math.min(...v); return [r]; }),
  'format-table': cmd(['Property', 'AutoSize', 'Wrap'], (a, input) => input.map(o => (typeof o === 'object' ? { ...(a.Property ? pick(o, list(a.Property)) : o), __cols: a.Property ? list(a.Property) : o.__cols, __list: 0 } : o))),
  'format-list': cmd(['Property'], (a, input) => input.map(o => (typeof o === 'object' ? { ...(a.Property ? pick(o, list(a.Property)) : o), __cols: null, __list: 1 } : o))),
  'write-output': cmd(['InputObject'], a => list(a.InputObject)),
  'write-host': cmd(['Object', 'ForegroundColor', 'NoNewline'], (a, input, { say }) => { say(list(a.Object ?? input).map(show).join(' ')); return []; }),
  'get-date': cmd(['Format'], a => [a.Format ? String(a.Format).replace(/yyyy|MM|dd|HH|mm|ss/g, k => ({ yyyy: '2026', MM: '12', dd: '14', HH: '09', mm: '00', ss: '00' }[k])) : '2026-12-14 09:00']),
  'start-sleep': cmd(['Seconds', 'Milliseconds'], () => []),
  'clear-host': cmd([], (a, i, { out }) => { out.length = 0; return []; }),
  'get-executionpolicy': cmd([], (a, i, { ctx }) => [ctx.policy || 'Restricted']),
  'set-executionpolicy': cmd(['ExecutionPolicy', 'Scope'], (a, i, { ctx }) => {
    const all = ['Restricted', 'AllSigned', 'RemoteSigned', 'Unrestricted', 'Bypass'], hit = all.find(x => low(x) === low(needs(a.ExecutionPolicy, 'Set-ExecutionPolicy', 'a policy', 'Set-ExecutionPolicy RemoteSigned')));
    if (!hit) throw new PsError(`'${a.ExecutionPolicy}' is not an execution policy.`, `Use one of these: ${all.join(', ')}.`);
    ctx.policy = hit; return [];
  }),

  // Finding help
  'get-command': cmd(['Name', 'Module', 'Verb', 'Noun'], (a, i, { cmds }) => [...Object.values(cmds).map(c => [c.name, SOURCE[c.module] || '']), ...Object.keys(BASIC).map(k => [titled(k), 'Windows PowerShell'])]
    .filter(([n, m]) => [[a.Name, n], [a.Module, m], [a.Verb, n.split('-')[0]], [a.Noun, n.split('-')[1]]].every(([want, x]) => want == null || list(want).some(w => wild(w).test(x))))
    .sort((x, y) => x[0].localeCompare(y[0])).map(([Name, Source]) => row(Name, { Name, Source }))),
  'get-help': cmd(['Name', 'Examples', 'Full'], (a, i, { cmds, ctx }) => {
    const k = low(needs(a.Name, 'Get-Help', 'the name of a command', 'Get-Help Get-Team')), n = ALIAS[k] || k, c = BASIC[n] || cmds[n], text = ctx.help?.get(n);
    if (!c && !text) throw new PsError(`Get-Help could not find ${a.Name}.`, near(a.Name, cmds));
    return [['NAME', `    ${cmds[n]?.name || (BASIC[n] ? titled(n) : a.Name)}`, '', 'SYNOPSIS', `    ${text || 'No text in this practice console.'}`, ...(c?.params.length ? ['', 'PARAMETERS HERE', ...c.params.map(p => `    -${p}`)] : [])].join('\n')];
  }),
  'get-member': cmd(['Name', 'MemberType'], (a, input) => {
    if (!input.length) throw new PsError('You must specify an object for the Get-Member cmdlet.', 'Send it one through a pipe: Get-Team | Get-Member');
    const o = input[0], kind = v => (Array.isArray(v) ? 'Object[]' : typeof v === 'boolean' ? 'bool' : typeof v === 'number' ? 'int' : typeof v === 'object' && v ? 'Object' : 'string');
    return (typeof o === 'object' && o ? visible(o).sort().map(k => [k, kind(o[k])]) : [['Length', 'int']]).filter(([k]) => !a.Name || wild(a.Name).test(k)).map(([Name, t]) => row(Name, { Name, MemberType: 'Property', Definition: `${t} ${Name}` }));
  }),
  'get-module': cmd(['Name', 'ListAvailable'], (a, i, { ctx }) => [...new Set(['Microsoft.PowerShell.Management', 'Microsoft.PowerShell.Utility', ...[...ctx.connected].map(c => SOURCE[c])])].sort().filter(n => !a.Name || wild(a.Name).test(n)).map(Name => row(Name, { Name }))),
  'get-alias': cmd(['Name', 'Definition'], a => Object.entries(ALIAS).filter(([k, v]) => (!a.Name || wild(a.Name).test(k)) && (!a.Definition || wild(a.Definition).test(v))).sort().map(([k, v]) => row(k, { Name: k, Definition: titled(v) }))),

  'compare-object': cmd(['ReferenceObject', 'DifferenceObject', 'Property', 'IncludeEqual'], (a, input) => {
    const eg = 'Compare-Object $old $new'; needs(a.ReferenceObject, 'Compare-Object', 'two lists', eg);
    const L = list(a.ReferenceObject), R = list(a.DifferenceObject ?? input), key = o => low(a.Property ? list(a.Property).map(p => show(get(o, p))).join('|') : show(o)), has = (A, o) => A.some(x => key(x) === key(o));
    const say = (o, SideIndicator) => row(key(o) + SideIndicator, { ...(a.Property ? pick(o, list(a.Property)) : { InputObject: o }), SideIndicator });
    return [...(a.IncludeEqual ? L.filter(o => has(R, o)).map(o => say(o, '==')) : []), ...R.filter(o => !has(L, o)).map(o => say(o, '=>')), ...L.filter(o => !has(R, o)).map(o => say(o, '<='))];
  }),

  // Files
  'get-childitem': cmd(['Path', 'Filter', 'Recurse'], (a, i, { ctx }) => Object.entries(ctx.files || {}).filter(([n]) => [a.Path, a.Filter].every(p => !p || /^\.?[\\/]?$/.test(p) || wild(fileName(p)).test(n))).sort().map(([Name, f]) => row(Name, { Mode: '-a---', LastWriteTime: '12/14/2026 9:00 AM', Length: textOf(f).join('\r\n').length, Name }))),
  'test-path': cmd(['Path'], (a, i, { ctx }) => [Object.keys(ctx.files || {}).some(n => wild(fileName(needs(a.Path, 'Test-Path', 'a path', 'Test-Path staff.csv'))).test(n))]),
  'get-content': cmd(['Path', 'TotalCount', 'Tail', 'Raw', 'Encoding'], (a, i, { ctx }) => { let r = textOf(open(needs(a.Path, 'Get-Content', 'a file', 'Get-Content people.txt'), ctx)); if (a.TotalCount) r = r.slice(0, a.TotalCount); if (a.Tail) r = r.slice(-a.Tail); return a.Raw ? [r.join('\n')] : r; }),
  'set-content': cmd(['Path', 'Value', 'Encoding'], (a, input, { ctx }) => { (ctx.files ||= {})[fileName(needs(a.Path, 'Set-Content', 'a file', 'Set-Content notes.txt "Done"'))] = list(a.Value ?? input).flatMap(x => show(x).split('\n')); return []; }),
  'add-content': cmd(['Path', 'Value', 'Encoding'], (a, input, { ctx }) => { const n = fileName(needs(a.Path, 'Add-Content', 'a file', 'Add-Content notes.txt "Done"')), all = ctx.files ||= {}; all[n] = [...textOf(all[n] || []), ...list(a.Value ?? input).flatMap(x => show(x).split('\n'))]; return []; }),
  'out-file': cmd(['FilePath', 'Append', 'Encoding'], (a, input, { ctx }) => { const n = fileName(needs(a.FilePath, 'Out-File', 'a file', 'Get-Team | Out-File teams.txt')), all = ctx.files ||= {}; all[n] = [...(a.Append ? textOf(all[n] || []) : []), ...asText(input)]; return []; }),
  'remove-item': cmd(['Path', 'Recurse'], (a, i, { ctx }) => {
    const p = needs(a.Path, 'Remove-Item', 'a file', 'Remove-Item notes.txt'), hit = Object.keys(ctx.files || {}).filter(n => wild(fileName(p)).test(n));
    if (!hit.length && !/[*?]/.test(p)) open(p, ctx);
    for (const n of hit) delete ctx.files[n]; return [];
  }),
  'select-string': cmd(['Pattern', 'Path'], (a, input, { ctx }) => {
    const want = list(needs(a.Pattern, 'Select-String', 'a text to look for', 'Select-String okafor people.txt')), hit = l => want.some(w => compare('match', l, w));
    return a.Path ? textOf(open(a.Path, ctx)).flatMap((l, i) => (hit(l) ? [`${fileName(a.Path)}:${i + 1}:${l}`] : [])) : input.flatMap(x => (typeof x === 'object' ? asText([x]) : [show(x)])).filter(hit);
  }),
  'convertto-json': cmd(['InputObject', 'Depth', 'Compress'], (a, input) => { const v = a.InputObject !== undefined ? plain(a.InputObject) : input.length === 1 ? plain(input[0]) : input.map(plain); return [JSON.stringify(v, null, a.Compress ? 0 : 2)]; }),
  'convertfrom-json': cmd(['InputObject'], (a, input) => { try { const s = list(a.InputObject ?? input), one = s.length > 1 && s.every(x => /^\s*\{.*\}\s*$/.test(x)) ? s : [s.join('\n')]; return one.flatMap(x => list(JSON.parse(x))); } catch { throw new PsError('Conversion from JSON failed.', 'The text is not valid JSON.'); } }),
  'import-csv': cmd(['Path', 'Encoding'], (a, i, { ctx }) => { const f = open(needs(a.Path, 'Import-Csv', 'a file name', 'Import-Csv staff.csv'), ctx); return f.length && typeof f[0] !== 'object' ? readCsv(f.join('\n')) : structuredClone(f); }),
  'export-csv': cmd(['Path', 'NoTypeInformation', 'Encoding'], (a, input, { ctx }) => { if (!a.Path) throw new PsError('Export-Csv needs a file name.', 'For example: Export-Csv teams.csv'); (ctx.files ||= {})[fileName(a.Path)] = structuredClone(input); ctx.saved = [...(ctx.saved || []), a.Path]; return [`(saved ${input.length} rows to ${a.Path})`]; }),
};
export const COMMANDS = Object.keys(BASIC);

/* ---------- output as text ---------- */
const pad = (s, n) => s + ' '.repeat(Math.max(0, n - s.length));
function table(rows, wide) {
  const cols = rows[0].__cols || visible(rows[0]), cell = (o, c) => show(get(o, c));
  const w = cols.map(c => Math.min(wide, Math.max(c.length, ...rows.map(r => cell(r, c).length)))), cut = (s, n) => (s.length > n ? `${s.slice(0, n - 3)}...` : pad(s, n));
  const line = a => a.map((s, i) => cut(s, w[i])).join(' ').trimEnd();
  return [`\u0001${line(cols)}`, `\u0001${line(cols.map(c => '-'.repeat(c.length)))}`, ...rows.map(r => line(cols.map(c => cell(r, c))))].join('\n');
}
function asList(o) { const ps = visible(o), w = Math.max(...ps.map(p => p.length)); return ps.map(p => `\u0002${pad(p, w)}\u0002 : ${show(o[p])}`).join('\n'); }
// One statement's results as text. \u0001 starts a heading line; \u0002 encloses a property name.
export function format(items, wide = 40) {
  if (typeof items === 'string') return items;
  const groups = [];
  for (const o of items) { const kind = o && typeof o === 'object' ? `${o.__type || ''}|${(o.__cols || visible(o)).join()}|${o.__list ?? ''}` : 'text', g = groups.at(-1); if (g?.kind === kind) g.a.push(o); else groups.push({ kind, a: [o] }); }
  return groups.map(({ kind, a }) => (kind === 'text' ? a.map(show).join('\n') : a[0].__list || (a[0].__list === undefined && !a[0].__cols && visible(a[0]).length > 4) ? a.map(asList).join('\n\n') : table(a, wide))).join('\n\n');
}

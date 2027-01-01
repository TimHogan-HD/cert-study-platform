// The everyday PowerShell commands on the practice PC: files and folders, services and programs, and what helps with
// scripts. makePs in win-ps.js adds them to the network cmdlets. Files live only in the console, in a small folder tree.
const HOME = 'C:\\Windows\\system32', WHEN = '12/14/2026   9:00 AM';
const same = (a, b) => a.toLowerCase() === b.toLowerCase();
export const readCsv = text => {
  const cells = l => l.match(/("(?:[^"]|"")*"|[^,"]*)(,|$)/g).slice(0, l.replace(/"(?:[^"]|"")*"/g, '').split(',').length).map(c => c.replace(/,$/, '').replace(/^"([^]*)"$/, '$1').replace(/""/g, '"'));
  const [head, ...rows] = text.split('\n').filter(l => l.trim() && !l.startsWith('#TYPE')).map(cells);
  return rows.map(r => Object.fromEntries(head.map((h, i) => [h, r[i] ?? ''])));
};
export const writeCsv = (rows, cols, show) => [cols, ...rows.map(o => cols.map(c => show(o[c])))].map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');

// h: helpers of win-ps.js { D, T, wild, show, visible, wait, render: items => text as the screen shows it }
export function everyday({ D, T, wild, show, visible, wait, render, hosts, typeName, sim }) {
  let at = HOME, policy = 'Restricted';
  const notepad = [0, 'notepad', 6120], gone = new Set(), tree = new Map();
  const put = (path, text) => tree.set(path.toLowerCase(), { path, text });
  put('C:', null); put('C:\\Lab', null); put('C:\\Windows', null); put(HOME, null); put(`${HOME}\\drivers`, null); put(`${HOME}\\drivers\\etc`, null);
  put(`${HOME}\\drivers\\etc\\hosts`, hosts());
  // The network lab draws other addresses every time, so its files name only servers that exist in every network.
  const list1 = sim ? [['DNS1', '8.8.8.8', 'Public DNS'], ['DNS2', '1.1.1.1', 'Public DNS']] : [['SRV1', '10.10.10.10', 'Domain controller'], ['WEB1', '10.10.10.20', 'Web server'], ['R1', '10.10.20.1', 'Router']];
  put('C:\\Lab\\hosts.txt', list1.map(r => r[1]).join('\n'));
  put('C:\\Lab\\inventory.csv', writeCsv(list1.map(([Name, Address, Role]) => ({ Name, Address, Role })), ['Name', 'Address', 'Role'], show));
  put('C:\\Lab\\app.log', '09:00:02 INFO  Service started\n09:04:17 ERROR Cannot reach web1 on port 443\n09:04:47 INFO  Connected to web1\n09:12:30 ERROR Sign-in failed for jlee');

  const full = p => {
    let s = String(p ?? '.').replace(/\//g, '\\'); if (!/^[a-z]:/i.test(s)) s = s.startsWith('\\') ? `C:${s}` : `${at}\\${s}`;
    const out = []; for (const x of s.split('\\')) { if (x === '..') { if (out.length > 1) out.pop(); } else if (x && x !== '.') out.push(x); }
    return out.join('\\');
  };
  const up = p => p.slice(0, p.lastIndexOf('\\')), leaf = p => p.slice(p.lastIndexOf('\\') + 1), say = p => (p.includes('\\') ? p : `${p}\\`);
  const node = p => tree.get(p.toLowerCase()), kids = p => [...tree.values()].filter(n => n.path.includes('\\') && same(up(n.path), p)).sort((a, b) => (a.text === null ? 0 : 1) - (b.text === null ? 0 : 1) || a.path.localeCompare(b.path));
  const under = p => [...tree.values()].filter(n => n.path.toLowerCase().startsWith(`${p.toLowerCase()}\\`));
  const missing = p => new Error(`Cannot find path '${say(p)}' because it does not exist.`);
  const need = p => { const n = node(full(p)); if (!n) throw missing(full(p)); return n; };
  const some = p => { const f = full(p); if (!/[*?]/.test(leaf(f))) return [need(p)]; const k = kids(up(f)).filter(n => wild(leaf(f)).test(leaf(n.path))); return k; };
  const text = p => { const n = need(p); if (n.text === null) throw new Error(`Access to the path '${n.path}' is denied. It is a folder.`); return n; };
  const inFolder = f => { const u = node(up(f)); if (!u || u.text !== null) throw new Error(`Could not find a part of the path '${f}'.`); };
  const item = n => Object.assign(T(n.text === null ? 'DirectoryInfo' : 'FileInfo', { Mode: n.text === null ? 'd-----' : '-a----', LastWriteTime: WHEN, Length: n.text === null ? null : n.text.length, Name: leaf(n.path), FullName: n.path }, ['Mode', 'LastWriteTime', 'Length', 'Name']), { __dir: say(up(n.path)) });
  // A switch takes no value, so what follows it is the next plain argument.
  const args = (p, switches, names) => {
    const a = {}, pos = [...p.pos];
    for (const [k, v] of Object.entries(p.named)) { if (switches.includes(k)) { a[k] = v !== false; if (typeof v === 'string') pos.unshift(v); } else a[k] = v; }
    for (const n of names) if (a[n] === undefined && pos.length) a[n] = pos.shift();
    return a;
  };
  const must = (v, name) => { if (v === undefined || v === true) throw new Error(`Cannot process command because of one or more missing mandatory parameters: ${name}.`); return v; };
  const whatIf = (what, on) => [`What if: Performing the operation "${what}" on target "${on}".`];
  const lines = v => String(v).split('\n'), given = (a, input) => (a.value !== undefined ? String(a.value).split(',') : input.map(show)).join('\n');
  const SW = ['recurse', 'force', 'whatif', 'append', 'notypeinformation', 'file', 'directory', 'raw', 'passthru', 'quiet', 'list', 'nonewline'];

  const processes = () => { const seen = new Map(); for (const [, n, id] of [...D().listen, ...D().udpListen, ...(D().conns || []).map(c => [0, c[2], c[3]]), notepad]) if (id && !gone.has(+id)) seen.set(+id, n); return seen; };
  const services = (a, input) => {
    const want = input.length ? input.map(o => o.Name ?? o) : String(must(a.name, 'Name')).split(',').map(s => s.trim());
    return want.flatMap(w => { const hit = D().services.filter(([n, d]) => wild(w).test(n) || wild(w).test(d)); if (!hit.length) throw new Error(`Cannot find any service with service name '${w}'.`); return hit; });
  };
  const turn = (verb, state) => (p, input) => {
    const a = args(p, SW, ['name']), out = [];
    for (const s of services(a, input)) {
      if (a.whatif) { out.push(...whatIf(`${verb}-Service`, `${s[1]} (${s[0]})`)); continue; }
      if (verb !== 'Start' && s[0] === 'mpssvc') throw new Error(`Service '${s[1]} (${s[0]})' cannot be stopped due to the following error: Cannot open ${s[0]} service on computer '.'.`);
      s[2] = state;
      if (a.passthru) out.push(T('Service', { Status: s[2], Name: s[0], DisplayName: s[1] }, ['Status', 'Name', 'DisplayName']));
    }
    return out;
  };
  const move = keep => (p, input) => {
    const a = args(p, SW, ['path', 'destination']), to = full(must(a.destination, 'Destination'));
    for (const n of input.length ? input.map(o => need(o.FullName ?? o)) : some(must(a.path, 'Path'))) {
      const into = node(to)?.text === null ? `${to}\\${leaf(n.path)}` : to; inFolder(into);
      if (a.whatif) return whatIf(keep ? 'Copy File' : 'Move File', `Item: ${n.path} Destination: ${into}`);
      if (same(into, n.path)) throw new Error(`Cannot overwrite the item ${n.path} with itself.`);
      if (`${into}\\`.toLowerCase().startsWith(`${n.path.toLowerCase()}\\`)) throw new Error(`Cannot put the folder ${n.path} into itself.`);
      const inside = under(n.path); put(into, n.text);
      if (!keep || a.recurse) for (const k of inside) put(into + k.path.slice(n.path.length), k.text);
      if (!keep) for (const k of [n, ...inside]) tree.delete(k.path.toLowerCase());
    }
    return [];
  };
  const list = (p, a, deep) => some(p).flatMap(n => (n.text === null ? kids(n.path).flatMap(k => [k, ...(deep && k.text === null ? list(k.path, a, true) : [])]) : [n]));

  const C = {
    'get-location': () => [T('PathInfo', { Path: say(at) }, ['Path'])],
    'set-location': p => { const n = need(must(args(p, SW, ['path']).path, 'Path')); if (n.text !== null) throw missing(n.path); at = n.path; return []; },
    'get-childitem': p => {
      const a = args(p, SW, ['path', 'filter']); let r = list(a.path ?? '.', a, a.recurse);
      if (a.filter) r = r.filter(n => wild(a.filter).test(leaf(n.path)));
      if (a.file) r = r.filter(n => n.text !== null); if (a.directory) r = r.filter(n => n.text === null);
      return r.map(item);
    },
    'new-item': p => {
      const a = args(p, SW, ['path']), f = full(a.name ? `${a.path ?? '.'}\\${a.name}` : must(a.path, 'Path')), dir = /^d/i.test(a.itemtype || '');
      if (node(f) && !(a.force && !dir)) throw new Error(dir ? `An item with the specified name ${f} already exists.` : `The file '${f}' already exists.`);
      if (a.whatif) return whatIf(dir ? 'Create Directory' : 'Create File', `Destination: ${f}`);
      inFolder(f); put(f, dir ? null : String(a.value ?? '')); return [item(node(f))];
    },
    'get-content': (p, input) => { const a = args(p, SW, ['path']), names = input.length ? input.map(o => o.FullName ?? o) : [must(a.path, 'Path')]; let r = names.flatMap(f => some(f).flatMap(n => lines(text(n.path).text))); const top = a.totalcount ?? a.head ?? a.first, end = a.tail ?? a.last; if (top) r = r.slice(0, +top); if (end) r = r.slice(-end); return a.raw ? [r.join('\n')] : r; },
    'set-content': (p, input) => { const a = args(p, SW, ['path', 'value']), f = full(must(a.path, 'Path')); inFolder(f); put(f, given(a, input)); return []; },
    'add-content': (p, input) => { const a = args(p, SW, ['path', 'value']), f = full(must(a.path, 'Path')), old = node(f)?.text; inFolder(f); put(f, (old ? `${old}\n` : '') + given(a, input)); return []; },
    'out-file': (p, input) => { const a = args(p, SW, ['filepath']), f = full(must(a.filepath ?? a.path, 'FilePath')), old = a.append && node(f)?.text; inFolder(f); put(f, (old ? `${old}\n` : '') + render(input).replace(/^\n|\n$/g, '')); return []; },
    'copy-item': move(true), 'move-item': move(false),
    'rename-item': p => { const a = args(p, SW, ['path', 'newname']), n = need(must(a.path, 'Path')), to = `${up(n.path)}\\${must(a.newname, 'NewName')}`; if (node(to)) throw new Error('Cannot create a file when that file already exists.'); if (a.whatif) return whatIf('Rename File', `Item: ${n.path} Destination: ${to}`); for (const k of [n, ...under(n.path)]) { tree.delete(k.path.toLowerCase()); put(to + k.path.slice(n.path.length), k.text); } return []; },
    'remove-item': (p, input) => {
      const a = args(p, SW, ['path']), out = [];
      for (const n of input.length ? input.map(o => need(o.FullName ?? o)) : some(must(a.path, 'Path'))) {
        if (a.whatif) { out.push(...whatIf(n.text === null ? 'Remove Directory' : 'Remove File', n.path)); continue; }
        if (/^c:(\\windows(\\|$)|$)/i.test(n.path)) throw new Error(`Access to the path '${n.path}' is denied.`);
        const inside = under(n.path); if (inside.length && !a.recurse) throw new Error(`The folder ${n.path} is not empty. Add -Recurse to delete everything in it.`);
        for (const k of [n, ...inside]) tree.delete(k.path.toLowerCase()); if (!node(at)) at = up(n.path);
      }
      return out;
    },
    'test-path': p => { try { return [some(must(args(p, SW, ['path']).path, 'Path')).length > 0]; } catch (e) { if (/mandatory/.test(e.message)) throw e; return [false]; } },
    'select-string': (p, input) => {
      const a = args(p, SW, ['pattern', 'path']), rx = new RegExp(String(must(a.pattern, 'Pattern')).split(',').join('|'), 'i');
      const from = a.path ? some(a.path).filter(n => n.text !== null) : input.filter(o => o?.FullName).map(o => need(o.FullName)).filter(n => n.text !== null);
      const show1 = (where, n, l) => Object.assign(T('MatchInfo', { Path: where, LineNumber: n, Line: l }, null, null, 'str'), { __str: where ? `${where.startsWith(`${at}\\`) ? where.slice(at.length + 1) : where}:${n}:${l}` : l });
      if (from.length || a.path) return from.flatMap(f => lines(f.text).flatMap((l, i) => (rx.test(l) ? [show1(f.path, i + 1, l)] : [])));
      return input.flatMap(x => lines(typeof x === 'object' ? render([x]) : x)).filter(l => rx.test(l));
    },
    'export-csv': (p, input) => {
      const a = args(p, SW, ['path']), f = full(must(a.path, 'Path')); inFolder(f);
      const rows = input.filter(o => o && typeof o === 'object' && o.__raw === undefined); if (!rows.length) throw new Error("Cannot bind argument to parameter 'InputObject' because it is null. Send objects to Export-Csv, and no Format-Table before it.");
      const t = writeCsv(rows, visible(rows[0]), show); put(f, a.append && node(f)?.text ? `${node(f).text}\n${t.slice(t.indexOf('\n') + 1)}` : `${a.notypeinformation ? '' : `#TYPE ${typeName(rows[0])}\n`}${t}`); return [];
    },
    'import-csv': p => readCsv(text(must(args(p, SW, ['path']).path, 'Path')).text).map(o => T('PSCustomObject', o)),

    'get-process': p => {
      const a = args(p, SW, ['name']);
      let r = [...processes()].map(([id, n]) => T('Process', { Handles: 400 + (id % 900), 'NPM(K)': 20 + (id % 40), 'PM(K)': 4000 + (id * 7 % 40000), 'WS(K)': 9000 + (id * 13 % 90000), 'CPU(s)': ((id % 97) / 7).toFixed(2), Id: id, SI: 0, ProcessName: n }, ['Handles', 'NPM(K)', 'PM(K)', 'WS(K)', 'CPU(s)', 'Id', 'SI', 'ProcessName']));
      if (a.id) r = r.filter(x => x.Id === +a.id); if (a.name) r = r.filter(x => wild(a.name).test(x.ProcessName));
      if (!r.length && (a.id || a.name)) throw new Error(`Cannot find a process with the ${a.id ? `process identifier ${a.id}` : `name "${a.name}"`}. Verify the process ${a.id ? 'identifier' : 'name'} and call the cmdlet again.`);
      return r;
    },
    'stop-process': (p, input) => {
      const a = args(p, SW, ['id']), out = [], all = [...processes()];
      const hit = input.length ? all.filter(([id]) => input.some(o => o.Id === id)) : all.filter(([id, n]) => (a.name ? wild(a.name).test(n) : id === +must(a.id, 'Id')));
      if (!hit.length) throw new Error(`Cannot find a process with the ${a.name ? `name "${a.name}"` : `process identifier ${a.id}`}.`);
      for (const [id, n] of hit) {
        if (a.whatif) { out.push(...whatIf('Stop-Process', `${n} (${id})`)); continue; }
        if (/^(system|svchost|lsass|wininit)$/i.test(n)) throw new Error(`Cannot stop process "${n} (${id})" because of the following error: Access is denied`);
        gone.add(id); if (D().conns) D().conns = D().conns.filter(c => +c[3] !== id);
      }
      return out;
    },
    'start-service': turn('Start', 'Running'), 'stop-service': turn('Stop', 'Stopped'), 'restart-service': turn('Restart', 'Running'),
    'start-sleep': p => { const a = args(p, SW, ['seconds']); return [wait(a.milliseconds ? +a.milliseconds : 1000 * +must(a.seconds, 'Seconds'))]; },
    'get-executionpolicy': () => [policy],
    'set-executionpolicy': p => { const v = must(args(p, SW, ['executionpolicy']).executionpolicy, 'ExecutionPolicy'), hit = ['Restricted', 'AllSigned', 'RemoteSigned', 'Unrestricted', 'Bypass'].find(x => same(x, v)); if (!hit) throw new Error(`Cannot bind parameter 'ExecutionPolicy'. Cannot convert value "${v}". Use Restricted, AllSigned, RemoteSigned, Unrestricted or Bypass.`); policy = hit; return []; },
    'get-module': () => ['DnsClient', 'Microsoft.PowerShell.Management', 'Microsoft.PowerShell.Utility', 'NetAdapter', 'NetTCPIP'].map(Name => T('PSModuleInfo', { ModuleType: 'Manifest', Name }, ['ModuleType', 'Name'])),
  };
  return { C, where: () => say(at) };
}

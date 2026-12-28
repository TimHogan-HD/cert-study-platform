// Finds which command a line of text is, for a course whose commands have names of several words: the longest name
// that fits counts, so "show interfaces status" is not "show interfaces". It needs no page, so check.js can use it.
const SHORT = { gip: 'get-netipconfiguration', tnc: 'test-netconnection', iwr: 'invoke-webrequest', gcm: 'get-command', gps: 'get-process', gsv: 'get-service', where: 'where-object', select: 'select-object', sort: 'sort-object', ft: 'format-table', fl: 'format-list', gm: 'get-member', measure: 'measure-object', group: 'group-object', en: 'enable', wr: 'write memory', netcat: 'nc', pwsh: 'powershell' };
const LINUX_IP = { a: 'addr', l: 'link', r: 'route', n: 'neigh', neighbor: 'neigh', neighbour: 'neigh' };
const PROMPT = /^\s*(?:PS [A-Z]:[^>]*>|[A-Z]:\\[^>]*>|[\w-]+(?:\([\w-]+\))?[#>]|\$)\s*/;

export function makeMatch(names) {
  const list = names.map(n => [n, n.toLowerCase().split(' ')]).sort((a, b) => b[1].length - a[1].length);
  // Cisco devices accept any clear start of a word, so `abbr` finds "sh ip int br" too.
  return (line, abbr) => {
    let w = String(line).replace(PROMPT, '').trim().toLowerCase().split(/\s+/);
    if (w[0] === 'sudo' && w[1]) w.shift();
    if (w[0] === 'do' && w[1]) w.shift();
    w[0] = w[0].replace(/\.exe$/, '');
    // Linux short forms and options: "ip -br a". A Cisco "ip address" is something else.
    if (w[0] === 'ip') { w = w.filter(x => x[0] !== '-'); if (LINUX_IP[w[1]]) w[1] = LINUX_IP[w[1]]; if (w[1] === 'address' && /^(show|add|del)/.test(w[2] || '')) w[1] = 'addr'; if (w[1] === 'domain-name') w.splice(1, 1, 'domain', 'name'); }
    if (w[1] === 'mac-address-table') w.splice(1, 1, 'mac', 'address-table');
    if (Object.hasOwn(SHORT, w[0])) w.splice(0, 1, ...SHORT[w[0]].split(' '));
    const fits = same => list.find(([, n]) => n.length <= w.length && n.every((x, i) => same(x, w[i])))?.[0];
    // "show interfaces gi1/0/7 switchport": the port stands between the words of the name.
    const port = w.findIndex(x => /^(gi|te|fa)[a-z]*\d/.test(x)), whole = w;
    if (w[0] === 'show' && port > 0 && w[port + 1]) { w = w.filter((x, i) => i !== port); const n = fits((x, t) => x === t); if (n && n.split(' ').length === w.length) return n; w = whole; }
    const exact = fits((x, t) => x === t);
    if (!abbr && w[0] !== 'show') return exact;
    const loose = fits((x, t) => x.startsWith(t) && (t.length > 1 || x === 'terminal'));
    return loose && (!exact || loose.split(' ').length > exact.split(' ').length) ? loose : exact;
  };
}

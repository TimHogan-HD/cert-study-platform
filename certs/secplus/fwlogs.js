// The firewall log labs (#firewall): eight jobs, each with a log and rules to change. Only content is here. js/fwlog.js draws it
// and has the format at its top. Every opening draws new addresses and times, so no text may name a fixed one. check.js repairs
// every lab on many drawings.
const K = 1e3, M = 1e6;
/* The networks of a company. want: which of them this lab has. */
function company(r, want) {
  const a = r.int(11, 240), b = r.int(1, 14) * 16, g = `172.${r.int(17, 30)}.${r.int(2, 240)}`, out = {
    nets: [{ port: 'port1', role: 'wan', alias: 'internet', ip: '203.0.113.2', prefix: 29, name: 'Internet', d: 'Customers, websites, attackers.' }], hosts: {}, addrs: {},
    sites: Array.from({ length: 14 }, () => `203.0.113.${r.int(100, 250)}`), visitors: Array.from({ length: 14 }, () => `203.0.113.${r.int(100, 250)}`), // ordinary addresses on the internet
    attacker: `198.51.100.${r.int(20, 120)}`, other: `198.51.100.${r.int(130, 250)}`,
  };
  const ALL = {
    staff: { port: 'port2', role: 'lan', alias: 'staff', ip: `10.${a}.10.1`, prefix: 24, name: 'Staff', one: 'PC', d: 'The PCs of the employees.' },
    servers: { port: 'port3', role: 'lan', alias: 'servers', ip: `10.${a}.20.1`, prefix: 24, name: 'Servers', one: 'Server', d: 'Servers for the employees only.' },
    dmz: { port: 'port4', role: 'dmz', alias: 'DMZ', ip: `192.0.2.${b + 1}`, prefix: 28, name: 'DMZ', one: 'Server', d: 'The screened subnet: servers that the internet can reach.' },
    guests: { port: 'port5', role: 'lan', alias: 'guests', ip: `${g}.1`, prefix: 24, name: 'Guests', one: 'Guest device', d: 'Phones and laptops of visitors, on the guest Wi-Fi.' },
  };
  for (const k of want) {
    const n = ALL[k]; out.nets.push(n); const at = i => n.ip.replace(/\d+$/, x => +x + i); // at(4): the fifth address of the network
    out.addrs[`${n.name}_net`] = `${at(-1)}/${n.prefix}`; out[k] = r.take(Array.from({ length: 60 }, (_, i) => i + 20), 9).map(i => at(i)); out[`${k}At`] = at;
  }
  /* Gives a device a name in the log and on the rules. */
  out.name = (ip, t, rule) => { out.hosts[ip] = t; if (rule) out.addrs[rule] = `${ip}/32`; return ip; };
  return out;
}
const STAFF_OUT = { name: 'Staff to internet', from: 'port2', to: 'port1', src: 'Staff_net', nat: true }, SHOP = { name: 'Web page', from: 'port1', to: 'port4', dst: 'WEB1', svc: ['HTTP', 'HTTPS'] };
const browse = (c, n = 34) => ({ k: 'web', n, src: c.staff, dst: c.sites, to: ['tcp/443', 'tcp/443', 'tcp/80'], sent: [900, 9 * K], got: [20 * K, 3 * M], why: 'This is an employee who opens a website.' });
const visit = (c, web, n = 30) => ({ k: 'shop', n, src: c.visitors, dst: [web], to: ['tcp/443', 'tcp/443', 'tcp/80'], sent: [800, 6 * K], got: [20 * K, 900 * K], why: 'This is a customer who opens the web page.' });
/* Changes a rule by its name, or adds one: at the top with first. */
const change = (d, name, x) => Object.assign(d.policies.find(p => p.name === name), x);
const add = (d, x, first) => d.policies[first ? 'unshift' : 'push']({ id: Math.max(...d.policies.map(p => p.id)) + 1, src: ['all'], dst: ['all'], svc: ['ALL'], ...x });
const host = (d, n, ip) => { d.addrs[n] = { ip, prefix: 32 }; return n; };

const labs = [
  { id: 'guests', t: 'Keep guests out of the office network', make(r) {
    const c = company(r, ['staff', 'servers', 'guests']), fs = c.name(c.servers[0], 'file server FS1', 'FS1'), pr = c.name(c.staffAt(200), 'the office printer');
    return { ...c, start: [r.int(9, 14), 40],
      rules: [STAFF_OUT, { name: 'Staff to files', from: 'port2', to: 'port3', src: 'Staff_net', dst: 'FS1', svc: ['SMB'] }, { name: 'Guest Wi-Fi', from: 'port5', to: 'any', src: 'Guests_net', nat: true }],
      flows: [browse(c, 26), { k: 'files', n: 16, src: c.staff, dst: [fs], to: ['tcp/445'], sent: [4 * K, 2 * M], got: [10 * K, 20 * M], why: 'Employees may use the file server.' },
        { k: 'guestweb', n: 28, src: c.guests, dst: c.sites, to: ['tcp/443', 'tcp/443', 'tcp/80'], sent: [900, 9 * K], got: [20 * K, 5 * M], why: 'Guests may use the internet.' },
        { k: 'bad', bad: true, n: 9, src: c.guests.slice(0, 3), dst: [fs, fs, pr], to: ['tcp/445', 'tcp/80'], sent: [600, 40 * K], got: [2 * K, 4 * M] }],
      ask: ['Guests may use the internet, and <b>nothing else</b>. Find a line that breaks this rule.', 'Change the rules: guests reach the internet, but no device of the company.'],
      hint: 'The Addresses tab shows which network is for guests.', find: `srcintf=port5 -dstintf=port1`,
      note: 'A guest reached a device inside. The Rule column names the rule that let it in. Its target is "any".',
      tests: [{ t: 'Guests open websites', k: ['guestweb'], pass: true }, { t: 'Guests reach servers', k: [], more: [[c.guests[4], fs, 'tcp/445'], [c.guests[5], c.servers[3], 'tcp/3389']], pass: false }, { t: 'Guests reach staff devices', k: ['bad'], more: [[c.guests[4], pr, 'tcp/80'], [c.guests[6], c.staff[2], 'tcp/445']], pass: false }, { t: 'Staff use web and files', k: ['web', 'files'], pass: true }],
      fix: d => change(d, 'Guest Wi-Fi', { to: ['port1'] }), tip: 'The rule "Guest Wi-Fi" now leads to port1, the internet, and no longer to any port.',
      done: 'This is <b>segmentation</b>. No rule leads from the guests to the inside now, so the hidden last rule stops them.' };
  } },
  { id: 'order', t: 'Repair a block that does not work', make(r) {
    const c = company(r, ['staff', 'servers']), site = c.name(c.attacker, 'the blocked upload site', 'Upload_site');
    return { ...c, start: [r.int(8, 14), 45],
      rules: [{ name: 'Staff to servers', from: 'port2', to: 'port3', src: 'Staff_net', svc: ['SMB', 'HTTPS'] }, STAFF_OUT, { name: 'Block upload site', from: 'port2', to: 'port1', dst: 'Upload_site', act: 'deny' }],
      flows: [browse(c, 38), { k: 'files', n: 22, src: c.staff, dst: c.servers.slice(0, 3), to: ['tcp/445', 'tcp/443'], sent: [4 * K, 2 * M], got: [10 * K, 20 * M], why: 'Employees may use the servers.' },
        { k: 'bad', bad: true, n: 8, src: c.staff.slice(0, 3), dst: [site], to: ['tcp/443'], sent: [2 * M, 90 * M], got: [20 * K, 90 * K] }],
      ask: ['Rule 3 blocks an upload site, but employees still reach it. Find a line that <b>rule 3</b> should have stopped.', 'Make the block work. Employees still need all other websites and the servers.'],
      hint: 'Rule 3 is about one address. The Addresses tab shows it.', find: `dstip=${site}`,
      note: 'Look at the Rule column: rule 2 decided, not rule 3. The firewall reads from the top and stops at the first rule that fits.',
      tests: [{ t: 'Staff reach the upload site', k: ['bad'], more: [[c.staff[6], site, 'tcp/443'], [c.staff[5], site, 'tcp/80']], pass: false }, { t: 'Staff open other websites', k: ['web'], pass: true }, { t: 'Staff use the servers', k: ['files'], pass: true }],
      fix(d) { const i = d.policies.findIndex(p => p.act === 'deny'); d.policies.unshift(...d.policies.splice(i, 1)); }, tip: 'The rule "Block upload site" now stands above "Staff to internet". The arrows in the list move a rule.',
      done: 'Narrow rules stand above wide ones. A rule that never gets its turn is called a <b>shadowed rule</b>.' };
  } },
  { id: 'beacon', t: 'Block a program that calls out', make(r) {
    const c = company(r, ['staff', 'servers']), pc = c.staff[0], c2 = c.attacker, every = r.pick([60, 90, 120]);
    return { ...c, start: [r.int(8, 15), 40],
      rules: [{ name: 'Staff to servers', from: 'port2', to: 'port3', src: 'Staff_net', svc: ['SMB', 'HTTPS'] }, STAFF_OUT],
      flows: [browse(c, 42), { ...browse(c, 8), src: [pc] }, { k: 'files', n: 14, src: c.staff, dst: c.servers.slice(0, 2), to: ['tcp/445'], sent: [4 * K, 2 * M], got: [10 * K, 20 * M], why: 'Employees may use the servers.' },
        { k: 'bad', bad: true, n: Math.floor(2300 / every), every, src: [pc], dst: [c2], to: ['tcp/443'], sent: [310, 318], got: [140, 146] }],
      ask: ['Malware on one PC calls its server, <b>again and again</b>, with almost the same size. Find one of these calls.', 'Block the address of this server for <b>every</b> PC and <b>every</b> service. Other websites stay open.'],
      hint: 'Count by destination. One address stands out.', find: `dstip=${c2}`,
      note: `It calls every ${every} seconds. This is a <b>beacon</b>: malware asks its command and control server for orders.`,
      tests: [{ t: 'The infected PC calls the server', k: ['bad'], pass: false }, { t: 'Any PC, any service', k: [], more: [[c.staff[5], c2, 'tcp/443'], [pc, c2, 'tcp/80'], [c.staff[3], c2, 'tcp/22']], pass: false }, { t: 'Staff open other websites', k: ['web'], more: [[c.staff[2], c.other, 'tcp/443']], pass: true }, { t: 'Staff use the servers', k: ['files'], pass: true }],
      fix: d => add(d, { name: 'Block malware server', from: ['port2'], to: ['port1'], dst: [host(d, `${c2}/32`, c2)], act: 'deny' }, true), tip: 'A new rule denies all services from port2 to this address. It was moved to the top, because a new rule starts at the end.',
      done: 'Rules for outgoing traffic are called <b>egress filtering</b>. The PC is still infected, so isolate it next.' };
  } },
  { id: 'scan', t: 'Block a source that tests a server', make(r) {
    const c = company(r, ['staff', 'dmz']), web = c.name(c.dmzAt(3), 'web server WEB1', 'WEB1'), bad = c.attacker, ports = r.take([21, 22, 23, 25, 110, 139, 143, 389, 445, 1433, 3306, 3389, 5432, 5900, 8080, 8443], 13);
    return { ...c, start: [r.int(8, 15), 50],
      rules: [SHOP, STAFF_OUT],
      flows: [visit(c, web, 36), { ...visit(c, web, 5), src: [c.other] }, browse(c, 12), { k: 'bad', bad: true, n: 17, burst: 21, src: [bad], dst: [web], to: [...ports, 80, 443].map(p => `tcp/${p}`), sent: [60, 400], got: [60, 700] },
        { k: 'noise', n: 8, src: c.visitors, dst: [web], to: ['tcp/23', 'tcp/445', 'tcp/22'], sent: [0, 0], got: [0, 0], why: 'A single try on a closed port is normal on the internet, and the firewall stopped it.' }],
      ask: ['One source tried many ports of WEB1 within seconds. Find a line in which the firewall <b>let it in</b>.', 'Block this source, and only this one, on <b>every</b> service. Customers keep the web page.'],
      hint: 'Filter for <code>deny</code>, and count by source.', find: `srcip=${bad} accept`,
      note: 'This is a <b>port scan</b>. The closed ports were denied by rule 0, the hidden last rule. But the open ports of the web page answered.',
      tests: [{ t: 'The source opens the web page', k: ['bad'], more: [[bad, web, 'tcp/443'], [bad, web, 'tcp/80']], pass: false }, { t: 'Customers open the web page', k: ['shop'], more: [[c.visitors[2], web, 'tcp/443']], pass: true }, { t: 'Staff open websites', k: ['web'], pass: true }, { t: 'Others reach closed ports', k: ['noise'], more: [[c.other, web, 'tcp/3389'], [c.other, web, 'tcp/22']], pass: false }],
      fix: d => add(d, { name: 'Block scanner', from: ['port1'], to: ['port4'], src: [host(d, `${bad}/32`, bad)], act: 'deny' }, true), tip: 'A new rule denies all services from this one address. It was moved above "Web page".',
      done: 'This helps for now, but an attacker can change the address. Closed ports and updates on WEB1 protect for longer.' };
  } },
  { id: 'remote', t: 'Limit remote access to one company', make(r) {
    const c = company(r, ['staff', 'dmz']), web = c.name(c.dmzAt(3), 'web server WEB1', 'WEB1'), app = c.name(c.dmzAt(5), 'application server APP1', 'APP1'), help = c.name(`203.0.113.${r.int(64, 90)}`, 'the support company', 'Support'), from = [c.attacker, c.other, `198.51.100.${r.int(1, 19)}`];
    return { ...c, start: [r.int(8, 15), 50],
      rules: [SHOP, { name: 'Remote desktop', from: 'port1', to: 'port4', dst: 'APP1', svc: ['RDP'] }, STAFF_OUT],
      flows: [visit(c, web, 30), browse(c, 10), { k: 'help', n: 5, src: [help], dst: [app], to: ['tcp/3389'], sent: [200 * K, 3 * M], got: [4 * M, 60 * M], why: 'This is the support company. It may do this.' },
        { k: 'bad', bad: true, n: 34, src: from, dst: [app], to: ['tcp/3389'], sent: [1800, 2400], got: [1200, 1700] }],
      ask: ['Only the <b>support company</b> may use remote desktop (RDP) on APP1. Find a line that breaks this rule.', 'Change the rules: only the support company reaches APP1 with RDP.'],
      hint: 'RDP is port 3389. The Addresses tab shows the support company.', find: `service=rdp -srcip=${help}`,
      note: 'Strangers reach the sign-in page. Many small tries look like a <b>brute-force attack</b> on passwords. Rule 2 accepts every source.',
      tests: [{ t: 'The support company uses RDP', k: ['help'], pass: true }, { t: 'Others use RDP', k: ['bad'], more: [[c.visitors[1], app, 'tcp/3389'], [c.visitors[4], app, 'tcp/3389']], pass: false }, { t: 'Customers open the web page', k: ['shop'], pass: true }, { t: 'Staff open websites', k: ['web'], pass: true }],
      fix: d => change(d, 'Remote desktop', { src: ['Support'] }), tip: 'The rule "Remote desktop" now has the source Support, not all.',
      done: 'An <b>allow list</b> beats blocking attackers one by one. A VPN with multifactor authentication would be stronger still.' };
  } },
  { id: 'dns', t: 'Allow DNS only through our server', make(r) {
    const c = company(r, ['staff', 'servers']), dns = c.name(c.serversAt(10), 'DNS server DNS1', 'DNS1'), tunnel = c.attacker, pc = c.staff[0]; c.name('9.9.9.9', 'a public DNS server'); c.name('8.8.8.8', 'a public DNS server');
    return { ...c, start: [r.int(8, 15), 30],
      rules: [{ name: 'Staff to servers', from: 'port2', to: 'port3', src: 'Staff_net', svc: ['DNS', 'SMB'] }, { name: 'DNS1 to internet', from: 'port3', to: 'port1', src: 'DNS1', svc: ['DNS'], nat: true }, STAFF_OUT],
      flows: [browse(c, 26), { k: 'ask', n: 26, src: c.staff, dst: [dns], to: ['udp/53'], sent: [58, 84], got: [90, 260], why: 'This PC asks our own DNS server, as it should.' }, { k: 'forward', n: 14, src: [dns], dst: ['9.9.9.9'], to: ['udp/53'], sent: [58, 84], got: [90, 260], why: 'DNS1 may ask the internet. It does so for all PCs.' },
        { k: 'bad', bad: true, n: 20, src: [pc], dst: [tunnel], to: ['udp/53'], sent: [30 * K, 64 * K], got: [2 * K, 6 * K] }, { k: 'bad', bad: true, n: 4, src: [c.staff[3]], dst: ['8.8.8.8'], to: ['udp/53'], sent: [58, 84], got: [90, 260] }],
      ask: ['Only <b>DNS1</b> may ask DNS servers on the internet. Find a line in which another device does it.', 'Stop DNS from PCs to <b>every</b> server on the internet. Websites and DNS1 must keep working.'],
      hint: 'Filter for <code>dns</code>. Look at the source and the destination.', find: 'service=dns srcintf=port2 dstintf=port1',
      note: 'DNS1 can\'t filter or record what goes past it. Large DNS traffic to one address can be a <b>DNS tunnel</b> that carries data out.',
      tests: [{ t: 'PCs use outside DNS', k: ['bad'], more: [[c.staff[5], '9.9.9.9', 'udp/53'], [c.staff[6], c.other, 'udp/53'], [c.staff[6], c.other, 'tcp/53']], pass: false }, { t: 'PCs ask DNS1', k: ['ask'], pass: true }, { t: 'DNS1 asks the internet', k: ['forward'], pass: true }, { t: 'Staff open websites', k: ['web'], pass: true }],
      fix: d => add(d, { name: 'Block outside DNS', from: ['port2'], to: ['port1'], svc: ['DNS'], act: 'deny' }, true), tip: 'A new rule denies the service DNS from port2 to port1. It was moved above "Staff to internet".',
      done: 'Now every lookup passes DNS1, where a <b>DNS filter</b> can stop bad names. DNS over HTTPS needs its own block.' };
  } },
  { id: 'server', t: 'Limit what the web server can reach', make(r) {
    const c = company(r, ['staff', 'servers', 'dmz']), web = c.name(c.dmzAt(3), 'web server WEB1', 'WEB1'), db = c.name(c.serversAt(12), 'database server DB1', 'DB1'), fs = c.name(c.serversAt(15), 'file server FS1', 'FS1'), dc = c.name(c.serversAt(10), 'sign-in server DC1', 'DC1');
    return { ...c, start: [r.int(8, 15), 30],
      rules: [SHOP, { name: 'DMZ to servers', from: 'port4', to: 'port3', src: 'DMZ_net' }, { name: 'Staff to servers', from: 'port2', to: 'port3', src: 'Staff_net', svc: ['SMB'] }],
      flows: [visit(c, web, 34), { k: 'db', n: 26, src: [web], dst: [db], to: ['tcp/3306'], sent: [1 * K, 12 * K], got: [2 * K, 300 * K], why: 'The web page reads its products from DB1.' }, { k: 'files', n: 12, src: c.staff, dst: [fs], to: ['tcp/445'], sent: [4 * K, 2 * M], got: [10 * K, 20 * M], why: 'Employees may use the file server.' },
        { k: 'bad', bad: true, n: 12, burst: 160, src: [web], dst: [fs, dc], to: ['tcp/445', 'tcp/3389', 'tcp/22'], sent: [400, 9 * K], got: [300, 60 * K] }],
      ask: ['WEB1 needs <b>only the database</b> on DB1 (MySQL, port 3306). Find a line in which it does something else.', 'Change the rules: WEB1 reaches the database on DB1, and nothing else inside.'],
      hint: 'Look at lines that start at WEB1. The Addresses tab shows its address.', find: `srcip=${web} -dstport=3306`,
      note: 'Somebody controls WEB1 and looks for the next victim. This step from one server to another is <b>lateral movement</b>.',
      tests: [{ t: 'WEB1 uses the database', k: ['db'], pass: true }, { t: 'WEB1 reaches other servers', k: ['bad'], more: [[web, fs, 'tcp/443'], [web, c.servers[4], 'tcp/3306'], [web, dc, 'tcp/3306']], pass: false }, { t: 'WEB1 uses RDP or SSH on DB1', k: [], more: [[web, db, 'tcp/3389'], [web, db, 'tcp/22']], pass: false }, { t: 'Customers and staff can work', k: ['shop', 'files'], pass: true }],
      fix: d => change(d, 'DMZ to servers', { src: ['WEB1'], dst: ['DB1'], svc: ['MYSQL'] }), tip: 'The rule "DMZ to servers" now names one source, one destination and one service: WEB1, DB1, MYSQL.',
      done: 'This is <b>least privilege</b> for a server. Whoever breaks into WEB1 is now stuck in the screened subnet.' };
  } },
  { id: 'upload', t: 'Stop a large upload from a server', make(r) {
    const c = company(r, ['staff', 'servers']), fs = c.name(c.serversAt(15), 'file server FS1', 'FS1'), up = c.name(`203.0.113.${r.int(64, 90)}`, 'the update server of the vendor', 'Updates'), bad = c.attacker;
    return { ...c, start: [r.int(8, 15), 55],
      rules: [{ name: 'Staff to files', from: 'port2', to: 'port3', src: 'Staff_net', dst: 'FS1', svc: ['SMB'] }, { name: 'Servers to internet', from: 'port3', to: 'port1', src: 'Servers_net', nat: true }, STAFF_OUT],
      flows: [browse(c, 22), { k: 'files', n: 10, src: c.staff, dst: [fs], to: ['tcp/445'], sent: [4 * K, 2 * M], got: [10 * K, 20 * M], why: 'This traffic stays inside.' }, { k: 'update', n: 24, src: [fs, ...c.servers.slice(0, 4)], dst: [up], to: ['tcp/443'], sent: [2 * K, 20 * K], got: [3 * M, 400 * M], why: 'A server gets its updates. Much comes in, and little goes out.' },
        { k: 'bad', bad: true, n: 5, burst: 1500, src: [fs], dst: [bad], to: ['tcp/22'], sent: [400 * M, 1900 * M], got: [90 * K, 900 * K] }],
      ask: ['A server <b>sent</b> far more data to the internet than it should. Find one of these lines.', 'Servers may reach <b>only the update server</b>, and only with HTTPS. Change the rules.'],
      hint: 'Choose "Most data first" above the log, and look at Sent.', find: `srcip=${fs} dstip=${bad}`,
      note: 'Gigabytes left FS1 over SSH, for an unknown address. This is <b>data exfiltration</b>, and so an incident.',
      tests: [{ t: 'FS1 sends files out', k: ['bad'], pass: false }, { t: 'Servers reach other addresses', k: [], more: [[fs, c.other, 'tcp/443'], [c.servers[1], c.other, 'tcp/443'], [c.servers[2], up, 'tcp/22']], pass: false }, { t: 'Servers get their updates', k: ['update'], pass: true }, { t: 'Staff use web and files', k: ['web', 'files'], pass: true }],
      fix: d => change(d, 'Servers to internet', { dst: ['Updates'], svc: ['HTTPS'] }), tip: 'The rule "Servers to internet" now has the destination Updates and the service HTTPS.',
      done: 'A block for one address would only move the upload elsewhere. Servers rarely need more than a short <b>allow list</b>.' };
  } },
];

const table = (heads, rows) => `<table class="t stk"><thead><tr>${heads.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((x, i) => (i ? `<td data-l="${heads[i]}">${x}</td>` : `<td><b>${x}</b></td>`)).join('')}</tr>`).join('')}</tbody></table>`;
export default {
  id: 'fwlog', title: 'Firewall log lab', labs, endTab: 'Exam notes',
  end: `<h2>How a firewall decides</h2><ul><li><b>From the top down.</b> The first rule that fits decides, and the rest is not read.</li><li><b>Implicit deny.</b> What no rule allows is denied at the end. In these logs, that is rule 0.</li><li><b>Stateful.</b> Replies to an allowed connection pass by themselves, so they need no rule.</li><li><b>Least privilege.</b> A good rule names one source, one destination and one service.</li></ul>
<h2>What to look for in a firewall log</h2>${table(['Pattern in the log', 'What it can mean', 'Rule that helps'], [
    ['One source, many ports, within seconds', 'Port scan', 'Deny the source, and close unused ports'], ['Many tries on port 22 or 3389', 'Brute-force attack on a sign-in', 'Allow known sources only'], ['Small calls at a fixed time', 'Beacon to a command and control server', 'Deny the destination, then isolate the PC'],
    ['DNS to unknown servers, or a lot of it', 'DNS tunnel, or a way around the filter', 'Allow DNS from your own server only'], ['A public server connects to the inside', 'Lateral movement', 'Allow only the service that it needs'], ['Much more data sent than received', 'Data exfiltration', 'Allow list for outgoing traffic'],
  ])}<p>Lesson <a href="#obj-4-1a">4.1a</a> explains firewalls, and lesson <a href="#obj-4-8a">4.8a</a> explains logs. The rules follow a FortiGate firewall. The exam names no product.</p>`,
};

// Ubuntu 24.04 bash on LNX1 (iproute2, dig, ss, nmap, curl, tcpdump, nc...).
import { pad, lpad, err, dim, wait, macColon, jitter } from './common.js';
import { isIp, mask2ip, inNet, ip2n, n2ip, pmask, bcast } from './ip.js';

export function makeLinux(E, dev) {
  const D = () => E.net.devices[dev];
  const nic = () => D().nics[0];
  const up = n => n.up && !n.disconnected;
  let cwd = '~';
  const hist = [];
  const sudoOk = { v: false };

  function target(h) {
    if (isIp(h)) return { ip: h, name: h };
    const r = E.ipFor(dev, h);
    return r.err ? { err: r.err } : { ip: r.ip, name: r.r.answers.filter(x => x.type === 'A').pop().name };
  }
  const resolveErr = (h, cmd) => err(`${cmd}: ${h}: ${cmd === 'ping' ? 'Temporary failure in name resolution' : 'Name or service not known'}`);

  function ipCmd(a) {
    const n = nic(); const brief = a.includes('-br') || a.includes('-brief'); a = a.filter(x => !x.startsWith('-'));
    const obj = (a[0] || 'help').toLowerCase();
    const lo = '1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536 qdisc noqueue state UNKNOWN group default qlen 1000\n    link/loopback 00:00:00:00:00:00 brd 00:00:00:00:00:00\n    inet 127.0.0.1/8 scope host lo\n       valid_lft forever preferred_lft forever\n    inet6 ::1/128 scope host noprefixroute\n       valid_lft forever preferred_lft forever';
    const state = n.adminDown ? 'DOWN' : up(n) && E.hostSeg(n) ? 'UP' : 'DOWN';
    const flags = n.adminDown ? '<BROADCAST,MULTICAST>' : state === 'UP' ? '<BROADCAST,MULTICAST,UP,LOWER_UP>' : '<NO-CARRIER,BROADCAST,MULTICAST,UP>';
    if ('address'.startsWith(obj) || obj === 'a') {
      if (a[1] === 'add' || a[1] === 'del') return ipAddrChange(a);
      if (brief) return `lo               UNKNOWN        127.0.0.1/8 ::1/128\n${pad(n.name, 17)}${pad(state, 15)}${n.ip ? n.ip + '/' + n.prefix + ' ' : ''}fe80::be24:11ff:fe5e:a32/64`;
      return lo + `\n2: ${n.name}: ${flags} mtu ${n.mtu} qdisc fq_codel state ${state} group default qlen 1000\n    link/ether ${n.mac} brd ff:ff:ff:ff:ff:ff\n    altname enp0s18` + (n.ip ? `\n    inet ${n.ip}/${n.prefix} brd ${bcast(n.ip, n.prefix)} scope global ${n.name}\n       valid_lft forever preferred_lft forever` : '') + `\n    inet6 fe80::be24:11ff:fe5e:a32/64 scope link\n       valid_lft forever preferred_lft forever`;
    }
    if ('link'.startsWith(obj) || obj === 'l') {
      if (a[1] === 'set') {
        if (!sudoOk.v) return err('RTNETLINK answers: Operation not permitted');
        const want = a.includes('up') ? 'up' : a.includes('down') ? 'down' : null; if (!want) return err('Usage: ip link set DEVICE { up | down }');
        n.adminDown = want === 'down'; n.up = want === 'up'; return '';
      }
      if (brief) return `lo               UNKNOWN        00:00:00:00:00:00 <LOOPBACK,UP,LOWER_UP>\n${pad(n.name, 17)}${pad(state, 15)}${n.mac} ${flags}`;
      return `1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536 qdisc noqueue state UNKNOWN mode DEFAULT group default qlen 1000\n    link/loopback 00:00:00:00:00:00 brd 00:00:00:00:00:00\n2: ${n.name}: ${flags} mtu ${n.mtu} qdisc fq_codel state ${state} mode DEFAULT group default qlen 1000\n    link/ether ${n.mac} brd ff:ff:ff:ff:ff:ff\n    altname enp0s18`;
    }
    if ('route'.startsWith(obj) || obj === 'r') {
      if (['add', 'del', 'delete', 'replace', 'change'].includes(a[1])) return ipRouteChange(a);
      if (a[1] === 'get') { const t = a[2]; if (!isIp(t || '')) return err('Error: inet prefix is expected rather than "' + (t || '') + '".'); if (!up(n) || !n.ip) return err('RTNETLINK answers: Network is unreachable'); const on = inNet(t, n.ip, n.prefix); if (!on && !n.gw) return err('RTNETLINK answers: Network is unreachable'); return `${t} ${on ? '' : 'via ' + n.gw + ' '}dev ${n.name} src ${n.ip} uid 1000\n    cache`; }
      const L = [];
      if (n.gw) L.push(`default via ${n.gw} dev ${n.name} proto static`);
      if (n.ip) L.push(`${n2ip(ip2n(n.ip) & pmask(n.prefix))}/${n.prefix} dev ${n.name} proto kernel scope link src ${n.ip}${up(n) ? '' : ' linkdown'}`);
      return L.join('\n');
    }
    if ('neighbour'.startsWith(obj) || 'neighbor'.startsWith(obj) || obj === 'n') {
      if (a[1] === 'flush') { if (!sudoOk.v) return err('Operation not permitted'); D().arp = {}; return ''; }
      return Object.entries(D().arp).map(([ip, m]) => `${ip} dev ${n.name} lladdr ${macColon(m)} REACHABLE`).concat(D().failedArp ? Object.keys(D().failedArp).map(ip => `${ip} dev ${n.name} FAILED`) : []).join('\n');
    }
    return 'Usage: ip [ OPTIONS ] OBJECT { COMMAND | help }\nwhere  OBJECT := { address | link | neigh | route | rule | tunnel | maddress | ... }\n       OPTIONS := { -4 | -6 | -br[ief] | -s[tatistics] | -c[olor] ... }';
  }
  function ipRouteChange(a) {
    if (!sudoOk.v) return err('RTNETLINK answers: Operation not permitted');
    const n = nic(); const op = a[1]; const dst = a[2]; const vi = a.indexOf('via'); const via = vi > 0 ? a[vi + 1] : null;
    if (dst !== 'default' && dst !== '0.0.0.0/0') return dim('(simulation: only the default route can be changed in this lab)');
    if (op === 'del' || op === 'delete') { if (!n.gw) return err('RTNETLINK answers: No such process'); n.gw = null; return ''; }
    if (!via || !isIp(via)) return err('Error: inet address is expected rather than "' + (via || '') + '".');
    if (!inNet(via, n.ip, n.prefix)) return err('Error: Nexthop has invalid gateway.');
    if (op === 'add' && n.gw) return err('RTNETLINK answers: File exists');
    n.gw = via; return '';
  }
  function ipAddrChange(a) {
    if (!sudoOk.v) return err('RTNETLINK answers: Operation not permitted');
    const n = nic(); const v = a[2]; const m = (v || '').match(/^([\d.]+)\/(\d+)$/);
    if (a[1] === 'del') { n.ip = null; n.gw = null; return ''; }
    if (!m || !isIp(m[1])) return err('Error: any valid prefix is expected rather than "' + (v || '') + '".');
    if (n.ip) return err('RTNETLINK answers: File exists') + '\n' + dim('(simulation: one IPv4 address per NIC; ip addr del first)');
    n.ip = m[1]; n.prefix = +m[2]; return '';
  }
  function ping(a) {
    let c = 4, host = null, i = 0;
    for (; i < a.length; i++) { if (a[i] === '-c') c = Math.min(+a[++i] || 4, 30); else if (a[i] === '-i' || a[i] === '-W' || a[i] === '-s' || a[i] === '-t') i++; else if (!a[i].startsWith('-')) host = a[i]; }
    if (!host) return 'ping: usage error: Destination address required';
    const tg = target(host); if (tg.err) return resolveErr(host, 'ping');
    const n = nic();
    if (!n.ip || !up(n) || (!inNet(tg.ip, n.ip, n.prefix) && !n.gw && !tg.ip.startsWith('127.'))) return err('ping: connect: Network is unreachable');
    const out = [`PING ${tg.name} (${tg.ip}) 56(84) bytes of data.`]; let ok = 0; const t = [];
    for (let k = 1; k <= c; k++) {
      const p = E.ping(dev, tg.ip); out.push(wait(k === 1 ? 200 : 650));
      if (p.ok) { const ms = p.local ? 0.03 : Math.max(0.2, jitter(p.rtt) + Math.random()); t.push(ms); ok++; const o = E.owner(tg.ip) || ''; const base = o.startsWith('INET') ? 128 - 10 : (E.net.devices[o] || {}).kind === 'linux' || /Ubuntu/.test((E.net.devices[o] || {}).os || '') || tg.ip.startsWith('127') ? 64 : (E.net.devices[o] || {}).kind?.startsWith('ios') ? 255 : 128; out.push(`64 bytes from ${tg.name !== tg.ip ? (E.reverseName(tg.ip) || tg.name) + ' (' + tg.ip + ')' : tg.ip}: icmp_seq=${k} ttl=${p.ttl ?? base - Math.max(0, p.hops.length - 1)} time=${ms.toFixed(ms < 10 ? 2 : 1)} ms`); }
      else if (p.fail === 'arp' && p.at === dev) { out.push(wait(2400), `From ${n.ip} icmp_seq=${k} Destination Host Unreachable`); D().failedArp = { [p.nh]: 1 }; }
      else if (p.fail === 'arp' || p.fail === 'netunreach') out.push(`From ${p.hops[0] ? p.hops[0].ip : n.gw} icmp_seq=${k} ${p.filtered ? 'Packet filtered' : `Destination ${p.fail === 'arp' ? 'Host' : 'Net'} Unreachable`}`);
      else out.push(wait(900));
    }
    const loss = Math.round((c - ok) / c * 100);
    out.push(`\n--- ${tg.name} ping statistics ---\n${c} packets transmitted, ${ok} received, ${(loss ? '+' + (c - ok) + ' errors, ' : '').replace(/.*/, x => out.some(l => typeof l === 'string' && /Unreachable|Packet filtered/.test(l)) ? x : '')}${loss}% packet loss, time ${c * 1003 - 1000}ms`);
    if (t.length) { const mn = Math.min(...t), mx = Math.max(...t), av = t.reduce((x, y) => x + y, 0) / t.length; out.push(`rtt min/avg/max/mdev = ${mn.toFixed(3)}/${av.toFixed(3)}/${mx.toFixed(3)}/${((mx - mn) / 3).toFixed(3)} ms`); }
    return out;
  }
  function traceroute(a, tool = 'traceroute') {
    const host = a.find(x => !x.startsWith('-')); const noRes = a.includes('-n');
    if (!host) return `Usage: ${tool} [ -46dFITnreAUDV ] host [ packetlen ]`;
    const tg = target(host); if (tg.err) return err(`${host}: Name or service not known\nCannot handle "host" cmdline arg \`${host}' on position 1 (argc 1)`);
    const n = nic(); if (!n.ip || (!n.gw && !inNet(tg.ip, n.ip, n.prefix))) return err('connect: Network is unreachable');
    const p = E.sim ? E.trace(dev, tg.ip, 'udp') : E.ping(dev, tg.ip); const out = [`traceroute to ${host} (${tg.ip}), 30 hops max, 60 byte packets`];
    let acc = 0;
    const nm = ip => noRes ? ip : `${E.reverseName(ip) || ip} (${ip})`;
    (p.hops || []).forEach((h, i) => { acc += h.ms; const t = () => (acc <= 1 ? 0.3 + Math.random() * .4 : jitter(acc) + Math.random()).toFixed(3) + ' ms'; out.push(wait(350), ` ${i + 1}  ${nm(h.ip)}  ${t()}  ${t()}  ${t()}`); });
    if (!p.ok) {
      const k = (p.hops || []).length;
      if (p.fail === 'arp' && p.at === dev) { out.push(wait(3000), ` 1  ${n.ip} (${n.ip})  3065.612 ms !H  3065.540 ms !H  3065.509 ms !H`); return out; }
      if (p.fail === 'netunreach' || p.fail === 'arp') { out.push(` ${k + 1}  ${nm(p.hops[k - 1] ? p.hops[k - 1].ip : n.gw)}  1.102 ms !${p.filtered ? 'X' : p.fail === 'arp' ? 'H' : 'N'}  0.998 ms !${p.filtered ? 'X' : p.fail === 'arp' ? 'H' : 'N'}  1.044 ms !${p.filtered ? 'X' : p.fail === 'arp' ? 'H' : 'N'}`); return out; }
      for (let i = k; i < k + 5; i++) out.push(wait(900), ` ${i + 1}  * * *`);
      out.push(dim('(simulation: remaining hops would also time out; trace stopped early)'));
    }
    return out;
  }
  function dig(a) {
    let server = null, type = 'A', name = null, short = false, rev = null;
    for (let i = 0; i < a.length; i++) { const x = a[i]; if (x.startsWith('@')) server = x.slice(1); else if (x === '+short') short = true; else if (x === '-x') rev = a[++i]; else if (x === '-t') type = (a[++i] || 'A').toUpperCase(); else if (/^(a|aaaa|mx|ns|txt|srv|cname|ptr|soa|any)$/i.test(x)) type = x.toUpperCase(); else if (!x.startsWith('+')) name = x; }
    if (rev) { name = rev; type = 'PTR'; }
    if (!name) { name = '.'; type = 'NS'; }
    if (server && !isIp(server)) { const t = target(server); if (t.err) return err(`dig: couldn't get address for '${server}': not found`); server = t.ip; }
    const r = E.resolve(dev, name, { type, server: server || undefined });
    const shown = server || '127.0.0.53';
    if (r.err === 'timeout' || r.err === 'noserver') return [wait(2500), `;; communications error to ${shown}#53: timed out`, wait(2500), `;; communications error to ${shown}#53: timed out`, `\n; <<>> DiG 9.18.28-0ubuntu0.24.04.1-Ubuntu <<>> ${a.join(' ')}\n;; global options: +cmd\n;; no servers could be reached`];
    const ans = r.answers || [];
    if (short) return ans.map(x => x.data + (x.type === 'CNAME' || x.type === 'PTR' || x.type === 'NS' ? '.' : '')).join('\n');
    const st = r.err === 'nxdomain' ? 'NXDOMAIN' : r.err === 'servfail' ? 'SERVFAIL' : 'NOERROR';
    const q = rev ? rev.split('.').reverse().join('.') + '.in-addr.arpa.' : (r.qname || name) + '.';
    const L = [`\n; <<>> DiG 9.18.28-0ubuntu0.24.04.1-Ubuntu <<>> ${a.join(' ')}`, ';; global options: +cmd', ';; Got answer:', `;; ->>HEADER<<- opcode: QUERY, status: ${st}, id: ${E.rand(1000, 65000)}`, `;; flags: qr ${r.auth ? 'aa ' : ''}rd ra; QUERY: 1, ANSWER: ${ans.length}, AUTHORITY: ${st === 'NXDOMAIN' ? 1 : 0}, ADDITIONAL: 1`, '', ';; OPT PSEUDOSECTION:', '; EDNS: version: 0, flags:; udp: 65494', ';; QUESTION SECTION:', `;${pad(q, 31)}IN\t${type}`];
    if (ans.length) { L.push('', ';; ANSWER SECTION:'); ans.forEach(x => L.push(`${pad(x.name + '.', 32)}${x.ttl}\tIN\t${x.type}\t${x.data}${['CNAME', 'PTR', 'NS'].includes(x.type) || x.type === 'MX' ? '.' : ''}`)); }
    if (st === 'NXDOMAIN') L.push('', ';; AUTHORITY SECTION:', `${E.net.domain}.\t3600\tIN\tSOA\tsrv1.${E.net.domain}. hostmaster.${E.net.domain}. 2026121001 900 600 86400 3600`);
    L.push('', `;; Query time: ${E.rand(1, 30)} msec`, `;; SERVER: ${shown}#53(${shown}) (UDP)`, `;; WHEN: ${new Date().toUTCString().replace('GMT', 'UTC')}`, `;; MSG SIZE  rcvd: ${60 + ans.length * 16}`);
    return L.join('\n');
  }
  function nslookup(a) {
    const name = a.find(x => !x.startsWith('-')); const server = a.filter(x => !x.startsWith('-'))[1];
    const tm = a.find(x => /^-(type|q)=/i.test(x)); const type = tm ? tm.split('=')[1].toUpperCase() : (name && isIp(name) ? 'PTR' : 'A');
    if (!name) return dim('(simulation: interactive nslookup is not available here; use nslookup name [server])');
    const r = E.resolve(dev, name, { type, server });
    const sh = server || '127.0.0.53';
    if (r.err === 'timeout' || r.err === 'noserver') return [wait(2500), `;; communications error to ${sh}#53: timed out`, wait(2500), `;; no servers could be reached\n`];
    const L = [`Server:\t\t${sh}`, `Address:\t${sh}#53`, ''];
    if (!r.ok) { L.push(`** server can't find ${name}: ${r.err === 'nxdomain' ? 'NXDOMAIN' : 'SERVFAIL'}`); return L.join('\n'); }
    if (!r.auth) L.push('Non-authoritative answer:');
    r.answers.forEach(x => { if (x.type === 'A') L.push(`Name:\t${x.name}`, `Address: ${x.data}`); else if (x.type === 'CNAME') L.push(`${x.name}\tcanonical name = ${x.data}.`); else if (x.type === 'PTR') L.push(`${x.name}\tname = ${x.data}.`); else if (x.type === 'MX') L.push(`${x.name}\tmail exchanger = ${x.data}.`); else L.push(`${x.name}\t${x.type.toLowerCase()} = ${x.data}`); });
    return L.join('\n');
  }
  function host(a) {
    const t = a.find(x => !x.startsWith('-')); if (!t) return 'Usage: host [-aCdilrTvVw] [-c class] [-N ndots] [-t type] [-W time]\n            [-R number] [-m flag] [-p port] hostname [server]';
    const ti = a.indexOf('-t'); const type = ti >= 0 ? a[ti + 1].toUpperCase() : (isIp(t) ? 'PTR' : 'A');
    const r = E.resolve(dev, t, { type });
    if (r.err === 'timeout') return [wait(3000), `;; communications error to 127.0.0.53#53: timed out\n;; no servers could be reached`];
    if (!r.ok) return `Host ${t} not found: 3(NXDOMAIN)`;
    return r.answers.map(x => x.type === 'A' ? `${x.name} has address ${x.data}` : x.type === 'CNAME' ? `${x.name} is an alias for ${x.data}.` : x.type === 'MX' ? `${x.name} mail is handled by ${x.data}.` : x.type === 'PTR' ? `${x.name} domain name pointer ${x.data}.` : `${x.name} has ${x.type} record ${x.data}`).join('\n');
  }
  function ss(a) {
    const f = a.join('').replace(/-/g, '');
    if (f.includes('s') && f.length === 1) return 'Total: 182\nTCP:   6 (estab 1, closed 0, orphaned 0, timewait 0)\n\nTransport Total     IP        IPv6\nRAW\t  1         0         1\nUDP\t  3         2         1\nTCP\t  6         4         2';
    const L = ['Netid State  Recv-Q Send-Q  Local Address:Port   Peer Address:Port Process'];
    const pr = (n, p) => f.includes('p') ? `users:(("${n}",pid=${p},fd=3))` : '';
    if (f.includes('u')) D().udpListen.forEach(([p, n, pid, b]) => L.push(`udp   UNCONN 0      0       ${pad((b || '0.0.0.0') + '%lo:' + p, 20).replace('0.0.0.0%lo', '0.0.0.0')} 0.0.0.0:*         ${pr(n, pid)}`));
    if (f.includes('t')) {
      if (f.includes('l') || f.includes('a')) D().listen.forEach(([p, n, pid, b]) => L.push(`tcp   LISTEN 0      4096    ${pad((b || '0.0.0.0') + ':' + p, 20)} 0.0.0.0:*         ${pr(n, pid)}`));
      if (!f.includes('l')) D().conns.forEach(([rip, rp, n, pid, lp]) => L.push(`tcp   ESTAB  0      52      ${pad(nic().ip + ':' + (lp || 41022), 20)} ${pad(rip + ':' + rp, 17)} ${pr(n, pid)}`));
    }
    return L.join('\n');
  }
  function nmap(a) {
    const tgt = a.find(x => !x.startsWith('-') && !/^\d[\d,-]*$/.test(x) || /\//.test(x)); const sn = a.includes('-sn');
    const pi = a.indexOf('-p'); const ports = pi >= 0 ? expand(a[pi + 1]) : [21, 22, 23, 25, 53, 80, 88, 110, 135, 139, 143, 389, 443, 445, 636, 993, 995, 1433, 3306, 3389, 5060, 5985, 8080];
    if (!tgt) return 'Nmap 7.94SVN ( https://nmap.org )\nUsage: nmap [Scan Type(s)] [Options] {target specification}\n  -sn: Ping Scan - disable port scan\n  -p <port ranges>: Only scan specified ports\n  -sV: Probe open ports to determine service/version info\nEXAMPLES:\n  nmap -sn 10.10.20.0/24\n  nmap -p 22,80,443 web1';
    const start = `Starting Nmap 7.94SVN ( https://nmap.org ) at ${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC`;
    let hosts = [];
    const m = tgt.match(/^([\d.]+)\/(\d+)$/);
    if (m) { const all = E.ifaces().map(i => i.ip).concat(Object.keys(E.net.inet.hosts)); hosts = [...new Set(all)].filter(ip => inNet(ip, m[1], +m[2])).sort((x, y) => ip2n(x) - ip2n(y)); }
    else { const t = target(tgt); if (t.err) return start + `\nFailed to resolve "${tgt}".\nWARNING: No targets were specified, so 0 hosts scanned.\nNmap done: 0 IP addresses (0 hosts up) scanned in 0.04 seconds`; hosts = [t.ip]; }
    const L = [start]; let upc = 0;
    for (const ip of hosts) {
      const p = E.ping(dev, ip); const o = E.owner(ip) || ''; const tcpUp = !p.ok && ports.some(pt => E.tcp(dev, ip, pt).state === 'open');
      if (!p.ok && !tcpUp && !o.startsWith('INET')) continue;
      if (!p.ok && !tcpUp) continue; upc++;
      const nm = E.reverseName(ip);
      L.push(`Nmap scan report for ${nm ? nm + ' (' + ip + ')' : ip}`, `Host is up (${(p.rtt ? p.rtt / 1000 : 0.00031).toFixed(4)}s latency).`);
      if (sn) { const mac = E.macOf(ip); if (mac && inNet(ip, nic().ip, nic().prefix) && ip !== nic().ip) L.push(`MAC Address: ${macColon(mac).toUpperCase()} (${o === 'R1' ? 'Cisco Systems' : o === 'PC1' ? 'Dell' : 'Proxmox Server Solutions GmbH'})`); continue; }
      const res = ports.map(pt => [pt, E.tcp(dev, ip, pt).state]);
      const open = res.filter(r => r[1] === 'open');
      const closed = res.length - open.length;
      if (closed) L.push(`Not shown: ${closed} ${res.some(r => r[1] === 'filtered') ? 'filtered tcp ports (no-response)' : 'closed tcp ports (reset)'}`);
      if (open.length) { L.push('PORT     STATE SERVICE'); open.forEach(([pt]) => L.push(`${pad(pt + '/tcp', 9)}open  ${SVC[pt] || 'unknown'}`)); }
    }
    L.push('', `Nmap done: ${hosts.length || 1} IP address${hosts.length === 1 ? '' : 'es'} (${upc} host${upc === 1 ? '' : 's'} up) scanned in ${(hosts.length * 0.4 + 1.2).toFixed(2)} seconds`);
    return [wait(1200), L.join('\n')];
  }
  function expand(s) { return String(s || '').split(',').flatMap(x => { const [a, b] = x.split('-').map(Number); return b ? Array.from({ length: Math.min(b - a + 1, 2000) }, (_, i) => a + i) : [a]; }).filter(Boolean); }
  function curl(a) {
    const url = a.find(x => !x.startsWith('-')); if (!url) return "curl: try 'curl --help' or 'curl --manual' for more information";
    const I = a.includes('-I') || a.includes('--head'); const v = a.includes('-v');
    const m = url.match(/^(?:(https?):\/\/)?([^/:]+)(?::(\d+))?/i); const port = +(m[3] || ((m[1] || 'http').toLowerCase() === 'https' ? 443 : 80));
    const tg = target(m[2]); if (tg.err) return err(`curl: (6) Could not resolve host: ${m[2]}`);
    const path = url.replace(/^https?:\/\//i, '').match(/\/\S*/)?.[0] || '/';
    const c = E.tcp(dev, tg.ip, port, { http: { host: m[2], path, verb: I ? 'HEAD' : 'GET', ua: 'curl/8.5.0' } });
    const pre = v ? `*   Trying ${tg.ip}:${port}...\n` : '';
    if (c.state === 'unreach' || c.state === 'filtered') return [wait(2500), pre + err(`curl: (28) Failed to connect to ${m[2]} port ${port} after 130012 ms: Couldn't connect to server`)];
    if (c.state === 'closed') return pre + err(`curl: (7) Failed to connect to ${m[2]} port ${port} after 1 ms: Couldn't connect to server`);
    if (c.page) { const [head, body] = c.page.replace(/\r/g, '').split('\n\n'); return (v ? `${pre}* Connected to ${m[2]} (${tg.ip}) port ${port}\n> ${I ? 'HEAD' : 'GET'} ${path} HTTP/1.1\n> Host: ${m[2]}\n> User-Agent: curl/8.5.0\n>\n< ${head.replace(/\n/g, '\n< ')}\n<\n` : '') + (I ? head : body); }
    const o = E.owner(tg.ip) || ''; const h = o.startsWith('INET') ? E.net.inet.hosts[tg.ip].http : E.net.devices[o]?.http;
    const head = `HTTP/1.1 200 OK\nServer: ${h ? h.server : 'unknown'}\nDate: ${new Date().toUTCString()}\nContent-Type: text/html\nContent-Length: 1256\nConnection: keep-alive`;
    return (v ? pre + `* Connected to ${m[2]} (${tg.ip}) port ${port}\n${port === 443 ? '* SSL connection using TLSv1.3 / TLS_AES_256_GCM_SHA384\n' : ''}> GET / HTTP/1.1\n> Host: ${m[2]}\n> User-Agent: curl/8.5.0\n>\n< ` + head.replace(/\n/g, '\n< ') + '\n<\n' : '') + (I ? head : `<!doctype html>\n<html><head><title>${h ? h.title : ''}</title></head>\n<body><h1>${h ? h.title : 'Welcome'}</h1></body></html>`);
  }
  function nc(a) {
    const z = a.some(x => x.includes('z')); const rest = a.filter(x => !x.startsWith('-')); if (rest.length < 2) return 'usage: nc [-46CDdFhklNnrStUuvZz] [-I length] [-i interval] [-M ttl]\n\t  [-m minttl] [-O length] [-P proxy_username] [-p source_port]\n\t  [-q seconds] [-s sourceaddr] [-T keyword] [-V rtable] [-W recvlimit]\n\t  [-w timeout] [-X proxy_protocol] [-x proxy_address[:port]]\n\t  [destination] [port]';
    const tg = target(rest[0]); if (tg.err) return err(`nc: getaddrinfo for host "${rest[0]}" port ${rest[1]}: Temporary failure in name resolution`);
    const port = +rest[1]; const c = E.tcp(dev, tg.ip, port);
    if (c.state === 'open') return `Connection to ${rest[0]} (${tg.ip}) ${port} port [tcp/${SVC[port] || '*'}] succeeded!` + (z ? '' : '\n' + dim('(simulation: connection closed)'));
    if (c.state === 'closed') return `nc: connect to ${rest[0]} (${tg.ip}) port ${port} (tcp) failed: Connection refused`;
    return [wait(2500), `nc: connect to ${rest[0]} (${tg.ip}) port ${port} (tcp) timed out: Operation now in progress`];
  }
  function tcpdump(a) {
    if (!sudoOk.v) return err(`tcpdump: ${nic().name}: You don't have permission to perform this capture on that device\n(socket: Operation not permitted)`);
    if (E.sim) return dim('(In this lab, the packet list on the page shows every frame on a cable. Pick the cable of this server there.)');
    const ci = a.indexOf('-c'); const count = ci >= 0 ? +a[ci + 1] : 10; const filt = a.filter((x, i) => !x.startsWith('-') && a[i - 1] !== '-c' && a[i - 1] !== '-i').join(' ');
    const n = nic(); const me = n.ip; const gw = n.gw;
    let us = E.rand(0, 400000); const now = () => { us += E.rand(400, 90000); const d = new Date(Date.now() + Math.floor(us / 1e6) * 1000); return d.toTimeString().slice(0, 8) + '.' + String(us % 1e6).padStart(6, '0'); };
    const pool = [
      () => `IP ${me}.${E.rand(40000, 60000)} > ${n.dns[0] || '10.10.10.10'}.53: ${E.rand(1000, 60000)}+ A? web1.corp.example.com. (39)`,
      () => `IP ${n.dns[0] || '10.10.10.10'}.53 > ${me}.${E.rand(40000, 60000)}: ${E.rand(1000, 60000)}* 1/0/0 A 10.10.10.20 (55)`,
      () => `IP 10.10.20.115.52144 > ${me}.22: Flags [.], ack ${E.rand(1000, 9000)}, win 1026, length 0`,
      () => `IP ${me}.22 > 10.10.20.115.52144: Flags [P.], seq ${E.rand(1000, 9000)}:${E.rand(9001, 9900)}, ack 1, win 501, length 196`,
      () => `ARP, Request who-has ${gw || '10.10.20.1'} tell 10.10.20.115, length 46`,
      () => `ARP, Reply ${gw || '10.10.20.1'} is-at 7c:21:0e:4b:9a:00, length 46`,
      () => `IP 10.10.20.115.5353 > 224.0.0.251.5353: 0 [2q] PTR (QM)? _googlecast._tcp.local. (45)`,
      () => `STP 802.1w, Rapid STP, Flags [Learn, Forward], bridge-id 8014.70:b3:17:ff:2a:00.8018, length 36`,
      () => `IP 10.10.20.115.137 > 10.10.20.255.137: UDP, length 50`,
      () => `IP ${me} > 8.8.8.8: ICMP echo request, id 41, seq 1, length 64`,
      () => `IP 8.8.8.8 > ${me}: ICMP echo reply, id 41, seq 1, length 64`,
    ];
    let pick = pool;
    if (/port 53|dns/.test(filt)) pick = pool.slice(0, 2); else if (/arp/.test(filt)) pick = pool.slice(4, 6); else if (/icmp/.test(filt)) pick = pool.slice(9, 11); else if (/port 22/.test(filt)) pick = pool.slice(2, 4); else if (/stp/.test(filt)) pick = [pool[7]];
    const L = [`tcpdump: verbose output suppressed, use -v[v]... for full protocol decode`, `listening on ${n.name}, link-type EN10MB (Ethernet), snapshot length 262144 bytes`];
    for (let i = 0; i < count; i++) L.push(wait(250), `${now()} ${pick[i % pick.length]()}`);
    L.push(`${count} packets captured\n${count + 2} packets received by filter\n0 packets dropped by kernel`);
    return L;
  }
  const files = {
    '/etc/resolv.conf': () => `# This is /run/systemd/resolve/stub-resolv.conf managed by man:systemd-resolved(8).\n# Do not edit.\n#\n# This file might be symlinked as /etc/resolv.conf.\n\nnameserver 127.0.0.53\noptions edns0 trust-ad\nsearch ${nic().suffix || ''}`,
    '/etc/hosts': () => Object.entries(D().hosts).map(([k, v]) => `${v}\t${k}`).join('\n') + '\n\n# The following lines are desirable for IPv6 capable hosts\n::1     ip6-localhost ip6-loopback',
    '/etc/netplan/50-cloud-init.yaml': () => `network:\n  version: 2\n  ethernets:\n    ${nic().name}:\n      dhcp4: false\n      addresses: [${nic().ip}/${nic().prefix}]\n      routes:\n        - to: default\n          via: ${nic().gw || '10.10.20.1'}\n      nameservers:\n        search: [${E.net.domain}]\n        addresses: [${nic().dns[0] || '10.10.10.10'}]`,
    '/etc/hostname': () => D().hostname,
  };
  const SVC = { 21: 'ftp', 22: 'ssh', 23: 'telnet', 25: 'smtp', 53: 'domain', 80: 'http', 88: 'kerberos-sec', 110: 'pop3', 135: 'msrpc', 139: 'netbios-ssn', 143: 'imap', 389: 'ldap', 443: 'https', 445: 'microsoft-ds', 636: 'ldapssl', 990: 'ftps', 993: 'imaps', 995: 'pop3s', 1433: 'ms-sql-s', 3306: 'mysql', 3389: 'ms-wbt-server', 5060: 'sip', 5985: 'wsman', 8080: 'http-proxy' };

  const C = {
    ip: ipCmd, ping, traceroute: a => traceroute(a), tracepath: a => traceroute(a, 'tracepath'), dig, nslookup, host, ss, nmap, curl, nc, netcat: nc, tcpdump,
    ifconfig: () => { const n = nic(); return `${n.name}: flags=${up(n) ? '4163<UP,BROADCAST,RUNNING,MULTICAST>' : '4099<UP,BROADCAST,MULTICAST>'}  mtu ${n.mtu}\n` + (n.ip ? `        inet ${n.ip}  netmask ${mask2ip(n.prefix)}  broadcast ${bcast(n.ip, n.prefix)}\n` : '') + `        inet6 fe80::be24:11ff:fe5e:a32  prefixlen 64  scopeid 0x20<link>\n        ether ${n.mac}  txqueuelen 1000  (Ethernet)\n        RX packets 1290432  bytes 921033311 (921.0 MB)\n        RX errors 0  dropped 12  overruns 0  frame 0\n        TX packets 702114  bytes 98112211 (98.1 MB)\n        TX errors 0  dropped 0 overruns 0  carrier 0  collisions 0\n\nlo: flags=73<UP,LOOPBACK,RUNNING>  mtu 65536\n        inet 127.0.0.1  netmask 255.0.0.0\n        loop  txqueuelen 1000  (Local Loopback)`; },
    route: a => { const n = nic(); return 'Kernel IP routing table\nDestination     Gateway         Genmask         Flags Metric Ref    Use Iface\n' + (n.gw ? `${pad('0.0.0.0', 16)}${pad(n.gw, 16)}${pad('0.0.0.0', 16)}UG    0      0        0 ${n.name}\n` : '') + (n.ip ? `${pad(n2ip(ip2n(n.ip) & pmask(n.prefix)), 16)}${pad('0.0.0.0', 16)}${pad(mask2ip(n.prefix), 16)}U     0      0        0 ${n.name}` : ''); },
    netstat: a => { const f = a.join(''); if (f.includes('r')) return C.route(); return ss(a).replace('Netid State ', 'Proto State '); },
    arp: () => { const n = nic(); return 'Address                  HWtype  HWaddress           Flags Mask            Iface\n' + Object.entries(D().arp).map(([ip, m]) => `${pad(ip, 25)}ether   ${pad(macColon(m), 20)}C                     ${n.name}`).join('\n'); },
    ethtool: a => { const n = nic(); if (!a[0]) return 'ethtool: bad command line argument(s)\nFor more information run ethtool -h'; return `Settings for ${n.name}:\n\tSupported ports: [ TP ]\n\tSupported link modes:   10baseT/Half 10baseT/Full\n\t                        100baseT/Half 100baseT/Full\n\t                        1000baseT/Full\n\tAdvertised link modes:  10baseT/Half 10baseT/Full\n\t                        100baseT/Half 100baseT/Full\n\t                        1000baseT/Full\n\tAuto-negotiation: on\n\tSpeed: ${up(n) ? n.speed : 'Unknown!'}\n\tDuplex: ${up(n) ? n.duplex : 'Unknown! (255)'}\n\tPort: Twisted Pair\n\tPHYAD: 1\n\tMDI-X: off (auto)\n\tLink detected: ${up(n) ? 'yes' : 'no'}`; },
    resolvectl: () => `Global\n         Protocols: -LLMNR -mDNS -DNSOverTLS DNSSEC=no/unsupported\n  resolv.conf mode: stub\n\nLink 2 (${nic().name})\n    Current Scopes: DNS\n         Protocols: +DefaultRoute -LLMNR -mDNS -DNSOverTLS DNSSEC=no/unsupported\nCurrent DNS Server: ${nic().dns[0] || ''}\n       DNS Servers: ${nic().dns.join(' ')}\n        DNS Domain: ${nic().suffix || ''}`,
    hostname: a => a[0] === '-I' ? (nic().ip || '') + ' ' : D().hostname,
    whoami: () => sudoOk.v ? 'root' : D().user,
    uname: a => a[0] === '-a' ? `Linux ${D().hostname} 6.8.0-49-generic #49-Ubuntu SMP PREEMPT_DYNAMIC x86_64 x86_64 x86_64 GNU/Linux` : 'Linux',
    cat: a => { const f = a[0]; if (!f) return ''; const fn = files[f]; return fn ? fn() : err(`cat: ${f}: No such file or directory`); },
    echo: a => a.join(' '),
    pwd: () => cwd === '~' ? '/home/netadmin' : cwd,
    ls: () => 'captures  notes.txt  scripts',
    history: () => hist.map((h, i) => `${lpad(i + 1, 5)}  ${h}`).join('\n'),
    man: a => a[0] ? dim(`(simulation: try ${a[0]} with no arguments, or ${a[0]} --help, for a usage summary)`) : 'What manual page do you want?\nFor example, try \'man man\'.',
    whois: () => dim('(simulation: whois needs internet egress on TCP 43, not modelled)'),
  };
  function run(line) {
    const t = line.trim(); if (!t) return ''; hist.push(t);
    let w = t.split(/\s+/); let sudo = false;
    if (w[0] === 'sudo') { sudo = true; w = w.slice(1); if (!w.length) return 'usage: sudo -h | -K | -k | -V\nusage: sudo [-u user] command'; }
    if (w[0] === 'sudo' || w[0] === 'su') return dim('(simulation: prefix single commands with sudo)');
    if (w[0] === 'cd') { cwd = w[1] && w[1] !== '~' ? w[1] : '~'; return ''; }
    const fn = C[w[0]];
    if (!fn) return err(`${w[0]}: command not found`);
    if (w[1] === '--help' || w[1] === '-h') { const u = fn([]); if (typeof u === 'string' && /usage/i.test(u)) return u; }
    sudoOk.v = sudo; try { return fn(w.slice(1)); } finally { sudoOk.v = false; }
  }
  return { run, complete: w => Object.keys(C).filter(k => k.startsWith(w)), prompt: () => `${D().user}@${D().hostname}:${cwd}$ ` };
}

export const LINUX_HELP = `Commands in this lab (Ubuntu 24.04, iproute2):
  ip a | ip -br a | ip link | ip route | ip route get <ip> | ip neigh
  sudo ip route replace default via <ip>   sudo ip link set ens18 down|up
  sudo ip addr del|add <ip>/<len> dev ens18
  ping [-c n] <host>      traceroute [-n] <host>     tracepath <host>
  dig [@server] <name> [type] [+short] | dig -x <ip>     nslookup | host
  ss -tulpn | ss -tan     netstat -rn                nmap -sn <net/cidr> | nmap -p <ports> <host>
  curl [-I] [-v] <url>    nc -zv <host> <port>       sudo tcpdump -i ens18 -c 10 [port 53|arp|icmp]
  ifconfig | route -n | arp -n | ethtool ens18 | resolvectl status
  cat /etc/resolv.conf | /etc/hosts | /etc/netplan/50-cloud-init.yaml`;

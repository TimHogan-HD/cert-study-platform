// Windows Command Prompt (elevated) on PC1. Output follows Windows 11 24H2 formatting.
import { pad, lpad, err, dim, wait, words, macDash, linkLocal, jitter } from './common.js';
import { percent as pct } from '../netlab/wifi.js';
import { mask2ip, isIp, isApipa, ip2prefix } from './ip.js';

export function cmdCommands(E, dev) {
  const D = () => E.net.devices[dev];
  const nicByName = n => D().nics.find(x => x.name.toLowerCase() === String(n).toLowerCase());
  const up = n => n.up && !n.disconnected;
  const ttlBase = ip => { const o = E.owner(ip) || ''; if (o.startsWith('INET')) return 118 + 10; const d = E.net.devices[o]; if (!d) return 128; return d.kind === 'linux' || (d.os || '').includes('Ubuntu') ? 64 : d.kind.startsWith('ios') ? 255 : 128; };

  function ipconfig(a) {
    const s = a.map(x => x.toLowerCase());
    if (s.includes('/?')) return USAGE.ipconfig;
    if (s.includes('/flushdns')) { D().dnsCache = {}; return '\nWindows IP Configuration\n\nSuccessfully flushed the DNS Resolver Cache.'; }
    if (s.includes('/registerdns')) return '\nWindows IP Configuration\n\nRegistration of the DNS resource records for all adapters of this computer has been initiated. Any errors will be reported in the Event Viewer in 15 minutes.';
    if (s.includes('/displaydns')) {
      const c = Object.entries(D().dnsCache);
      if (!c.length) return '\nWindows IP Configuration\n\n';
      return '\nWindows IP Configuration\n\n' + c.map(([k, v]) => `    ${k}\n    ----------------------------------------\n    Record Name . . . . . : ${k}\n    Record Type . . . . . : 1\n    Time To Live  . . . . : ${v.ttl}\n    Data Length . . . . . : 4\n    Section . . . . . . . : Answer\n    A (Host) Record . . . : ${v.ip}\n`).join('\n');
    }
    if (s.includes('/release')) {
      const n = D().nics.find(x => x.dhcp && up(x));
      if (!n) return err('The operation failed as no adapter is in the state permissible for\nthis operation.');
      E.release(dev); return [wait(500), '\nWindows IP Configuration\n\n' + adapters(false)];
    }
    if (s.includes('/renew')) {
      const n = D().nics.find(x => x.dhcp && up(x));
      if (!n) return err('The operation failed as no adapter is in the state permissible for\nthis operation.');
      const r = E.dhcp(dev, n.name);
      if (!r.ok) return [wait(1800), '\nWindows IP Configuration\n', wait(1800), err(`An error occurred while renewing interface ${n.name} : unable to contact your DHCP server. Request has timed out.`)];
      return [wait(900), '\nWindows IP Configuration\n\n' + adapters(false)];
    }
    if (s.includes('/all')) return '\nWindows IP Configuration\n\n' + header() + '\n' + adapters(true);
    if (s.length && s[0].startsWith('/')) return err(`Error: unrecognized or incomplete command line.`) + '\n' + USAGE.ipconfig;
    return '\nWindows IP Configuration\n\n' + adapters(false);
  }
  const dots = (label, v) => { let s = label; for (let i = s.length; i < 35; i++) s += (34 - i) % 2 === 0 ? '.' : ' '; return `   ${s} : ${v}`; };
  function header() {
    const d = D();
    return [dots('Host Name', d.hostname), dots('Primary Dns Suffix', E.net.domain), dots('Node Type', 'Hybrid'), dots('IP Routing Enabled', 'No'),
      dots('WINS Proxy Enabled', 'No'), dots('DNS Suffix Search List', E.net.domain)].join('\n') + '\n';
  }
  function adapters(all) {
    return D().nics.map(n => {
      const kind = n.name.startsWith('Wi') ? 'Wireless LAN adapter' : 'Ethernet adapter';
      const L = [`${kind} ${n.name}:\n`];
      if (!up(n)) {
        L.push(dots('Media State', 'Media disconnected'), dots('Connection-specific DNS Suffix', ''));
        if (all) L.push(dots('Description', n.desc), dots('Physical Address', n.mac), dots('DHCP Enabled', n.dhcp ? 'Yes' : 'No'), dots('Autoconfiguration Enabled', 'Yes'));
        return L.join('\n') + '\n';
      }
      L.push(dots('Connection-specific DNS Suffix', n.ip && !isApipa(n.ip) && n.dhcp ? (n.suffix || '') : ''));
      if (all) L.push(dots('Description', n.desc), dots('Physical Address', n.mac), dots('DHCP Enabled', n.dhcp ? 'Yes' : 'No'), dots('Autoconfiguration Enabled', 'Yes'));
      L.push(dots('Link-local IPv6 Address', linkLocal(n.mac, n.ifIndex) + (all ? '(Preferred) ' : '')));
      if (n.ip) {
        const apipa = isApipa(n.ip);
        L.push(dots(apipa ? 'Autoconfiguration IPv4 Address' : 'IPv4 Address', n.ip + (all ? '(Preferred) ' : '')));
        L.push(dots('Subnet Mask', mask2ip(n.prefix)));
        if (all && n.lease) L.push(dots('Lease Obtained', n.lease.got), dots('Lease Expires', n.lease.exp));
      }
      L.push(dots('Default Gateway', n.gw || ''));
      if (all) {
        if (n.lease) L.push(dots('DHCP Server', n.lease.server));
        L.push(dots('DHCPv6 IAID', '104616578'), dots('DHCPv6 Client DUID', '00-01-00-01-2E-9F-11-C4-' + n.mac.slice(0, 14)));
        L.push(dots('DNS Servers', (n.dns && n.dns.length ? n.dns : ['fec0:0:0:ffff::1%1', 'fec0:0:0:ffff::2%1']).join('\n                                       ')));
        L.push(dots('NetBIOS over Tcpip', 'Enabled'));
      }
      return L.join('\n') + '\n';
    }).join('\n');
  }

  function target(t) {
    if (isIp(t)) return { ip: t, name: null };
    const r = E.ipFor(dev, t);
    if (r.err) return { err: r.err };
    const cn = r.r.answers.find(x => x.type === 'A');
    D().dnsCache[cn.name] = { ip: r.ip, ttl: cn.ttl || 3600 };
    return { ip: r.ip, name: cn.name };
  }
  function ping(a) {
    let n = 4, t = false, size = 32, res = false, host = null;
    for (let i = 0; i < a.length; i++) {
      const x = a[i].toLowerCase();
      if (x === '-n' || x === '/n') n = Math.min(+a[++i] || 4, 50);
      else if (x === '-t' || x === '/t') t = true;
      else if (x === '-l' || x === '/l') size = +a[++i] || 32;
      else if (x === '-a' || x === '/a') res = true;
      else if (x === '-4' || x === '-6' || x === '-w' || x === '-i') { if (x === '-w' || x === '-i') i++; }
      else if (x === '/?' || x === '-?') return USAGE.ping;
      else host = a[i];
    }
    if (!host) return USAGE.ping;
    const tg = target(host);
    if (tg.err) return `Ping request could not find host ${host}. Please check the name and try again.`;
    if (size > 65500) return err('Bad value for option -l, valid range is from 0 to 65500.');
    const count = t ? 50 : n;
    let label = tg.name ? `${tg.name} [${tg.ip}]` : tg.ip;
    if (res && !tg.name) { const nm = E.resolve(dev, tg.ip, { type: 'PTR' }); if (nm.ok) label = `${nm.answers[0].data} [${tg.ip}]`; }
    const out = [`\nPinging ${label} with ${size} bytes of data:`];
    let got = 0, lost = 0; const times = [];
    for (let i = 0; i < count; i++) {
      const p = E.ping(dev, tg.ip);
      out.push(wait(i === 0 ? 250 : 600));
      if (p.ok) {
        const tm = p.local ? 0 : jitter(p.rtt);
        times.push(tm); got++;
        const ttl = p.ttl ?? ttlBase(tg.ip) - Math.max(0, (p.hops || []).length - 1);
        out.push(`Reply from ${tg.ip}: bytes=${size} time${tm < 1 ? '<1' : '=' + tm}ms TTL=${p.local ? 128 : ttl}`);
      } else if (p.fail === 'noroute' || p.fail === 'linkdown') { out.push('PING: transmit failed. General failure.'); lost++; }
      else if (p.fail === 'arp') { const from = p.at === dev ? p.from : (p.hops[0] || {}).ip; out.push(`Reply from ${from}: Destination host unreachable.`); got++; }
      else if (p.fail === 'netunreach') { out.push(`Reply from ${(p.hops[0] || {}).ip}: Destination net unreachable.`); got++; }
      else { out.push(wait(1400), 'Request timed out.'); lost++; }
    }
    const pct = Math.round(lost / count * 100);
    out.push(`\nPing statistics for ${tg.ip}:\n    Packets: Sent = ${count}, Received = ${got}, Lost = ${lost} (${pct}% loss),`);
    if (times.length) { const mn = Math.min(...times), mx = Math.max(...times), av = Math.round(times.reduce((a, b) => a + b, 0) / times.length); out.push(`Approximate round trip times in milli-seconds:\n    Minimum = ${mn}ms, Maximum = ${mx}ms, Average = ${av}ms`); }
    if (t) out.push(dim('(simulation: -t stopped after 50 replies; press Ctrl+C to stop sooner)'));
    return out;
  }
  function hopName(ip, noRes) {
    if (noRes) return ip;
    const n = E.reverseName(ip);
    return n ? `${n} [${ip}]` : ip;
  }
  function tracert(a) {
    let d = false, host = null, max = 30;
    for (let i = 0; i < a.length; i++) { const x = a[i].toLowerCase(); if (x === '-d') d = true; else if (x === '-h') max = +a[++i] || 30; else if (x === '-w') i++; else if (x === '/?') return USAGE.tracert; else host = a[i]; }
    if (!host) return USAGE.tracert;
    const tg = target(host);
    if (tg.err) return `Unable to resolve target system name ${host}.`;
    const out = [`\nTracing route to ${tg.name ? `${tg.name} [${tg.ip}]` : tg.ip}\nover a maximum of ${max} hops:\n`];
    const p = E.sim ? E.trace(dev, tg.ip, 'icmp') : E.ping(dev, tg.ip);
    if (p.fail === 'noroute' || p.fail === 'linkdown') return [...out, 'Transmit error: code 1231.', '\nTrace complete.'];
    let acc = 0; const hops = p.hops || [];
    const ms = v => v < 1 ? '  <1 ms' : lpad(v, 4) + ' ms';
    hops.forEach((h, i) => {
      acc += h.ms;
      if (i === hops.length - 1 && !p.ok && p.fail === 'timeout' && h.ip === tg.ip) return;
      const t3 = [0, 1, 2].map(() => ms(acc <= 1 ? 0 : jitter(acc)));
      out.push(wait(450), `${lpad(i + 1, 3)}  ${t3.join('  ')}  ${hopName(h.ip, d)}`);
    });
    if (p.ok) { out.push('\nTrace complete.'); return out; }
    let n = hops.length;
    if (p.fail === 'arp' && p.at === dev) { out.push(wait(400), `${lpad(1, 3)}  ${hopName(p.from, true)}  reports: Destination host unreachable.`, '\nTrace complete.'); return out; }
    if (p.fail === 'netunreach' || p.fail === 'arp') { out.push(wait(400), `${lpad(n + 1, 3)}  ${hops[n - 1] ? hops[n - 1].ip : ''}  reports: Destination ${p.fail === 'arp' ? 'host' : 'net'} unreachable.`, '\nTrace complete.'); return out; }
    for (let i = n; i < Math.min(n + 4, max); i++) out.push(wait(1500), `${lpad(i + 1, 3)}     *        *        *     Request timed out.`);
    out.push(dim('(simulation: every later hop also times out; trace stopped early)'));
    return out;
  }
  function pathping(a) {
    const host = a.find(x => !x.startsWith('-'));
    if (!host) return 'Usage: pathping [-n] [-h maximum_hops] target_name';
    const tg = target(host); if (tg.err) return `Unable to resolve target system name ${host}.`;
    const p = E.sim ? E.trace(dev, tg.ip, 'icmp') : E.ping(dev, tg.ip); const hops = p.hops || [];
    const me = D().nics.find(x => x.ip && up(x));
    const L = [`\nTracing route to ${tg.name ? `${tg.name} [${tg.ip}]` : tg.ip}\nover a maximum of 30 hops:\n  0  ${D().hostname}.${E.net.domain} [${me ? me.ip : '0.0.0.0'}]`];
    hops.forEach((h, i) => L.push(`${lpad(i + 1, 3)}  ${hopName(h.ip)}`));
    if (!p.ok) L.push(`${lpad(hops.length + 1, 3)}     *        *        *`);
    L.push(wait(1200), `\nComputing statistics for ${(hops.length + 1) * 25} seconds...`, wait(1500));
    L.push('            Source to Here   This Node/Link\nHop  RTT    Lost/Sent = Pct  Lost/Sent = Pct  Address');
    let acc = 0;
    L.push(`  0                                           ${me ? me.ip : ''}`);
    hops.forEach((h, i) => { acc += h.ms; L.push(`                                0/ 100 =  0%   |\n${lpad(i + 1, 3)}  ${lpad(acc < 1 ? '0' : acc, 4)}ms     0/ 100 =  0%     0/ 100 =  0%  ${h.ip}`); });
    L.push('\nTrace complete.');
    return L;
  }
  function nslookup(a) {
    let type = 'A', name = null, server = null;
    for (const x of a) { const m = x.match(/^-(?:type|q|querytype)=(\w+)$/i); if (m) type = m[1].toUpperCase(); else if (!name) name = x; else server = x; }
    if (!name) return { mode: 'nslookup', out: nsHeader(server) + '\n' };
    return nsQuery(name, type, server);
  }
  function nsHeader(server) {
    const s = server || (D().nics.find(n => up(n) && n.dns && n.dns.length) || {}).dns?.[0];
    if (!s) return '*** Default servers are not available\nServer:  UnKnown\nAddress:  127.0.0.1\n';
    const r = E.trip(dev, s); const nm = E.reverseName(s);
    if (!r.ok || !nm) return `${!r.ok ? 'DNS request timed out.\n    timeout was 2 seconds.\n' : ''}Server:  UnKnown\nAddress:  ${s}\n`;
    return `Server:  ${nm}\nAddress:  ${s}\n`;
  }
  function nsQuery(name, type, server) {
    if (isIp(name) && type === 'A') type = 'PTR';
    const r = E.resolve(dev, name, { type, server });
    const h = nsHeader(server);
    if (r.err === 'timeout' || r.err === 'noserver') {
      const s = server || r.server || 'UnKnown';
      return [wait(2000), 'DNS request timed out.\n    timeout was 2 seconds.', wait(400), h, wait(2000), 'DNS request timed out.\n    timeout was 2 seconds.', wait(2000), 'DNS request timed out.\n    timeout was 2 seconds.', `*** Request to UnKnown timed-out`].filter(Boolean).map(x => typeof x === 'string' ? x.replace(/^Server:  UnKnown\nAddress:  .*/m, `Server:  UnKnown\nAddress:  ${s}`) : x);
    }
    const sname = E.reverseName(r.server) || 'UnKnown';
    if (r.err === 'nxdomain') return `${h}\n*** ${sname} can't find ${name}: Non-existent domain`;
    if (r.err === 'servfail') return `${h}\n*** ${sname} can't find ${name}: Server failed`;
    if (r.err === 'nodata') return `${h}\n${r.qname || name}\n\tprimary name server = srv1.${E.net.domain}\n\tresponsible mail addr = hostmaster.${E.net.domain}\n\tserial  = 2026121001`;
    const L = [h];
    if (!r.auth) L.push('Non-authoritative answer:');
    const A = r.answers;
    if (type === 'PTR') { A.forEach(x => L.push(`${x.name}\tname = ${x.data}`)); return L.join('\n'); }
    if (type === 'MX') { A.forEach(x => { const [pr, ex] = x.data.split(' '); L.push(`${x.name}\tMX preference = ${pr}, mail exchanger = ${ex}`); }); return L.join('\n'); }
    if (type === 'TXT') { A.forEach(x => L.push(`${x.name}\ttext =\n\n\t"${x.data}"`)); return L.join('\n'); }
    if (type === 'NS') { A.forEach(x => L.push(`${x.name}\tnameserver = ${x.data}`)); return L.join('\n'); }
    if (type === 'SRV') { A.forEach(x => { const [p, w, port, t] = x.data.split(' '); L.push(`${x.name}\tSRV service location:\n\t  priority       = ${p}\n\t  weight         = ${w}\n\t  port           = ${port}\n\t  svr hostname   = ${t}`); }); return L.join('\n'); }
    const cn = A.filter(x => x.type === 'CNAME'), as = A.filter(x => x.type === 'A' || x.type === 'AAAA');
    if (as.length) { L.push(`Name:    ${as[0].name}`); L.push((as.length > 1 ? 'Addresses:  ' : 'Address:  ') + as.map(x => x.data).join('\n          ')); }
    else if (cn.length) L.push(`${cn[0].name}\tcanonical name = ${cn[0].data}`);
    if (cn.length && as.length) L.push(`Aliases:  ${cn.map(x => x.name).join('\n          ')}`);
    return L.join('\n');
  }
  function arp(a) {
    const s = a.map(x => x.toLowerCase());
    if (s[0] === '-d') { D().arp = {}; return ''; }
    if (s[0] === '-s') return '';
    if (s[0] !== '-a' && s[0] !== '-g') return USAGE.arp;
    const L = [];
    D().nics.filter(n => n.ip && up(n)).forEach(n => {
      L.push(`\nInterface: ${n.ip} --- 0x${n.ifIndex.toString(16)}`, '  Internet Address      Physical Address      Type');
      Object.entries(D().arp).filter(([ip]) => !isApipa(n.ip)).forEach(([ip, m]) => L.push(`  ${pad(ip, 22)}${pad(macDash(m).toLowerCase(), 22)}dynamic`));
      const b = n.prefix === 24 ? n.ip.replace(/\.\d+$/, '.255') : '169.254.255.255';
      [[b, 'ff-ff-ff-ff-ff-ff'], ['224.0.0.22', '01-00-5e-00-00-16'], ['224.0.0.251', '01-00-5e-00-00-fb'], ['224.0.0.252', '01-00-5e-00-00-fc'], ['239.255.255.250', '01-00-5e-7f-ff-fa'], ['255.255.255.255', 'ff-ff-ff-ff-ff-ff']]
        .forEach(([ip, m]) => L.push(`  ${pad(ip, 22)}${pad(m, 22)}static`));
    });
    return L.length ? L.join('\n') : 'No ARP Entries Found.';
  }
  function netstat(a) {
    const f = a.join('').toLowerCase().replace(/-/g, '');
    if (f.includes('r')) return routePrint();
    if (f.includes('e')) return 'Interface Statistics\n\n                           Received            Sent\n\nBytes                    1844210932       211904115\nUnicast packets             1402211          902114\nNon-unicast packets            3121             412\nDiscards                          0               0\nErrors                            0               0\nUnknown protocols                 0';
    const n = f.includes('n'), o = f.includes('o'), b = f.includes('b'), all = f.includes('a');
    const me = (D().nics.find(x => x.ip && up(x)) || {}).ip || '0.0.0.0';
    const rows = [];
    const name = (ip, port) => n ? `${ip}:${port}` : `${ip === '0.0.0.0' ? '0.0.0.0' : (E.reverseName(ip) || ip).split('.')[0]}:${port === 445 ? 'microsoft-ds' : port === 443 ? 'https' : port === 389 ? 'ldap' : port}`;
    if (all) D().listen.forEach(([p, proc, pid]) => rows.push(['TCP', `0.0.0.0:${p}`, '0.0.0.0:0', 'LISTENING', pid, proc]));
    D().conns.forEach(([rip, rp, proc, pid], i) => { if (!E.trip(dev, rip).ok) return; rows.push(['TCP', `${me}:${50112 + i * 7}`, name(rip, rp), 'ESTABLISHED', pid, proc]); });
    if (all) D().udpListen.forEach(([p, proc, pid]) => rows.push(['UDP', `0.0.0.0:${p}`, '*:*', '', pid, proc]));
    const L = ['\nActive Connections\n', `  Proto  Local Address          Foreign Address        State${o ? '           PID' : ''}`];
    rows.forEach(r => { L.push(`  ${pad(r[0], 7)}${pad(r[1], 23)}${pad(r[2], 23)}${pad(r[3], 16)}${o ? r[4] : ''}`.replace(/\s+$/, '')); if (b) L.push(` [${r[5]}.exe]`.replace('[System.exe]', 'Can not obtain ownership information')); });
    return L.join('\n');
  }
  function routePrint() {
    const d = D(); const ns = d.nics.filter(n => n.ip && up(n));
    const L = ['===========================================================================', 'Interface List'];
    d.nics.forEach(n => L.push(`${lpad(n.ifIndex, 3)}...${macDash(n.mac).toLowerCase().replace(/-/g, ' ')} ......${n.desc}`));
    L.push('  1...........................Software Loopback Interface 1', '===========================================================================', '', 'IPv4 Route Table', '===========================================================================', 'Active Routes:', 'Network Destination        Netmask          Gateway       Interface  Metric');
    const r = (a, b, c, e, m) => L.push(`${lpad(a, 18)}${lpad(b, 17)}${lpad(c, 18)}${lpad(e, 16)}${lpad(m, 7)}`);
    ns.forEach(n => { if (n.gw) r('0.0.0.0', '0.0.0.0', n.gw, n.ip, 25); });
    r('127.0.0.0', '255.0.0.0', 'On-link', '127.0.0.1', 331); r('127.0.0.1', '255.255.255.255', 'On-link', '127.0.0.1', 331);
    ns.forEach(n => { const net = n.ip.split('.').slice(0, n.prefix / 8).concat(['0', '0', '0', '0']).slice(0, 4).join('.'); r(net, mask2ip(n.prefix), 'On-link', n.ip, 281); r(n.ip, '255.255.255.255', 'On-link', n.ip, 281); });
    r('224.0.0.0', '240.0.0.0', 'On-link', '127.0.0.1', 331); r('255.255.255.255', '255.255.255.255', 'On-link', '127.0.0.1', 331);
    L.push('===========================================================================', 'Persistent Routes:', '  None');
    return L.join('\n');
  }
  function netsh(a) {
    const s = a.join(' ').toLowerCase();
    const m = s.match(/^int(?:erface)? (?:ip|ipv4) set dns(?:servers?)? (?:name=)?"?([\w\- ]+?)"? (?:source=)?(static|dhcp)(?: (?:address=)?([\d.]+))?/);
    if (m) {
      const n = nicByName(a.find(x => /ethernet|wi-fi/i.test(x)) || 'Ethernet'); if (!n) return err('The filename, directory name, or volume label syntax is incorrect.');
      if (m[2] === 'dhcp') { n.dnsStatic = false; if (n.lease) n.dns = [n.lease.dns || '10.10.10.10']; return ''; }
      if (!m[3] || !isIp(m[3])) return err('The parameter is incorrect.');
      n.dnsStatic = true; n.dns = [m[3]]; return '';
    }
    const ma = s.match(/^int(?:erface)? (?:ip|ipv4) set address (?:name=)?"?([\w\- ]+?)"? (?:source=)?(static|dhcp)(?: (?:address=)?([\d.]+) (?:mask=)?([\d.]+)(?: (?:gateway=)?([\d.]+))?)?/);
    if (ma) {
      const n = nicByName('Ethernet');
      if (ma[2] === 'dhcp') { n.dhcp = true; E.dhcp(dev, n.name); return ''; }
      if (!isIp(ma[3] || '') || !isIp(ma[4] || '')) return err('The syntax supplied for this command is not valid. Check help for the correct syntax.');
      Object.assign(n, { dhcp: false, ip: ma[3], prefix: ip2prefix(ma[4]), gw: ma[5] || null, lease: null }); return '';
    }
    if (/^int(erface)? (ip|ipv4) show (config|addresses)/.test(s)) {
      return D().nics.map(n => `\nConfiguration for interface "${n.name}"\n    DHCP enabled:                         ${n.dhcp ? 'Yes' : 'No'}` + (n.ip && up(n) ? `\n    IP Address:                           ${n.ip}\n    Subnet Prefix:                        ${n.ip.split('.').slice(0, 3).join('.')}.0/${n.prefix} (mask ${mask2ip(n.prefix)})` + (n.gw ? `\n    Default Gateway:                      ${n.gw}\n    Gateway Metric:                       0` : '') + `\n    InterfaceMetric:                      25\n    ${n.dnsStatic || !n.dhcp ? 'Statically Configured DNS Servers:' : 'DNS servers configured through DHCP:'}    ${(n.dns || []).join('\n                                          ') || 'None'}\n    Register with which suffix:           Primary only` : '')).join('\n');
    }
    if (/^int(erface)? show int(erface)?/.test(s)) return '\nAdmin State    State          Type             Interface Name\n-------------------------------------------------------------------------\n' + D().nics.map(n => `${pad(n.adminOff ? 'Disabled' : 'Enabled', 15)}${pad(up(n) ? 'Connected' : 'Disconnected', 15)}${pad('Dedicated', 17)}${n.name}`).join('\n');
    const mi = s.match(/^int(?:erface)? set int(?:erface)? (?:name=)?"?([\w\- ]+?)"? (?:admin=)?(enabled?|disabled?)/);
    if (mi) { const n = nicByName(mi[1].trim()); if (!n) return err('No more data is available.'); n.adminOff = mi[2].startsWith('dis'); if (!n.disconnected) n.up = !n.adminOff; return ''; }
    if (/^wlan show/.test(s) && E.air && D().wifi) return wlan(s);
    if (/^wlan show int(erfaces)?/.test(s)) return '\nThere is 1 interface on the system:\n\n    Name                   : Wi-Fi\n    Description            : Intel(R) Wi-Fi 6E AX211 160MHz\n    GUID                   : 6f1c1b0a-2b2d-4a8f-9a6d-2cb1d3e4f509\n    Physical address       : a4:c3:f0:22:91:5b\n    Interface type         : Primary\n    State                  : disconnected\n    Radio status           : Hardware On\n                             Software On';
    if (/^advfirewall show allprofiles( state)?/.test(s)) return ['Domain', 'Private', 'Public'].map(p => `\n${p} Profile Settings:\n----------------------------------------------------------------------\nState                                 ON`).join('\n') + '\nOk.';
    return err(`The following command was not found: ${a.join(' ')}.`);
  }
  /* A laptop of the network lab: what it is connected to, and what it hears. */
  function wlan(s) {
    const n = D().nics[0], a = E.air(dev), heard = E.scan(dev), line = (k, v, w = 23) => `    ${pad(k, w)}: ${v}`, band = b => `${b === '5' ? 5 : 2.4} GHz`, bss = (ap, b, i = 0) => E.net.devices[ap].mac.slice(0, -2) + (b === '5' ? 10 + i : '0' + i);
    if (/^wlan show int/.test(s)) return '\nThere is 1 interface on the system:\n\n' + [['Name', n.name], ['Description', n.desc], ['Physical address', n.mac.replace(/-/g, ':').toLowerCase()], ['Interface type', 'Primary'], ['State', a.ap ? 'connected' : 'disconnected'],
      ...(a.ap ? [['SSID', a.ssid], ['AP BSSID', bss(a.ap, a.band, a.i)], ['Band', band(a.band)], ['Channel', a.ch], ['Network type', 'Infrastructure'], ['Radio type', '802.11ax'], ['Authentication', a.auth], ['Cipher', a.auth === 'Open' ? 'None' : 'CCMP'], ['Connection mode', 'Auto Connect'], ['Receive rate (Mbps)', a.rate], ['Transmit rate (Mbps)', a.rate], ['Signal', `${pct(a.rssi)}%`], ['Rssi', a.rssi], ['Profile', a.ssid]] : [['Radio status', `Hardware On\n${' '.repeat(29)}Software ${n.adminOff ? 'Off' : 'On'}`]])].map(x => line(...x)).join('\n');
    if (/^wlan show net/.test(s)) {
      const names = [...new Set(heard.filter(h => h.rssi >= -90).map(h => h.ssid))], all = /mode=bssid/.test(s), sec = { open: ['Open', 'None'], wpa2: ['WPA2-Personal', 'CCMP'], mixed: ['WPA3-Personal', 'CCMP'], wpa3: ['WPA3-Personal', 'CCMP'] };
      return `\nInterface name : ${n.name}\nThere are ${names.length} networks currently visible.\n\n` + names.map((name, i) => { const l = heard.filter(h => h.ssid === name && h.rssi >= -90); return `SSID ${i + 1} : ${name}\n` + [['Network type', 'Infrastructure'], ['Authentication', sec[l[0].sec][0]], ['Encryption', sec[l[0].sec][1]]].map(x => line(...x)).join('\n') + (all ? '\n' + l.map((h, j) => `${line(`BSSID ${j + 1}`, bss(h.ap, h.band, h.i))}\n${[['Signal', `${pct(h.rssi)}%`], ['Radio type', '802.11ax'], ['Band', band(h.band)], ['Channel', h.ch]].map(([k, v]) => `         ${pad(k, 18)}: ${v}`).join('\n')}`).join('\n') : ''); }).join('\n\n');
    }
    return err('The following command was not found: wlan show.');
  }
  function curl(a) {
    const I = a.some(x => /^-(I|-head)$/i.test(x)) ; const url = a.find(x => !x.startsWith('-'));
    if (!url) return "curl: try 'curl --help' for more information";
    const m = url.match(/^(https?):\/\/([^/:]+)(?::(\d+))?/i) || ['', 'http', url, null];
    const port = +(m[3] || (m[1].toLowerCase() === 'https' ? 443 : 80));
    const tg = target(m[2]); if (tg.err) return err(`curl: (6) Could not resolve host: ${m[2]}`);
    const path = url.replace(/^https?:\/\//i, '').match(/\/\S*/)?.[0] || '/';
    const c = E.tcp(dev, tg.ip, port, { http: { host: m[2], path, verb: I ? 'HEAD' : 'GET', ua: 'curl/8.9.1' } });
    if (c.state === 'unreach' || c.state === 'filtered') return [wait(2500), err(`curl: (28) Failed to connect to ${m[2]} port ${port} after 21046 ms: Could not connect to server`)];
    if (c.state === 'closed') return err(`curl: (7) Failed to connect to ${m[2]} port ${port} after 2 ms: Could not connect to server`);
    if (c.page) { const [head, body] = c.page.replace(/\r/g, '').split('\n\n'); return I ? head : body; }
    const o = E.owner(tg.ip) || ''; const h = o.startsWith('INET') ? E.net.inet.hosts[tg.ip].http : E.net.devices[o]?.http;
    const head = `HTTP/1.1 200 OK\nServer: ${h ? h.server : 'unknown'}\nContent-Type: text/html; charset=UTF-8\nContent-Length: 1256\nConnection: keep-alive`;
    return I ? head : `<!doctype html>\n<html><head><title>${h ? h.title : ''}</title></head>\n<body><h1>${h ? h.title : 'It works'}</h1></body></html>`;
  }
  function telnet(a) {
    if (a.length < 1) return 'Welcome to Microsoft Telnet Client';
    const port = +(a[1] || 23); const tg = target(a[0]);
    if (tg.err) return `Connecting To ${a[0]}...Could not open connection to the host, on port ${port}: Connect failed`;
    const c = E.tcp(dev, tg.ip, port);
    if (c.state === 'open') return [`Connecting To ${a[0]}...`, wait(500), dim(`(simulation: TCP ${port} accepted the connection; session closed)`)];
    return [`Connecting To ${a[0]}...`, wait(2200), `Could not open connection to the host, on port ${port}: Connect failed`];
  }

  const typeFile = p => /hosts$/i.test(p) ? '# Copyright (c) 1993-2009 Microsoft Corp.\n#\n# This is a sample HOSTS file used by Microsoft TCP/IP for Windows.\n#\n# localhost name resolution is handled within DNS itself.\n#\t127.0.0.1       localhost\n#\t::1             localhost\n' + Object.entries(D().hosts).map(([k, v]) => `${v}\t${k}`).join('\n') : err('The system cannot find the file specified.');

  return {
    ipconfig, ping, tracert, pathping, nslookup, nsQuery, nsHeader, arp, netstat, netsh, curl, telnet,
    route: a => (a[0] || '').toLowerCase() === 'print' ? routePrint() : (a[0] || '').toLowerCase() === 'add' ? ' OK!' : USAGE.route,
    hostname: () => D().hostname,
    whoami: () => D().user,
    ver: () => '\nMicrosoft Windows [Version 10.0.26100.2605]',
    getmac: a => '\nPhysical Address    Transport Name\n=================== ==========================================================\n' + D().nics.map(n => `${pad(n.mac, 20)}${up(n) ? '\\Device\\Tcpip_{8C1D3B2A-4E5F-4A1B-9C2D-3E4F5A6B7C8D}' : 'Media disconnected'}`).join('\n'),
    type: a => typeFile(a.join(' ')),
    echo: a => a.join(' '),
    systeminfo: () => `\nHost Name:                 ${D().hostname}\nOS Name:                   Microsoft Windows 11 Pro\nOS Version:                10.0.26100 N/A Build 26100\nDomain:                    ${E.net.domain}\nLogon Server:              \\\\SRV1\nNetwork Card(s):           2 NIC(s) Installed.`,
    nbtstat: a => (a[0] || '').toLowerCase() === '-n' ? `\nEthernet:\nNode IpAddress: [${D().nics[0].ip || '0.0.0.0'}] Scope Id: []\n\n                NetBIOS Local Name Table\n\n       Name               Type         Status\n    ---------------------------------------------\n    ${pad(D().hostname, 15)}<00>  UNIQUE      Registered\n    CORP           <00>  GROUP       Registered\n    ${pad(D().hostname, 15)}<20>  UNIQUE      Registered` : 'Displays protocol statistics and current TCP/IP connections using NBT\n(NetBIOS over TCP/IP).\n\nNBTSTAT [ [-a RemoteName] [-A IP address] [-c] [-n] [-r] [-R] [-RR] [-s] [-S] [interval] ]',
    target,
  };
}

export const USAGE = {
  ipconfig: `\nUSAGE:\n    ipconfig [/allcompartments] [/? | /all |\n                                 /renew [adapter] | /release [adapter] |\n                                 /renew6 [adapter] | /release6 [adapter] |\n                                 /flushdns | /displaydns | /registerdns |\n                                 /showclassid adapter |\n                                 /setclassid adapter [classid] ]\n\nOptions:\n    /?               Display this help message\n    /all             Display full configuration information.\n    /release         Release the IPv4 address for the specified adapter.\n    /renew           Renew the IPv4 address for the specified adapter.\n    /flushdns        Purges the DNS Resolver cache.\n    /registerdns     Refreshes all DHCP leases and re-registers DNS names\n    /displaydns      Display the contents of the DNS Resolver Cache.`,
  ping: `\nUsage: ping [-t] [-a] [-n count] [-l size] [-f] [-i TTL] [-v TOS]\n            [-r count] [-s count] [[-j host-list] | [-k host-list]]\n            [-w timeout] [-R] [-S srcaddr] [-c compartment] [-p]\n            [-4] [-6] target_name\n\nOptions:\n    -t             Ping the specified host until stopped.\n    -a             Resolve addresses to hostnames.\n    -n count       Number of echo requests to send.\n    -l size        Send buffer size.\n    -w timeout     Timeout in milliseconds to wait for each reply.\n    -4             Force using IPv4.`,
  tracert: `\nUsage: tracert [-d] [-h maximum_hops] [-j host-list] [-w timeout]\n               [-R] [-S srcaddr] [-4] [-6] target_name\n\nOptions:\n    -d                 Do not resolve addresses to hostnames.\n    -h maximum_hops    Maximum number of hops to search for target.\n    -w timeout         Wait timeout milliseconds for each reply.`,
  arp: `\nDisplays and modifies the IP-to-Physical address translation tables used by\naddress resolution protocol (ARP).\n\nARP -s inet_addr eth_addr [if_addr]\nARP -d inet_addr [if_addr]\nARP -a [inet_addr] [-N if_addr] [-v]\n\n  -a            Displays current ARP entries.\n  -d            Deletes the host specified by inet_addr. inet_addr may be\n                wildcarded with * to delete all hosts.\n  -s            Adds the host and associates the Internet address inet_addr\n                with the Physical address eth_addr.`,
  route: `\nManipulates network routing tables.\n\nROUTE [-f] [-p] [-4|-6] command [destination]\n                  [MASK netmask]  [gateway] [METRIC metric]  [IF interface]\n\n  command      One of these:\n                 PRINT     Prints  a route\n                 ADD       Adds    a route\n                 DELETE    Deletes a route\n                 CHANGE    Modifies an existing route`,
};

export const CMD_HELP = `For more information on a specific command, type the command followed by /?

  ARP        Show or clear the ARP cache (arp -a, arp -d *)
  CLS        Clear the screen
  CURL       Transfer a URL (curl -I https://intranet)
  GETMAC     Show MAC addresses
  HOSTNAME   Show the computer name
  IPCONFIG   IP configuration (/all /release /renew /flushdns /displaydns)
  NBTSTAT    NetBIOS over TCP/IP statistics (-n)
  NETSH      interface ip show config | set dns | set address, wlan show interfaces
  NETSTAT    Connections and listening ports (-a -n -o -b -r -e)
  NSLOOKUP   Query DNS (nslookup [-type=mx] name [server]), or interactive
  PATHPING   Trace route with per-hop loss statistics
  PING       Test reachability (-n -t -l -a)
  POWERSHELL Start Windows PowerShell
  ROUTE      route print
  SYSTEMINFO Basic system information
  TELNET     Test a TCP port (telnet host port)
  TRACERT    Trace the route to a host (-d)
  TYPE       Show a file (type C:\\Windows\\System32\\drivers\\etc\\hosts)
  WHOAMI     Current user`;

// Cisco IOS-XE CLI for SW1 (Catalyst 9200L) and R1 (ISR 4331).
// Abbreviations (sh ip int br), ? help, modes, running-config built from live state.
// E is the engine of the fixed lab (engine.js) or of a network that the reader built (js/netlab/sim.js, which sets E.sim).
import { pad, lpad, err, dim, wait, macCisco } from './common.js';
import { parseRule, ruleText, extByNumber } from './acl.js';
import { isIp, ip2prefix, mask2ip, inNet, n2ip, ip2n, pmask } from './ip.js';

const LONG = { Gi: 'GigabitEthernet', Vlan: 'Vlan', Po: 'Port-channel' };
const longIf = n => n.replace(/^(Gi|Vlan|Po)/, m => LONG[m]);
const vlist = a => { const s = [...a].sort((x, y) => x - y); const out = []; for (let i = 0; i < s.length; i++) { let j = i; while (s[j + 1] === s[j] + 1) j++; out.push(j > i + 1 ? `${s[i]}-${s[j]}` : j === i + 1 ? `${s[i]},${s[j]}` : `${s[i]}`); i = j; } return out.join(','); };
const parseVl = s => String(s).split(',').flatMap(x => { const [a, b] = x.split('-').map(Number); return b ? Array.from({ length: b - a + 1 }, (_, i) => a + i) : [a]; }).filter(n => n >= 1 && n <= 4094);

export function makeIos(E, dev) {
  const D = () => E.net.devices[dev];
  const isSw = () => D().kind === 'ios-sw';
  let mode = 'exec', ctx = null, priv = false;
  const log = [];
  const ts = () => { const d = new Date(); return `*${d.toLocaleString('en-US', { month: 'short' })} ${lpad(d.getDate(), 2)} ${d.toTimeString().slice(0, 8)}.${String(d.getMilliseconds()).padStart(3, '0')}`; };
  const syslog = m => { const l = `${ts()}: ${m}`; log.push(l); return l; };

  function normIf(s) {
    if (!s) return null;
    const m = s.match(/^(g|gi|gig|giga|gigabit|gigabiteth|gigabitethernet)\s*(\d+\/\d+(?:\/\d+)?(?:\.\d+)?)$/i);
    if (m) return 'Gi' + m[2];
    const v = s.match(/^(v|vl|vla|vlan)\s*(\d+)$/i); if (v) return 'Vlan' + v[2];
    return null;
  }
  const ifExists = n => isSw() ? !!(D().ports[n] || (n.startsWith('Vlan'))) : !!D().ifs[n] || newSub(n);
  const newSub = n => /^Gi0\/\d\.\d+$/.test(n) && !!D().ifs[n.split('.')[0]]; // a subinterface that can be made by naming it
  const allIfs = () => isSw() ? Object.keys(D().ports) : Object.keys(D().ifs);

  // ----- state readers -----
  function swPortStatus(n) { return E.portState(n, dev); }
  function swLine(n) { const s = swPortStatus(n); return s === 'connected' ? ['up', 'up'] : s === 'disabled' ? ['administratively down', 'down'] : s === 'err-disabled' ? ['down', 'down (err-disabled)'] : ['down', 'down']; }
  function rLine(n) {
    if (E.sim) return E.rLine(n, dev);
    const i = D().ifs[n]; if (i.shut) return ['administratively down', 'down'];
    if (i.parent && D().ifs[i.parent].shut) return ['down', 'down'];
    if (i.sw) { const p = E.net.devices.SW1.ports[i.port]; return p.shut || p.err ? ['down', 'down'] : ['up', 'up']; }
    if (i.parent) { const pi = D().ifs[i.parent]; const p = E.net.devices.SW1.ports[pi.port]; return p.shut ? ['down', 'down'] : ['up', 'up']; }
    if (i.wan) return ['up', 'up'];
    return ['down', 'down'];
  }

  // ----- show commands -----
  function ipIntBrief() {
    const L = ['Interface              IP-Address      OK? Method Status                Protocol'];
    const row = (n, ip, st) => L.push(`${pad(longIf(n), 23)}${pad(ip || 'unassigned', 16)}YES ${pad(ip ? 'NVRAM' : 'unset', 7)}${pad(st[0], 22)}${st[1]}`);
    if (isSw()) {
      row('Vlan1', null, ['administratively down', 'down']);
      Object.entries(D().svi).forEach(([v, s]) => row('Vlan' + v, s.ip, s.shut ? ['administratively down', 'down'] : E.trunkCarries(+v, dev) ? ['up', 'up'] : ['up', 'down']));
      Object.keys(D().ports).forEach(p => row(p, null, swLine(p)));
    } else Object.entries(D().ifs).forEach(([n, i]) => row(n, i.ip, rLine(n)));
    return L.join('\n');
  }
  function intStatus() {
    const L = ['Port         Name               Status       Vlan       Duplex  Speed Type'];
    Object.entries(D().ports).forEach(([n, p]) => { const s = swPortStatus(n); const c = s === 'connected'; L.push(`${pad(n, 13)}${pad((p.desc || '').slice(0, 18), 19)}${pad(s, 13)}${pad(p.mode === 'trunk' ? 'trunk' : p.vlan, 11)}${pad(c ? 'a-full' : 'auto', 8)}${pad(c ? 'a-1000' : 'auto', 7)}10/100/1000BaseTX`); });
    return L.join('\n');
  }
  function vlanBrief(full) {
    const L = ['', 'VLAN Name                             Status    Ports', '---- -------------------------------- --------- -------------------------------'];
    const vids = Object.keys(D().vlans).map(Number).sort((a, b) => a - b);
    vids.forEach(v => { const ports = Object.entries(D().ports).filter(([, p]) => p.mode === 'access' && p.vlan === v).map(([n]) => n); const chunks = []; for (let i = 0; i < ports.length; i += 4) chunks.push(ports.slice(i, i + 4).join(', ')); L.push(`${pad(v, 5)}${pad(D().vlans[v], 33)}${pad('active', 10)}${chunks[0] || ''}`); chunks.slice(1).forEach(c => L.push(' '.repeat(48) + c)); });
    ['1002 fddi-default                     act/unsup', '1003 token-ring-default               act/unsup', '1004 fddinet-default                  act/unsup', '1005 trnet-default                    act/unsup'].forEach(x => L.push(x));
    const orphan = Object.entries(D().ports).filter(([, p]) => p.mode === 'access' && !D().vlans[p.vlan]);
    if (orphan.length) L.push('', dim(`(ports in VLANs that do not exist are inactive: ${orphan.map(([n, p]) => n + ' -> ' + p.vlan).join(', ')})`));
    return L.join('\n');
  }
  function intTrunk() {
    const tr = Object.entries(D().ports).filter(([n, p]) => p.mode === 'trunk' && swPortStatus(n) === 'connected');
    if (!tr.length) return '';
    const L = ['', 'Port        Mode             Encapsulation  Status        Native vlan'];
    tr.forEach(([n, p]) => L.push(`${pad(n, 12)}${pad('on', 17)}${pad('802.1q', 15)}${pad('trunking', 14)}${p.native}`));
    L.push('', 'Port        Vlans allowed on trunk'); tr.forEach(([n, p]) => L.push(`${pad(n, 12)}${p.allowed.length >= 4094 ? '1-4094' : vlist(p.allowed)}`));
    L.push('', 'Port        Vlans allowed and active in management domain'); tr.forEach(([n, p]) => L.push(`${pad(n, 12)}${vlist(p.allowed.filter(v => D().vlans[v]))}`));
    L.push('', 'Port        Vlans in spanning tree forwarding state and not pruned'); tr.forEach(([n, p]) => L.push(`${pad(n, 12)}${vlist(p.allowed.filter(v => D().vlans[v]))}`));
    return L.join('\n');
  }
  function macTable(a) {
    const L = ['          Mac Address Table', '-------------------------------------------', '', 'Vlan    Mac Address       Type        Ports', '----    -----------       --------    -----'];
    const rows = E.sim ? E.macTable(dev).map(([v, m, p]) => [v, macCisco(m), p]) : [];
    if (!E.sim) Object.entries(D().ports).forEach(([n, p]) => { if (!p.dev || swPortStatus(n) !== 'connected') return; if (p.mode === 'access') rows.push([p.vlan, D().macs[p.dev], n]); else p.allowed.filter(v => D().vlans[v] && v !== 1).forEach(v => rows.push([v, D().macs.R1, n])); });
    let r = rows; const vi = a.indexOf('vlan'); if (vi >= 0) r = r.filter(x => x[0] === +a[vi + 1]); const ii = a.findIndex(x => /^int/.test(x)); if (ii >= 0) { const nm = normIf(a.slice(ii + 1).join('')); r = r.filter(x => x[2] === nm); }
    r.sort((x, y) => x[0] - y[0]).forEach(x => L.push(`${lpad(x[0], 4)}    ${x[1]}    DYNAMIC     ${x[2]}`));
    L.push(`Total Mac Addresses for this criterion: ${r.length}`);
    return L.join('\n');
  }
  function showInt(n) {
    if (!n) return allIfs().slice(0, 3).map(showInt).join('\n') + '\n' + dim('(simulation: output trimmed; name an interface, e.g. show interfaces gi1/0/7)');
    if (!ifExists(n)) return err('                         ^\n% Invalid input detected at \'^\' marker.');
    const st = isSw() ? (n.startsWith('Vlan') ? ['up', 'up'] : swLine(n)) : rLine(n);
    const p = isSw() ? D().ports[n] || {} : D().ifs[n];
    const mac = isSw() ? '70b3.17ff.2a' + (n.split('/').pop().padStart(2, '0')) : (p.mac || D().ifs['Gi0/0'].mac);
    const errs = p.crc || 0;
    return `${longIf(n)} is ${st[0]}, line protocol is ${st[1]}${p.mode === 'access' && st[1] === 'up' ? ' (connected)' : p.mode === 'trunk' ? ' (connected)' : ''}\n  Hardware is Gigabit Ethernet, address is ${mac} (bia ${mac})\n` + (p.desc ? `  Description: ${p.desc}\n` : '') + (p.ip ? `  Internet address is ${p.ip}/${p.prefix}\n` : '') + `  MTU 1500 bytes, BW ${st[1] === 'up' ? '1000000' : '10000'} Kbit/sec, DLY 10 usec,\n     reliability 255/255, txload 1/255, rxload 1/255\n  Encapsulation ${p.dot1q ? '802.1Q Virtual LAN, Vlan ID  ' + p.dot1q + '.' : 'ARPA, loopback not set'}\n  Keepalive set (10 sec)\n  ${st[1] === 'up' ? 'Full-duplex, 1000Mb/s' : 'Auto-duplex, Auto-speed'}, media type is 10/100/1000BaseTX\n  input flow-control is on, output flow-control is unsupported\n  Last input 00:00:00, output 00:00:01, output hang never\n  Last clearing of "show interface" counters never\n  Input queue: 0/2000/0/0 (size/max/drops/flushes); Total output drops: 0\n  5 minute input rate ${st[1] === 'up' ? 41000 : 0} bits/sec, ${st[1] === 'up' ? 37 : 0} packets/sec\n  5 minute output rate ${st[1] === 'up' ? 112000 : 0} bits/sec, ${st[1] === 'up' ? 52 : 0} packets/sec\n     1928341 packets input, 210331982 bytes, 0 no buffer\n     Received 30122 broadcasts (22011 multicasts)\n     0 runts, 0 giants, 0 throttles\n     ${errs} input errors, ${errs} CRC, 0 frame, 0 overrun, 0 ignored\n     0 watchdog, 22011 multicast, 0 pause input\n     2210984 packets output, 1902233812 bytes, 0 underruns\n     0 output errors, 0 collisions, 1 interface resets\n     0 unknown protocol drops\n     0 babbles, 0 late collision, 0 deferred\n     0 lost carrier, 0 no carrier, 0 pause output`;
  }
  function swSwitchport(n) {
    const p = D().ports[n]; if (!p) return err('% Invalid input detected.');
    return `Name: ${n}\nSwitchport: Enabled\nAdministrative Mode: ${p.mode === 'trunk' ? 'trunk' : 'static access'}\nOperational Mode: ${swPortStatus(n) === 'connected' ? (p.mode === 'trunk' ? 'trunk' : 'static access') : 'down'}\nAdministrative Trunking Encapsulation: dot1q\nNegotiation of Trunking: ${p.mode === 'trunk' ? 'On' : 'Off'}\nAccess Mode VLAN: ${p.mode === 'access' ? p.vlan + ' (' + (D().vlans[p.vlan] || 'Inactive') + ')' : '1 (default)'}\nTrunking Native Mode VLAN: ${p.native || 1} (default)\nVoice VLAN: ${p.voice ? p.voice : 'none'}\nTrunking VLANs Enabled: ${p.mode === 'trunk' ? (p.allowed.length >= 4094 ? 'ALL' : vlist(p.allowed)) : 'ALL'}\nPruning VLANs Enabled: 2-1001`;
  }
  function runCfg(only) {
    const d = D(); const L = ['Building configuration...', '', `Current configuration : ${isSw() ? 9214 : 4122} bytes`, '!', `! Last configuration change at ${new Date().toTimeString().slice(0, 8)} UTC by console`, '!', 'version 17.9', 'service timestamps debug datetime msec', 'service timestamps log datetime msec', 'service password-encryption', '!', `hostname ${d.hostname}`, '!', 'enable secret 9 $9$Wk3n0pQzL1aR7E$2bX3...', 'aaa new-model', '!', `ip domain name ${E.net.domain}`, ...(d.extra || []), '!'];
    const ifBlock = n => {
      const B = [`interface ${longIf(n)}`];
      if (isSw()) {
        if (n.startsWith('Vlan')) { const s = d.svi[n.slice(4)]; B.push(` ip address ${s.ip} ${mask2ip(s.prefix)}`); if (s.shut) B.push(' shutdown'); return B; }
        const p = d.ports[n]; if (p.desc) B.push(` description ${p.desc}`);
        if (p.mode === 'trunk') { if (p.native !== 1) B.push(` switchport trunk native vlan ${p.native}`); if (p.allowed.length < 4094) B.push(` switchport trunk allowed vlan ${vlist(p.allowed)}`); B.push(' switchport mode trunk'); }
        else { if (p.vlan !== 1) B.push(` switchport access vlan ${p.vlan}`); B.push(' switchport mode access'); if (p.voice) B.push(` switchport voice vlan ${p.voice}`); if (p.sec) B.push(' switchport port-security'); if (p.portfast) B.push(' spanning-tree portfast'); }
        if (p.shut) B.push(' shutdown');
      } else {
        const i = d.ifs[n]; if (i.desc) B.push(` description ${i.desc}`); if (i.dot1q) B.push(` encapsulation dot1Q ${i.dot1q}`);
        B.push(i.ip ? ` ip address ${i.ip} ${mask2ip(i.prefix)}` : ' no ip address');
        if (i.helper) B.push(` ip helper-address ${i.helper}`);
        if (i.nat) B.push(` ip nat ${i.nat}`); for (const w of ['in', 'out']) if (i.acl?.[w]) B.push(` ip access-group ${i.acl[w]} ${w}`);
        if (d.nat && i.ip) B.push(i.wan ? ' ip nat outside' : ' ip nat inside');
        if (i.shut) B.push(' shutdown'); if (i.phys) B.push(' negotiation auto');
      }
      return B;
    };
    if (only) return ['Building configuration...', '', 'Current configuration : 212 bytes', '!', ...ifBlock(only), 'end'].join('\n');
    if (isSw()) {
      Object.keys(d.vlans).filter(v => +v !== 1).forEach(v => L.push(`vlan ${v}`, ` name ${d.vlans[v]}`, '!'));
      L.push('spanning-tree mode rapid-pvst', 'spanning-tree extend system-id', '!');
      Object.keys(d.ports).forEach(n => L.push(...ifBlock(n), '!'));
      L.push('interface Vlan1', ' no ip address', ' shutdown', '!'); Object.keys(d.svi).forEach(v => L.push(...ifBlock('Vlan' + v), '!'));
      if (d.defaultGw) L.push(`ip default-gateway ${d.defaultGw}`, '!');
    } else {
      Object.keys(d.ifs).forEach(n => L.push(...ifBlock(n), '!'));
      if (d.nat) L.push('ip nat inside source list NAT_INSIDE interface GigabitEthernet0/1 overload');
      L.push(...natCfg()); d.routes.forEach(r => L.push(`ip route ${r.net} ${mask2ip(r.prefix)} ${r.via}`));
      if (d.nat) L.push('!', 'ip access-list standard NAT_INSIDE', ' 10 permit 10.10.0.0 0.0.255.255'); L.push(...aclCfg()); if (d.nameServer) L.push('!', `ip name-server ${d.nameServer}`); L.push('!');
    }
    L.push('line con 0', ' logging synchronous', 'line vty 0 4', ' transport input ssh', '!', 'end');
    return L.join('\n');
  }
  function ipRoute() {
    const d = D(); const L = ['Codes: L - local, C - connected, S - static, R - RIP, M - mobile, B - BGP', '       D - EIGRP, EX - EIGRP external, O - OSPF, IA - OSPF inter area', '       N1 - OSPF NSSA external type 1, N2 - OSPF NSSA external type 2', '       E1 - OSPF external type 1, E2 - OSPF external type 2, m - OMP', '       i - IS-IS, su - IS-IS summary, L1 - IS-IS level-1, L2 - IS-IS level-2', '       * - candidate default, U - per-user static route, o - ODR', '       P - periodic downloaded static route, H - NHRP, l - LISP', ''];
    const up = Object.entries(d.ifs).filter(([n, i]) => i.ip && E.rIfSeg(n, dev));
    const def = d.routes.find(r => r.prefix === 0 && up.some(([, i]) => inNet(r.via, i.ip, i.prefix)));
    L.push(def ? `Gateway of last resort is ${def.via} to network 0.0.0.0` : 'Gateway of last resort is not set', '');
    if (def) L.push(`S*    0.0.0.0/0 [1/0] via ${def.via}`);
    // Routes are listed under the classful network that they are part of.
    const classful = ip => { const p = ip2n(ip) >>> 31 === 0 ? 8 : ip2n(ip) >>> 30 === 2 ? 16 : 24; return `${n2ip((ip2n(ip) & pmask(p)) >>> 0)}/${p}`; }, groups = {};
    up.forEach(x => (groups[classful(x[1].ip)] ||= []).push(x));
    Object.entries(groups).sort((a, b) => ip2n(a[0].split('/')[0]) - ip2n(b[0].split('/')[0])).forEach(([g, a]) => { L.push(`      ${g} is variably subnetted, ${a.length * 2} subnets, ${new Set(a.map(x => x[1].prefix)).size + 1} masks`); a.forEach(([n, i]) => L.push(`C        ${n2ip(ip2n(i.ip) & pmask(i.prefix))}/${i.prefix} is directly connected, ${longIf(n)}`, `L        ${i.ip}/32 is directly connected, ${longIf(n)}`)); });
    d.routes.filter(r => r.prefix > 0 && up.some(([, i]) => inNet(r.via, i.ip, i.prefix))).forEach(r => L.push(`S        ${r.net}/${r.prefix} [1/0] via ${r.via}`));
    return L.join('\n');
  }
  function arpTable() {
    const L = ['Protocol  Address          Age (min)  Hardware Addr   Type   Interface'];
    if (E.sim) { E.arpRows(dev).forEach(r => L.push(`Internet  ${pad(r.ip, 17)}${pad(r.own ? '-' : '0', 11)}${pad(macCisco(r.mac), 16)}ARPA   ${longIf(r.name)}`)); return L.join('\n'); }
    const ifs = E.ifaces();
    const mine = ifs.filter(i => i.dev === dev && i.seg);
    mine.forEach(m => { L.push(`Internet  ${pad(m.ip, 17)}-          ${pad(m.mac, 16)}ARPA   ${longIf(m.name)}`); ifs.filter(o => o.dev !== dev && o.seg === m.seg).forEach(o => L.push(`Internet  ${pad(o.ip, 17)}${pad(E.rand(0, 40), 11)}${pad(o.mac.includes('-') || o.mac.includes(':') ? macCisco(o.mac) : o.mac, 16)}ARPA   ${longIf(m.name)}`)); });
    return L.join('\n');
  }
  function powerInline() {
    const L = ['Module   Available     Used     Remaining', '          (Watts)     (Watts)    (Watts)', '------   ---------   --------   ---------', '1          370.0        0.0       370.0', 'Interface  Admin  Oper       Power   Device              Class Max', '                              (Watts)', '---------- ------ ---------- ------- ------------------- ----- ----'];
    Object.keys(D().ports).filter(n => n !== 'Gi1/0/24').forEach(n => L.push(`${pad(n, 11)}auto   off        0.0     n/a                 n/a   30.0`));
    L.push('', dim('(The PCs and servers here are not powered devices, so nothing draws PoE. An AP or phone would show "on", its class, and watts used.)'));
    return L.join('\n');
  }
  function cdp() {
    const L = ['Capability Codes: R - Router, T - Trans Bridge, B - Source Route Bridge', '                  S - Switch, H - Host, I - IGMP, r - Repeater, P - Phone,', '                  D - Remote, C - CVTA, M - Two-port Mac Relay', '', 'Device ID        Local Intrfce     Holdtme    Capability  Platform  Port ID'];
    if (E.sim) {
      const near = E.neighbours(dev).filter(x => E.net.devices[x.dev].kind.startsWith('ios')), cisco = p => p.replace('Gi', 'Gig ');
      near.forEach(x => { const o = E.net.devices[x.dev], r = o.kind === 'ios-rtr'; L.push(`${pad(o.hostname, 17)}${pad(cisco(x.port), 18)}${pad(157, 16)}${pad(r ? 'R B S I' : 'S I', 10)}${pad(r ? 'ISR4331/K' : 'C9200L-24', 10)}${cisco(x.peer)}`); });
      return [...L, '', `Total cdp entries displayed : ${near.length}`].join('\n');
    }
    const ok = isSw() ? swPortStatus('Gi1/0/24') === 'connected' : rLine('Gi0/0')[1] === 'up';
    if (ok) L.push(isSw() ? 'R1               Gig 1/0/24        157             R B S I ISR4331/K Gig 0/0' : 'SW1.corp.exampl Gig 0/0           164              S I   C9200L-24 Gig 1/0/24');
    L.push('', `Total cdp entries displayed : ${ok ? 1 : 0}`);
    return L.join('\n');
  }
  function stp(a) {
    const v = +(a[a.indexOf('vlan') + 1]) || 20;
    if (!isSw()) return err('% Invalid input detected.');
    const ports = Object.entries(D().ports).filter(([n, p]) => swPortStatus(n) === 'connected' && ((p.mode === 'access' && p.vlan === v) || (p.mode === 'trunk' && p.allowed.includes(v))));
    if (!D().vlans[v]) return `Spanning tree instance(s) for vlan ${v} does not exist.`;
    if (E.sim) { const t = E.spanning(dev); return `\nVLAN${String(v).padStart(4, '0')}\n  Spanning tree enabled protocol rstp\n  Root ID    Priority    ${32768 + v}\n             Address     ${t.rootMac}\n${t.root ? '             This bridge is the root\n' : ''}\n  Bridge ID  Priority    ${32768 + v}  (priority 32768 sys-id-ext ${v})\n             Address     ${t.mac}\n\nInterface           Role Sts Cost      Prio.Nbr Type\n------------------- ---- --- --------- -------- --------------------------------\n` + ports.map(([n, p]) => `${pad(n, 20)}${t.role(n)} 4         128.${pad(n.split('/').pop(), 5)}P2p${p.portfast ? ' Edge' : ''}`).join('\n'); }
    return `\nVLAN${String(v).padStart(4, '0')}\n  Spanning tree enabled protocol rstp\n  Root ID    Priority    ${32768 + v}\n             Address     70b3.17ff.2a00\n             This bridge is the root\n             Hello Time   2 sec  Max Age 20 sec  Forward Delay 15 sec\n\n  Bridge ID  Priority    ${32768 + v}  (priority 32768 sys-id-ext ${v})\n             Address     70b3.17ff.2a00\n\nInterface           Role Sts Cost      Prio.Nbr Type\n------------------- ---- --- --------- -------- --------------------------------\n` + ports.map(([n, p]) => `${pad(n, 20)}Desg FWD 4         128.${n.split('/').pop()}   P2p${p.portfast ? ' Edge' : ''}`).join('\n');
  }
  function version() {
    return isSw() ? `Cisco IOS XE Software, Version 17.09.05\nCisco IOS Software [Cupertino], Catalyst L3 Switch Software (CAT9K_LITE_IOSXE), Version 17.9.5, RELEASE SOFTWARE (fc2)\n\n${D().hostname} uptime is 41 weeks, 2 days, 7 hours, 12 minutes\nSystem image file is "flash:cat9k_lite_iosxe.17.09.05.SPA.bin"\n\ncisco C9200L-24P-4G (ARM64) processor with 1336059K/6147K bytes of memory.\n28 Gigabit Ethernet interfaces\n\nModel Number                       : C9200L-24P-4G\nSystem Serial Number               : JAE24510ABC` : `Cisco IOS XE Software, Version 17.09.04a\nCisco IOS Software [Cupertino], ISR Software (X86_64_LINUX_IOSD-UNIVERSALK9-M), Version 17.9.4a, RELEASE SOFTWARE (fc3)\n\n${D().hostname} uptime is 8 hours, 40 minutes\nSystem returned to ROM by Reload Command\nSystem image file is "bootflash:isr4300-universalk9.17.09.04a.SPA.bin"\n\ncisco ISR4331/K9 (1RU) processor with 1795979K/6147K bytes of memory.\n3 Gigabit Ethernet interfaces\nConfiguration register is 0x2102`;
  }
  function natTrans() {
    if (E.sim) { const T = E.nat(dev); return T.length ? ['Pro  Inside global         Inside local          Outside local         Outside global', ...T.map(([p, ...c]) => pad(p, 5) + c.map((x, i) => (i < 3 ? pad(x, 22) : x)).join('')), `Total number of translations: ${T.length}`].join('\n') : 'Total number of translations: 0'; }
    if (!D().nat) return '';
    if (!E.rIfSeg('Gi0/1')) return 'Pro  Inside global         Inside local          Outside local         Outside global';
    return 'Pro  Inside global         Inside local          Outside local         Outside global\ntcp  203.0.113.2:5021      10.10.20.115:50133    93.184.215.14:443     93.184.215.14:443\nudp  203.0.113.2:4410      10.10.10.10:53122     8.8.8.8:53            8.8.8.8:53\nicmp 203.0.113.2:41        10.10.20.50:41        8.8.8.8:41            8.8.8.8:41\nTotal number of translations: 3';
  }

  // ----- NAT and access lists: only on the routers of the network lab, whose engine applies them -----
  const acls = () => (D().acls ||= {}), natIs = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  let cur = []; // the words of the command being run, to point at a wrong one
  const caret = k => err(' '.repeat(prompt().length + cur.slice(0, k).join(' ').length + (k ? 1 : 0)) + '^\n% Invalid input detected at \'^\' marker.');
  const wrong = (rest, at) => (at >= rest.length ? err('% Incomplete command.') : caret(cur.length - rest.length + at));
  const words = a => a[0].split(/\s+/);
  const kind = l => (l.ext ? 'Extended' : 'Standard');
  function aclShow(name) {
    const L = []; for (const [n, l] of Object.entries(D().acls || {})) {
      if (name && n !== name) continue; L.push(`${kind(l)} IP access list ${n}`);
      for (const r of l.rules) { const h = E.hits(dev, n, r); L.push(`    ${r.seq} ${ruleText(r, true)}${h ? ` (${h} match${h === 1 ? '' : 'es'})` : ''}`); }
    }
    return L.join('\n');
  }
  const aclCfg = () => Object.entries(D().acls || {}).flatMap(([n, l]) => ['!', `ip access-list ${kind(l).toLowerCase()} ${n}`, ...l.rules.map(r => ` ${r.seq} ${ruleText(r)}`)]);
  const natSrc = r => (r.lip ? `static ${r.proto ? `${r.proto} ${r.lip} ${r.lport} ` : r.lip + ' '}${r.if ? `interface ${longIf(r.if)}` : r.gip}${r.gport ? ` ${r.gport}` : ''}` : `list ${r.list} ${r.if ? `interface ${longIf(r.if)}` : `pool ${r.pool}`}${r.if || r.over ? ' overload' : ''}`);
  const natCfg = () => [...Object.entries(D().natPools || {}).map(([n, q]) => `ip nat pool ${n} ${q.from} ${q.to} netmask ${mask2ip(q.prefix)}`), ...[...(D().natRules || []), ...(D().natStatic || [])].map(r => `ip nat inside source ${natSrc(r)}`)];
  function openAcl(ext, name) {
    const num = /^\d+$/.test(name); if (num && extByNumber(+name) !== ext) return caret(cur.length - 1);
    const l = acls()[name]; if (l && !!l.ext !== ext) return err('% Access-list type conflicts with prior definition');
    acls()[name] ||= { ...(ext ? { ext } : {}), rules: [] }; ctx = name; mode = 'acl'; return '';
  }
  function addRule(name, act, rest, seq, no) {
    const l = acls()[name], p = parseRule(act, rest, !!l.ext); if (!p.rule) return wrong(rest, p.at);
    const t = ruleText(p.rule), at = l.rules.findIndex(r => ruleText(r) === t);
    if (no) { if (at < 0) return err('% No such rule in the list.'); l.rules.splice(at, 1); return ''; }
    if (seq && l.rules.some(r => r.seq === seq)) return err('% Duplicate sequence number');
    if (at < 0) { l.rules.push({ seq: seq || (l.rules.at(-1)?.seq || 0) + 10, ...p.rule }); l.rules.sort((a, b) => a.seq - b.seq); }
    return p.mask ? dim('(Access lists take a wildcard mask, the opposite of a subnet mask: 0.0.0.255 for a /24. This rule fits other addresses than you expect.)') : '';
  }
  /* The words after "ip nat inside source". */
  function readNat(a) {
    const w = words(a), lo = w.map(x => x.toLowerCase()), is = (x, full) => !!x && full.startsWith(x), iff = i => { const two = normIf((w[i] || '') + (w[i + 1] || '')), one = normIf(w[i]); return one ? [one, i + 1] : two ? [two, i + 2] : [null, i]; };
    const bad = i => ({ out: wrong(w, i) }), port = x => (/^\d+$/.test(x || '') && +x > 0 && +x < 65536 ? +x : null);
    if (is(lo[0], 'list')) {
      if (!w[1]) return bad(1);
      if (is(lo[2], 'interface')) { const [n, i] = iff(3); if (!n || !ifExists(n)) return bad(3); if (w[i] && !is(lo[i], 'overload')) return bad(i); return { dyn: { list: w[1], if: n } }; }
      if (is(lo[2], 'pool')) { if (!w[3]) return bad(3); if (w[4] && !is(lo[4], 'overload')) return bad(4); return { dyn: { list: w[1], pool: w[3], ...(w[4] ? { over: true } : {}) } }; }
      return bad(2);
    }
    if (!is(lo[0], 'static')) return bad(0);
    const proto = ['tcp', 'udp'].find(x => x === lo[1]); let i = proto ? 2 : 1;
    if (!isIp(w[i] || '')) return bad(i); const s = { ...(proto ? { proto } : {}), lip: w[i++] };
    if (proto) { if (!port(w[i])) return bad(i); s.lport = port(w[i++]); }
    if (is(lo[i], 'interface')) { const [n, j] = iff(i + 1); if (!n || !ifExists(n)) return bad(i + 1); s.if = n; i = j; } else if (isIp(w[i] || '')) s.gip = w[i++]; else return bad(i);
    if (s.if && !proto) return { out: err('% This lab needs a protocol and ports with interface, for example: ip nat inside source static tcp 192.168.20.10 80 interface gi0/1 80') };
    if (proto) { if (!port(w[i])) return bad(i); s.gport = port(w[i++]); }
    return w[i] ? bad(i) : { stat: s };
  }
  const rtrOnly = fn => a => (isSw() ? err('% Invalid input detected.\n') + dim('(In this lab, access lists work on routers.)') : fn(a));
  const LAB_SHOW = [
    ['show ip access-lists', rtrOnly(() => aclShow())], ['show ip access-lists <word>', rtrOnly(a => aclShow(a[0]))], ['show access-lists', rtrOnly(() => aclShow())], ['show access-lists <word>', rtrOnly(a => aclShow(a[0]))],
    ['show ip interface <if>', rtrOnly(a => { const i = D().ifs[a[0]]; if (!i) return err('% Invalid input detected.'); const st = rLine(a[0]), al = w => (i.acl?.[w] ? `is ${i.acl[w]}` : 'is not set'); return `${longIf(a[0])} is ${st[0]}, line protocol is ${st[1]}\n  ${i.ip ? `Internet address is ${i.ip}/${i.prefix}` : 'Internet protocol processing disabled'}${i.helper ? `\n  Helper address is ${i.helper}` : ''}\n  Outgoing access list ${al('out')}\n  Inbound  access list ${al('in')}\n  Network address translation is ${i.nat ? `enabled, interface in domain ${i.nat}` : 'disabled'}`; })],
    ['show ip nat statistics', rtrOnly(() => { const n = E.nat(dev), side = w => Object.entries(D().ifs).filter(([, i]) => i.nat === w).map(([k]) => longIf(k)).join(', ') || 'none', st = (D().natStatic || []).length; return `Total active translations: ${n.length} (${st} static, ${n.length - st} dynamic)\nOutside interfaces:\n  ${side('outside')}\nInside interfaces:\n  ${side('inside')}`; })],
  ];
  const LAB_EXEC = [
    ['clear ip nat translation *', rtrOnly(() => { E.clearNat(dev); return ''; })], ['clear access-list counters', rtrOnly(() => { E.clearHits(dev); return ''; })], ['clear ip access-list counters', rtrOnly(() => { E.clearHits(dev); return ''; })],
  ];
  const LAB_GLOBAL = [
    ['ip access-list standard <word>', rtrOnly(a => openAcl(false, a[0]))], ['ip access-list extended <word>', rtrOnly(a => openAcl(true, a[0]))],
    ...['standard', 'extended'].map(k => [`no ip access-list ${k} <word>`, rtrOnly(a => { if (!acls()[a[0]]) return err('% Access list does not exist.'); delete acls()[a[0]]; return ''; })]),
    ['access-list <n> <rest>', rtrOnly(a => { const ext = extByNumber(+a[0]), w = a[1].split(/\s+/), act = ['permit', 'deny', 'remark'].find(x => x.startsWith(w[0].toLowerCase())); if (ext === null) return caret(1); if (!act) return caret(2); if (act === 'remark') return ''; const made = !acls()[a[0]]; acls()[a[0]] ||= { ...(ext ? { ext } : {}), rules: [] }; const out = addRule(a[0], act, w.slice(1)); if (made && !acls()[a[0]].rules.length) delete acls()[a[0]]; return out; })],
    ['no access-list <n>', rtrOnly(a => { delete acls()[a[0]]; return ''; })],
    ['ip nat inside source <rest>', rtrOnly(a => { const r = readNat(a); if (r.out) return r.out; const l = r.dyn ? (D().natRules ||= []) : (D().natStatic ||= []), x = r.dyn || r.stat;
      if (r.stat && l.some(s => s.gip === x.gip && s.if === x.if && s.proto === x.proto && s.gport === x.gport && !natIs(s, x))) return err(`% Similar static entry already exists for this outside address${x.gport ? ' and port' : ''}`);
      if (r.dyn) { const same = l.findIndex(s => s.list === x.list); if (same >= 0) l.splice(same, 1); } if (!l.some(s => natIs(s, x))) l.push(x); return ''; })],
    ['no ip nat inside source <rest>', rtrOnly(a => { const r = readNat(a); if (r.out) return r.out; const k = r.dyn ? 'natRules' : 'natStatic', n = (D()[k] || []).length; D()[k] = (D()[k] || []).filter(s => !natIs(s, r.dyn || r.stat)); return D()[k].length === n ? err('% Translation not found') : ''; })],
    ['ip nat pool <word> <ip> <ip> netmask <ip>', rtrOnly(a => pool(a, ip2prefix(a[3])))], ['ip nat pool <word> <ip> <ip> prefix-length <n>', rtrOnly(a => pool(a, +a[3]))],
    ['no ip nat pool <word>', rtrOnly(a => { delete D().natPools?.[a[0]]; return ''; })],
  ];
  function pool([name, from, to], prefix) { if (ip2n(to) < ip2n(from) || !inNet(from, to, prefix)) return err('%Pool start and end must be in the same network, start first'); (D().natPools ||= {})[name] = { from, to, prefix }; return ''; }
  const onIf = fn => rtrOnly(a => each(n => fn(D().ifs[n], a)));
  const LAB_IF = [
    ...['inside', 'outside'].flatMap(k => [[`ip nat ${k}`, onIf(i => { i.nat = k; })], [`no ip nat ${k}`, onIf(i => { if (i.nat === k) delete i.nat; })]]),
    ...['in', 'out'].flatMap(w => [[`ip access-group <word> ${w}`, onIf((i, a) => { (i.acl ||= {})[w] = a[0]; if (!acls()[a[0]]) return dim(`(Access list ${a[0]} does not exist yet, so it lets everything through.)`); })], [`no ip access-group <word> ${w}`, onIf(i => { if (i.acl) delete i.acl[w]; })]]),
    ['ip address dhcp', () => dim('(In this lab, a router gets its address by hand. Open Internet to see which one your provider gives you.)')],
  ];
  const acl = (act, no) => a => addRule(ctx, act, words(a), 0, no);
  const ACLC = [
    ['permit <rest>', acl('permit')], ['deny <rest>', acl('deny')], ['no permit <rest>', acl('permit', true)], ['no deny <rest>', acl('deny', true)],
    ['<n> permit <rest>', a => addRule(ctx, 'permit', a[1].split(/\s+/), +a[0])], ['<n> deny <rest>', a => addRule(ctx, 'deny', a[1].split(/\s+/), +a[0])],
    ['no <n>', a => { const l = acls()[ctx], i = l.rules.findIndex(r => r.seq === +a[0]); if (i < 0) return err('% No such rule in the list.'); l.rules.splice(i, 1); return ''; }],
    ['remark <rest>', () => ''], ['do <rest>', a => execLine(a[0], EXEC)],
    ['ip access-list standard <word>', a => openAcl(false, a[0])], ['ip access-list extended <word>', a => openAcl(true, a[0])],
    ['interface <if>', a => GLOBAL.find(g => g[0] === 'interface <if>')[1](a)],
    ['exit', () => { mode = 'conf'; ctx = null; return ''; }],
    ['end', () => { mode = 'exec'; ctx = null; return '\u0002' + syslog('%SYS-5-CONFIG_I: Configured from console by console'); }],
  ];

  function iosPing(a) {
    const host = a.find(x => !/^(source|repeat|size)$/i.test(x) && !/^\d+$/.test(x) || isIp(x));
    if (!host) return err('% Incomplete command.');
    let ip = host; if (!isIp(host)) { const r = E.ipFor(dev, host); if (r.err) return err(`Translating "${host}"...domain server (${D().nameServer || '255.255.255.255'})\n% Unrecognized host or address, or protocol not running.`); ip = r.ip; }
    const rep = +(a[a.indexOf('repeat') + 1]) || 5;
    const res = []; let ok = 0; const times = [];
    for (let i = 0; i < rep; i++) { const p = E.ping(dev, ip); if (p.ok) { ok++; times.push(Math.max(1, Math.round(p.rtt))); res.push('!'); } else res.push(p.fail === 'netunreach' || p.fail === 'arp' && p.at !== dev ? 'U' : '.'); }
    if (!E.sim && ok === rep && !firstSeen[ip]) { res[0] = '.'; ok--; times.shift(); }
    firstSeen[ip] = true;
    const out = ['Type escape sequence to abort.', `Sending ${rep}, 100-byte ICMP Echos to ${ip}, timeout is 2 seconds:`];
    res.forEach(c => out.push(wait(c === '.' ? 900 : 120), { inline: c }));
    out.push('\n' + `Success rate is ${Math.round(ok / rep * 100)} percent (${ok}/${rep})` + (times.length ? `, round-trip min/avg/max = ${Math.min(...times)}/${Math.round(times.reduce((x, y) => x + y, 0) / times.length)}/${Math.max(...times)} ms` : ''));
    return out;
  }
  const firstSeen = {};
  function iosTrace(a) {
    const host = a[0]; if (!host) return err('% Incomplete command.');
    let ip = host; if (!isIp(host)) { const r = E.ipFor(dev, host); if (r.err) return err('% Unrecognized host or address, or protocol not running.'); ip = r.ip; }
    const p = E.sim ? E.trace(dev, ip, 'udp') : E.ping(dev, ip); const out = ['Type escape sequence to abort.', `Tracing the route to ${ip}`, 'VRF info: (vrf in name/id, vrf out name/id)'];
    let acc = 0; (p.hops || []).forEach((h, i) => { acc += h.ms; const ms = Math.max(1, Math.round(acc)); out.push(wait(400), `${lpad(i + 1, 3)} ${h.ip} ${ms} msec ${ms + 1} msec ${ms} msec`); });
    if (!p.ok) { const k = (p.hops || []).length; for (let i = k; i < k + 4; i++) out.push(wait(900), `${lpad(i + 1, 3)}  *  *  *`); out.push(dim('(simulation: trace stopped early)')); }
    return out;
  }

  // ----- config actions -----
  function setPortShut(n, shut) {
    const out = [];
    if (isSw()) {
      if (n.startsWith('Vlan')) { const s = D().svi[n.slice(4)]; if (s) s.shut = shut; return ''; }
      const p = D().ports[n]; if (!p || p.shut === !!shut) { if (p && !shut && p.err) { p.err = false; } return ''; }
      p.shut = !!shut; if (!shut) p.err = false;
      if (shut) out.push(syslog(`%LINK-5-CHANGED: Interface ${longIf(n)}, changed state to administratively down`), syslog(`%LINEPROTO-5-UPDOWN: Line protocol on Interface ${longIf(n)}, changed state to down`));
      else { const c = swPortStatus(n) === 'connected'; out.push(syslog(`%LINK-3-UPDOWN: Interface ${longIf(n)}, changed state to ${c ? 'up' : 'down'}`)); if (c) out.push(syslog(`%LINEPROTO-5-UPDOWN: Line protocol on Interface ${longIf(n)}, changed state to up`)); }
    } else {
      const i = D().ifs[n]; if (!i || !!i.shut === !!shut) return '';
      i.shut = !!shut;
      out.push(syslog(shut ? `%LINK-5-CHANGED: Interface ${longIf(n)}, changed state to administratively down` : `%LINK-3-UPDOWN: Interface ${longIf(n)}, changed state to up`), syslog(`%LINEPROTO-5-UPDOWN: Line protocol on Interface ${longIf(n)}, changed state to ${shut ? 'down' : 'up'}`));
    }
    return out.map(l => '\u0002' + l).join('\n');
  }
  const ifTargets = () => Array.isArray(ctx) ? ctx : [ctx];

  // ----- command tables: [pattern, handler(args)] -----
  const SHOW = [
    ['show ip interface brief', () => ipIntBrief()],
    ['show interfaces status', () => isSw() ? intStatus() : err('% Invalid input detected.')],
    ['show interfaces trunk', () => isSw() ? intTrunk() : ''],
    ['show interfaces <if> switchport', a => isSw() ? swSwitchport(a[0]) : err('% Invalid input detected.')],
    ['show interfaces <if>', a => showInt(a[0])],
    ['show interfaces', () => showInt(null)],
    ['show vlan brief', () => isSw() ? vlanBrief() : err('% Invalid input detected.')],
    ['show vlan', () => isSw() ? vlanBrief(true) : err('% Invalid input detected.')],
    ['show mac address-table <rest>', a => isSw() ? macTable(a[0] ? a[0].toLowerCase().split(/\s+/) : []) : err('% Invalid input detected.')],
    ['show mac address-table', () => isSw() ? macTable([]) : err('% Invalid input detected.')],
    ['show running-config interface <if>', a => runCfg(a[0])],
    ['show running-config', () => runCfg()],
    ['show startup-config', () => runCfg().replace('Building configuration...\n\n', 'Using 9214 out of 2097152 bytes\n')],
    ['show ip route', () => isSw() ? `Default gateway is ${D().defaultGw || 'not set'}\n\nHost               Gateway           Last Use    Total Uses  Interface\nICMP redirect cache is empty` : ipRoute()],
    ['show ip nat translations', () => isSw() ? err('% Invalid input detected.') : natTrans()],
    ['show arp', () => arpTable()],
    ['show ip arp', () => arpTable()],
    ['show cdp neighbors', () => cdp()],
    ['show power inline', () => isSw() ? powerInline() : err('% Invalid input detected.')],
    ['show lldp neighbors', () => '% LLDP is not enabled\n' + dim('(Cisco runs CDP by default. LLDP needs "lldp run" in global config. Try show cdp neighbors.)')],
    ['show port-security', () => isSw() ? 'Secure Port  MaxSecureAddr  CurrentAddr  SecurityViolation  Security Action\n                (Count)       (Count)          (Count)\n---------------------------------------------------------------------------\n---------------------------------------------------------------------------\nTotal Addresses in System (excluding one mac per port)     : 0\nMax Addresses limit in System (excluding one mac per port) : 4096\n' + dim('(no ports have port security configured in this lab)') : err('% Invalid input detected.')],
    ['show spanning-tree <rest>', a => stp((a[0] || '').toLowerCase().split(/\s+/))],
    ['show spanning-tree', () => stp(['vlan', E.sim && isSw() ? String(Object.values(D().ports).find(p => p.vlan > 1)?.vlan || 1) : '20'])],
    ['show version', () => version()],
    ['show clock', () => `*${new Date().toTimeString().slice(0, 8)}.${E.rand(100, 999)} UTC ${new Date().toDateString()}`],
    ['show logging', () => `Syslog logging: enabled (0 messages dropped, 0 flushes, 0 overruns)\n    Console logging: level debugging\n    Buffer logging:  level debugging, ${log.length + 4} messages logged\n\nLog Buffer (8192 bytes):\n` + [`${ts()}: %SYS-5-RESTART: System restarted --`, ...log].join('\n')],
    ['show history', () => hist.slice(-10).map(h => '  ' + h).join('\n')],
    ['show users', () => '    Line       User       Host(s)              Idle       Location\n*  0 con 0                idle                 00:00:00'],
    ['show ip dhcp binding', () => isSw() ? err('% Invalid input detected.') : 'Bindings from all pools not associated with VRF:\nIP address      Client-ID/              Lease expiration        Type       State      Interface\n                Hardware address/\n                User name\n' + dim('(R1 is a DHCP relay here, not a server. The scope lives on SRV1.)')],
  ];
  if (E.sim) SHOW.push(...LAB_SHOW);
  const EXEC = [
    ...SHOW, ...(E.sim ? LAB_EXEC : []),
    ['enable', () => { priv = true; return ''; }],
    ['disable', () => { priv = false; return ''; }],
    ['configure terminal', () => { if (!priv) return err('% Invalid input detected.'); mode = 'conf'; return 'Enter configuration commands, one per line.  End with CNTL/Z.'; }],
    ['ping <rest>', a => iosPing(a[0].split(/\s+/))],
    ['traceroute <rest>', a => iosTrace(a[0].split(/\s+/))],
    ['write memory', () => 'Building configuration...\n[OK]'],
    ['copy running-config startup-config', () => 'Destination filename [startup-config]? \nBuilding configuration...\n[OK]'],
    ['terminal length <n>', () => ''],
    ['clear mac address-table dynamic', () => ''],
    ['clear arp-cache', () => ''],
    ['reload', () => dim('(simulation: reload is disabled in this lab)')],
    ['exit', () => ({ exit: true })],
    ['logout', () => ({ exit: true })],
  ];
  const GLOBAL = [
    ...(E.sim ? LAB_GLOBAL : []),
    ['hostname <word>', a => { D().hostname = a[0]; return ''; }],
    ['interface range <rest>', a => { const m = a[0].replace(/\s+/g, '').match(/^([a-z]+)(\d+\/\d+\/)(\d+)-(\d+)$/i); if (!m) return err('% Invalid input detected.'); const list = []; for (let i = +m[3]; i <= +m[4]; i++) { const n = normIf(m[1] + m[2] + i); if (!n || !ifExists(n)) return err('% Invalid input detected.'); list.push(n); } ctx = list; mode = 'if'; return ''; }],
    ['interface <if>', a => { const n = a[0]; if (!isSw() && newSub(n) && !D().ifs[n]) D().ifs[n] = { parent: n.split('.')[0], ip: null }; if (isSw() && n.startsWith('Vlan') && !D().svi[n.slice(4)]) D().svi[n.slice(4)] = { ip: null, prefix: 24, shut: true }; if (!ifExists(n)) return err('% Invalid input detected.'); ctx = n; mode = 'if'; return ''; }],
    ['vlan <n>', a => { if (!isSw()) return err('% Invalid input detected.'); const v = +a[0]; if (!D().vlans[v]) D().vlans[v] = 'VLAN' + String(v).padStart(4, '0'); ctx = v; mode = 'vlan'; return ''; }],
    ['no vlan <n>', a => { if (!isSw()) return err('% Invalid input detected.'); delete D().vlans[+a[0]]; return ''; }],
    ['ip default-gateway <ip>', a => { if (!isSw()) return err('% Invalid input detected.'); D().defaultGw = a[0]; return ''; }],
    ['ip route <ip> <ip> <ip>', a => { if (isSw()) return err('% Invalid input detected.'); const r = { net: a[0], prefix: ip2prefix(a[1]), via: a[2], ad: 1 }; if (!D().routes.some(x => x.net === r.net && x.prefix === r.prefix && x.via === r.via)) D().routes.push(r); return ''; }],
    ['no ip route <ip> <ip> <ip>', a => { if (isSw()) return err('% Invalid input detected.'); const p = ip2prefix(a[1]); const i = D().routes.findIndex(x => x.net === a[0] && x.prefix === p && x.via === a[2]); if (i < 0) return err('%No matching route to delete'); D().routes.splice(i, 1); return ''; }],
    ['no ip route <ip> <ip>', a => { const p = ip2prefix(a[1]); D().routes = D().routes.filter(x => !(x.net === a[0] && x.prefix === p)); return ''; }],
    ['ip name-server <ip>', a => { D().nameServer = a[0]; return ''; }],
    ['ip domain name <word>', () => ''],
    ['ip domain-name <word>', () => ''],
    ['service password-encryption', () => ''],
    ['ip ssh version <n>', () => ''],
    ['ip http server', () => ''], ['no ip http server', () => ''], ['ip http secure-server', () => ''], ['no ip http secure-server', () => ''],
    ['enable secret <rest>', () => ''],
    ['username <rest>', a => { (D().extra = D().extra || []).push('username ' + a[0].replace(/(secret|password)\s+\S+/, '$1 9 $9$hidden')); return ''; }],
    ['ntp server <ip>', a => { (D().extra = D().extra || []).push('ntp server ' + a[0]); return ''; }],
    ['logging host <ip>', a => { (D().extra = D().extra || []).push('logging host ' + a[0]); return ''; }],
    ['snmp-server <rest>', a => { (D().extra = D().extra || []).push('snmp-server ' + a[0]); return ''; }],
    ['banner motd <rest>', a => { (D().extra = D().extra || []).push('banner motd ' + a[0]); return ''; }],
    ['line <rest>', () => { mode = 'line'; return ''; }],
    ['spanning-tree mode <word>', () => ''],
    ['do <rest>', a => execLine(a[0], EXEC)],
    ['end', () => { mode = 'exec'; ctx = null; return '\u0002' + syslog('%SYS-5-CONFIG_I: Configured from console by console'); }],
    ['exit', () => { mode = 'exec'; ctx = null; return '\u0002' + syslog('%SYS-5-CONFIG_I: Configured from console by console'); }],
  ];
  const each = fn => { const outs = ifTargets().map(fn).filter(Boolean); return outs.join('\n'); };
  const swOnly = fn => a => { if (!isSw() || (!Array.isArray(ctx) && String(ctx).startsWith('Vlan'))) return err('% Invalid input detected.'); return fn(a); };
  const IFC = [
    ['shutdown', () => each(n => setPortShut(n, true))],
    ['no shutdown', () => each(n => setPortShut(n, false))],
    ['description <rest>', a => each(n => { (isSw() ? D().ports[n] || {} : D().ifs[n]).desc = a[0]; })],
    ['no description', () => each(n => { delete (isSw() ? D().ports[n] || {} : D().ifs[n]).desc; })],
    ['switchport mode access', swOnly(() => each(n => { D().ports[n].mode = 'access'; D().ports[n].vlan = D().ports[n].vlan || 1; }))],
    ['switchport mode trunk', swOnly(() => each(n => { const p = D().ports[n]; p.mode = 'trunk'; p.allowed = p.allowed || Array.from({ length: 4094 }, (_, i) => i + 1); p.native = p.native || 1; }))],
    ['switchport access vlan <n>', swOnly(a => { const v = +a[0]; let msg = ''; if (!D().vlans[v]) { D().vlans[v] = 'VLAN' + String(v).padStart(4, '0'); msg = `% Access VLAN does not exist. Creating vlan ${v}`; } each(n => { D().ports[n].vlan = v; }); return msg; })],
    ['switchport trunk allowed vlan add <word>', swOnly(a => each(n => { const p = D().ports[n]; p.allowed = [...new Set([...(p.allowed || []), ...parseVl(a[0])])].sort((x, y) => x - y); }))],
    ['switchport trunk allowed vlan remove <word>', swOnly(a => each(n => { const r = parseVl(a[0]); const p = D().ports[n]; p.allowed = (p.allowed || []).filter(v => !r.includes(v)); }))],
    ['switchport trunk allowed vlan all', swOnly(() => each(n => { D().ports[n].allowed = Array.from({ length: 4094 }, (_, i) => i + 1); }))],
    ['switchport trunk allowed vlan except <word>', swOnly(a => each(n => { const r = parseVl(a[0]); D().ports[n].allowed = Array.from({ length: 4094 }, (_, i) => i + 1).filter(v => !r.includes(v)); }))],
    ['switchport trunk allowed vlan <word>', swOnly(a => each(n => { D().ports[n].allowed = parseVl(a[0]); }))],
    ['switchport trunk native vlan <n>', swOnly(a => each(n => { D().ports[n].native = +a[0]; }))],
    ['switchport trunk encapsulation dot1q', swOnly(() => '')],
    ['switchport voice vlan <n>', swOnly(a => each(n => { D().ports[n].voice = +a[0]; }))],
    ['no switchport voice vlan', swOnly(() => each(n => { D().ports[n].voice = 0; }))],
    ['switchport nonegotiate', swOnly(() => '')],
    ['switchport port-security', swOnly(() => each(n => { D().ports[n].sec = true; }))],
    ['no switchport port-security', swOnly(() => each(n => { D().ports[n].sec = false; }))],
    ['spanning-tree portfast', swOnly(() => { each(n => { D().ports[n].portfast = true; }); return '%Warning: portfast should only be enabled on ports connected to a single\n host. Connecting hubs, concentrators, switches, bridges, etc... to this\n interface  when portfast is enabled, can cause temporary bridging loops.\n Use with CAUTION'; })],
    ['spanning-tree bpduguard enable', swOnly(() => '')],
    ['speed <word>', () => ''], ['duplex <word>', () => ''],
    ['encapsulation dot1q <n>', a => { if (isSw()) return err('% Invalid input detected.'); D().ifs[ctx].dot1q = +a[0]; return ''; }],
    ['ip address <ip> <ip>', a => { if (isSw() && !String(ctx).startsWith('Vlan')) return err('% Invalid input detected.'); if (isSw()) { Object.assign(D().svi[ctx.slice(4)], { ip: a[0], prefix: ip2prefix(a[1]) }); return ''; } const clash = Object.entries(D().ifs).find(([k, i]) => k !== ctx && i.ip && inNet(a[0], i.ip, Math.min(i.prefix, ip2prefix(a[1])))); if (clash) return err(`% ${n2ip(ip2n(a[0]) & pmask(ip2prefix(a[1])))} overlaps with ${longIf(clash[0])}`); Object.assign(D().ifs[ctx], { ip: a[0], prefix: ip2prefix(a[1]) }); return ''; }],
    ['no ip address', () => { if (isSw()) { const s = D().svi[String(ctx).slice(4)]; if (s) s.ip = null; } else D().ifs[ctx].ip = null; return ''; }],
    ['ip helper-address <ip>', a => { if (isSw()) return err('% Invalid input detected.'); D().ifs[ctx].helper = a[0]; return ''; }],
    ['no ip helper-address <ip>', () => { delete D().ifs[ctx].helper; return ''; }],
    ['no ip helper-address', () => { delete D().ifs[ctx].helper; return ''; }],
    ...(E.sim ? LAB_IF : [['ip nat inside', () => ''], ['ip nat outside', () => '']]),
    ['do <rest>', a => execLine(a[0], EXEC)],
    ['interface <if>', a => GLOBAL.find(g => g[0] === 'interface <if>')[1](a)],
    ['exit', () => { mode = 'conf'; ctx = null; return ''; }],
    ['end', () => { mode = 'exec'; ctx = null; return '\u0002' + syslog('%SYS-5-CONFIG_I: Configured from console by console'); }],
  ];
  const VLANC = [
    ['name <word>', a => { D().vlans[ctx] = a[0]; return ''; }],
    ['do <rest>', a => execLine(a[0], EXEC)],
    ['exit', () => { mode = 'conf'; ctx = null; return ''; }],
    ['end', () => { mode = 'exec'; ctx = null; return ''; }],
    ['vlan <n>', a => GLOBAL.find(g => g[0] === 'vlan <n>')[1](a)],
    ['interface <if>', a => GLOBAL.find(g => g[0] === 'interface <if>')[1](a)],
  ];
  const LINEC = [['exit', () => { mode = 'conf'; return ''; }], ['end', () => { mode = 'exec'; return ''; }], ['<rest>', () => '']];

  // Match a line against a table, IOS-style: unique prefixes, % errors with a caret.
  function execLine(line, table) {
    const raw = line.trim(); if (!raw) return '';
    const help = raw.endsWith('?');
    let w = raw.replace(/\?$/, '').trim().split(/\s+/).filter(Boolean);
    // merge "gi 1/0/7" into one token
    const merged = []; for (let i = 0; i < w.length; i++) { const pv = (merged[merged.length - 1] || '').toLowerCase(); if (((pv.length >= 2 && 'interfaces'.startsWith(pv)) || pv === 'range') && /^[a-z-]+$/i.test(w[i]) && /^\d+(\/\d+)*(\.\d+)?$/.test(w[i + 1] || '') && normIf(w[i] + w[i + 1])) { merged.push(w[i] + w[i + 1]); i++; } else merged.push(w[i]); }
    w = merged; cur = w;
    let cands = table.map(([p, fn]) => ({ p: p.split(' '), fn, args: [] }));
    for (let i = 0; i < w.length; i++) {
      const x = w[i], xl = x.toLowerCase();
      const next = [];
      const lits = new Set();
      for (const c of cands) {
        if (c.rest) { next.push(c); continue; }
        const t = c.p[i];
        if (t === undefined) continue;
        if (t === '<rest>') { next.push({ ...c, args: [...c.args, w.slice(i).join(' ')], rest: true }); continue; }
        if (t.startsWith('<')) {
          const v = t === '<if>' ? normIf(x) : t === '<n>' ? (/^\d+$/.test(x) ? x : null) : t === '<ip>' ? (isIp(x) ? x : null) : x;
          if (v !== null) next.push({ ...c, args: [...c.args, v] });
          continue;
        }
        if (t.toLowerCase().startsWith(xl)) { next.push(c); lits.add(t.toLowerCase()); }
      }
      const exact = [...lits].find(l => l === xl);
      let keep = next;
      if (lits.size > 1 && !exact) {
        const restOnly = next.filter(c => c.rest || (c.p[i] || '').startsWith('<'));
        if (!restOnly.length || help) { if (help && i === w.length - 1) return [...lits].map(l => '  ' + l).join('\n'); return err(`% Ambiguous command:  "${raw}"`); }
        keep = restOnly;
      } else if (exact) keep = next.filter(c => c.rest || c.p[i].toLowerCase() === exact || c.p[i].startsWith('<'));
      if (!keep.length) {
        const col = (mode === 'exec' ? (priv ? D().hostname + '#' : D().hostname + '>') : D().hostname + '(config)#').length + w.slice(0, i).join(' ').length + (i ? 1 : 0);
        return err(' '.repeat(col) + '^\n% Invalid input detected at \'^\' marker.');
      }
      cands = keep;
      if (cands.every(c => c.rest)) break;
    }
    if (help) {
      const pos = raw.endsWith(' ?') ? w.length : w.length - 1;
      const opts = [...new Set(cands.map(c => c.p[pos]).filter(Boolean))];
      return opts.length ? opts.map(o => '  ' + (o === '<if>' ? 'GigabitEthernet  Interface name, e.g. gi1/0/7' : o === '<n>' ? '<1-4094>  VLAN or number' : o === '<ip>' ? 'A.B.C.D  IP address' : o === '<rest>' || o === '<word>' ? 'WORD' : o)).join('\n') : '  <cr>';
    }
    const done = cands.filter(c => c.rest || c.p.length === w.length);
    if (!done.length) return err('% Incomplete command.');
    if (!priv && mode === 'exec' && !/^(show|ping|traceroute|enable|exit|logout|terminal)/.test(done[0].p[0])) return err('% Invalid input detected.');
    if (mode === 'exec' && !priv && done[0].p[0] === 'show' && /running|startup|logging/.test(done[0].p[1] || '')) return err('% Invalid input detected.');
    return done[0].fn(done[0].args);
  }
  const hist = [];
  function run(line) {
    if (line.trim()) hist.push(line.trim());
    const t = mode === 'exec' ? EXEC : mode === 'conf' ? GLOBAL : mode === 'if' ? IFC : mode === 'vlan' ? VLANC : mode === 'acl' ? ACLC : LINEC;
    return execLine(line, t);
  }
  function prompt() {
    const h = D().hostname;
    return mode === 'exec' ? `${h}${priv ? '#' : '>'}` : mode === 'conf' ? `${h}(config)#` : mode === 'if' ? `${h}(config-${Array.isArray(ctx) ? 'if-range' : String(ctx).includes('.') ? 'subif' : 'if'})#` : mode === 'acl' ? `${h}(config-${D().acls?.[ctx]?.ext ? 'ext' : 'std'}-nacl)#` : mode === 'vlan' ? `${h}(config-vlan)#` : `${h}(config-line)#`;
  }
  function complete(partial) {
    const t = mode === 'exec' ? EXEC : mode === 'conf' ? GLOBAL : mode === 'if' ? IFC : mode === 'acl' ? ACLC : VLANC;
    const ws = partial.split(/\s+/); const i = ws.length - 1; const pre = ws.slice(0, -1).map(x => x.toLowerCase()); const last = ws[i].toLowerCase();
    const opts = new Set();
    t.forEach(([p]) => { const ps = p.split(' '); if (ps.length <= i) return; if (pre.every((x, k) => ps[k].startsWith('<') || ps[k].toLowerCase().startsWith(x))) { const tk = ps[i]; if (!tk.startsWith('<') && tk.toLowerCase().startsWith(last)) opts.add(tk); } });
    return [...opts];
  }
  // Every command, for tools/check.js: words in < > stand for a value.
  const commands = [...EXEC, ...GLOBAL, ...IFC, ...VLANC, ...LINEC].map(c => c[0]);
  return { run, prompt, complete, commands, setPriv: v => { priv = v; } };
}

export const IOS_HELP = `IOS quick reference (abbreviations work: sh ip int br, conf t, int gi1/0/7)
  enable | configure terminal | end | exit | do <exec command> | ? for help
  show ip interface brief | show interfaces status | show interfaces <if> [switchport]
  show vlan brief | show interfaces trunk | show mac address-table [vlan n]
  show running-config [interface <if>] | show ip route | show arp | show cdp neighbors
  show spanning-tree vlan <n> | show power inline | show lldp neighbors | show logging | show ip nat translations | show version
  ping <ip> | traceroute <ip> | write memory
  (config)# interface <if> | vlan <n> | ip route <net> <mask> <next-hop> | hostname <name>
  (config-if)# [no] shutdown | switchport mode access|trunk | switchport access vlan <n>
             switchport trunk allowed vlan [add|remove] <list> | ip address <ip> <mask>
             ip helper-address <ip> | encapsulation dot1Q <n> | description <text>`;

export const IOS_LAB_HELP = `
  NAT and access lists, on a router:
  show ip nat translations | show ip access-lists | show ip interface <if>
  (config)# ip nat inside source list <list> interface <if> overload
            ip nat inside source static tcp <inside ip> <port> interface <if> <port>
            ip access-list standard|extended <name>, then: permit | deny ... | no <number>
  (config-if)# ip nat inside|outside | ip access-group <name> in|out`;

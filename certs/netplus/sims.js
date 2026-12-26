// Network simulation PBQs in the style of CompTIA's official sample (demosim.comptia.org).
// Engine: js/sim.js. Each check is one scored part; `req` makes a part count only after
// the named parts pass, so an untouched network scores nothing.
const M24 = '255.255.255.0';
const host = (name, ip, gw, port, extra = {}) => ({ name, ip, mask: M24, gw, dns: '10.1.30.10', sw: 'SW1', port, ...extra });
const NET = { name: 'Internet', ip: '203.0.113.1', mask: '255.255.255.252', gw: '203.0.113.2', sw: null, internet: true, noOpen: true, svc: [53, 80, 443], dnsRecords: { 'www.example.com': '93.184.215.14' } };
const WAN = { name: 'Gi0/1', vlan: null, ip: '203.0.113.2', mask: '255.255.255.252', up: true, direct: 'NET', dflt: true };
const VL = { 1: 'default', 10: 'Staff', 20: 'Guest', 30: 'Servers', 40: 'Printers', 50: 'DMZ', 99: 'Parking' };
const vlans = ids => ids.map(id => ({ id, name: VL[id] }));
const DNS = { 'files.corp.local': '10.1.30.10', 'intranet.corp.local': '10.1.30.20', 'www.example.com': '93.184.215.14' };

export const SIMS = [
  {
    id: 'sim-acl', type: 'sim', title: 'Restore file server access through the router ACL', obj: '5-3', dom: 5, mins: 8, hostSettings: false,
    brief: '<p>Users report that Workstation 2 cannot reach the file server. Workstation 1, on the same VLAN, works. Guests must stay blocked from every internal network but keep internet access.</p>',
    tasks: ['Use the workstations to find where the traffic stops.', 'Fix the cause on the device responsible. Do not open guest access to internal networks.'],
    diagram: {
      title: 'Network diagram for Company A', w: 900, h: 520,
      zones: [{ x: 20, y: 300, w: 300, h: 200, label: 'Staff · VLAN 10' }, { x: 340, y: 300, w: 200, h: 200, label: 'Guest · VLAN 20' }, { x: 560, y: 300, w: 320, h: 200, label: 'Servers · VLAN 30' }],
      nodes: [
        { id: 'NET', x: 450, y: 50, icon: 'cloud', label: 'Internet' }, { id: 'R1', x: 450, y: 140, icon: 'router', label: 'R1', sub: 'Router' }, { id: 'SW1', x: 450, y: 235, icon: 'switch', label: 'SW1' },
        { id: 'WS1', x: 100, y: 400, icon: 'pc', label: 'Workstation 1', sub: '10.1.10.11' }, { id: 'WS2', x: 240, y: 400, icon: 'pc', label: 'Workstation 2', sub: '10.1.10.12' },
        { id: 'GUEST1', x: 440, y: 400, icon: 'laptop', label: 'Guest laptop', sub: '10.1.20.50' },
        { id: 'SRV1', x: 650, y: 400, icon: 'server', label: 'File server', sub: '10.1.30.10' }, { id: 'WEB1', x: 800, y: 400, icon: 'server', label: 'Intranet web', sub: '10.1.30.20' },
      ],
      links: [['NET', 'R1'], ['R1', 'SW1', '802.1Q trunk'], ['SW1', 'WS1'], ['SW1', 'WS2'], ['SW1', 'GUEST1'], ['SW1', 'SRV1'], ['SW1', 'WEB1']],
    },
    vlans: vlans([10, 20, 30]),
    net: {
      hosts: {
        NET, WS1: host('WS1', '10.1.10.11', '10.1.10.1', 'Gi0/1'), WS2: host('WS2', '10.1.10.12', '10.1.10.1', 'Gi0/2'),
        GUEST1: host('GUEST-LT', '10.1.20.50', '10.1.20.1', 'Gi0/3', { dns: '8.8.8.8' }),
        SRV1: host('FS01', '10.1.30.10', '10.1.30.1', 'Gi0/5', { svc: [53, 445], dnsRecords: DNS }), WEB1: host('WEB01', '10.1.30.20', '10.1.30.1', 'Gi0/6', { svc: [80, 443] }),
      },
      switches: { SW1: { ports: { 'Gi0/1': { dev: 'WS1', mode: 'access', vlan: 10, status: 'up' }, 'Gi0/2': { dev: 'WS2', mode: 'access', vlan: 10, status: 'up' }, 'Gi0/3': { dev: 'GUEST1', mode: 'access', vlan: 20, status: 'up' }, 'Gi0/5': { dev: 'SRV1', mode: 'access', vlan: 30, status: 'up' }, 'Gi0/6': { dev: 'WEB1', mode: 'access', vlan: 30, status: 'up' }, 'Gi0/24': { dev: 'R1', label: 'R1 (uplink)', mode: 'trunk', allowed: 'all', status: 'up' } } } },
      routers: { R1: { sw: 'SW1', port: 'Gi0/24', ifs: [
        { name: 'Gi0/0.10', vlan: 10, ip: '10.1.10.1', mask: M24, up: true, aclIn: 'STAFF_IN' }, { name: 'Gi0/0.20', vlan: 20, ip: '10.1.20.1', mask: M24, up: true, aclIn: 'GUEST_IN' },
        { name: 'Gi0/0.30', vlan: 30, ip: '10.1.30.1', mask: M24, up: true }, WAN],
        acls: {
          STAFF_IN: [{ action: 'permit', proto: 'tcp', src: '10.1.10.0/24', dst: 'host 10.1.30.20', port: '443' }, { action: 'deny', proto: 'ip', src: 'host 10.1.10.12', dst: '10.1.30.0/24' }, { action: 'permit', proto: 'ip', src: '10.1.10.0/24', dst: '10.1.30.0/24' }, { action: 'permit', proto: 'ip', src: '10.1.10.0/24', dst: 'any' }],
          GUEST_IN: [{ action: 'deny', proto: 'ip', src: '10.1.20.0/24', dst: '10.1.0.0/16' }, { action: 'permit', proto: 'ip', src: '10.1.20.0/24', dst: 'any' }],
        } } },
    },
    checks: [
      { t: 'Workstation 2 reaches the file server', f: A => A.ping('WS2', '10.1.30.10') },
      { t: 'Workstation 2 opens the file share (TCP 445)', f: A => A.tcp('WS2', '10.1.30.10', 445) },
      { t: 'Workstation 1 still reaches the file server', f: A => A.ping('WS1', '10.1.30.10'), req: [0] },
      { t: 'Guests are still blocked from the servers and still reach the internet', f: A => !A.ping('GUEST1', '10.1.30.10') && !A.tcp('GUEST1', '10.1.30.20', 443) && A.ping('GUEST1', '8.8.8.8'), req: [0] },
    ],
    explain: '<p>From Workstation 2, <code>ipconfig</code> looks right and <code>ping 10.1.10.1</code> (its gateway) works, but <code>ping 10.1.30.10</code> times out. Workstation 1 gets replies, so the path works and something treats WS2 differently. On R1, the <b>STAFF_IN</b> list applied inbound on Gi0/0.10 has line 2: <code>deny ip host 10.1.10.12 10.1.30.0/24</code>. Remove it. Lines are checked top down and the first match wins, so that one line blocked WS2 before the permit on line 3 was reached. Leave GUEST_IN alone.</p>',
  },
  {
    id: 'sim-hosts', topic: 'hostcfg', type: 'sim', title: 'Fix three Sales PCs from their settings', obj: '5-3', dom: 5, mins: 8,
    brief: '<p>Three users on the Sales VLAN cannot open the sales app at <code>sales.corp.local</code>. PC-D works. Each broken PC has a different problem in its IPv4 settings.</p>',
    tasks: ['Compare each PC against PC-D and the router\'s interfaces.', 'Correct each PC in its Network Settings tab. Do not change the router.'],
    diagram: {
      title: 'Sales floor network', w: 900, h: 520,
      zones: [{ x: 20, y: 300, w: 560, h: 200, label: 'Sales · VLAN 20 · 10.1.20.0/24' }, { x: 600, y: 300, w: 280, h: 200, label: 'Servers · VLAN 30 · 10.1.30.0/24' }],
      nodes: [
        { id: 'NET', x: 450, y: 50, icon: 'cloud', label: 'Internet' }, { id: 'R1', x: 450, y: 140, icon: 'router', label: 'R1', sub: 'Router' }, { id: 'SW1', x: 450, y: 235, icon: 'switch', label: 'SW1' },
        { id: 'PCA', x: 90, y: 400, icon: 'pc', label: 'PC-A' }, { id: 'PCB', x: 220, y: 400, icon: 'pc', label: 'PC-B' }, { id: 'PCC', x: 350, y: 400, icon: 'pc', label: 'PC-C' }, { id: 'PCD', x: 480, y: 400, icon: 'pc', label: 'PC-D', sub: 'working' },
        { id: 'SRV1', x: 680, y: 400, icon: 'server', label: 'DC01', sub: 'DNS 10.1.30.10' }, { id: 'APP1', x: 810, y: 400, icon: 'server', label: 'Sales app', sub: '10.1.30.40' },
      ],
      links: [['NET', 'R1'], ['R1', 'SW1', '802.1Q trunk'], ['SW1', 'PCA'], ['SW1', 'PCB'], ['SW1', 'PCC'], ['SW1', 'PCD'], ['SW1', 'SRV1'], ['SW1', 'APP1']],
    },
    vlans: vlans([20, 30]),
    net: {
      hosts: {
        NET,
        PCA: host('SALES-PC-A', '10.1.20.21', '10.1.20.254', 'Gi0/1'), PCB: host('SALES-PC-B', '10.1.20.22', '10.1.20.1', 'Gi0/2', { dns: '10.1.30.53' }),
        PCC: host('SALES-PC-C', '10.1.20.23', '10.1.20.1', 'Gi0/3', { mask: '255.255.0.0' }), PCD: host('SALES-PC-D', '10.1.20.24', '10.1.20.1', 'Gi0/4'),
        SRV1: host('DC01', '10.1.30.10', '10.1.30.1', 'Gi0/10', { svc: [53, 389, 445], noOpen: true, dnsRecords: { ...DNS, 'sales.corp.local': '10.1.30.40' } }),
        APP1: host('APP01', '10.1.30.40', '10.1.30.1', 'Gi0/11', { svc: [80, 443], noOpen: true }),
      },
      switches: { SW1: { ports: { 'Gi0/1': { dev: 'PCA', mode: 'access', vlan: 20, status: 'up' }, 'Gi0/2': { dev: 'PCB', mode: 'access', vlan: 20, status: 'up' }, 'Gi0/3': { dev: 'PCC', mode: 'access', vlan: 20, status: 'up' }, 'Gi0/4': { dev: 'PCD', mode: 'access', vlan: 20, status: 'up' }, 'Gi0/10': { dev: 'SRV1', mode: 'access', vlan: 30, status: 'up' }, 'Gi0/11': { dev: 'APP1', mode: 'access', vlan: 30, status: 'up' }, 'Gi0/24': { dev: 'R1', label: 'R1 (uplink)', mode: 'trunk', allowed: 'all', status: 'up' } } } },
      routers: { R1: { sw: 'SW1', port: 'Gi0/24', ifs: [{ name: 'Gi0/0.20', vlan: 20, ip: '10.1.20.1', mask: M24, up: true }, { name: 'Gi0/0.30', vlan: 30, ip: '10.1.30.1', mask: M24, up: true }, WAN], acls: {} } },
    },
    checks: [
      { t: 'PC-A opens sales.corp.local', f: A => A.name('PCA', 'sales.corp.local') },
      { t: 'PC-B opens sales.corp.local', f: A => A.name('PCB', 'sales.corp.local') },
      { t: 'PC-C opens sales.corp.local', f: A => A.name('PCC', 'sales.corp.local') },
      { t: 'PC-D still works and no two PCs share an address', f: A => A.name('PCD', 'sales.corp.local') && new Set(['PCA', 'PCB', 'PCC', 'PCD'].map(k => A.N.hosts[k].ip)).size === 4, req: [0] },
    ],
    explain: '<p>Compare each PC with PC-D. <b>PC-A</b> has gateway 10.1.20.254, but R1\'s Sales interface is 10.1.20.1, so anything off the subnet times out. <b>PC-B</b> can <code>ping 10.1.30.40</code> by address, but <code>nslookup sales.corp.local</code> times out: its DNS server is 10.1.30.53 instead of 10.1.30.10. <b>PC-C</b> has mask 255.255.0.0, so it thinks 10.1.30.40 is on its own segment and never sends to the gateway. Its ping shows "Destination host unreachable" from its own address.</p>',
  },
  {
    id: 'sim-switch', type: 'sim', title: 'Fix the switch ports after a desk move', obj: '5-3', dom: 5, mins: 8, hostSettings: false,
    brief: '<p>After a weekend desk move, nobody on the floor can reach the server, the new hire on PC5 cannot reach anything, and the printer is offline. All host IP settings are correct.</p>',
    tasks: ['Find the three switch port problems on SW1.', 'Fix them in the Ports tab. Leave unused ports shut down in the parking VLAN.'],
    diagram: {
      title: 'Second floor network', w: 900, h: 520,
      zones: [{ x: 20, y: 300, w: 460, h: 200, label: 'Staff · VLAN 10 · 10.1.10.0/24' }, { x: 500, y: 300, w: 180, h: 200, label: 'Printers · VLAN 40' }, { x: 700, y: 300, w: 180, h: 200, label: 'Servers · VLAN 30' }],
      nodes: [
        { id: 'R1', x: 450, y: 60, icon: 'router', label: 'R1', sub: 'Router' }, { id: 'SW1', x: 450, y: 200, icon: 'switch', label: 'SW1' },
        { id: 'PC1', x: 130, y: 400, icon: 'pc', label: 'PC1', sub: '10.1.10.21' }, { id: 'PC5', x: 330, y: 400, icon: 'pc', label: 'PC5 (new hire)', sub: '10.1.10.25' },
        { id: 'PRN1', x: 590, y: 400, icon: 'server', label: 'Printer', sub: '10.1.40.10' }, { id: 'SRV1', x: 790, y: 400, icon: 'server', label: 'File server', sub: '10.1.30.10' },
      ],
      links: [['R1', 'SW1', 'Gi0/24 trunk'], ['SW1', 'PC1', 'Gi0/1'], ['SW1', 'PC5', 'Gi0/5'], ['SW1', 'PRN1', 'Gi0/8'], ['SW1', 'SRV1', 'Gi0/12']],
    },
    vlans: vlans([1, 10, 30, 40, 99]),
    portsNote: 'Changes apply immediately. Trunk ports list allowed VLANs separated by commas. Err-disabled ports come back with Enable once the cause is gone.',
    net: {
      hosts: {
        PC1: host('PC1', '10.1.10.21', '10.1.10.1', 'Gi0/1'), PC5: host('PC5', '10.1.10.25', '10.1.10.1', 'Gi0/5'),
        PRN1: host('PRN-2F', '10.1.40.10', '10.1.40.1', 'Gi0/8', { noOpen: true, svc: [9100] }), SRV1: host('FS01', '10.1.30.10', '10.1.30.1', 'Gi0/12', { noOpen: true, svc: [53, 445], dnsRecords: DNS }),
      },
      switches: { SW1: { ports: {
        'Gi0/1': { dev: 'PC1', mode: 'access', vlan: 10, status: 'up' }, 'Gi0/5': { dev: 'PC5', mode: 'access', vlan: 1, status: 'up' },
        'Gi0/8': { dev: 'PRN1', mode: 'access', vlan: 40, status: 'err-disabled' }, 'Gi0/12': { dev: 'SRV1', mode: 'access', vlan: 30, status: 'up' },
        'Gi0/20': { label: '(unused)', mode: 'access', vlan: 99, status: 'shutdown' }, 'Gi0/24': { dev: 'R1', label: 'R1 (uplink)', mode: 'trunk', allowed: [10, 40], status: 'up' },
      } } },
      routers: { R1: { sw: 'SW1', port: 'Gi0/24', ifs: [{ name: 'Gi0/0.10', vlan: 10, ip: '10.1.10.1', mask: M24, up: true }, { name: 'Gi0/0.30', vlan: 30, ip: '10.1.30.1', mask: M24, up: true }, { name: 'Gi0/0.40', vlan: 40, ip: '10.1.40.1', mask: M24, up: true }], acls: {} } },
    },
    checks: [
      { t: 'PC1 reaches the file server', f: A => A.ping('PC1', '10.1.30.10') },
      { t: 'PC5 reaches its gateway and PC1', f: A => A.ping('PC5', '10.1.10.1') && A.ping('PC5', '10.1.10.21') },
      { t: 'PC1 reaches the printer', f: A => A.ping('PC1', '10.1.40.10') },
      { t: 'The unused port is still shut down in VLAN 99', f: A => { const p = A.N.switches.SW1.ports['Gi0/20']; return p.status === 'shutdown' && +p.vlan === 99; }, req: [0, 1] },
    ],
    explain: '<p>Three faults on SW1. The uplink <b>Gi0/24</b> trunk allows only VLANs 10 and 40, so server VLAN 30 never reaches R1: add 30 to the allowed list (or set it to all). <b>Gi0/5</b> for PC5 is still in VLAN 1, the default VLAN: move it to VLAN 10. The printer port <b>Gi0/8</b> is err-disabled. On a real switch you find the cause (port security or BPDU guard) before you re-enable it; here, Enable brings it back.</p>',
  },
  {
    id: 'sim-fw', topic: 'fw', type: 'sim', title: 'Lock down the firewall\'s inbound rules', obj: '4-3', dom: 4, mins: 10, hostSettings: false,
    brief: '<p>A vendor changed the firewall\'s OUTSIDE_IN rules during testing. Now the web and mail servers in the screened subnet (DMZ) cannot be reached from the internet, SSH to the web server is open to everyone, and the internal LAN is exposed.</p>',
    tasks: ['From the internet, allow only HTTPS to the web server and SMTP to the mail server.', 'Block everything else inbound, including SSH and all traffic to the LAN. Test from the Internet tester with <code>telnet</code> and <code>ping</code>.'],
    diagram: {
      title: 'Edge firewall and screened subnet', w: 900, h: 520,
      zones: [{ x: 20, y: 20, w: 260, h: 200, label: 'Internet' }, { x: 340, y: 300, w: 300, h: 200, label: 'DMZ · VLAN 50 · 172.16.50.0/24' }, { x: 660, y: 300, w: 220, h: 200, label: 'LAN · VLAN 10' }],
      nodes: [
        { id: 'TESTER', x: 150, y: 120, icon: 'laptop', label: 'Internet tester', sub: '203.0.113.50' }, { id: 'FW1', x: 450, y: 120, icon: 'fw', label: 'FW1', sub: 'Firewall' }, { id: 'SW1', x: 450, y: 225, icon: 'switch', label: 'SW1' },
        { id: 'WEB', x: 420, y: 400, icon: 'server', label: 'Web server', sub: '172.16.50.10' }, { id: 'MAIL', x: 560, y: 400, icon: 'server', label: 'Mail server', sub: '172.16.50.20' },
        { id: 'PC1', x: 770, y: 400, icon: 'pc', label: 'Staff PC', sub: '10.1.10.20' },
      ],
      links: [['TESTER', 'FW1', 'outside'], ['FW1', 'SW1', 'trunk'], ['SW1', 'WEB'], ['SW1', 'MAIL'], ['SW1', 'PC1']],
    },
    vlans: vlans([10, 50]),
    net: {
      hosts: {
        TESTER: { name: 'TESTER', ip: '203.0.113.50', mask: M24, gw: '203.0.113.1', dns: '', sw: null },
        WEB: { name: 'WEB01', ip: '172.16.50.10', mask: M24, gw: '172.16.50.1', sw: 'SW1', port: 'Gi0/1', svc: [22, 80, 443], noOpen: true },
        MAIL: { name: 'MAIL01', ip: '172.16.50.20', mask: M24, gw: '172.16.50.1', sw: 'SW1', port: 'Gi0/2', svc: [25, 587], noOpen: true },
        PC1: { name: 'STAFF-PC', ip: '10.1.10.20', mask: M24, gw: '10.1.10.1', sw: 'SW1', port: 'Gi0/5', svc: [3389], noOpen: true },
      },
      switches: { SW1: { ports: { 'Gi0/1': { dev: 'WEB', mode: 'access', vlan: 50, status: 'up' }, 'Gi0/2': { dev: 'MAIL', mode: 'access', vlan: 50, status: 'up' }, 'Gi0/5': { dev: 'PC1', mode: 'access', vlan: 10, status: 'up' }, 'Gi0/24': { dev: 'FW1', label: 'FW1 (uplink)', mode: 'trunk', allowed: 'all', status: 'up' } } } },
      routers: { FW1: { sw: 'SW1', port: 'Gi0/24', ifs: [
        { name: 'outside', vlan: null, direct: 'TESTER', ip: '203.0.113.1', mask: M24, up: true, aclIn: 'OUTSIDE_IN' },
        { name: 'dmz', vlan: 50, ip: '172.16.50.1', mask: M24, up: true }, { name: 'inside', vlan: 10, ip: '10.1.10.1', mask: M24, up: true }],
        acls: { OUTSIDE_IN: [
          { action: 'permit', proto: 'tcp', src: 'any', dst: 'host 172.16.50.10', port: '22' },
          { action: 'permit', proto: 'ip', src: 'any', dst: '10.1.10.0/24' },
          { action: 'deny', proto: 'ip', src: 'any', dst: 'any' },
        ] } } },
    },
    checks: [
      { t: 'HTTPS (TCP 443) from the internet reaches the web server', f: A => A.tcp('TESTER', '172.16.50.10', 443) },
      { t: 'SMTP (TCP 25) from the internet reaches the mail server', f: A => A.tcp('TESTER', '172.16.50.20', 25) },
      { t: 'SSH (TCP 22) to the web server is blocked from the internet', f: A => !A.tcp('TESTER', '172.16.50.10', 22), req: [0] },
      { t: 'Nothing from the internet reaches the LAN', f: A => !A.ping('TESTER', '10.1.10.20') && !A.tcp('TESTER', '10.1.10.20', 3389), req: [0, 1] },
    ],
    explain: '<p>Delete line 1 (SSH to the web server) and line 2 (everything to the LAN). Add <code>permit TCP any → host 172.16.50.10 port 443</code> and <code>permit TCP any → host 172.16.50.20 port 25</code>. New rules land at the bottom, below <code>deny ip any any</code>, where they never match: move them above the deny. Firewalls read rules top down and stop at the first match.</p>',
  },
  {
    id: 'sim-iface', type: 'sim', title: 'Bring a new VLAN online on the router', obj: '2-1', dom: 2, mins: 6, hostSettings: false,
    brief: '<p>A new Engineering VLAN 40 (10.1.40.0/24, gateway 10.1.40.1) went live this morning. Its PCs have correct settings and correct switch ports, but they cannot reach their gateway, the servers, or the internet.</p>',
    tasks: ['Find the problem on R1.', 'Fix it without breaking the Staff VLAN.'],
    diagram: {
      title: 'Main office network', w: 900, h: 520,
      zones: [{ x: 20, y: 300, w: 260, h: 200, label: 'Staff · VLAN 10' }, { x: 300, y: 300, w: 300, h: 200, label: 'Engineering · VLAN 40' }, { x: 620, y: 300, w: 260, h: 200, label: 'Servers · VLAN 30' }],
      nodes: [
        { id: 'NET', x: 450, y: 50, icon: 'cloud', label: 'Internet' }, { id: 'R1', x: 450, y: 140, icon: 'router', label: 'R1', sub: 'Router' }, { id: 'SW1', x: 450, y: 235, icon: 'switch', label: 'SW1' },
        { id: 'PC10', x: 150, y: 400, icon: 'pc', label: 'Staff PC', sub: '10.1.10.30' }, { id: 'ENG1', x: 380, y: 400, icon: 'pc', label: 'ENG-1', sub: '10.1.40.21' }, { id: 'ENG2', x: 520, y: 400, icon: 'pc', label: 'ENG-2', sub: '10.1.40.22' },
        { id: 'SRV1', x: 750, y: 400, icon: 'server', label: 'File server', sub: '10.1.30.10' },
      ],
      links: [['NET', 'R1'], ['R1', 'SW1', '802.1Q trunk'], ['SW1', 'PC10'], ['SW1', 'ENG1'], ['SW1', 'ENG2'], ['SW1', 'SRV1']],
    },
    vlans: vlans([10, 30, 40]),
    net: {
      hosts: {
        NET, PC10: host('STAFF-30', '10.1.10.30', '10.1.10.1', 'Gi0/1'), ENG1: host('ENG-1', '10.1.40.21', '10.1.40.1', 'Gi0/4'), ENG2: host('ENG-2', '10.1.40.22', '10.1.40.1', 'Gi0/5', { dns: '8.8.8.8' }),
        SRV1: host('FS01', '10.1.30.10', '10.1.30.1', 'Gi0/10', { noOpen: true, svc: [53, 445], dnsRecords: DNS }),
      },
      switches: { SW1: { ports: { 'Gi0/1': { dev: 'PC10', mode: 'access', vlan: 10, status: 'up' }, 'Gi0/4': { dev: 'ENG1', mode: 'access', vlan: 40, status: 'up' }, 'Gi0/5': { dev: 'ENG2', mode: 'access', vlan: 40, status: 'up' }, 'Gi0/10': { dev: 'SRV1', mode: 'access', vlan: 30, status: 'up' }, 'Gi0/24': { dev: 'R1', label: 'R1 (uplink)', mode: 'trunk', allowed: 'all', status: 'up' } } } },
      routers: { R1: { sw: 'SW1', port: 'Gi0/24', ifs: [
        { name: 'Gi0/0.10', vlan: 10, ip: '10.1.10.1', mask: M24, up: true }, { name: 'Gi0/0.30', vlan: 30, ip: '10.1.30.1', mask: M24, up: true },
        { name: 'Gi0/0.40', vlan: 40, ip: '10.1.41.1', mask: M24, up: false }, WAN], acls: {} } },
    },
    checks: [
      { t: 'ENG-1 reaches its gateway 10.1.40.1', f: A => A.ping('ENG1', '10.1.40.1') },
      { t: 'ENG-1 reaches the file server', f: A => A.ping('ENG1', '10.1.30.10') },
      { t: 'ENG-2 reaches the internet', f: A => A.ping('ENG2', '8.8.8.8') },
      { t: 'The Staff PC still reaches the file server', f: A => A.ping('PC10', '10.1.30.10'), req: [1] },
    ],
    explain: '<p>On R1\'s Interfaces tab, <b>Gi0/0.40</b> is shut down and has the wrong address, 10.1.41.1 instead of 10.1.40.1. Set the IP to 10.1.40.1 with mask 255.255.255.0, then Enable it. Fixing only one of the two still leaves the gateway unreachable.</p>',
  },
  {
    id: 'sim-quarantine', topic: 'fw', type: 'sim', title: 'Quarantine an infected PC', obj: '4-3', dom: 4, mins: 7, hostSettings: false,
    brief: '<p>PC-66 (<code>10.1.10.66</code>) is infected and keeps calling an attacker\'s server at <code>198.51.100.77</code> over HTTPS. The security team is collecting evidence from it with the response laptop, which is on the same VLAN.</p>',
    tasks: ['Use FW1\'s LAN_IN rules to stop PC-66 from sending anything through the firewall.', 'Keep web browsing and DNS lookups working for every other LAN PC, and keep everything else blocked.', 'Leave PC-66 on its switch port and VLAN so that the response laptop can still reach it.'],
    diagram: {
      title: 'Office network', w: 900, h: 520,
      zones: [{ x: 20, y: 300, w: 560, h: 200, label: 'LAN · VLAN 10 · 10.1.10.0/24' }, { x: 600, y: 300, w: 280, h: 200, label: 'Servers · VLAN 30' }],
      nodes: [
        { id: 'NET', x: 450, y: 50, icon: 'cloud', label: 'Internet' }, { id: 'FW1', x: 450, y: 140, icon: 'fw', label: 'FW1', sub: 'Firewall' }, { id: 'SW1', x: 450, y: 235, icon: 'switch', label: 'SW1' },
        { id: 'PC20', x: 120, y: 400, icon: 'pc', label: 'PC-20', sub: '10.1.10.20' }, { id: 'PC66', x: 300, y: 400, icon: 'pc', label: 'PC-66 (infected)', sub: '10.1.10.66' }, { id: 'IR', x: 480, y: 400, icon: 'laptop', label: 'Response laptop', sub: '10.1.10.90' },
        { id: 'DNS1', x: 740, y: 400, icon: 'server', label: 'DNS server', sub: '10.1.30.10' },
      ],
      links: [['NET', 'FW1'], ['FW1', 'SW1', '802.1Q trunk'], ['SW1', 'PC20'], ['SW1', 'PC66'], ['SW1', 'IR'], ['SW1', 'DNS1']],
    },
    vlans: vlans([10, 30]),
    net: {
      hosts: {
        NET, PC20: host('PC-20', '10.1.10.20', '10.1.10.1', 'Gi0/1'), PC66: host('PC-66', '10.1.10.66', '10.1.10.1', 'Gi0/2'), IR: host('IR-LAPTOP', '10.1.10.90', '10.1.10.1', 'Gi0/3'),
        DNS1: host('DNS01', '10.1.30.10', '10.1.30.1', 'Gi0/10', { noOpen: true, svc: [53, 445], dnsRecords: DNS }),
      },
      switches: { SW1: { ports: { 'Gi0/1': { dev: 'PC20', mode: 'access', vlan: 10, status: 'up' }, 'Gi0/2': { dev: 'PC66', mode: 'access', vlan: 10, status: 'up' }, 'Gi0/3': { dev: 'IR', mode: 'access', vlan: 10, status: 'up' }, 'Gi0/10': { dev: 'DNS1', mode: 'access', vlan: 30, status: 'up' }, 'Gi0/24': { dev: 'FW1', label: 'FW1 (uplink)', mode: 'trunk', allowed: 'all', status: 'up' } } } },
      routers: { FW1: { sw: 'SW1', port: 'Gi0/24', ifs: [
        { name: 'inside', vlan: 10, ip: '10.1.10.1', mask: M24, up: true, aclIn: 'LAN_IN' }, { name: 'servers', vlan: 30, ip: '10.1.30.1', mask: M24, up: true }, { ...WAN, name: 'outside' }],
        acls: { LAN_IN: [
          { action: 'permit', proto: 'tcp', src: '10.1.10.0/24', dst: 'any', port: '80' },
          { action: 'permit', proto: 'tcp', src: '10.1.10.0/24', dst: 'any', port: '443' },
          { action: 'permit', proto: 'udp', src: '10.1.10.0/24', dst: 'host 10.1.30.10', port: '53' },
          { action: 'deny', proto: 'ip', src: 'any', dst: 'any' },
        ] } } },
    },
    checks: [
      { t: 'PC-66 cannot reach the attacker or any website', f: A => ![80, 443].some(p => A.tcp('PC66', '198.51.100.77', p) || A.tcp('PC66', '93.184.215.14', p)) },
      { t: 'PC-66 cannot use the DNS server or anything else past the firewall', f: A => !A.dns('PC66', 'www.example.com') && !A.tcp('PC66', '10.1.30.10', 445) && !A.ping('PC66', '10.1.30.10'), req: [0] },
      { t: 'PC-20 still browses the web and resolves names', f: A => A.dns('PC20', 'www.example.com') && [80, 443].every(p => A.tcp('PC20', '93.184.215.14', p)), req: [0] },
      { t: 'All other LAN traffic is still blocked, and the response laptop still reaches PC-66', f: A => !A.tcp('PC20', '10.1.30.10', 445) && !A.ping('PC20', '8.8.8.8') && A.ping('IR', '10.1.10.66'), req: [0] },
    ],
    explain: '<p>On FW1\'s Access Control List tab, add <code>deny IP host 10.1.10.66 → any</code>. It lands at the bottom, so move it up to line 1. PC-66 is inside <code>10.1.10.0/24</code>: anywhere below the permits, its web and DNS traffic would match a permit first and never reach the deny. The three permits can stay in any order, because no packet matches two of them, and <code>deny ip any any</code> stays last. Test from PC-66 with <code>telnet 198.51.100.77 443</code>, and from PC-20 with <code>nslookup www.example.com</code>.</p><p>The response laptop still reaches PC-66 because traffic inside one VLAN goes through the switch and never reaches the firewall. For the same reason, this rule does not protect the other PCs on VLAN 10. In practice you would also move an infected PC to a quarantine VLAN.</p>',
  },
];

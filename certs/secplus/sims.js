// Network simulation PBQs of Security+, in the style of CompTIA's public sample (demosim.comptia.org).
// Engine: js/sim.js. Each check is one scored part. `req` makes a part count only after the named parts pass,
// so an untouched network scores nothing. `why` is shown for a part that is not met.
const M24 = '255.255.255.0';
const host = (name, ip, port, extra = {}) => ({ name, ip, mask: M24, gw: ip.replace(/\d+$/, '1'), dns: '10.1.30.10', sw: 'SW1', port, ...extra });
const VL = { 1: 'default', 10: 'Clinic', 20: 'Guest', 30: 'Servers', 50: 'Screened subnet', 70: 'Management', 80: 'VPN staff', 90: 'VPN contractors', 99: 'Parking' };
const vlans = (ids, names = {}) => ids.map(id => ({ id, name: names[id] || VL[id] }));
const on = (dev, vlan) => ({ dev, mode: 'access', vlan, status: 'up' });
const UP = { dev: 'FW1', label: 'FW1 (uplink)', mode: 'trunk', allowed: 'all', status: 'up' };
const rule = (action, proto, src, dst, port) => ({ action, proto, src, dst, port: port ? String(port) : 'any' });
const DENY = rule('deny', 'ip', 'any', 'any');
const WEB = 'www.example.com', WEBIP = '192.0.2.80';

export const SIMS = [
  {
    id: 'sp-backout', topic: 'rules', type: 'sim', title: 'Roll back an unapproved change', obj: '1-2', dom: 1, mins: 9, hostSettings: false,
    brief: `<p>Harrow Dental installed change CHG-118 last night. This morning the clinic can't open the file share, and guests can open the new imaging server.</p>
      <p><b>CHG-118, as approved:</b> add one rule. Clinic PCs may open the imaging server <code>10.1.30.25</code> on TCP 443. No other traffic may change.</p>
      <p><b>What was allowed before the change:</b></p><ul><li>Clinic PCs: file share (TCP 445) and DNS (UDP 53) on <code>10.1.30.10</code>, and HTTPS websites. Nothing else in the server VLAN.</li><li>Guests: the internet only.</li></ul><p><b>Instructions</b></p>`,
    tasks: ['Test from the clinic PC and the guest laptop with <code>telnet</code>, <code>ping</code>, and <code>nslookup</code>.', 'Correct the rules on FW1. Keep the approved change, and undo the rest.'],
    diagram: {
      title: 'Harrow Dental network', w: 900, h: 520,
      zones: [{ x: 20, y: 300, w: 200, h: 200, label: 'Clinic · VLAN 10' }, { x: 240, y: 300, w: 200, h: 200, label: 'Guest · VLAN 20' }, { x: 460, y: 300, w: 420, h: 200, label: 'Servers · VLAN 30' }],
      nodes: [
        { id: 'NET', x: 450, y: 50, icon: 'cloud', label: 'Internet' }, { id: 'FW1', x: 450, y: 140, icon: 'fw', label: 'FW1', sub: 'Firewall' }, { id: 'SW1', x: 450, y: 235, icon: 'switch', label: 'SW1' },
        { id: 'CLINIC', x: 120, y: 400, icon: 'pc', label: 'Clinic PC', sub: '10.1.10.21' }, { id: 'GUEST', x: 340, y: 400, icon: 'laptop', label: 'Guest laptop', sub: '10.1.20.50' },
        { id: 'FILES', x: 530, y: 400, icon: 'server', label: 'Files and DNS', sub: '10.1.30.10' }, { id: 'IMG', x: 670, y: 400, icon: 'server', label: 'Imaging', sub: '10.1.30.25' }, { id: 'BK', x: 800, y: 400, icon: 'server', label: 'Backup', sub: '10.1.30.40' },
      ],
      links: [['NET', 'FW1'], ['FW1', 'SW1', '802.1Q trunk'], ['SW1', 'CLINIC'], ['SW1', 'GUEST'], ['SW1', 'FILES'], ['SW1', 'IMG'], ['SW1', 'BK']],
    },
    vlans: vlans([10, 20, 30]),
    net: {
      hosts: {
        NET: { name: 'Internet', ip: '203.0.113.1', mask: '255.255.255.252', gw: '203.0.113.2', sw: null, internet: true, noOpen: true, svc: [53, 80, 443], dnsRecords: { [WEB]: WEBIP } },
        CLINIC: host('CLINIC-04', '10.1.10.21', 'Gi0/1'), GUEST: host('GUEST-LT', '10.1.20.50', 'Gi0/2', { dns: '198.51.100.53' }),
        FILES: host('FS01', '10.1.30.10', 'Gi0/5', { noOpen: true, svc: [53, 445, 3389], dnsRecords: { [WEB]: WEBIP, 'files.corp.local': '10.1.30.10', 'imaging.corp.local': '10.1.30.25' } }),
        IMG: host('IMG01', '10.1.30.25', 'Gi0/6', { noOpen: true, svc: [443, 3389] }), BK: host('BK01', '10.1.30.40', 'Gi0/7', { noOpen: true, svc: [443, 3389] }),
      },
      switches: { SW1: { ports: { 'Gi0/1': on('CLINIC', 10), 'Gi0/2': on('GUEST', 20), 'Gi0/5': on('FILES', 30), 'Gi0/6': on('IMG', 30), 'Gi0/7': on('BK', 30), 'Gi0/24': { ...UP } } } },
      routers: { FW1: { sw: 'SW1', port: 'Gi0/24', ifs: [
        { name: 'clinic', vlan: 10, ip: '10.1.10.1', mask: M24, up: true, aclIn: 'CLINIC_IN' }, { name: 'guest', vlan: 20, ip: '10.1.20.1', mask: M24, up: true, aclIn: 'GUEST_IN' },
        { name: 'servers', vlan: 30, ip: '10.1.30.1', mask: M24, up: true }, { name: 'outside', vlan: null, ip: '203.0.113.2', mask: '255.255.255.252', up: true, direct: 'NET', dflt: true }],
        acls: {
          CLINIC_IN: [rule('permit', 'tcp', '10.1.10.0/24', 'host 10.1.30.25', 443), rule('deny', 'ip', '10.1.10.0/24', '10.1.30.0/24'), rule('permit', 'tcp', '10.1.10.0/24', 'host 10.1.30.10', 445), rule('permit', 'udp', '10.1.10.0/24', 'host 10.1.30.10', 53), rule('permit', 'tcp', '10.1.10.0/24', 'any', 443)],
          GUEST_IN: [rule('permit', 'tcp', 'any', 'host 10.1.30.25', 443), rule('deny', 'ip', '10.1.20.0/24', '10.1.0.0/16'), rule('permit', 'ip', '10.1.20.0/24', 'any')],
        } } },
    },
    checks: [
      { t: 'The clinic PC opens the file share (TCP 445)', f: A => A.tcp('CLINIC', '10.1.30.10', 445), why: 'A deny for the whole server VLAN stands above the permit for the file share.' },
      { t: 'The clinic PC resolves names again (UDP 53)', f: A => A.dns('CLINIC', WEB), why: 'The same deny is reached before the permit for DNS.' },
      { t: 'The approved change still works, and the clinic still opens HTTPS websites', f: A => A.tcp('CLINIC', '10.1.30.25', 443) && A.tcp('CLINIC', WEBIP, 443), req: [0], why: 'The board approved imaging on TCP 443. Undo only what was not approved.' },
      { t: "Guests can't reach any server, and still open websites", f: A => !['10.1.30.10', '10.1.30.25', '10.1.30.40'].some(ip => A.ping('GUEST', ip) || [443, 445, 3389].some(p => A.tcp('GUEST', ip, p))) && A.tcp('GUEST', WEBIP, 443) && A.dns('GUEST', WEB), why: 'Guests may use the internet only. Nobody asked for the first rule of GUEST_IN.' },
      { t: 'The clinic PC reaches nothing else in the server VLAN, such as the backup server', f: A => !['10.1.30.10', '10.1.30.25', '10.1.30.40'].some(ip => A.ping('CLINIC', ip) || A.tcp('CLINIC', ip, 3389)) && !A.tcp('CLINIC', '10.1.30.40', 443), req: [0], why: 'Without the deny, the rule for HTTPS to any address also opens the backup server.' },
    ],
    explain: `<p>On the clinic PC, <code>telnet 10.1.30.10 445</code> and <code>nslookup www.example.com</code> fail, but <code>telnet 10.1.30.25 443</code> works. On FW1, CLINIC_IN has the deny for the server VLAN on line 2. The first match wins, so the permits below it for the file share and DNS are never reached.</p>
      <p>Move line 2 down until it stands below the DNS rule. Do not delete it: the last line permits TCP 443 to any address, and that would include the backup server.</p>
      <p>In GUEST_IN, remove line 1. It lets guests open the imaging server, and CHG-118 does not mention guests.</p>`,
  },
  {
    id: 'sp-zones', topic: 'rules', type: 'sim', title: 'Set firewall rules for three zones', obj: '3-2a', dom: 3, mins: 10, hostSettings: false,
    brief: `<p>A review of Tamsin Outdoor's firewall found that a break-in at the web server would open the whole company. The web server stands in the screened subnet, also called DMZ. The firewall must allow only this:</p>
      <ul><li>Internet to the web server: HTTPS (TCP 443).</li><li>Web server to the database: SQL Server (TCP 1433).</li><li>Admin PC to the web server: SSH (TCP 22).</li><li>All office PCs to the web server: HTTPS, and to the file server: file share (TCP 445).</li></ul><p>Everything else between zones must be blocked.</p><p><b>Instructions</b></p>`,
    tasks: ['Test from the internet tester, the web server, and the office PCs.', 'Correct the three rule lists on FW1: OUTSIDE_IN, DMZ_IN, and LAN_IN.'],
    diagram: {
      title: 'Tamsin Outdoor: three zones and the internet', w: 900, h: 520,
      zones: [{ x: 20, y: 20, w: 260, h: 200, label: 'Internet' }, { x: 20, y: 300, w: 180, h: 200, label: 'DMZ · VLAN 50' }, { x: 220, y: 300, w: 380, h: 200, label: 'Office · VLAN 10' }, { x: 620, y: 300, w: 260, h: 200, label: 'Servers · VLAN 30' }],
      nodes: [
        { id: 'TESTER', x: 150, y: 120, icon: 'laptop', label: 'Internet tester', sub: '203.0.113.50' }, { id: 'FW1', x: 450, y: 120, icon: 'fw', label: 'FW1', sub: 'Firewall' }, { id: 'SW1', x: 450, y: 225, icon: 'switch', label: 'SW1' },
        { id: 'WEB', x: 110, y: 400, icon: 'server', label: 'Web server', sub: '172.16.50.10' },
        { id: 'ADMIN', x: 280, y: 400, icon: 'pc', label: 'Admin PC', sub: '10.1.10.5' }, { id: 'USER1', x: 410, y: 400, icon: 'pc', label: 'User PC 1', sub: '10.1.10.20' }, { id: 'USER2', x: 540, y: 400, icon: 'pc', label: 'User PC 2', sub: '10.1.10.30' },
        { id: 'DB', x: 690, y: 400, icon: 'server', label: 'Database', sub: '10.1.30.15' }, { id: 'FILES', x: 810, y: 400, icon: 'server', label: 'File server', sub: '10.1.30.20' },
      ],
      links: [['TESTER', 'FW1', 'outside'], ['FW1', 'SW1', 'trunk'], ['SW1', 'WEB'], ['SW1', 'ADMIN'], ['SW1', 'USER1'], ['SW1', 'USER2'], ['SW1', 'DB'], ['SW1', 'FILES']],
    },
    vlans: vlans([10, 30, 50], { 10: 'Office' }),
    net: {
      hosts: {
        TESTER: { name: 'TESTER', ip: '203.0.113.50', mask: M24, gw: '203.0.113.1', dns: '', sw: null },
        WEB: host('WEB01', '172.16.50.10', 'Gi0/1', { svc: [22, 443, 3389] }),
        ADMIN: host('ADMIN-01', '10.1.10.5', 'Gi0/2', { svc: [445, 3389] }), USER1: host('SALES-07', '10.1.10.20', 'Gi0/3', { svc: [445, 3389] }), USER2: host('SALES-08', '10.1.10.30', 'Gi0/4', { svc: [445, 3389] }),
        DB: host('SQL01', '10.1.30.15', 'Gi0/5', { noOpen: true, svc: [445, 1433, 3389] }), FILES: host('FS01', '10.1.30.20', 'Gi0/6', { noOpen: true, svc: [445, 3389] }),
      },
      switches: { SW1: { ports: { 'Gi0/1': on('WEB', 50), 'Gi0/2': on('ADMIN', 10), 'Gi0/3': on('USER1', 10), 'Gi0/4': on('USER2', 10), 'Gi0/5': on('DB', 30), 'Gi0/6': on('FILES', 30), 'Gi0/24': { ...UP } } } },
      routers: { FW1: { sw: 'SW1', port: 'Gi0/24', ifs: [
        { name: 'outside', vlan: null, direct: 'TESTER', ip: '203.0.113.1', mask: M24, up: true, aclIn: 'OUTSIDE_IN' }, { name: 'dmz', vlan: 50, ip: '172.16.50.1', mask: M24, up: true, aclIn: 'DMZ_IN' },
        { name: 'office', vlan: 10, ip: '10.1.10.1', mask: M24, up: true, aclIn: 'LAN_IN' }, { name: 'servers', vlan: 30, ip: '10.1.30.1', mask: M24, up: true }],
        acls: {
          OUTSIDE_IN: [rule('permit', 'ip', 'any', 'host 172.16.50.10'), { ...DENY }],
          DMZ_IN: [rule('permit', 'ip', '172.16.50.0/24', '10.1.0.0/16'), { ...DENY }],
          LAN_IN: [rule('permit', 'tcp', '10.1.10.0/24', 'host 172.16.50.10', 22), rule('permit', 'tcp', '10.1.10.0/24', 'host 172.16.50.10', 443), rule('permit', 'tcp', '10.1.10.0/24', 'host 10.1.30.20', 445), { ...DENY }],
        } } },
    },
    checks: [
      { t: "The internet can't use SSH or anything else except HTTPS", f: A => ![22, 3389].some(p => A.tcp('TESTER', '172.16.50.10', p)) && !A.ping('TESTER', '172.16.50.10') && !A.ping('TESTER', '10.1.10.20') && !A.ping('TESTER', '10.1.30.15'), why: 'OUTSIDE_IN permits every protocol to the web server.' },
      { t: 'The internet opens the web server on TCP 443', f: A => A.tcp('TESTER', '172.16.50.10', 443), req: [0], why: 'The shop must stay open. The permit has to stand above the deny.' },
      { t: "The web server can't reach the file server or any office PC", f: A => !['10.1.30.20', '10.1.10.5', '10.1.10.20', '10.1.10.30'].some(ip => A.ping('WEB', ip) || [445, 3389].some(p => A.tcp('WEB', ip, p))), why: 'Someone who takes over the web server could move on from there. DMZ_IN permits all of 10.1.0.0/16.' },
      { t: 'The web server reaches the database on TCP 1433, and on no other port', f: A => A.tcp('WEB', '10.1.30.15', 1433) && ![445, 3389].some(p => A.tcp('WEB', '10.1.30.15', p)) && !A.ping('WEB', '10.1.30.15'), req: [2], why: 'The shop needs its database, but only one port of it.' },
      { t: "The admin PC opens SSH on the web server, and the user PCs can't", f: A => A.tcp('ADMIN', '172.16.50.10', 22) && !A.tcp('USER1', '172.16.50.10', 22) && !A.tcp('USER2', '172.16.50.10', 22), why: 'The source of the SSH rule must be the one admin PC, not the whole office network.' },
      { t: 'Office PCs still open the shop and the file share, and nothing more', f: A => ['ADMIN', 'USER1', 'USER2'].every(h => A.tcp(h, '172.16.50.10', 443) && A.tcp(h, '10.1.30.20', 445) && !A.tcp(h, '10.1.30.15', 1433) && !A.tcp(h, '10.1.30.20', 3389) && !A.tcp(h, '172.16.50.10', 3389)), req: [4], why: 'Only the SSH rule of LAN_IN was too wide. The other two rules were right.' },
    ],
    explain: `<p>Each rule list guards traffic that enters the firewall from one zone. Replace each rule that is too wide with a narrow one. New rules land at the bottom, below the deny, so move them up.</p>
      <ol><li><b>OUTSIDE_IN:</b> remove <code>permit IP any → host 172.16.50.10</code>. Add <code>permit TCP any → 172.16.50.10 port 443</code> and move it above the deny.</li>
      <li><b>DMZ_IN:</b> remove <code>permit IP 172.16.50.0/24 → 10.1.0.0/16</code>. Add <code>permit TCP 172.16.50.10 → 10.1.30.15 port 1433</code> and move it up.</li>
      <li><b>LAN_IN:</b> remove the SSH rule for <code>10.1.10.0/24</code>. Add <code>permit TCP 10.1.10.5 → 172.16.50.10 port 22</code> and move it up.</li></ol>
      <p>Answers to a permitted connection pass by themselves, because the firewall is stateful. So the web server needs no rule to answer the internet. A deny for one user PC is not enough, because every other user PC would still open SSH.</p>`,
  },
  {
    id: 'sp-remote', topic: 'rules', type: 'sim', title: "Limit a contractor's VPN access", obj: '3-2b', dom: 3, mins: 9, hostSettings: false,
    brief: `<p>Oakline Foods gives a contractor remote access through a virtual private network (VPN). The access is too wide. These are the rules of the company:</p>
      <ul><li>Contractors open remote desktop (TCP 3389) on the jump server, and nothing else.</li><li>Staff on the VPN open the file share (TCP 445), and nothing else.</li><li>The jump server opens SSH (TCP 22) on the app server.</li><li>A line that is not used is shut down and stays in the parking VLAN 99.</li></ul>
      <p>The support line of a former supplier is still connected to SW1, and nobody uses it. Each VPN group has its own VLAN in the diagram.</p><p><b>Instructions</b></p>`,
    tasks: ['Test from the contractor, the staff laptop, and the jump server.', 'Correct the rules on FW1.', 'Close the old support line on SW1.'],
    diagram: {
      title: 'Oakline Foods: remote access', w: 900, h: 520,
      zones: [{ x: 20, y: 300, w: 200, h: 200, label: 'VPN contractors · VLAN 90' }, { x: 240, y: 300, w: 200, h: 200, label: 'VPN staff · VLAN 80' }, { x: 460, y: 300, w: 180, h: 200, label: 'Management · VLAN 70' }, { x: 660, y: 300, w: 220, h: 200, label: 'Servers · VLAN 30' }],
      nodes: [
        { id: 'FW1', x: 450, y: 60, icon: 'fw', label: 'FW1', sub: 'Firewall and VPN' }, { id: 'SW1', x: 450, y: 200, icon: 'switch', label: 'SW1' },
        { id: 'CONTR', x: 120, y: 400, icon: 'laptop', label: 'Contractor', sub: '10.1.90.20' }, { id: 'STAFF', x: 340, y: 400, icon: 'laptop', label: 'Staff laptop', sub: '10.1.80.20' },
        { id: 'JUMP', x: 550, y: 400, icon: 'server', label: 'Jump server', sub: '10.1.70.10' },
        { id: 'FILES', x: 720, y: 400, icon: 'server', label: 'File server', sub: '10.1.30.10' }, { id: 'APP', x: 820, y: 400, icon: 'server', label: 'App server', sub: '10.1.30.20' },
      ],
      links: [['FW1', 'SW1', '802.1Q trunk'], ['SW1', 'CONTR'], ['SW1', 'STAFF'], ['SW1', 'JUMP'], ['SW1', 'FILES'], ['SW1', 'APP']],
    },
    vlans: vlans([1, 30, 70, 80, 90, 99]),
    portsNote: 'Changes apply immediately. Trunk ports list allowed VLANs separated by commas.',
    net: {
      hosts: {
        CONTR: host('CONTRACTOR-LT', '10.1.90.20', 'Gi0/1'), STAFF: host('STAFF-LT', '10.1.80.20', 'Gi0/2', { svc: [445, 3389] }), JUMP: host('JUMP01', '10.1.70.10', 'Gi0/3', { svc: [22, 445, 3389] }),
        FILES: host('FS01', '10.1.30.10', 'Gi0/4', { noOpen: true, svc: [445, 3389] }), APP: host('APP01', '10.1.30.20', 'Gi0/5', { noOpen: true, svc: [22, 443, 445] }),
      },
      switches: { SW1: { ports: { 'Gi0/1': on('CONTR', 90), 'Gi0/2': on('STAFF', 80), 'Gi0/3': on('JUMP', 70), 'Gi0/4': on('FILES', 30), 'Gi0/5': on('APP', 30), 'Gi0/9': { label: 'Old support line', mode: 'access', vlan: 1, status: 'up' }, 'Gi0/24': { ...UP } } } },
      routers: { FW1: { sw: 'SW1', port: 'Gi0/24', ifs: [
        { name: 'vpn-contr', vlan: 90, ip: '10.1.90.1', mask: M24, up: true, aclIn: 'CONTRACTOR_IN' }, { name: 'vpn-staff', vlan: 80, ip: '10.1.80.1', mask: M24, up: true, aclIn: 'STAFFVPN_IN' },
        { name: 'mgmt', vlan: 70, ip: '10.1.70.1', mask: M24, up: true, aclIn: 'MGMT_IN' }, { name: 'servers', vlan: 30, ip: '10.1.30.1', mask: M24, up: true }],
        acls: {
          CONTRACTOR_IN: [rule('permit', 'ip', '10.1.90.0/24', '10.1.0.0/16'), { ...DENY }],
          STAFFVPN_IN: [rule('permit', 'tcp', '10.1.80.0/24', 'host 10.1.70.10', 3389), rule('permit', 'tcp', '10.1.80.0/24', 'host 10.1.30.10', 445), { ...DENY }],
          MGMT_IN: [rule('permit', 'tcp', 'host 10.1.70.10', 'host 10.1.30.20', 22), { ...DENY }],
        } } },
    },
    checks: [
      { t: "The contractor can't reach the file server, the app server, or staff laptops", f: A => !['10.1.30.10', '10.1.30.20', '10.1.80.20'].some(ip => A.ping('CONTR', ip) || [22, 443, 445, 3389].some(p => A.tcp('CONTR', ip, p))), why: 'CONTRACTOR_IN permits all of 10.1.0.0/16.' },
      { t: 'The contractor opens remote desktop on the jump server, and no other port', f: A => A.tcp('CONTR', '10.1.70.10', 3389) && ![22, 445].some(p => A.tcp('CONTR', '10.1.70.10', p)) && !A.ping('CONTR', '10.1.70.10'), req: [0], why: 'The job needs one port on one server. The permit has to stand above the deny.' },
      { t: "Staff on the VPN can't reach the jump server", f: A => !A.tcp('STAFF', '10.1.70.10', 3389) && !A.ping('STAFF', '10.1.70.10') && !A.tcp('STAFF', '10.1.70.10', 445), why: 'STAFFVPN_IN still permits remote desktop to the jump server.' },
      { t: 'Staff on the VPN open the file share, and nothing else', f: A => A.tcp('STAFF', '10.1.30.10', 445) && !A.tcp('STAFF', '10.1.30.10', 3389) && ![22, 443, 445].some(p => A.tcp('STAFF', '10.1.30.20', p)), req: [2], why: 'Remove only the rule for the jump server. The file share rule was right.' },
      { t: 'The jump server still opens SSH on the app server, and nothing else', f: A => A.tcp('JUMP', '10.1.30.20', 22) && !A.tcp('JUMP', '10.1.30.20', 443) && !A.tcp('JUMP', '10.1.30.10', 445), req: [0], why: 'MGMT_IN was right and needs no change.' },
      { t: 'Port Gi0/9 is shut down in the parking VLAN, and no other port is', f: A => { const P = A.N.switches.SW1.ports, p = P['Gi0/9']; return p.status === 'shutdown' && p.mode === 'access' && +p.vlan === 99 && Object.entries(P).every(([k, x]) => k === 'Gi0/9' || x.status === 'up'); }, why: 'Both parts of the rule count: shut down, and in VLAN 99. A port that someone turns on again by mistake then leads nowhere.' },
    ],
    explain: `<ol><li><b>CONTRACTOR_IN:</b> remove <code>permit IP 10.1.90.0/24 → 10.1.0.0/16</code>. Add <code>permit TCP 10.1.90.0/24 → 10.1.70.10 port 3389</code>. It lands below the deny, so move it up.</li>
      <li><b>STAFFVPN_IN:</b> remove line 1, the permit to the jump server on port 3389. Keep the file share.</li><li><b>MGMT_IN:</b> leave it. It already allows only SSH from the jump server to the app server.</li>
      <li><b>SW1, port Gi0/9:</b> set the VLAN to 99 and shut the port down.</li></ol>
      <p>The contractor now reaches the app server only through the jump server, where every session can be recorded. That is least privilege: one path, one port.</p>`,
  },
];

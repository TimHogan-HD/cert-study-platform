// Jobs a network technician gets, with the command for each system. The search on the Terminal lab page finds them by
// what a reader wants to do. Each: [the job, other words people use for it, the lines, a note]. Every line starts with
// where it runs (the letters of commands.js) and uses the names and addresses of the practice network. check.js runs
// each line in the practice consoles, and asks the search for some of the jobs (TESTS).
import { match } from './commands.js';

const sw = (...l) => ['enable', 'configure terminal', ...l, 'end'].map(x => `s> ${x}`).join('\n');
const rt = (...l) => ['enable', 'configure terminal', ...l, 'end'].map(x => `r> ${x}`).join('\n');

export const JOBS = [
  // Start here
  ['Find out why a computer is offline', 'no internet cannot get on the internet offline not working network down broken troubleshoot where to start user says nothing loads', 'w> ipconfig /all\nw> ping 10.10.20.1\nw> ping 8.8.8.8\nw> nslookup intranet.corp.example.com', 'In this order: own address, gateway, internet, names. The first one that fails shows where to look.'],
  ['Test whether a server or host answers', 'ping reachable is it up down alive online reach connectivity server responds cannot reach', 'w> ping 10.10.10.10\np> Test-Connection 10.10.10.10\nl> ping -c 4 10.10.10.10\nr> ping 10.10.10.10', 'No reply is not proof. Many firewalls block ping.'],

  // This device
  ['See my IP address', 'what is my ip address own computer pc settings mask configuration address info', 'w> ipconfig\np> Get-NetIPAddress\nl> ip addr\nr> show ip interface brief'],
  ['See all network settings of a computer', 'full details everything dns dhcp server lease mac configuration all info', 'w> ipconfig /all\np> Get-NetIPConfiguration -Detailed\nl> ip addr\nl> resolvectl status', 'Linux has no single command for all of it.'],
  ['Find my default gateway', 'what router is my way out gateway address next hop internet door', 'w> ipconfig\np> Get-NetIPConfiguration\nl> ip route', 'On Linux, it is the address after "default via".'],
  ['Find my MAC address', 'physical hardware address network card ethernet address own', 'w> getmac\nw> ipconfig /all\np> Get-NetAdapter\nl> ip link'],
  ['See my DNS server settings', 'what dns server configured name server nameserver settings', 'w> ipconfig /all\np> Get-DnsClientServerAddress\nl> resolvectl status'],
  ['See whether my address came from DHCP', 'dynamic static fixed lease automatic dhcp server which gave address', 'w> ipconfig /all\np> Get-NetIPInterface', 'Look for "DHCP Enabled" and "DHCP Server".'],
  ['Check link speed and duplex of a computer', 'how fast network card gigabit 100 mbps nic negotiated speed half full mismatch', 'p> Get-NetAdapter\nl> ethtool ens18'],
  ['See the name of a computer', 'hostname computer name what is this machine called', 'w> hostname\nl> hostname'],
  ['See the software version and uptime of a device', 'how long running since restart ios version model firmware os windows version', 'r> show version\ns> show version\nw> systeminfo\nl> uname -a'],

  // Reach
  ['Keep pinging until I stop it', 'continuous endless forever nonstop constantly ping loop intermittent drops', 'w> ping -t 10.10.20.1\nl> ping 10.10.20.1', 'Press Ctrl+C to stop.'],
  ['Test whether a port is open', 'tcp port reachable 443 3389 service listening remote firewall blocked check connection telnet', 'p> Test-NetConnection web1 -Port 443\nw> telnet web1 443\nl> nc -zv web1 443', 'A ping only tests the host. This tests the service.'],
  ['Test whether a website works', 'web page site https http load browser url not loading server response', 'w> curl -I https://intranet\np> Invoke-WebRequest https://intranet\nl> curl -I https://intranet'],
  ['Test whether Remote Desktop is reachable', 'rdp 3389 remote desktop cannot connect', 'p> Test-NetConnection srv1 -Port 3389'],
  ['See the routers on the way to a host', 'trace route path hops where does it stop fail slow journey through which routers', 'w> tracert 8.8.8.8\np> Test-NetConnection 8.8.8.8 -TraceRoute\nl> traceroute -n 8.8.8.8\nr> traceroute 8.8.8.8', 'A line of * means that this router did not answer.'],
  ['Find where packets get lost', 'packet loss lossy which hop drops unreliable bad connection slow path latency delay jitter', 'w> pathping 8.8.8.8\nl> ping -c 10 8.8.8.8', 'On Linux, mtr shows loss per router, when it is installed.'],
  ['Find the largest packet size that fits', 'mtu fragmentation path mtu jumbo frames size', 'l> tracepath 8.8.8.8'],

  // DNS
  ['Look up the address of a name', 'dns resolve name to ip lookup domain hostname query what ip has does name work', 'w> nslookup intranet.corp.example.com\np> Resolve-DnsName intranet.corp.example.com\nl> dig intranet.corp.example.com'],
  ['Look up the name of an address', 'reverse lookup dns ptr record ip to name who is this ip backwards', 'w> nslookup 10.10.10.20\np> Resolve-DnsName 10.10.10.20\nl> dig -x 10.10.10.20'],
  ['Find the mail server of a domain', 'mx record email mail exchanger dns', 'w> nslookup -type=mx corp.example.com\np> Resolve-DnsName corp.example.com -Type MX\nl> dig corp.example.com MX'],
  ['Ask a specific DNS server', 'other different dns server compare answer query against 8.8.8.8', 'w> nslookup intranet.corp.example.com 10.10.10.10\np> Resolve-DnsName intranet.corp.example.com -Server 10.10.10.10\nl> dig @10.10.10.10 intranet.corp.example.com', 'If one server is right and the other wrong, the server is the problem and not the PC.'],
  ['Clear the DNS cache', 'flush forget old dns wrong address still goes to old server site moved changed', 'w> ipconfig /flushdns\np> Clear-DnsClientCache'],
  ['See the cached DNS answers', 'dns cache show remembered stored names', 'w> ipconfig /displaydns\np> Get-DnsClientCache'],
  ['See the hosts file', 'local names file override etc hosts entries', 'w> type C:\\Windows\\System32\\drivers\\etc\\hosts\nl> cat /etc/hosts', 'It wins over DNS, so a wrong line here affects one PC.'],
  ['Change the DNS server of a computer', 'set configure dns settings wrong dns name server pc', 'p> Set-DnsClientServerAddress -InterfaceAlias Ethernet -ServerAddresses 10.10.10.10\nw> netsh interface ip set dns "Ethernet" static 10.10.10.10'],

  // Address
  ['Get a new address from DHCP', 'renew release lease 169.254 apipa no address dhcp fix ip refresh', 'w> ipconfig /release\nw> ipconfig /renew', 'Still 169.254.x.x? Then no DHCP server answered. Check the VLAN and the relay.'],
  ['Give a computer a fixed address', 'static ip manual assign set address mask gateway windows linux', 'p> New-NetIPAddress -InterfaceAlias Ethernet -IPAddress 10.10.20.60 -PrefixLength 24 -DefaultGateway 10.10.20.1\nw> netsh interface ip set address "Ethernet" static 10.10.20.60 255.255.255.0 10.10.20.1\nl> sudo ip addr del 10.10.20.50/24 dev ens18\nl> sudo ip addr add 10.10.20.60/24 dev ens18\nl> sudo ip route add default via 10.10.20.1', 'On Linux, this lasts until a restart. The lasting setting is in a file.'],
  ['Go back from a fixed address to DHCP', 'automatic address turn on dhcp obtain remove static', 'p> Set-NetIPInterface -InterfaceAlias Ethernet -Dhcp Enabled\nw> netsh interface ip set address "Ethernet" dhcp'],
  ['Change the default gateway on Linux', 'wrong gateway fix set route default via cannot leave subnet', 'l> sudo ip route replace default via 10.10.20.1'],
  ['Restart a network adapter', 'reset nic disable enable network card bounce turn off on again', 'p> Restart-NetAdapter -Name Ethernet\nl> sudo ip link set ens18 down\nl> sudo ip link set ens18 up'],

  // Local network
  ['Find the MAC address behind an IP address', 'arp table neighbor neighbour who has ip mapping duplicate ip conflict', 'w> arp -a\np> Get-NetNeighbor\nl> ip neigh\nr> show arp', 'Ping the address first, so that it is in the table.'],
  ['Find the switch port of a device', 'where is this pc plugged in which port mac address locate computer find jack cable', 'r> show arp\ns> show mac address-table', 'The router turns the IP address into a MAC address. The switch turns the MAC address into a port.'],
  ['Clear the ARP table', 'flush arp cache delete old entries stale neighbor', 'w> arp -d *\nr> enable\nr> clear arp-cache'],
  ['Find all hosts on a network', 'scan discover devices what is on the network subnet sweep inventory live unknown', 'l> nmap -sn 10.10.20.0/24', 'Scan only networks that you may scan.'],
  ['Scan a host for open ports', 'nmap port scan services running remote which ports open security', 'l> nmap -p 22,80,443,3389 web1', 'Scan only hosts that you may scan.'],
  ['See what is on the other end of a cable', 'neighbor connected device cdp lldp which switch uplink discover topology', 's> show cdp neighbors\ns> show lldp neighbors', 'CDP is from Cisco. LLDP is the open standard.'],

  // Routes
  ['See the routing table', 'routes where are packets sent show next hop network path', 'w> route print\np> Get-NetRoute\nl> ip route\nr> show ip route'],
  ['See which way a packet will go', 'which route used chosen path for one address interface', 'l> ip route get 8.8.8.8\nr> show ip route'],
  ['Add a static route on a router', 'create route manually next hop network unreachable configure', rt('ip route 192.168.50.0 255.255.255.0 203.0.113.1'), 'Network, mask, then the next router.'],
  ['Set the default route on a router', 'gateway of last resort internet route 0.0.0.0 isp', rt('ip route 0.0.0.0 0.0.0.0 203.0.113.1'), 'It is used when no other route fits.'],
  ['Remove a static route', 'delete wrong route no ip route', rt('no ip route 0.0.0.0 0.0.0.0 203.0.113.1'), 'Put no in front of the line that made it. Here it takes the internet away. Reset network brings it back.'],

  // Connections
  ['See which ports are open on a computer', 'listening ports services waiting local server open port list', 'w> netstat -ano\np> Get-NetTCPConnection -State Listen\nl> sudo ss -tulpn'],
  ['See which program uses a port', 'process id pid owner application what is using port 443 occupied in use', 'w> netstat -ano\np> Get-Process\nl> sudo ss -tulpn', 'On Windows, match the PID (process ID) of the two lists.'],
  ['See the current connections of a computer', 'established sessions active who is connected talking to remote suspicious traffic', 'w> netstat -ano\np> Get-NetTCPConnection\nl> ss -tan'],
  ['Capture packets', 'sniff traffic wireshark tcpdump record see what is on the wire analyze analyse trace', 'l> sudo tcpdump -i ens18 -c 10', 'Add -w and a file name to open it in Wireshark later.'],
  ['Capture only DNS packets', 'filter port 53 queries', 'l> sudo tcpdump -i ens18 -c 6 port 53'],
  ['Check the Windows firewall', 'firewall on off status profile blocking enabled', 'p> Get-NetFirewallProfile'],

  // Switch ports
  ['See which switch ports are up', 'port status connected notconnect down link list overview err-disabled', 's> show interfaces status'],
  ['See which interfaces are up on a router', 'interface status down administratively down line protocol overview', 'r> show ip interface brief'],
  ['Check a port for errors', 'crc runts giants drops collisions counters bad cable slow port duplex mismatch input errors', 's> show interfaces gi1/0/7', 'Rising CRC errors point to a bad cable. Late collisions point to a duplex mismatch.'],
  ['Turn a port on', 'enable interface no shutdown bring up administratively down activate', sw('interface gi1/0/7', 'no shutdown')],
  ['Turn a port off', 'disable interface shutdown unused ports shut down deactivate secure', sw('interface gi1/0/6', 'shutdown'), 'Turn off every port that nobody uses.'],
  ['Turn off many ports at once', 'range several unused ports disable shutdown bulk multiple', sw('interface range gi1/0/3 - 6', 'shutdown')],
  ['Bring back an err-disabled port', 'errdisable err disabled recover reset port security violation bpduguard blocked port not working', sw('interface gi1/0/7', 'shutdown', 'no shutdown'), 'Remove the cause first, or the port goes down again.'],
  ['Limit a port to known devices', 'port security mac address limit sticky unauthorized device stop plug in block', sw('interface gi1/0/7', 'switchport mode access', 'switchport port-security')],
  ['See PoE power on the switch', 'power over ethernet phone camera access point no power watts budget left', 's> show power inline'],
  ['Write a note on a port', 'label description name interface document', sw('interface gi1/0/7', 'description ACCT-07 desk')],

  // VLANs
  ['See the VLANs and their ports', 'list vlan which vlan is a port in membership show wrong vlan', 's> show vlan brief', 'Trunks do not appear here.'],
  ['Create a VLAN', 'make new vlan add name', sw('vlan 40', 'name PHONES')],
  ['Put a port in a VLAN', 'assign move change access port wrong vlan desk pc', sw('interface gi1/0/7', 'switchport mode access', 'switchport access vlan 20')],
  ['Make a port a trunk', 'trunk between switches carry several vlans tagged 802.1q uplink router', sw('interface gi1/0/24', 'switchport mode trunk')],
  ['See what a trunk carries', 'allowed vlans native vlan trunks list check tagged', 's> show interfaces trunk'],
  ['Add a VLAN to a trunk', 'allow vlan on trunk missing not allowed vlan does not pass across switches', sw('interface gi1/0/24', 'switchport trunk allowed vlan add 10'), 'Do not leave out add. Without it, this VLAN replaces the whole list.'],
  ['Change the native VLAN', 'untagged vlan mismatch native trunk vlan hopping', sw('interface gi1/0/24', 'switchport trunk native vlan 99'), 'Both ends of the trunk must match.'],
  ['Set up a port for a desk phone', 'voice vlan voip ip phone and pc same port', sw('interface gi1/0/7', 'switchport access vlan 20', 'switchport voice vlan 40')],
  ['Let a router route between VLANs', 'inter-vlan routing router on a stick subinterface encapsulation dot1q gateway vlans talk to each other', rt('interface gi0/0.30', 'encapsulation dot1Q 30', 'ip address 10.10.30.1 255.255.255.0'), 'One subinterface for each VLAN. The switch port must be a trunk.'],

  // Spanning tree
  ['Find the root bridge', 'spanning tree stp root switch which switch is root priority blocked port role', 's> show spanning-tree vlan 20'],
  ['Look for a network loop', 'broadcast storm loop everything slow mac flapping spanning tree blinking', 's> show spanning-tree\ns> show mac address-table\ns> enable\ns> show logging', 'One MAC address that jumps between ports is the sign.'],
  ['Protect a desk port from loops', 'bpdu guard portfast user plugs in switch edge port rogue switch', sw('interface gi1/0/7', 'spanning-tree portfast', 'spanning-tree bpduguard enable')],

  // Router services
  ['Set the IP address of an interface', 'configure router interface address mask assign', rt('interface gi0/0.20', 'ip address 10.10.20.1 255.255.255.0')],
  ['Pass DHCP requests to a server in another network', 'dhcp relay helper address clients get no address 169.254 broadcast router forward', rt('interface gi0/0.20', 'ip helper-address 10.10.10.10'), 'It goes on the interface that faces the clients.'],
  ['See NAT translations', 'pat address translation private public inside global local overload', 'r> show ip nat translations'],
  ['Set the time server of a device', 'ntp clock wrong time sync logs timestamps', rt('ntp server 10.10.10.10')],
  ['Send logs to a server', 'syslog central logging collector siem messages', rt('logging host 10.10.10.30')],
  ['Read the log of a device', 'syslog messages events history what happened show errors', 's> enable\ns> show logging'],

  // Security
  ['Allow only SSH for remote access', 'ssh telnet off secure remote management login vty lines encrypted', rt('ip domain name corp.example.com', 'ip ssh version 2', 'username admin secret <password>', 'line vty 0 4', 'login local', 'transport input ssh'), 'A real device also needs keys: crypto key generate rsa.'],
  ['Set a password on a Cisco device', 'enable secret passwords protect privileged mode hash', rt('enable secret <password>', 'service password-encryption')],
  ['Block traffic with an access list', 'acl access list filter deny permit rule firewall block host network', rt('ip access-list extended HR_IN', 'deny ip host 10.1.10.12 10.1.30.0 0.0.0.255', 'permit ip any any', 'exit', 'interface gi0/0.10', 'ip access-group HR_IN in'), 'The first rule that fits decides. Without the last permit, everything else is blocked too.'],
  ['See the rules of an access list', 'acl show access lists hits matches which rule', 'r> show ip access-lists'],
  ['See the Wi-Fi connection of a computer', 'wifi wireless wlan signal strength ssid channel', 'w> netsh wlan show interfaces'],

  // Configuration
  ['Back up the configuration to a server', 'backup config copy tftp save elsewhere export', 's> enable\ns> copy running-config tftp://10.10.10.30/sw1.cfg'],
  ['Restart a switch or router', 'reboot reload power cycle device', 's> enable\ns> reload', 'Save the configuration first. Unsaved changes are lost.'],
  ['See the running configuration', 'show config settings current active what is configured', 's> enable\ns> show running-config'],
  ['See the configuration of one port', 'show run interface settings part only one interface', 's> enable\ns> show running-config interface gi1/0/7'],
  ['Save the configuration', 'write memory copy run start keep changes after reboot restart lost settings permanent', 's> enable\ns> copy running-config startup-config'],
  ['Change the name of a switch or router', 'rename hostname set device name', sw('hostname SW1')],

  // Everyday PowerShell
  ['Restart a stuck Windows service', 'print spooler printer queue not printing services start stop hung', 'p> Get-Service Spooler\np> Restart-Service Spooler'],
  ['Close a program that hangs', 'kill end task process frozen not responding force quit', 'p> Get-Process notepad\np> Stop-Process -Name notepad'],
  ['Find a text in a log file', 'search errors log file grep findstr look for word in files', 'p> Select-String ERROR C:\\Lab\\app.log'],
  ['Test a whole list of servers', 'ping many several hosts from a file loop bulk check all devices', 'p> Get-Content C:\\Lab\\hosts.txt | ForEach-Object { Test-Connection $_ -Count 1 }'],
  ['Save the output in a file', 'export csv excel report write results text file', 'p> Get-NetTCPConnection | Export-Csv C:\\Lab\\connections.csv -NoTypeInformation\np> Get-NetRoute | Out-File C:\\Lab\\routes.txt', 'Export-Csv is for Excel. Out-File keeps the look of the screen.'],
  ['Look through files and folders', 'browse directory list files open read folder cd dir', 'p> Set-Location C:\\Lab\np> Get-ChildItem\np> Get-Content inventory.csv'],
  ['Find the right PowerShell command', 'which cmdlet discover commands help how do i use syntax', 'p> Get-Command *Adapter*\np> Get-Help Restart-NetAdapter'],
  ['Allow PowerShell scripts to run', 'running scripts is disabled on this system execution policy ps1 blocked', 'p> Get-ExecutionPolicy\np> Set-ExecutionPolicy RemoteSigned', 'This needs PowerShell started as administrator.'],
];

// Single words that mean the same.
export const WORDS = [
  'computer pc machine workstation laptop', 'host device', 'program process app application', 'website site webpage web', 'port interface',
  'ip address', 'gateway router', 'speed bandwidth throughput fast', 'slow latency delay lag', 'name hostname', 'wire cable', 'settings configuration config', 'error errors crc',
  'loss lost drops dropped', 'route path way hop hops', 'scan discover sweep', 'capture sniff record', 'poe power', 'phone voip voice', 'log logs syslog', 'time clock ntp', 'fixed static manual',
  'flush clear', 'renew refresh', 'neighbor neighbour', 'nat pat translation', 'restart reboot reset bounce', 'save keep', 'mail email mx', 'loop storm',
];
export const RULES = {
  skip: 'windows linux cisco cmd bash ios powershell use run type test whether',
  soft: 'network connection connected work working server',
  acts: n => (/^(show|get|ip(config)?$|netstat|arp|ss|route print|resolve|test)/i.test(n) ? 'see' : /^(no |clear|remove|disable|shutdown|arp -d)/i.test(n) ? 'drop stop' : /^(set|switchport|ip |spanning)/i.test(n) ? 'change' : /^(new|vlan|username)/i.test(n) ? 'make' : /^enable-/i.test(n) ? 'allow' : ''),
  // The commands in a job's lines: the longest name that starts each line.
  used: script => script.split('\n').map(l => match(l.slice(3))).filter(n => n && !['enable', 'configure terminal', 'end'].includes(n)),
};

export const TESTS = [
  ['printer stuck restart spooler', 'Restart a stuck Windows service'],
  ['kill a frozen program', 'Close a program that hangs'],
  ['find errors in a log', 'Find a text in a log file'],
  ['ping a list of servers', 'Test a whole list of servers'],
  ['scripts are disabled', 'Allow PowerShell scripts to run'],
  ['computer cant get on the internet', 'Find out why a computer is offline'],
  ['restart a switch', 'Restart a switch or router'],
  ['acl', 'Block traffic with an access list'],
  ['ssh', 'Allow only SSH for remote access'],
  ['wifi', 'See the Wi-Fi connection of a computer'],
  ['what is my ip', 'See my IP address'],
  ['whats my mac address', 'Find my MAC address'],
  ['who is my gateway', 'Find my default gateway'],
  ['does the server answer', 'Test whether a server or host answers'],
  ['check if port 443 is open', 'Test whether a port is open'],
  ['is the firewall blocking a port', 'Test whether a port is open'],
  ['ping forever', 'Keep pinging until I stop it'],
  ['where does the path fail', 'See the routers on the way to a host'],
  ['packet loss', 'Find where packets get lost'],
  ['resolve a name', 'Look up the address of a name'],
  ['reverse lookup', 'Look up the name of an address'],
  ['mx record', 'Find the mail server of a domain'],
  ['flush dns', 'Clear the DNS cache'],
  ['pc has 169.254 address', 'Get a new address from DHCP'],
  ['renew my ip', 'Get a new address from DHCP'],
  ['set a static ip', 'Give a computer a fixed address'],
  ['which switch port is a pc plugged into', 'Find the switch port of a device'],
  ['what devices are on my network', 'Find all hosts on a network'],
  ['add a route', 'Add a static route on a router'],
  ['delete a route', 'Remove a static route'],
  ['what program is using a port', 'See which program uses a port'],
  ['sniff traffic', 'Capture packets'],
  ['disable unused ports', 'Turn a port off'],
  ['port is err-disabled', 'Bring back an err-disabled port'],
  ['crc errors', 'Check a port for errors'],
  ['bad cable', 'Check a port for errors'],
  ['make a new vlan', 'Create a VLAN'],
  ['move a pc to another vlan', 'Put a port in a VLAN'],
  ['vlan not allowed on trunk', 'Add a VLAN to a trunk'],
  ['router on a stick', 'Let a router route between VLANs'],
  ['which switch is the root bridge', 'Find the root bridge'],
  ['broadcast storm', 'Look for a network loop'],
  ['dhcp relay', 'Pass DHCP requests to a server in another network'],
  ['save config', 'Save the configuration'],
  ['camera gets no power', 'See PoE power on the switch'],
  ['website does not load', 'Test whether a website works'],
  ['what is on the other end of this cable', 'See what is on the other end of a cable'],
];

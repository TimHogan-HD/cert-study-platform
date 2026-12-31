// Jobs a security technician gets, with the command for each system. The search on the Commands page finds them by what
// a reader wants to do. Each: [the job, other words people use for it, the lines, a note]. Every line starts with where
// it runs (the letters of commands.js). check.js asks the search for some of the jobs (TESTS).
import { match } from './commands.js';

export const JOBS = [
  // Logs
  ['Find failed sign-ins', 'failed logon login attempts wrong password brute force spray 4625 authentication failure', 'l> grep "Failed password" auth.log\np> Get-WinEvent -FilterHashtable @{LogName=\'Security\'; Id=4625}', 'Many failures and then one success is the pattern to look for.'],
  ['Count which address appears most often', 'top talkers most frequent ip count lines per source attacker statistics rank noisy', "l> awk '{print $1}' web.log | sort | uniq -c | sort -nr | head", 'Change $1 to the field that holds the address in your log.'],
  ['Find a word in a log', 'search text filter lines containing look for string pattern', 'l> grep "10.20.5.17" auth.log'],
  ['Hide known lines in a log', 'exclude leave out without noise normal lines remove filter', 'l> grep -v "status=200" web.log'],
  ['Watch a log live', 'follow new lines real time as they arrive tail stream monitor', 'l> tail -f auth.log\nl> journalctl -u ssh -f'],
  ['See who cleared the Windows log', 'audit log cleared deleted 1102 wiped tampered events gone', "p> Get-WinEvent -FilterHashtable @{LogName='Security'; Id=1102}"],
  ['Test whether logs reach the central server', 'syslog siem forwarding collector arrive send test message', 'l> logger "test message"', 'Then search for the text on the central server.'],
  // Integrity
  ['Check whether a file was changed', 'hash a file checksum compare integrity modified tampered same fingerprint sha256 download', 'l> sha256sum tool.iso\np> Get-FileHash .\\tool.iso\nw> certutil -hashfile tool.iso SHA256', 'Compare the result with a value from a source that you trust.'],
  ['Verify many files at once', 'saved hashes list check baseline integrity monitoring sums batch several', 'l> sha256sum -c sums.txt'],
  ['See who signed a program', 'code signing publisher signature valid trusted maker exe', 'p> Get-AuthenticodeSignature .\\setup.exe'],
  ['Check the signature of a download', 'gpg pgp verify sig author maker real', 'l> gpg --verify tool.sig tool.tar.gz'],
  // Evidence
  ['Copy a disk as evidence', 'image forensic bit level clone acquire drive copy investigation', 'l> dc3dd if=/dev/sdb of=disk.img hash=sha256 log=copy.log\nl> dd if=/dev/sdb of=disk.img bs=4M status=progress', 'Use a write blocker, and check if= and of= twice. Swapped, they destroy the evidence.'],
  ['Prove that a copy is unchanged', 'same as original compare image evidence integrity court identical', 'l> sha256sum /dev/sdb disk.img', 'Both lines must show the same hash.'],
  // Certificates
  ['See when a certificate expires', 'expiry date valid until not after ssl tls renew', 'l> openssl x509 -in shop.crt -noout -dates\nl> openssl s_client -connect shop.example:443'],
  ['Request a certificate', 'csr signing request order new certificate authority ca', 'l> openssl genpkey -algorithm EC -pkeyopt ec_paramgen_curve:P-256 -out shop.key\nl> openssl req -new -key shop.key -out shop.csr', 'Send only the .csr file. The key never leaves the server.'],
  ['See the certificate of a website', 'which certificate server shows chain issuer tls ssl connection', 'l> openssl s_client -connect shop.example:443'],
  ['Check whether a certificate is trusted', 'chain root validate verify untrusted issuer', 'l> openssl verify -CAfile root.crt shop.crt'],
  ['Sign in to a server with a key', 'ssh key pair without password passwordless login', 'l> ssh-keygen -t ed25519'],
  // Hardening
  ['See who may read a file', 'permissions rights access owner group rwx', 'l> ls -l payroll.csv'],
  ['Take away access to a file', 'restrict permissions chmod others world readable lock private', 'l> chmod 640 payroll.csv\nl> chown dana:finance payroll.csv'],
  ['See whether SELinux protects this server', 'mandatory access control mac enforcing permissive disabled mode status', 'l> getenforce\nl> sestatus'],
  ['Repair the SELinux label of a file', 'context wrong label denied web server 403 after moving copied httpd', 'l> ls -Z /var/www/html\nl> restorecon -Rv /var/www/html', 'Do this instead of turning SELinux off.'],
  ['Turn off a service', 'disable stop unneeded service telnet daemon hardening', 'l> systemctl disable --now telnet.socket'],
  ['Block a port on a Linux server', 'firewall deny close port rule', 'l> ufw deny 23/tcp\nl> iptables -L -n --line-numbers', 'The second line shows the rules in their order.'],
  ['Load Group Policy settings now', 'gpo refresh apply policy not arrived force update', 'w> gpupdate /force\nw> gpresult /r', 'The second line shows which policies reached the PC.'],
  // Running and listening
  ['See which ports are open on this computer', 'listening services netstat attack surface which program port', 'l> ss -tulpn\nw> netstat -ano'],
  ['See which programs run', 'processes task list running suspicious malware strange', 'l> ps aux\nw> tasklist /svc\np> Get-Process'],
  ['Check for ARP spoofing', 'arp poisoning on-path man in the middle gateway mac address duplicate', 'w> arp -a', 'The gateway and another device with the same MAC address are a warning sign.'],
  // Names
  ['See the SPF, DKIM, and DMARC records of a domain', 'email security txt record sender forged mail policy spoofing', 'l> dig txt birchline.example +short\nl> dig txt _dmarc.birchline.example +short\nw> nslookup -type=txt birchline.example'],
  ['See who owns a domain', 'whois registrar registered when created suspicious site phishing', 'l> whois paper-invoices.example', 'A domain that is a few days old is a warning sign.'],
  // Scan and capture
  ['Find open ports on a server', 'scan nmap services which ports listening remote', 't> nmap 10.20.1.21\nt> nmap -sV 10.20.1.21', 'Only with permission. The second line also shows the versions.'],
  ['Find all devices on a network', 'discover hosts rogue unknown inventory sweep which computers', 't> nmap -sn 10.20.5.0/24', 'Compare the result with the inventory.'],
  ['Read the greeting of a service', 'banner grab version which software netcat', 'l> nc -v 10.20.1.21 22'],
  ['Record network traffic', 'capture packets sniff pcap wireshark tcpdump', 'l> tcpdump -i eth0 -w case.pcap host 10.20.5.17'],
  ['See the headers of a website', 'security headers cookies hsts http curl', 'l> curl -I https://shop.example'],
  // Wanted state
  ['See whether servers left their wanted state', 'drift desired state configuration changed by hand infrastructure as code compliance', 't> terraform plan\nt> ansible-playbook hardening.yml --check', 'Both only show the differences. They change nothing.'],
  ['See what changed between two versions', 'compare history who changed config version control', 't> git log --oneline\nt> git diff v1 v2'],
  ['Undo a change', 'roll back backout previous version revert restore', 't> git revert 4f2a91c'],
];

export const WORDS = [
  'signin logon login', 'hash checksum fingerprint', 'certificate cert ssl tls', 'port service', 'record capture sniff', 'log logs event events', 'permission permissions access rights',
  'address ip', 'evidence forensic forensics', 'computer pc device host machine', 'website site page', 'program process app', 'mail email',
];
export const RULES = {
  skip: 'windows linux powershell cmd command use run kali',
  soft: 'server file system computer network',
  acts: n => (/^(cat|head|tail|grep|ls|ps|ss|netstat|tasklist|get-|dig|nslookup|whois|gpresult|sestatus|getenforce|git (log|diff))/i.test(n) ? 'see' : /^(chmod|chown|setenforce|restorecon|chcon)/i.test(n) ? 'change' : /disable/i.test(n) ? 'stop' : ''),
  used: script => [...new Set(script.split('\n').flatMap(l => l.slice(3).split(' | ')).map(x => match(x)).filter(Boolean))],
};

export const TESTS = [
  ['failed logins', 'Find failed sign-ins'],
  ['brute force', 'Find failed sign-ins'],
  ['which ip shows up most', 'Count which address appears most often'],
  ['has this file been tampered with', 'Check whether a file was changed'],
  ['has this file been changed', 'Check whether a file was changed'],
  ['was this file changed', 'Check whether a file was changed'],
  ['copy a disk as evidence', 'Copy a disk as evidence'],
  ['hash a file', 'Check whether a file was changed'],
  ['make a forensic image', 'Copy a disk as evidence'],
  ['when does my certificate expire', 'See when a certificate expires'],
  ['create a csr', 'Request a certificate'],
  ['which ports are open on my pc', 'See which ports are open on this computer'],
  ['scan a server', 'Find open ports on a server'],
  ['unknown devices on my network', 'Find all devices on a network'],
  ['spf record', 'See the SPF, DKIM, and DMARC records of a domain'],
  ['is selinux on', 'See whether SELinux protects this server'],
  ['who owns this domain', 'See who owns a domain'],
  ['capture packets', 'Record network traffic'],
  ['gpo not applied', 'Load Group Policy settings now'],
  ['man in the middle', 'Check for ARP spoofing'],
  ['who may open a file', 'See who may read a file'],
  ['configuration drift', 'See whether servers left their wanted state'],
];

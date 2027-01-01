import { makeMatch } from '../../js/cmdnames.js';
// What each command and tool of the course does, by the job it is for. js/cmdtips.js shows the text wherever a command
// appears, and the Commands page lists them all. Each: [name, where it runs, what it does, example?]. A name can have
// several words, and the longest one that fits a line counts.
const PLACES = { l: 'Linux', w: 'Windows cmd', p: 'PowerShell', t: 'Security tool' };
const G = [
  ['Create and check certificates', [
    ['openssl genpkey', 'l', 'Makes a new private key.', 'openssl genpkey -algorithm EC -pkeyopt ec_paramgen_curve:P-256 -out shop.key'],
    ['openssl req', 'l', 'Makes a certificate signing request: your public key and your name, for the certificate authority. The private key stays with you.', 'openssl req -new -key shop.key -out shop.csr'],
    ['openssl x509', 'l', 'Shows what is in a certificate: names, issuer, and dates.', 'openssl x509 -in shop.crt -noout -text'],
    ['openssl s_client', 'l', 'Opens a TLS connection to a server and shows its certificates.', 'openssl s_client -connect shop.example:443'],
    ['openssl verify', 'l', 'Checks a certificate against the certificate authorities that you trust.', 'openssl verify -CAfile root.crt shop.crt'],
    ['ssh-keygen', 'l', 'Makes a pair of keys for SSH, so that nobody has to type a password.', 'ssh-keygen -t ed25519'],
  ]],
  ['Check disk encryption', [
    ['manage-bde -status', 'w', 'Shows whether BitLocker protects a drive, and with which encryption method.', 'manage-bde -status C:'],
    ['Get-Volume', 'p', 'Shows the drives of a Windows computer, with their size and free space.', 'Get-Volume -DriveLetter D'],
  ]],
  ['Copy a disk as evidence', [
    ['dd', 'l', 'Copies a disk bit by bit into a file, with deleted and empty areas. Mixing up the source (if=) and the target (of=) destroys the evidence.', 'dd if=/dev/sdb of=disk.img bs=4M status=progress'],
    ['dc3dd', 'l', 'A version of dd made for investigations. It works out the hash while it copies, and writes a log.', 'dc3dd if=/dev/sdb of=disk.img hash=sha256 log=copy.log'],
  ]],
  ['Check if a file was changed', [
    ['sha256sum', 'l', 'Works out the SHA-256 hash of a file. With -c it compares files with a list of saved hashes.', 'sha256sum disk.img'],
    ['Get-FileHash', 'p', 'Works out the hash of a file on Windows. SHA-256 if you name no method.', 'Get-FileHash .\\setup.exe'],
    ['certutil -hashfile', 'w', 'Works out the hash of a file in the older Windows command prompt.', 'certutil -hashfile setup.exe SHA256'],
    ['Get-AuthenticodeSignature', 'p', 'Shows whether a Windows program is signed, by whom, and whether the signature is valid.', 'Get-AuthenticodeSignature .\\setup.exe'],
    ['strings', 'l', 'Prints the readable text inside a file, such as addresses and messages. It does not run the file.', 'strings sample.bin'],
    ['gpg --verify', 'l', 'Checks the digital signature of a file with the public key of its maker.', 'gpg --verify tool.sig tool.tar.gz'],
  ]],
  ['Set file permissions', [
    ['ls -l', 'l', 'Lists files with owner, group, and permissions.', 'ls -l /srv/payroll'],
    ['chmod', 'l', 'Changes who may read, write, or run a file. 640: the owner reads and writes, the group reads, others get nothing.', 'chmod 640 payroll.csv'],
    ['chown', 'l', 'Changes the owner of a file.', 'chown dana:finance payroll.csv'],
    ['sudo', 'l', 'Runs one command with administrator rights and logs it. Safer than signing in as root.', 'sudo systemctl restart ssh'],
  ]],
  ['Keep settings as code', [
    ['terraform plan', 't', 'Compares the wanted state in the files with the real one, and shows what would change. It changes nothing.'],
    ['terraform apply', 't', 'Makes the changes, so that the cloud matches the files.'],
    ['ansible-playbook', 't', 'Runs a list of steps on many servers. Running it again changes only what is different.', 'ansible-playbook hardening.yml --check'],
    ['git log', 't', 'Shows the history of changes: who, when, and why.', 'git log --oneline'],
    ['git diff', 't', 'Shows what is different between two versions, line by line.', 'git diff v1 v2'],
    ['git revert', 't', 'Undoes one change with a new change, so the history stays complete.', 'git revert 4f2a91c'],
  ]],
  ['Read and search logs', [
    ['cat', 'l', 'Prints a whole file on the screen. Good for short files.', 'cat notes.txt'],
    ['head', 'l', 'Shows the first lines of a file, 10 if you name no number.', 'head -n 20 auth.log'],
    ['tail', 'l', 'Shows the last lines of a file. With -f it stays open and shows new lines as they arrive.', 'tail -f auth.log'],
    ['grep', 'l', 'Shows only the lines that contain a word or pattern.', 'grep "Failed password" auth.log'],
    ['grep -v', 'l', 'The other way round: hides the lines that contain the pattern.', 'grep -v "status=200" web.log'],
    ['cut', 'l', 'Takes one part out of each line, such as the third field.', 'cut -d " " -f 3 web.log'],
    ['awk', 'l', 'Splits each line into fields and works with them. $1 is the first field.', "awk '{print $1}' web.log"],
    ['sort', 'l', 'Puts lines in order. With -n by number, with -r the largest first.', 'sort -nr counts.txt'],
    ['uniq', 'l', 'Joins equal lines that stand next to each other. With -c it counts them, so sort first.', 'sort ips.txt | uniq -c'],
    ['wc', 'l', 'Counts lines, words, and bytes. With -l only lines.', 'grep "Failed" auth.log | wc -l'],
    ['journalctl', 'l', 'Shows the log that systemd keeps on modern Linux.', 'journalctl -u ssh --since today'],
    ['logger', 'l', 'Writes one line into the system log. Good for testing whether logs reach the central server.', 'logger "test message"'],
    ['Get-WinEvent', 'p', 'Reads the Windows event logs, such as failed sign-ins (event 4625).', "Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4625}"],
  ]],
  ['Look up domains and owners', [
    ['nslookup', 'wl', 'Asks DNS for an address or another record, such as the mail rules of a domain.', 'nslookup -type=txt birchline.example'],
    ['dig', 'l', 'Asks DNS and shows the whole answer. Good for SPF, DKIM, and DMARC records.', 'dig txt _dmarc.birchline.example +short'],
    ['whois', 'l', 'Shows who registered a domain or an address, and when. A passive way to learn about a target.', 'whois birchline.example'],
    ['theHarvester', 't', 'Collects email addresses, names, and servers of a company from public sources.', 'theHarvester -d birchline.example -b all'],
  ]],
  ['See programs and connections', [
    ['ps', 'l', 'Lists the running programs. aux shows all of them, with user and start time.', 'ps aux'],
    ['ss', 'l', 'Shows open ports and connections. -tulpn: TCP and UDP, only listening, with program and number.', 'ss -tulpn'],
    ['netstat', 'lw', 'Shows connections and open ports. On Windows, -ano adds the number of the program.', 'netstat -ano'],
    ['tasklist', 'w', 'Lists the running programs on Windows.', 'tasklist /svc'],
    ['Get-Process', 'p', 'Lists the running programs in PowerShell.', 'Get-Process | Sort-Object CPU -Descending'],
    ['arp', 'wl', 'Shows which MAC address belongs to which IP address nearby. Two addresses with the same MAC can mean ARP spoofing.', 'arp -a'],
    ['ipconfig', 'w', 'Shows the network settings of a Windows PC. With /all also DNS and DHCP servers.', 'ipconfig /all'],
    ['ping', 'wl', 'Asks whether a device answers. No answer is no proof, because many firewalls block it.', 'ping 10.20.1.21'],
    ['tracert', 'w', 'Shows the routers on the way to a target.', 'tracert shop.example'],
    ['traceroute', 'l', 'The Linux name for tracert: the routers on the way to a target.', 'traceroute shop.example'],
  ]],
  ['Scan and capture traffic', [
    ['nmap', 't', 'Finds hosts and open ports. This is active: the target can see it. Only with permission.', 'nmap 10.20.1.0/24'],
    ['nmap -sV', 't', 'Also asks each open port which program and version answers.', 'nmap -sV 10.20.1.21'],
    ['nmap -sn', 't', 'Only finds out which hosts are up, without a port scan.', 'nmap -sn 10.20.1.0/24'],
    ['nc', 'l', 'Netcat: opens a plain connection to a port. Good for reading the greeting of a service.', 'nc -v 10.20.1.21 22'],
    ['curl', 'l', 'Fetches a web page or file on the command line. With -I only the headers.', 'curl -I https://shop.example'],
    ['tcpdump', 'l', 'Records network packets on the command line. With -w it saves them for Wireshark.', 'tcpdump -i eth0 -w case.pcap port 53'],
    ['tshark', 't', 'Wireshark without a window. It records and reads packet captures.', 'tshark -r case.pcap'],
  ]],
  ['SELinux access rules', [
    ['getenforce', 'l', 'Shows the mode of SELinux in one word: Enforcing, Permissive, or Disabled.'],
    ['setenforce', 'l', 'Switches SELinux between enforcing (1) and permissive (0) until the next restart.', 'setenforce 1'],
    ['sestatus', 'l', 'Shows the state of SELinux in detail, also the mode after a restart.'],
    ['ls -Z', 'l', 'Lists files with their SELinux label.', 'ls -Z /var/www/html'],
    ['restorecon', 'l', 'Gives files the SELinux label that belongs to their folder. The usual fix after files were moved.', 'restorecon -Rv /var/www/html'],
    ['chcon', 'l', 'Changes the SELinux label of a file by hand. A later restorecon undoes it.', 'chcon -t httpd_sys_content_t index.html'],
    ['ausearch', 'l', 'Searches the audit log. With -m avc it shows what SELinux has blocked.', 'ausearch -m avc -ts recent'],
    ['semanage fcontext', 'l', 'Writes a lasting rule that says which SELinux label a folder gets. Run restorecon after it.', 'semanage fcontext -a -t httpd_sys_content_t "/web(/.*)?"'],
  ]],
  ['Turn off services, set a firewall', [
    ['systemctl disable', 'l', 'Keeps a service from starting with the system. With --now it also stops it at once.', 'systemctl disable --now telnet.socket'],
    ['iptables', 'l', 'Shows and changes the older Linux firewall. Rules are read from top to bottom.', 'iptables -L -n --line-numbers'],
    ['ufw', 'l', 'A simple way to set the Linux firewall, common on Ubuntu.', 'ufw deny 23/tcp'],
  ]],
  ['Windows accounts and policies', [
    ['gpupdate', 'w', 'Loads Group Policy settings again. With /force all of them, also unchanged ones.', 'gpupdate /force'],
    ['gpresult', 'w', 'Shows which Group Policy settings reached this user and computer.', 'gpresult /r'],
    ['net user', 'w', 'Shows or changes a Windows account. With /times it sets the hours in which the account may sign in, and with /active:no it disables it.', 'net user sam.keller /active:no /domain'],
    ['Add-KdsRootKey', 'p', 'Makes the key from which domain controllers work out the passwords of group Managed Service Accounts. Needed once.', 'Add-KdsRootKey -EffectiveImmediately'],
    ['New-ADServiceAccount', 'p', 'Makes a group Managed Service Account, and names the servers that may read its password.', 'New-ADServiceAccount -Name svc-web -DNSHostName svc-web.birchline.example -PrincipalsAllowedToRetrieveManagedPassword WebServers'],
    ['Test-ADServiceAccount', 'p', 'Shows whether this server can use a group Managed Service Account. True means yes.', 'Test-ADServiceAccount -Identity svc-web'],
    ['Install-ADServiceAccount', 'p', 'Installs a group Managed Service Account on this server.', 'Install-ADServiceAccount -Identity svc-web'],
  ]],
];
// How the command list (js/cmdlist.js) sorts the categories above: [area, [[category, what it is about, in plain words], ...]].
export const AREAS = [
  ['Logs and evidence', [
    ['Check if a file was changed', 'Compare fingerprints (hashes) and signatures'],
    ['Copy a disk as evidence', 'Make an exact copy, and leave the original alone'],
    ['Read and search logs', 'Open a log, and find, count or cut out lines'],
  ]],
  ['Network and programs', [
    ['Look up domains and owners', 'Who owns a domain, and which address it has'],
    ['Scan and capture traffic', 'Find open ports, and record what crosses the network'],
    ['See programs and connections', 'What runs on a computer, and what it talks to'],
  ]],
  ['Protect a system', [
    ['Check disk encryption', 'Is a stolen drive readable or not'],
    ['Create and check certificates', 'Make keys, and read who a certificate is for'],
    ['Keep settings as code', 'Describe a system in files, and undo drift'],
    ['SELinux access rules', 'Extra rules that limit programs on Linux'],
    ['Set file permissions', 'Who can read, change or run a file on Linux'],
    ['Turn off services, set a firewall', 'Close what an attacker could reach'],
    ['Windows accounts and policies', 'Accounts, service accounts, and Group Policy'],
  ]],
];
export const COMMANDS = G.map(([group, list]) => [group, list.map(([name, , text, eg]) => [name, text, eg])]);
const AT = new Map(G.flatMap(([, list]) => list).map(([name, at]) => [name, at]));
export const placeOf = name => AT.get(name);
export const moduleOf = name => [...AT.get(name)].map(k => PLACES[k]).join(', ');
export { PLACES };
export const match = makeMatch([...AT.keys()]);

// In a block of text, a line counts when it starts with a prompt: "$ " for Linux, "PS C:\>" or "C:\>" for Windows.
// A chain such as "grep x log | sort | uniq -c" has one explanation for each part.
const PROMPT = /^((?:<[^>]+>|\s)*)((?:[\w@~-]*[$#]|(?:PS )?[A-Z]:\\[^&\s]*&gt;)\s+)(.+)$/;
const parts = cmd => cmd.split(/(\s\|\s)/);
export const LANG = {
  words: 'i.cm', quiet: '.pbq-exhibit, .ex-shell',
  nameOf: el => match(el.textContent) || '',
  split(text) {
    const p = parts(text); if (p.length < 2) return null;
    const out = p.map(x => [x, match(x) || null]); return out.some(([, n]) => n) ? out : null;
  },
  prepare(pre) {
    pre.innerHTML = pre.innerHTML.split('\n').map(line => line.replace(PROMPT, (all, lead, prompt, cmd) => lead + prompt + parts(cmd).map(x => (match(x.replace(/<[^>]+>/g, '')) ? `<i class="cm">${x}</i>` : x)).join(''))).join('\n');
  },
};

// Lesson 2.1c: attacks on Active Directory, seen by Microsoft Defender for Identity.
// The log entries and counts come from the practice data in data.js.
import { adpath, krbkeys } from './fig-2-1c.js';
const C = { look: '#3451d1', steal: '#d4890b', move: '#8e4ec6', stay: '#c8333b', ok: '#1a7f4b', off: '#5b6475', fix: '#0e9f8e' };
const row = (l, ...c) => `<tr>${c.map((x, i) => `<td${i ? ` data-l="${l[i]}"` : ''}>${x}</td>`).join('')}</tr>`;
const AC = ['', 'In Active Directory', 'In Entra ID', 'Good to know'], TB = ['', 'What it holds', 'Our case'];

const data = {
  kerb: {
    title: 'How a sign-in works, and what attackers abuse', rows: [
      ['1', 'You sign in at your laptop', 'A <b>domain controller</b> checks the password. This is the server that holds all accounts of the office network, in Active Directory.', C.off],
      ['2', 'You get a day pass', 'It is called a ticket-granting ticket. The domain controller seals it with the password of a special account, <b>KRBTGT</b>. <b>Attack:</b> whoever steals that password can seal their own passes. That is a <b>golden ticket</b>.', C.stay],
      ['3', 'You ask for a service', 'You show the day pass and get a ticket for, say, the backup service. It is sealed with the password of the account behind that service. <b>Attack:</b> take the ticket home and guess that password. That is <b>Kerberoasting</b>.', C.steal],
      ['4', 'You use the service', 'The server opens the ticket and lets you in. <b>Attack:</b> steal a ticket from the memory of one computer and use it on another. That is <b>pass-the-ticket</b>.', C.move],
    ],
    end: 'This system of tickets is named <b>Kerberos</b>. Defender for Identity has a sensor on each domain controller, so it sees these requests. A single laptop does not.',
  },
  attacks: {
    title: 'Six attacks to recognize', layout: 'chips',
    cmp: { cols: ['In plain words', 'Stage', 'The evidence'], rows: [
      ['Searching the directory for useful accounts', 'Discovery', 'A laptop asks for all accounts that run a service'],
      ['Taking service tickets and guessing the password at home', 'Credential access', 'One account asks for many service tickets in seconds'],
      ['Pretending to be a domain controller to get all password hashes', 'Credential access', 'A replication request from a machine that is not one'],
      ['Using a stolen ticket on another computer', 'Lateral movement', 'The same ticket on two computers'],
      ['Turning a stolen password hash into a ticket', 'Lateral movement', 'Kerberos used in a way that Windows does not'],
      ['Making your own tickets with the KRBTGT password', 'Persistence', 'A ticket that is too old, or for a user who does not exist'],
    ] },
    items: [
      { k: 'LDAP reconnaissance', color: C.look, text: 'LDAP (Lightweight Directory Access Protocol) is the language for questions to the directory. Alert: <b>Possible Kerberoasting LDAP reconnaissance</b>.' },
      { k: 'Kerberoasting', color: C.steal, text: 'It works against service accounts with weak passwords. No failed sign-ins appear, because the guessing happens on the attacker\'s own computer. Alert: <b>Possible Kerberoasting attack</b>.' },
      { k: 'DCSync', color: C.steal, text: 'A hash is a password in scrambled form, good enough for many attacks. Alert: <b>DCSync attack (replication of directory services)</b>.' },
      { k: 'Pass-the-ticket', color: C.move, text: 'Alert: <b>Suspected identity theft (pass-the-ticket)</b>, or in the newer format Suspected pass-the-ticket attack.' },
      { k: 'Overpass-the-hash', color: C.move, text: 'Alert: <b>Suspected overpass-the-hash attack (Kerberos)</b>, or Possible overpass-the-hash attack.' },
      { k: 'Golden ticket', color: C.stay, text: 'Disabling one user does not end it, because the attacker can forge a ticket for any other user. Alert: <b>Possible golden ticket attack</b>, or several named Suspected Golden Ticket usage.' },
    ],
  },
  sort: {
    title: 'Which stage of the attack?', buckets: ['Discovery', 'Credential access', 'Lateral movement', 'Persistence'], items: [
      ['A laptop lists the members of Domain Admins', 'Discovery', 'Looking around. Nothing is stolen yet.'],
      ['One account asks for six service tickets in four seconds', 'Credential access', 'Kerberoasting is after a password.'],
      ['The same ticket is used on two computers', 'Lateral movement', 'Pass-the-ticket moves the attacker to another machine.'],
      ['A ticket shows up for a user who does not exist', 'Persistence', 'A golden ticket keeps the way in open.'],
      ['A jump server asks for all password hashes', 'Credential access', 'DCSync steals passwords. It is not movement.'],
      ['One source asks for hundreds of names that do not exist', 'Discovery', 'It is finding out which names are real.'],
      ['An unknown account is added to a sensitive group', 'Persistence', 'The attacker makes sure to keep the power.'],
    ],
  },
  path: {
    title: 'Walk the attack path', end: 'The entries are from the tables <code>IdentityQueryEvents</code>, <code>IdentityLogonEvents</code>, and <code>IdentityDirectoryEvents</code>. DC-01 and DC-02 are the two domain controllers.',
    steps: [
      { id: '21c-look', t: 'The question', path: ['14:40', 'AP-LT-07', 'DC-01'], found: 'LDAP reconnaissance', q: 'IdentityQueryEvents\n| where Query has "servicePrincipalName"\n| project Timestamp, AccountName, DeviceName, Query',
        intro: 'Sam Ortiz works at the help desk, normally on the laptop IT-LT-02. This lookup was made with Sam\'s account, from the laptop of accounts payable.',
        ask: [{ t: 'What is this?', a: 1, o: [['A normal lookup of a colleague', 'A lookup of a colleague names one person. This one asks for <b>every</b> account that has a service name.'], ['A search for service accounts', 'It asks for each user with a service principal name, which marks an account that runs a service. Those are the accounts you can Kerberoast.'], ['Guessing passwords', 'No password is tried here. The entry is a question to the directory.'], ['A copy of all password hashes', 'That would be a replication request, not a query.']] },
          { t: 'What do you do now?', a: 2, o: [['Tune the alert: help desk staff look things up', 'Sam works on IT-LT-02. And this laptop had an alert for suspicious PowerShell at 13:07.'], ['Disable every service account', 'That stops backups and applications for the whole company. Nothing is stolen yet.'], ['Isolate AP-LT-07 and see what Sam\'s account did next', 'The laptop is the attacker\'s base. Cut it off, then follow the account.'], ['Reset the KRBTGT password', 'There is no sign that it was stolen. That step is large and comes only with proof.']] }] },
      { id: '21c-roast', t: 'Six tickets', path: ['14:48', 'AP-LT-07', 'DC-01'], found: 'Kerberoasting', q: 'IdentityLogonEvents\n| where isnotempty(AdditionalFields.Spns)\n| extend Encryption = tostring(AdditionalFields.EncryptionType)\n| summarize Tickets = count(), First = min(Timestamp), Last = max(Timestamp) by AccountName, DeviceName, Encryption',
        intro: 'Eight minutes later, the same account asks for tickets to six services: two databases, two websites, a file transfer service, and the backup.',
        ask: [{ t: 'What is this?', a: 3, o: [['Somebody opens six applications', 'Nobody opens six services in under four seconds, among them two databases and the backup.'], ['Pass-the-ticket', 'That is a stolen ticket on a second computer. Here, new tickets are requested from one computer.'], ['A golden ticket', 'These tickets are real. The domain controller made them.'], ['Kerberoasting', 'Many service tickets at once, with the old RC4 encryption, which is quick to guess offline. No failed sign-ins will follow.']] },
          { t: 'What do you do now?', a: 0, o: [['Give the service accounts long, random new passwords', 'The tickets are already taken, so assume that weak passwords will be found. svc-backup comes first, because a backup account can usually read a lot of data.'], ['Disable Sam\'s account, and close', 'Right to do, and not enough. The attacker no longer needs Sam once a service password is guessed.'], ['Leave svc-backup out of the alerts, because it is noisy', 'An account you leave out is an account an attacker can use unseen.'], ['Wait for failed sign-ins to svc-backup', 'The guessing happens on the attacker\'s own computer. You would wait forever.']] }] },
      { id: '21c-move', t: 'A backup account travels', path: ['16:10', 'AP-LT-07', 'JUMP-02'], found: 'Lateral movement', q: 'IdentityLogonEvents\n| where AccountName == "svc-backup" and isnotempty(TargetDeviceName)\n| project Timestamp, AccountName, From = DeviceName, To = TargetDeviceName\n| sort by Timestamp asc',
        intro: 'On weekdays, <code>svc-backup</code> signs in once, at 01:29, on FILE-01. On Monday afternoon there is more. JUMP-02 is a jump server: administrators go through it to reach other servers.',
        ask: [{ t: 'What is this?', a: 2, o: [['The nightly backup, started late', 'The backup runs on FILE-01. It never signs in from a laptop in accounts payable.'], ['A new way to search the directory', 'These are sign-ins to other computers, not questions.'], ['Lateral movement with a stolen account', 'The password was guessed. The attacker goes from the laptop to JUMP-02, and from there to FILE-01.'], ['Password spraying', 'A spray tries many accounts. Here one account succeeds at once, twice.']] },
          { t: 'What do you do now?', a: 1, o: [['Isolate FILE-01, where the trail ends', 'The attacker still has the account, the laptop, and JUMP-02, and picks another server.'], ['Disable svc-backup, and isolate JUMP-02 and AP-LT-07', 'Contain the account <b>and</b> each computer the attacker sits on.'], ['Reset Sam\'s password', 'The attacker has moved on to another account.'], ['Restart JUMP-02', 'It clears evidence from memory and changes nothing for the attacker.']] }] },
      { id: '21c-calm', t: 'Each weekday at 03:00', path: ['03:00', 'DC-02', 'DC-01'], found: 'Normal replication', calm: true, q: 'IdentityDirectoryEvents\n| where ActionType == "Directory Services replication" and DeviceName startswith "dc-02"\n| summarize Times = count(), Last = max(Timestamp) by AccountName, DeviceName, ActionType',
        intro: 'Domain controllers keep the same list of accounts, so they copy changes to each other. This is called replication.',
        ask: [{ t: 'What is this?', a: 0, o: [['Two domain controllers copying changes', 'DC-02 is a domain controller. It asks with its own computer account, at the same time each weekday.'], ['A DCSync attack', 'It looks the same on the wire. The difference is <b>who asks</b>: here it is a real domain controller.'], ['A fake domain controller', 'DC-02 is a real one, and it was there all week.'], ['A golden ticket', 'No ticket is involved here.']] },
          { t: 'What do you do now?', a: 3, o: [['Isolate DC-02', 'Sign-ins would fail for part of the company, over nothing.'], ['Reset the KRBTGT password', 'Nothing was stolen.'], ['Turn off replication', 'The two controllers would soon disagree about passwords and accounts.'], ['Nothing', 'Knowing what is normal makes the next entry easy to spot.']] }] },
      { id: '21c-sync', t: 'The copy at 17:25', path: ['17:25', 'JUMP-02', 'DC-01'], found: 'DCSync', q: 'IdentityDirectoryEvents\n| where ActionType == "Directory Services replication" and DeviceName startswith "jump"\n| project Timestamp, ActionType, AccountName, From = DeviceName, To = DestinationDeviceName',
        intro: 'The same kind of entry as at 03:00. Look at who is asking.',
        ask: [{ t: 'What is this?', a: 1, o: [['A backup of the directory', 'The backup account copies files on FILE-01. A backup does not ask for replication from a jump server.'], ['A DCSync attack', 'JUMP-02 is not a domain controller, and svc-backup is a user account. The attacker now has the password hashes of everybody, and of KRBTGT.'], ['Normal replication, a day late', 'Only domain controllers replicate. JUMP-02 is not one.'], ['Kerberoasting', 'That asks for service tickets. This asks for the passwords themselves.']] },
          { t: 'What do you do now?', a: 2, o: [['Reset the password of svc-backup, and close', 'The hashes of <b>all</b> accounts are out. One new password does not change that.'], ['Tune the alert for svc-backup', 'This is the most serious alert of the day.'], ['Contain account and server, then plan two resets of KRBTGT', 'With the KRBTGT hash the attacker can make golden tickets. Only two resets end that. See the section on KRBTGT below.'], ['Turn off DC-01', 'Nobody could sign in, and the hashes are already gone.']] }] },
    ],
  },
  keys: {
    title: 'Why one reset is not enough', rows: [
      { t: 'After the DCSync', now: ['Password A', true], before: ['An older one', false], forged: [true, 'It is sealed with A, the current password.'] },
      { t: 'After the first reset', now: ['Password B', false], before: ['Password A', true], forged: [true, 'A is still one of the two that are remembered.'] },
      { t: 'After the second reset, 10 hours or more later', now: ['Password C', false], before: ['Password B', false], forged: [false, 'A is forgotten everywhere.'] },
    ],
    end: 'Active Directory remembers the last <b>two</b> passwords of KRBTGT. A normal ticket lives for up to 10 hours. By waiting that long, the honest users have new tickets, sealed with B, before A is forgotten.',
  },
  plan: {
    title: 'Put the recovery in order', steps: ['Disable svc-backup and isolate the computers involved', 'Look for other accounts and servers that the attacker used', 'Reset the KRBTGT password for the first time', 'Check that all domain controllers have it, and wait at least 10 hours', 'Reset the KRBTGT password for the second time', 'Turn accounts on again, with new passwords'],
    notes: ['First stop the attacker.', 'If they are still inside, they simply steal the new password.', 'You type any password. The system makes a strong one itself.', 'Longer, if your tickets are set to live longer.', 'Now a golden ticket is worthless.', 'The other hashes were copied too, so start with administrators and services.'],
  },
  hunt: {
    title: 'Try it: ask the directory logs', tasks: [
      { id: '21c-usual', t: 'What is usual?', q: 'Where does <code>svc-backup</code> usually sign in from? <b>Count its sign-ins for each device.</b> Name the count <code>Times</code>.', s: 'IdentityLogonEvents\n| where AccountName == "svc-backup"\n| summarize ', a: 'IdentityLogonEvents\n| where AccountName == "svc-backup"\n| summarize Times = count() by DeviceName', hint: '<code>summarize Times = count() by DeviceName</code>', note: 'Six times from FILE-01, once each weekday at 01:29. The single sign-ins from a laptop and from JUMP-02 are the attack. A service account has habits, and that makes it easy to watch.' },
      { id: '21c-spn', t: 'Which services?', q: 'Which tickets did the attacker take home? <b>Show the time and the service names</b> of the requests from <code>ap-lt-07.contoso.com</code> that have some. Name the column <code>Service</code>.', s: 'IdentityLogonEvents\n| where DeviceName == "ap-lt-07.contoso.com"\n| where isnotempty(AdditionalFields.Spns)\n| project Timestamp, Service = ', a: 'IdentityLogonEvents\n| where DeviceName == "ap-lt-07.contoso.com"\n| where isnotempty(AdditionalFields.Spns)\n| project Timestamp, Service = tostring(AdditionalFields.Spns[0])', hint: 'The names are in a list. Take the first: <code>tostring(AdditionalFields.Spns[0])</code>.', note: 'Six services, and the accounts behind them all need new passwords. BackupSvc is the one that was cracked.' },
      { id: '21c-dc', t: 'Who replicates?', q: 'Write a check that you can use anywhere: <b>show replication by anything that is not a domain controller.</b> Show the time, the account, and the device. The names of domain controllers here start with <code>dc-</code>.', s: 'IdentityDirectoryEvents\n| where ActionType == "Directory Services replication"\n| where ', a: 'IdentityDirectoryEvents\n| where ActionType == "Directory Services replication"\n| where not(DeviceName startswith "dc-")\n| project Timestamp, AccountName, DeviceName', need: ['Timestamp', 'AccountName', 'DeviceName'], hint: '<code>where not(DeviceName startswith "dc-")</code>, or use <code>!startswith</code>.', note: 'One row: svc-backup from JUMP-02. In a real company, also leave out the server that runs Microsoft Entra Connect. It replicates as part of its job.' },
    ],
  },
  judge: {
    title: 'Real attack, or not?', items: [
      { q: 'A DCSync alert names the server that runs Microsoft Entra Connect, and its own sync account.', o: ['Probably normal: check and tune', 'Reset KRBTGT twice tonight', 'Disable all domain administrators'], a: 0, why: 'That server reads password hashes to copy them to the cloud. From a workstation it would be an attack.' },
      { q: 'A decoy account, made only as bait, signs in from a jump server. The severity is Medium.', o: ['Close it, Medium can wait', 'Exclude the decoy account', 'Investigate the jump server'], a: 2, why: 'Nobody has a reason to use a decoy (a honeytoken). Any sign-in with it is a real sign of an intruder.' },
      { q: 'A server tries the same expired service password all day, and raises a brute force alert.', o: ['Disable the service at once', 'Correct the password, then tune', 'Isolate the domain controller'], a: 1, why: 'A true alert with a harmless cause. Fix the cause, so that the alert means something again.' },
      { q: 'A new domain controller has no sensor yet, and it raises a DCSync alert.', o: ['Install the sensor there', 'Remove the server from the domain', 'Reset the password of its administrator'], a: 0, why: 'Defender for Identity does not know that this machine is a domain controller.' },
    ],
  },
};

export default {
  id: '2-1c', minutes: 50, widgets: { adpath, krbkeys },
  summary: 'Follow an attacker through Active Directory, name each step from its log entry, and answer it. Learn why the password of KRBTGT must be reset twice.',
  sections: [
    { id: 'kerb', title: 'Tickets, and how they are stolen', covers: [0], html: `
<p class="lede">Active Directory is the list of accounts in the office network. Microsoft Defender for Identity watches the servers that hold it.</p>
<div data-w="steps" data-d="kerb"></div>
<div class="callout trap"><b>Exam trap</b> Defender for Identity sees what reaches a <b>domain controller</b>. An attack on a local account of one laptop does not appear there. That is work for Defender for Endpoint.</div>` },
    { id: 'attacks', title: 'Know the attacks', covers: [0], html: `
<p class="lede">The names sound alike. Learn what each one is after, and which trace it leaves.</p>
<div data-w="explorer" data-d="attacks"></div>
<div data-w="sorter" data-d="sort"></div>
<details class="deep"><summary>More alerts you may meet</summary><div><ul class="dense">
<li><b>AS-REP roasting:</b> like Kerberoasting, but against accounts for which the first password check (preauthentication) is turned off.</li>
<li><b>DCShadow:</b> the attacker registers a fake domain controller, to push changes into the directory.</li>
<li><b>Skeleton key:</b> harmful code on a domain controller, which makes one secret password work for everybody.</li>
<li><b>Zerologon:</b> an attack on an old weakness of the Netlogon service. The severity is low if all domain controllers are patched.</li>
<li><b>Malicious request of Data Protection API master key:</b> theft of a key that opens secrets saved on computers in the domain.</li></ul></div></details>` },
    { id: 'path', title: 'Walk the path', covers: [0], html: `
<p class="lede">It is Monday afternoon. A fake support tool has been running on AP-LT-07 since 13:05. Five entries from the directory logs follow. One is harmless.</p>
<div data-w="adpath" data-d="path"></div>
<div class="callout trap"><b>Exam trap</b> Always contain two things: the <b>account</b> and the <b>computer it came from</b>. An answer that names only one of them is usually the wrong one.</div>` },
    { id: 'act', title: 'What you can do to an account', covers: [0], html: `
<p class="lede">You find these actions on the page of the identity in the Defender portal. Some reach the office network, others only the cloud.</p>
<div class="fig"><div class="bar"><b>Actions, and where they work</b></div><div class="scroll"><table class="t stk"><thead><tr><th>Action</th><th>In Active Directory</th><th>In Entra ID</th><th>Good to know</th></tr></thead><tbody>
${row(AC, 'Disable user', 'Yes', 'Yes', 'Stops new sign-ins')}
${row(AC, 'Force password change', 'Yes', 'Yes', 'The user must choose a new one at the next sign-in')}
${row(AC, 'Revoke session', '<b>No</b>', 'Yes', 'Ends cloud sessions, so the next request needs a sign-in')}
${row(AC, 'Mark as compromised', '<b>No</b>', 'Yes', 'Sets the user risk in Entra to High')}
${row(AC, 'Reset risk', 'No', 'No', 'Only clears the risk score in Defender. It closes no alert')}
</tbody></table></div><div class="cap">The sensor on a domain controller carries out the actions in Active Directory. Sensors on other servers cannot.</div></div>
<div class="callout trap"><b>Exam trap</b> <b>Reset risk</b> is not <b>reset password</b>. It changes a number in Defender, and nothing about the account.</div>
<details class="deep"><summary>Roles, alert names, and tuning</summary><div><ul class="dense">
<li>Actions in Active Directory need the permission <b>Response (manage)</b>. The role Security Operator can disable, enable, revoke, mark as compromised, and force a password change in Entra. A newer role, SOC Identity Responder, covers the cloud actions.</li>
<li>There are two kinds of alerts: <b>classic</b> (the alert ID starts with <code>aa</code>), and the <b>Defender XDR format</b> (<code>ri</code>). The same attack can have two names. When you filter the queue, include both Defender for Identity and Defender XDR.</li>
<li>To leave out something harmless: for classic alerts go to Settings &gt; Identities &gt; Excluded entities. For the newer format, use alert tuning.</li>
<li>Some classic alerts need time to learn what is normal, from days to four weeks.</li>
<li>Each identity has a risk score from 0 to 100, which goes down over time. The risk level in Entra does not, so the two can disagree.</li></ul></div></details>` },
    { id: 'krb', title: 'KRBTGT: reset it twice', covers: [0], html: `
<p class="lede">After a DCSync, assume that the password of KRBTGT is stolen. Until it is replaced twice, the attacker can make a valid pass for any user.</p>
<div data-w="krbkeys" data-d="keys"></div>
<div data-w="order" data-d="plan"></div>
<div class="callout trap"><b>Exam trap</b> Two resets within minutes also stop the attacker, but the tickets of all users and services fail at the same moment. The expected answer is <b>twice, at least 10 hours apart</b>.</div>
<details class="deep"><summary>Before you do this in real life</summary><div><ul class="dense">
<li>It touches the whole domain. Plan it as part of the recovery, and get experienced help.</li>
<li>If something stops working on a computer afterwards, restart it. That fetches new tickets.</li>
<li>10 hours is the default life of a ticket. If your policy sets a longer one, wait longer than that.</li>
<li>As routine care, Microsoft recommends changing this password if it is older than 180 days.</li></ul></div></details>` },
    { id: 'hunt', title: 'Hunt and judge', covers: [0], html: `
<p class="lede">Alerts point at one moment. Queries show what is usual, and that is how you tell an attack from a busy server.</p>
<div class="scroll"><table class="t stk"><thead><tr><th>Table</th><th>What it holds</th><th>Our case</th></tr></thead><tbody>
${row(TB, '<code>IdentityQueryEvents</code>', 'Questions to the directory', 'The search for service accounts')}
${row(TB, '<code>IdentityLogonEvents</code>', 'Sign-ins and tickets', 'Six tickets, then svc-backup on the move')}
${row(TB, '<code>IdentityDirectoryEvents</code>', 'Changes, such as group members, passwords, and replication', 'The DCSync from JUMP-02')}
</tbody></table></div>
<div data-w="kql" data-d="hunt"></div>
<div data-w="pick" data-d="judge"></div>` },
  ],
  data,
  traps: [
    'Kerberoasting causes no failed sign-ins. The guessing happens on the attacker\'s own computer.',
    'DCSync steals credentials. It is not lateral movement, and it does not change the directory.',
    'Replication from a domain controller is normal. The same request from a workstation is an attack.',
    'Disabling one user does not end a golden ticket attack. The attacker can forge a ticket for another user.',
    'Reset KRBTGT twice, at least 10 hours apart. Once is not enough.',
    'Reset risk only changes a score in Defender. It does not reset a password or close an alert.',
    'Revoke session works on cloud sessions. It does nothing in Active Directory.',
    'Any use of a honeytoken account deserves an investigation, whatever the severity says.',
  ],
  cards: [
    ['Where does the sensor of Defender for Identity run?', 'On domain controllers. Also on servers for Active Directory Federation Services (AD FS, sign-in to other apps), Active Directory Certificate Services (AD CS, issues certificates), and Microsoft Entra Connect (copies accounts to the cloud).'],
    ['What is a domain controller?', 'A server that holds the accounts of an Active Directory network and checks sign-ins.'],
    ['What is Kerberoasting?', 'Asking for service tickets and then guessing the service account\'s password offline.'],
    ['What is the best protection against Kerberoasting?', 'Long, random passwords for service accounts.'],
    ['What is DCSync?', 'Pretending to be a domain controller to get the password hashes of all accounts.'],
    ['How do you tell DCSync from normal replication?', 'By who asks. Only domain controllers, and servers such as Entra Connect, have a reason to.'],
    ['What is pass-the-ticket?', 'Using a Kerberos ticket that was stolen from another computer.'],
    ['What is overpass-the-hash?', 'Using a stolen password hash to get a Kerberos ticket.'],
    ['What is a golden ticket?', 'A forged pass for any user, made with the password of KRBTGT.'],
    ['How do you make golden tickets useless?', 'Reset the KRBTGT password twice, at least 10 hours apart.'],
    ['Why wait 10 hours between the resets?', 'It is the default life of a ticket. Honest users get new tickets in the meantime.'],
    ['What is a honeytoken?', 'A decoy account. Nobody should use it, so any use is suspicious.'],
    ['Which table shows LDAP queries?', 'IdentityQueryEvents'],
    ['Which table shows Kerberos sign-ins?', 'IdentityLogonEvents'],
    ['Which table shows group changes and replication?', 'IdentityDirectoryEvents'],
    ['Which actions of Defender for Identity work only in Entra ID?', 'Revoke session and Mark as compromised.'],
    ['Who carries out Disable user in Active Directory?', 'The sensor on a domain controller.'],
    ['Which permission do you need for actions in Active Directory?', 'Response (manage).'],
    ['What do the alert ID prefixes aa and ri mean?', 'aa is a classic Defender for Identity alert. ri is one in the newer Defender XDR format.'],
    ['Name two things to contain after a stolen account moved between machines.', 'The account, and each computer it was used from.'],
  ],
  quiz: [
    { q: 'An alert says that a user account asked for service tickets to 30 services in ten seconds. There are no failed sign-ins. What is happening?', o: ['A password spray', 'Kerberoasting', 'A golden ticket is in use', 'DCSync'], a: 1, why: 'Many service tickets at once point to Kerberoasting. The passwords are guessed offline, so no failures appear in your logs.' },
    { q: 'A DCSync alert names HR-PC-14 as the source, with an account from the help desk. What is the best response?', o: ['Exclude the account, because people at the help desk often work with the directory', 'Reset the account\'s password and close the alert', 'Run an antivirus scan on the domain controller', 'Isolate the computer, disable the account, and plan the KRBTGT resets'], a: 3, why: 'A workstation has no reason to ask for replication. Contain both, and assume that all hashes are stolen, KRBTGT included.' },
    { q: 'You reset the KRBTGT password once, right after a DCSync. The next day a golden ticket is still accepted. Why?', o: ['Active Directory still remembers the password before', 'The reset works only for cloud accounts', 'The attacker used a different domain for the ticket', 'Golden tickets never expire'], a: 0, why: 'The last two passwords are remembered. The second reset, at least 10 hours later, removes the stolen one.' },
    { q: 'Which entry in this list is suspicious?', x: 'Directory Services replication\n1  dc-02$      DC-02    03:00\n2  dc-01$      DC-01    03:05\n3  svc-print   PRINT-3  14:12\n4  MSOL_sync   ENTRA-CONNECT 02:30', o: ['Entry 1', 'Entry 2', 'Entry 3', 'Entry 4'], a: 2, why: 'A print server with a service account does not replicate the directory. Entries 1 and 2 are domain controllers, and Entra Connect does it for its sync.' },
    { q: 'An attacker makes a golden ticket for the user "anna". You disable Anna\'s account. What happens?', o: ['The attack is over, because the ticket names Anna', 'The attacker can forge a ticket for another user', 'The attacker is limited to Microsoft 365 from now on', 'The attacker needs Anna\'s new password first'], a: 1, why: 'With the KRBTGT password, the attacker can make a pass for any user. Replace that password twice.' },
    { q: 'You select "Reset risk" for a user in the Defender portal. What does it do?', o: ['It gives the user a new password', 'It closes all open alerts of the user', 'It clears a score in Defender only', 'It lowers the user risk in Entra ID'], a: 2, why: 'It changes the score in Defender and nothing else. Alerts stay open, and the Entra risk stays as it is.' },
    { q: 'A stolen account is used from JUMP-02 to reach several servers. What should you contain first?', o: ['The server with the most alerts', 'The account and JUMP-02', 'The domain controller', 'All service accounts in the domain'], a: 1, why: 'The attacker needs the account and the machine it is used from. Isolating one target lets them go to the next.' },
    { q: 'Defender for Identity shows nothing about an attack on the local administrator account of one laptop. What is the reason?', o: ['Its sensor sees sign-ins at domain controllers only', 'The alert is still in its learning period', 'The laptop is not joined to Entra ID', 'The severity of such attacks is too low to show'], a: 0, why: 'A local account is checked by the laptop itself, so the domain controller never hears of it. Defender for Endpoint covers the device.' },
    { q: 'An attacker took a Kerberos ticket from the memory of one computer and uses it on another. What is this called, and which stage is it?', o: ['Kerberoasting, credential access', 'Golden ticket, persistence', 'DCSync, credential access', 'Pass-the-ticket, lateral movement'], a: 3, why: 'The same ticket on two computers is the sign of pass-the-ticket. It moves the attacker to a new machine.' },
    { q: 'You want to find out who searched the directory for accounts with a service principal name. Which table do you query?', o: ['IdentityDirectoryEvents', 'DeviceLogonEvents', 'IdentityQueryEvents', 'IdentityLogonEvents'], a: 2, why: 'It holds lookups such as LDAP queries. IdentityDirectoryEvents holds changes, and IdentityLogonEvents holds sign-ins.' },
    { q: 'You must end an attacker\'s access with an account that exists in Active Directory and in Entra ID. Which two actions on the identity page do you use? (Choose two.)', o: ['Disable user', 'Reset risk', 'Revoke session', 'Enable user'], a: [0, 2], why: 'Disable user stops new sign-ins in both places. Revoke session ends the open cloud sessions. Reset risk only changes a score.' },
    { q: 'A honeytoken account signs in from a file server at night. The alert has a Medium severity. What do you do?', o: ['Close it, since the account has no rights to anything', 'Investigate the file server as a real intrusion', 'Reset the KRBTGT password at once', 'Exclude the file server from the alert'], a: 1, why: 'The account exists only as bait, so somebody found and used it. Start with the machine that it came from.' },
    { q: 'A service account was Kerberoasted this morning. No sign-in with it looks odd yet. What is the most useful step?', o: ['Wait until the account is misused', 'Reset the password of the user who asked for the tickets, and close', 'Tune the alert for this account', 'Give the service account a long, random password'], a: 3, why: 'The attacker may be guessing right now. A new password makes the stolen ticket useless before the guess succeeds.' },
    { q: 'You filter the alert queue to the product Defender for Identity, but a golden ticket alert is missing. A colleague sees it. What is the likely reason?', o: ['The filter hides the Defender XDR format', 'The alert was merged into a device alert', 'Golden ticket alerts go to Microsoft Sentinel only', 'You need the Global Administrator role'], a: 0, why: 'Identity alerts come in two formats, with two detection sources. Include both in the filter.' },
  ],
};

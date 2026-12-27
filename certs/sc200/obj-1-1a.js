// Lesson 1.1a: email notifications, alert tuning, and correlation in Microsoft Defender XDR.
// The attack alerts, and the backup script that looks like one, are the same as in the practice data in data.js.
import { alertqueue } from './fig-1-1a.js';
const C = { mail: '#3451d1', act: '#0e9f8e', ti: '#8e4ec6', warn: '#d4890b', bad: '#c8333b', off: '#5b6475' };

const data = {
  start: {
    problem: 'Every night the backup sets off the same alert, and every morning you close it. After a month you close it without reading. Then the same alert comes from a laptop in accounts payable, and that one is an attack. How do you silence the backup and still hear about the laptop?',
    idea: 'An alert says <b>what</b> was seen. If it is harmless, that is because of <b>who</b> did it. So never silence the alert itself. Describe the harmless cause so exactly that an attacker does not fit the description. Everything that does not fit must still reach a person.',
    know: ['Find the harmless cause of an alert before you silence it', 'Choose between hide, resolve, and behavior by asking who needs the record later', 'Set an email rule that reaches the right person, and only when it matters', 'Explain why some incidents merge and others stay apart'],
  },
  askMail: {
    q: 'An incident rule sends only one email per incident. At 02:00 the person on call gets an email about a stolen password. By 02:40, alerts about three servers have joined <b>the same incident</b>. What does the inbox tell them?',
    o: [
      ['A second email names the servers', false, 'That is how it works without the setting. What did you give up to stop the many emails?'],
      ['The servers get an incident and an email of their own', false, 'The alerts joined an incident that exists already. How many emails may this incident send?'],
      ['Only that there is an incident', true, 'The email was sent once, when the incident was small. It is like a doorbell: it says that someone must look, not what is happening now. So the person opens the incident itself and reads its current state.'],
    ],
  },
  askHide: {
    q: 'A colleague hides <b>every</b> alert of one type and says: "That is safe. The detection keeps running." Tonight an attacker sets it off. What happens?',
    o: [
      ['Defender stops the attacker, only the alert is missing', false, 'An alert reports something. It does not stop anything by itself. Who usually acts after an alert, and does that person know tonight?'],
      ['The activity is recorded, and nobody is told', true, 'The detection works, and a hunting query would find the alert. But no alert in the queue and no incident means that no person looks. A record helps only if someone has a reason to search for it.'],
      ['Nothing is recorded, because the rule deletes the alert', false, 'Look at the table again, at the column about hunting. What is still there after Hide?'],
      ['The rule notices that the cause is new, and shows the alert', false, 'A rule compares only what you wrote into it. What did your colleague write about the cause?'],
    ],
  },
  example: {
    title: 'Twelve alerts from the warehouse', q: 'The alert <b>Suspicious scheduled task</b> came 12 times in two weeks. A scheduled task starts a program at a set time. This case is made up. Read how an analyst gets from the noise to a rule.',
    rows: [
      ['All 12 come from warehouse computers. Each time, <code>LabelPrint.exe</code> made the task.', 'Tempting: "Always harmless, so hide this alert type." But attackers make scheduled tasks too, so that their program starts again. The type covers them as well.', 'Write the rule about the <b>cause</b>, LabelPrint.exe, not about the alert.'],
      ['Every time the same folder under Program Files, and the same signer: the company that signed the file.', 'A file name proves little, because anyone can name a file LabelPrint.exe. The right name in the right folder with the right signature is much harder to copy.', 'Join name, folder, and signer with AND.'],
      ['The insurer may ask for proof that nobody ignores such alerts.', 'Tempting: hide them, because nobody works on them. But Hide makes no incident, so there is no closed case to show. A behavior leaves no alert and no incident either.', 'Choose <b>Resolve alert</b>.'],
      ['A week later one alert stays open: LabelPrint.exe, but in a Downloads folder.', 'The rule is not broken. This one does not fit the description, and so it still reaches you.', 'Investigate it like any other alert.'],
    ],
    end: 'find who set it off, describe that cause with several facts, then ask who needs the record later.',
  },
  askStory: {
    q: 'A bad link, a stolen session, and a strange inbox rule: three alerts about one person, each of medium severity. Why is <b>one incident</b> better than three?',
    o: [
      ['Together they show a story that no single alert shows', true, 'Alone, each has a harmless explanation. In order, they read: someone got in, and now hides in the mailbox. Three analysts with one alert each could close all three.'],
      ['There are fewer rows to close', false, 'That is pleasant, but tuning does that too. What does an analyst understand from all three that they miss with one?'],
      ['The first alert is the cause, so the others can be ignored', false, 'The later alerts tell how far the attacker got. What would you miss if you read only the first?'],
    ],
  },
  askSup: {
    q: 'A Sentinel rule looks for sign-ins from two countries. Suppression is on, for 5 hours. At 09:00 it fires for Priya. At 10:00 the same thing happens to Sam. What do you see at 10:00?',
    o: [
      ['An alert for Sam, because suppression is about Priya', false, 'That would be so if suppression looked at the person. What does it stop: one user, or the rule?'],
      ['An alert for Sam that is already closed', false, 'A closed alert has to be made first. Is anything looking for sign-ins at 10:00?'],
      ['No alert, but a record in the behavior tables', false, 'That is an action of alert tuning, in Defender XDR. What does the word suppression mean in this product?'],
      ['Nothing', true, 'The whole rule is stopped until 14:00, so nobody asks the question about Sam. In Defender XDR, tuning works after the detection. Here, the detection itself pauses. That is why it is a poor cure for one noisy user.'],
    ],
  },
  recall: { id: '11a', items: [
    ['An alert was harmless 28 times. Why do you not hide the alert type?', 'Because the type says only what was seen. The next one can be an attacker who does the same thing. You describe the harmless cause, and the rest stays visible.'],
    ['How do you choose between hide, resolve, and behavior?', 'Ask who needs it later. Nobody: hide. Someone who counts or checks closed cases: resolve. Hunters: behavior.'],
    ['Why is a file name alone a weak condition?', 'An attacker can give a file any name. Folder, name, and signer together are much harder to copy.'],
    ['Two incidents are about the same attack. Why might Defender leave them apart?', 'Because people have already decided different things: different owners, different classifications, or one is closed. A Sentinel alert also stays apart if its workspace is secondary, or if its rule is left out of correlation.'],
    ['Why is suppression in a Sentinel rule riskier than alert tuning?', 'Tuning changes an alert that was made. Suppression stops the whole rule for a time, so other users and devices are not checked either.'],
  ] },
  path: {
    title: 'What happens before you see it', rows: [
      ['Detection', 'A Defender product notices something', 'Every product raises alerts: email, devices, identities, and cloud apps. Sentinel rules raise them too.', C.off],
      ['Tuning', 'Do we already know this one is harmless?', 'A tuning rule can hide the alert, close it, or turn it into a quiet record. The detection itself keeps running.', C.warn],
      ['Correlation', 'Does it belong to something bigger?', 'Defender compares accounts, devices, files, and times. Related alerts go into one incident, which is one case to investigate.', C.act],
      ['Notification', 'Should someone get an email?', 'An email rule tells people about the incidents, actions, or reports you choose.', C.mail],
    ],
    end: 'Tuning makes the queue shorter. Correlation makes the stories longer. Notifications only tell people: they change nothing in the queue.',
  },
  rules: {
    title: 'Which email rule?', layout: 'chips',
    cmp: { cols: ['Sends an email when', 'You choose', 'Where'], rows: [
      ['An incident is created or updated', 'Severity, source, device groups, one email per incident', 'Defender XDR, Incidents tab'],
      ['Someone, or Defender itself, acts on a device, email, or account. Not for actions of a custom detection rule', 'Manual or automated, which actions, completed or failed', 'Defender XDR, Actions tab'],
      ['Microsoft publishes or updates a report about a threat', 'All reports, or a type or tag such as Ransomware', 'Defender XDR, Threat analytics tab. The exam outline calls it Threat intelligence'],
      ['A weakness is found on your devices, or gets a public exploit', 'Which events, and from which severity', 'Endpoints, Vulnerabilities tab'],
      ['A Defender for Identity sensor has a problem', 'Recipients', 'Identities, Health issues notifications'],
    ] },
    items: [
      { k: 'Incidents', color: C.mail, text: 'An incident grows as alerts join it, and each update can send another email. <b>Send only one notification per incident</b> stops that.' },
      { k: 'Actions', color: C.act, text: 'Automated means automatic investigation and attack disruption. The email says if the action worked. Actions from a custom detection rule are <b>not</b> covered.' },
      { k: 'Threat analytics', color: C.ti, text: 'The exam outline calls this <b>Threat intelligence</b>. These are reports about attackers, written by Microsoft. They are not your alerts, and not lists of bad addresses.' },
      { k: 'Vulnerabilities', color: C.off, text: 'A different page: <b>Settings &gt; Endpoints &gt; General &gt; Email notifications</b>. The same page has rules for endpoint alerts.' },
      { k: 'Identity health', color: C.off, text: 'For example, when the sensor on a domain controller stops reporting. A silent sensor looks the same as a quiet day.' },
    ],
  },
  mail: {
    title: 'Build an email rule', fields: [
      { k: 'type', t: 'Tab', o: [['inc', 'Incidents'], ['act', 'Actions'], ['ta', 'Threat analytics']] },
      { k: 'sev', t: 'Alert severity', multi: true, when: { type: 'inc' }, o: [['high', 'High'], ['med', 'Medium'], ['low', 'Low'], ['info', 'Informational']] },
      { k: 'once', t: 'Only one notification per incident', when: { type: 'inc' }, o: [['on', 'On'], ['off', 'Off']] },
      { k: 'src', t: 'Action source', when: { type: 'act' }, o: [['man', 'Manual'], ['auto', 'Automated'], ['both', 'Both']] },
      { k: 'stat', t: 'Action status', multi: true, when: { type: 'act' }, o: [['done', 'Completed'], ['fail', 'Failed']] },
      { k: 'grp', t: 'Device groups', when: { type: ['inc', 'act'] }, o: [['all', 'All'], ['srv', 'Servers'], ['lap', 'Staff laptops']] },
      { k: 'rep', t: 'Reports', when: { type: 'ta' }, o: [['all', 'All new and updated'], ['ran', 'Tag: Ransomware']] },
      { k: 'name', t: 'Rule name', when: { type: 'ta' }, o: [['a', 'Ransomware reports'], ['b', 'Ransomware-reports'], ['c', 'RansomwareReports']] },
    ],
    tasks: [
      { id: '11a-oncall', t: 'On call', q: 'The person on call must wake up for <b>high severity incidents on servers</b>, and for nothing else. Last week one growing incident sent 14 emails. That must not happen again.', start: { type: 'act', sev: ['high', 'med'], once: 'off', grp: 'all' }, want: { type: 'inc', sev: ['high'], once: 'on', grp: 'srv' }, why: { type: 'The Actions tab tells you what was done about a threat. The person on call wants to hear about the incident itself.', sev: 'Only High should wake someone at night. Medium and lower can wait for the morning.', once: 'While this is off, every update of the incident can send another email. That is where the 14 came from.', grp: 'The request is about servers only.' }, note: 'The severity stays as it was asked. Raising it to stop the 14 emails would not work, because they were all about one high incident.' },
      { id: '11a-auto', t: 'Automatic actions', q: 'The manager wants an email whenever <b>Defender acts by itself</b> on any device, <b>also when the action fails</b>. Device groups added next year must be included.', start: { type: 'inc', sev: ['high'], once: 'on', grp: 'srv', src: 'both', stat: ['done'] }, want: { type: 'act', src: 'auto', stat: ['done', 'fail'], grp: 'all' }, why: { type: 'An incident email tells you about the attack. It does not tell you that a device was isolated, or that isolating it failed.', src: 'Manual actions are done by your own team. The manager asked only for what Defender does by itself.', stat: 'A failed action is the one that needs a person. Choose both.', grp: 'All covers today\'s groups and the ones you add later.' }, note: 'Automated covers automatic investigation and attack disruption.' },
      { id: '11a-report', t: 'Reports', q: 'The security lead wants to read what Microsoft writes about <b>ransomware</b>, and nothing about other threats. This tab accepts only letters and numbers in a rule name.', start: { type: 'inc', sev: ['high'], once: 'on', grp: 'all', rep: 'all', name: 'a' }, want: { type: 'ta', rep: 'ran', name: 'c' }, why: { type: 'Incidents happen in your company. The lead wants Microsoft\'s reports about threats in the world.', rep: 'This sends every report, also about phishing and spying.', name: 'A name here accepts only English letters and numbers: no spaces, no dashes, no underscores.' }, note: 'On the exam, "Threat intelligence notifications" means this tab.' },
    ],
    end: 'The last step of the real wizard has <b>Send test email</b>. Use it, so that you notice a typing mistake in an address today, and not during an attack.',
  },
  actions: {
    title: 'Three ways to tune an alert', layout: 'chips',
    cmp: { cols: ['In the alert queue', 'Incident', 'Where to hunt for it later', 'Works for'], rows: [
      ['Not shown', 'None', 'AlertInfo and AlertEvidence', 'Defender for Endpoint only'],
      ['Shown as resolved', 'Made, already resolved', 'AlertInfo and AlertEvidence', 'Most products'],
      ['Not shown', 'None', 'BehaviorInfo and BehaviorEntities', 'Not Office 365, not Defender for Cloud'],
    ] },
    items: [
      { k: 'Hide alert', color: C.off, text: 'For pure noise. The alert is not deleted: a hunting query still finds it.' },
      { k: 'Resolve alert', color: C.act, text: 'For known activity that you must be able to <b>count or show</b> later. It is closed before anyone sees it.' },
      { k: 'Set as behavior', color: C.ti, text: 'For activity that means little alone but can be useful in a hunt. It becomes a behavior: a record of what happened, with no alert.' },
    ],
  },
  check: {
    title: 'Before you tune: who set it off?', tasks: [
      { id: '11a-who', t: 'Which devices', q: 'The same alert, <code>Suspicious PowerShell command line</code>, fired twice in the practice week. Everybody says "that is just the backup". <b>Show the devices in those alerts.</b> The device rows in AlertEvidence have the entity type <code>Machine</code>.', s: 'AlertEvidence\n| where Title == "Suspicious PowerShell command line"\n', a: 'AlertEvidence\n| where Title == "Suspicious PowerShell command line"\n| where EntityType == "Machine"\n| project Timestamp, DeviceName', need: ['Timestamp', 'DeviceName'], hint: 'Add <code>| where EntityType == "Machine"</code>, then <code>| project Timestamp, DeviceName</code>.', note: 'Two devices, not one. FILE-01 runs the backup. AP-LT-07 is a laptop, and it runs no backup.' },
      { id: '11a-parent', t: 'What started it', q: 'Now look at what started PowerShell with a hidden or encoded command. Count the starts <b>by device and by the program that started it</b> (<code>InitiatingProcessFileName</code>).', s: 'DeviceProcessEvents\n| where FileName =~ "powershell.exe"\n| where ProcessCommandLine has_any ("EncodedCommand", "enc")\n| summarize ', a: 'DeviceProcessEvents\n| where FileName =~ "powershell.exe"\n| where ProcessCommandLine has_any ("EncodedCommand", "enc")\n| summarize Starts = count() by DeviceName, InitiatingProcessFileName', hint: 'Finish the last line: <code>summarize Starts = count() by DeviceName, InitiatingProcessFileName</code>.', note: 'Six starts by BackupAgent.exe are the backup. The one by RemoteSupport.exe is the attack. The starting program is your condition.' },
    ],
  },
  queue: {
    title: 'Clean this queue without losing the attack',
    groups: [
      { k: 'ps', t: 'Suspicious PowerShell command line', src: 'Defender for Endpoint', n: 29, attack: 1, about: 'BackupAgent.exe on FILE-01 runs an approved script each night. That explains 28 of them. <b>Nobody needs a record of it.</b>', when: 'BackupAgent.exe started it', want: ['hide', 'cond'], leave: 'You open 29 alerts by hand. After the tenth backup, the odd one is easy to miss.', join: 'Nothing changes. Defender already correlates its own alerts.', all: 'The 29th alert came from RemoteSupport.exe on AP-LT-07: the attack. Your rule hides it too.', cond: { hide: 'The 28 backup alerts are gone. The one from RemoteSupport.exe stays.', resolve: 'The right 28 alerts, but each still makes a resolved incident that nobody asked for.', behavior: 'The right 28 alerts, but the backup now fills the behavior tables that hunters read.' }, hint: 'The backup is pure noise, and nobody needs a record. Hide it, but only when BackupAgent.exe is the cause.' },
      { k: 'scan', t: 'Network scans', src: 'Defender for Endpoint', n: 28, attack: 0, about: 'The team\'s own scanner, SCAN-01, looks for weak spots every night. <b>The manager wants the number of scans every month.</b>', when: 'the device is SCAN-01', want: ['resolve', 'cond'], leave: '28 alerts to open and close by hand, always with the same answer.', join: 'Nothing changes. Defender already correlates its own alerts.', all: 'The scanner is quiet, but so is anyone else who scans your network. The first sign of an attacker would be gone.', cond: { hide: 'Quiet, but hidden alerts make no incident, so the manager\'s list stays empty.', resolve: 'Each scan is closed by itself and still counted. A scan from another device stays open.', behavior: 'Quiet, but there is no alert or incident left to count.' }, hint: 'The manager wants to count them. Resolve keeps a closed record of each one. Limit it to SCAN-01.' },
      { k: 'svc', t: 'Suspicious remote service installation', src: 'Defender for Identity', n: 23, attack: 1, about: 'The help desk\'s DeployAgent.exe installs software from a distance: 22 alerts. <b>No one has to check them, but hunters want to look back at them.</b>', when: 'DeployAgent.exe did it', want: ['behavior', 'cond'], leave: '23 alerts to open. One of them is svc-backup on JUMP-02, which is not the help desk.', join: 'Nothing changes. Defender already correlates its own alerts.', all: 'One of these was svc-backup, moving to JUMP-02 at 16:10. Your rule covers that one too.', cond: { resolve: 'Quiet, but each one still makes a resolved incident. Hunters asked for the activity, not for closed cases.', behavior: 'The 22 installs wait in the behavior tables for a hunt. The one by svc-backup stays an alert.' }, hint: 'No triage, but worth a look in a hunt: that is what a behavior is. Limit it to DeployAgent.exe.' },
      { k: 'signin', t: 'Sign-in from two countries', src: 'your own Sentinel rule', n: 2, attack: 2, about: 'Both are about Priya Nair, on Monday morning. They sit in <b>an incident of their own</b>, while Defender has another incident about Priya.', when: 'the account is priya.nair', condAll: true, want: ['join'], leave: 'Two incidents about one attack. Alerts from Sentinel analytics rules are left out of correlation by default.', join: 'The two alerts can now join Defender\'s incident about Priya. This counts for new alerts, not for old ones.', all: 'Both alerts were the attack. They are closed before anyone reads them.', cond: { resolve: 'An attacker is using Priya\'s account. This rule closes every warning about it.', behavior: 'An attacker is using Priya\'s account. This rule turns every warning about it into a quiet record.' }, hint: 'These alerts are real. The problem is that they are apart from the rest of the story.' },
      { k: 'bec', t: 'Alerts about Priya\'s mailbox and session', src: 'Defender XDR and Defender for Office 365', n: 3, attack: 3, about: 'A bad link, a stolen session, and a strange inbox rule, all within half an hour. Defender put them <b>in one incident</b> already.', when: 'the account is priya.nair', condAll: true, want: ['leave'], leave: 'Three alerts, one incident, one story.', join: 'There is no such switch for these. Defender correlates its own alerts without being asked.', all: 'These three alerts are the start of the attack. Now nobody sees them.', cond: { resolve: 'These three alerts are the start of the attack. Now nobody sees them.', behavior: '' }, hint: 'Nothing is wrong here. These are real alerts, grouped as they should be.' },
      { k: 'glass', t: 'Emergency account was used', src: 'your own Sentinel rule', n: 2, attack: 0, about: 'The account for emergencies is tested twice a month. The auditors want <b>one separate incident for each use</b>.', when: 'the account is the emergency account', condAll: true, want: ['leave'], leave: 'Rules in Sentinel are left out of correlation by default, so each use makes its own incident.', join: 'Now Defender may put a test into some other incident, and the auditors cannot find it.', all: 'The auditors asked for one incident to check for each use. Closing them unread defeats the purpose.', cond: { resolve: 'If an attacker uses this account, the warning is closed before anyone reads it.', behavior: 'If an attacker uses this account, there is no alert at all.' }, hint: 'The auditors want separate incidents that a person reads. The default already does that.' },
    ],
    done: 'From 87 alerts to 9: the seven alerts of the attack, now one story, and two tests for the auditors.',
    end: 'Four weeks of alerts, made up for this exercise. The attack is the one from the practice data.',
  },
  tool: {
    title: 'Which tool stops the noise?', items: [
      { q: 'A company tool sets off the same Defender alert every day. The detection must keep running for everything else.', o: ['Antivirus exclusion', 'Alert tuning rule', 'Turn off the detection'], a: 1, why: 'Tuning changes what happens to the alert. An exclusion would make the antivirus skip the file, and the alert can still come.' },
      { q: 'Your own signed program is blocked as harmful, on every device. You trust it fully.', o: ['Allow indicator', 'Alert tuning rule', 'Correlation'], a: 0, why: 'Tuning only quiets the alert, and the block would stay. An Allow indicator says that the item itself is trusted.' },
      { q: 'One Sentinel rule must always make an incident of its own, even if the default changes.', o: ['Hide the alerts of that rule', 'Give the rule a very low severity instead', 'Set correlation to Disabled in the rule'], a: 2, why: 'Each analytics rule can overrule the tenant default: Enabled or Disabled.' },
      { q: 'A test virtual machine in Azure sets off Defender for Cloud alerts until Friday.', o: ['Hide alert, as a tuning rule in Defender XDR', 'Suppression rule in Defender for Cloud', 'Antivirus exclusion'], a: 1, why: 'Hide works only for Defender for Endpoint. Suppression rules in Defender for Cloud can have an end date.' },
      { q: 'A penetration test runs for two weeks and fills Sentinel with incidents.', o: ['Automation rule with an expiration date', 'Tuning rule that hides every alert type', 'Turn off the analytics rules'], a: 0, why: 'The automation rule closes the matching incidents and stops by itself. Lesson 1.1e builds one.' },
    ],
  },
  merge: {
    id: '11a-merge', title: 'Which pairs stay apart?', q: 'Each row is two incidents about the same attack. <b>Tap the pairs that Defender will not merge.</b>', cols: ['First incident', 'Second incident'],
    rows: [
      { c: ['Email alert about Sam', 'Endpoint alert about Sam\'s laptop'], hit: false, why: 'Merges. Different products are no problem: joining them is the whole point.' },
      { c: ['Assigned to Ana', 'Assigned to Ben'], hit: true, why: 'Stays apart. Two owners mean that two people are working. Give both the same owner.' },
      { c: ['High severity', 'Low severity'], hit: false, why: 'Merges. Severity does not matter here.' },
      { c: ['Closed on Friday', 'Opened on Monday'], hit: true, why: 'Stays apart. A closed incident takes no more alerts from a merge.' },
      { c: ['Classified: true positive', 'Classified: false positive'], hit: true, why: 'Stays apart. People have already given different answers.' },
      { c: ['Defender incident', 'Sentinel alert from the primary workspace, correlation enabled'], hit: false, why: 'Merges. Alerts from the primary workspace can join Defender\'s.' },
      { c: ['Defender incident', 'Sentinel alert from a secondary workspace'], hit: true, why: 'Stays apart. Only the primary workspace takes part in correlation.' },
    ],
    ok: 'Owner, status, classification, and workspace keep incidents apart. If you need them together, change that, or move the alerts by hand.',
  },
};
const row = (l, ...c) => `<tr>${c.map((x, i) => `<td${i ? ` data-l="${l[i]}"` : ''}>${x}</td>`).join('')}</tr>`;
const SUP = ['', 'What it does', 'When the alert is made'], WC = ['', 'Finds', 'Does not find'];

export default {
  id: '1-1a', minutes: 50, widgets: { alertqueue },
  summary: 'Quiet the alerts that you know are harmless, without hiding an attack. Then make sure that the right person gets an email about the rest.',
  sections: [
    { id: 'path', title: 'From detection to inbox', covers: [0, 1], html: `
<p class="lede">Microsoft Defender XDR collects the alerts of all Defender products in one queue. Between a detection and a person stand three separate settings. Each one answers its own question.</p>
<div data-w="steps" data-d="path"></div>` },
    { id: 'email', title: 'Email notifications', covers: [0], html: `
<p class="lede">Someone who gets too many emails stops reading them. So a good rule is one that sends little.</p>
<p>To find the right rule, ask what the person wants to hear about: an attack here, something that was done about it, or news about threats in the world.</p>
<div data-w="explorer" data-d="rules"></div>
<div data-w="ask" data-d="askMail"></div>
<div data-w="form" data-d="mail"></div>
<h3>Where it is, and who may</h3>
<ul class="dense">
<li><b>Settings &gt; Microsoft Defender XDR &gt; General &gt; Email notifications</b>, with the tabs Incidents, Actions, and Threat analytics.</li>
<li>You need the permission <b>Manage security settings</b>, or the Security Administrator role.</li>
<li>With role-based access, you can only make rules for device groups that you manage. Only a Global Administrator can manage a rule for all device groups.</li>
<li>If a device group is deleted, it disappears from the rules too. A rule that had only that group is deleted.</li></ul>
<div class="callout note"><b>No email arriving?</b> First look in the junk folder and the mail filters. And remember that a new recipient hears only about incidents that arrive after they were added.</div>` },
    { id: 'tuning', title: 'Tune an alert', covers: [1], html: `
<p class="lede">Tuning says what to do with an alert that you already understand. The older name is suppression.</p>
<p>Think of a watchdog that barks at the mail carrier. You do not teach it to stop barking at people. You teach it to know the mail carrier. A tuning rule has the same two parts: <b>conditions</b> say who the mail carrier is, and an <b>action</b> says what happens instead of barking.</p>
<div data-w="explorer" data-d="actions"></div>
<p>The three actions differ in what is left afterwards. So choose by asking who will want to look at it again.</p>
<div data-w="ask" data-d="askHide"></div>
<div data-w="worked" data-d="example"></div>
<p>Now check a cause yourself. Everybody says that it is just the mail carrier. Is it?</p>
<div data-w="kql" data-d="check"></div>
<h3>How to make a tuning rule</h3>
<ul class="dense">
<li>From an alert: open it and select <b>Tune alert</b>. This matches the <b>type</b> of alert, not its title.</li>
<li>From the settings: <b>Settings &gt; Microsoft Defender XDR &gt; Alert tuning &gt; Add new rule</b>. Here you can also match the title.</li>
<li>Conditions use evidence, such as a file, a process, or a scheduled task. Join them with AND and OR, up to 200 in one rule.</li>
<li>You need the Security Administrator role, or the permission <b>Detection tuning (manage)</b>.</li></ul>
<h3>Wildcards in a condition</h3>
<p><b>Equals</b> and <b>Not equals</b> compare the whole text letter by letter, and there a star means "anything". <b>Contains</b> searches for the text just as you typed it, so a star is only a star. Every row follows from that.</p>
<div class="scroll"><table class="t stk"><thead><tr><th>Condition</th><th>Finds</th><th>Does not find</th></tr></thead><tbody>
${row(WC, 'Equals <code>C:\\Tools\\*</code>', 'Anything in that folder', '<code>c:\\tools\\a.exe</code>, because capital letters count')}
${row(WC, 'Contains <code>C:\\Tools\\</code>', 'Any path with that text, in capitals or not', 'Other folders')}
${row(WC, 'Contains <code>C:\\Tools\\*</code>', 'Only a path with a real star in it', 'Everything you wanted')}
${row(WC, 'Address <code>192.0.2.0/24</code>', 'All addresses in that range', '<code>192.0.2.*</code> is not accepted')}
</tbody></table></div>
<p>File hashes, account names, severity, and the alert type take no star at all.</p>` },
    { id: 'queue', title: 'Clean a queue', covers: [1], html: `
<p class="lede">Six groups of alerts, and an attack is hidden among them. For each group, ask who caused it and who needs the record. Then choose the <b>narrowest</b> rule that does the job.</p>
<div data-w="alertqueue" data-d="queue"></div>
<p>Tuning is not the only way to stop noise. First ask what disturbs you: the alert, a block, or the incident.</p>
<div data-w="pick" data-d="tool"></div>` },
    { id: 'correlation', title: 'One attack, one incident', covers: [1], html: `
<p class="lede">One attack touches email, accounts, and devices, and each product sees only its own part. Correlation puts the parts together, because they share an account, a device, or a file.</p>
<div data-w="ask" data-d="askStory"></div>
<p>Most of this is automatic. Sentinel analytics rules are the exception: you wrote them yourself, and each keeps its own incidents until you decide otherwise.</p>
<div class="scroll"><table class="t stk"><thead><tr><th>Alerts from</th><th>By default</th><th>Where to change it</th></tr></thead><tbody>
${row(['', 'By default', 'Where to change it'], 'Defender products', 'Correlated', 'No switch')}
${row(['', 'By default', 'Where to change it'], 'Custom detection rules', 'Correlated', 'In each rule (preview)')}
${row(['', 'By default', 'Where to change it'], 'Sentinel analytics rules', '<b>Not</b> correlated', 'One switch for the tenant, and Incident settings in each rule')}
</tbody></table></div>
<p>Defender can also merge two incidents that exist already. It holds back when <b>people</b> have already decided different things about them. Alerts from Sentinel can take part only if they come from the <b>primary workspace</b>, the main one that is connected to Defender.</p>
<div data-w="triage" data-d="merge"></div>
<h3>The settings</h3>
<ul class="dense">
<li>The switch for the tenant: <b>System &gt; Settings &gt; Microsoft Defender XDR &gt; Rules &gt; Incident correlation</b>. It is off.</li>
<li>In an analytics rule, <b>Incident settings</b> offers Tenant default, Enabled, and Disabled. The choice is written at the very start of the rule's description: <code>#INC_CORR#</code> to include, <code>#DONT_CORR#</code> to leave out. You need the role Microsoft Sentinel Contributor.</li>
<li>A change counts for new alerts only.</li>
<li>When two incidents merge, one is closed and gets the tag <b>Redirected</b>. You cannot choose which one. Two incidents also stay apart if the result would hold too many entities.</li>
<li>Defender for Endpoint can also keep incidents apart by device group. Microsoft does not recommend it in general.</li></ul>` },
    { id: 'names', title: 'Three things called suppression', covers: [1], html: `
<p class="lede">Read which product the question names. Then ask whether the detection still runs. That is the difference that matters.</p>
<div class="scroll"><table class="t stk"><thead><tr><th>Where</th><th>What it does</th><th>Is the alert made?</th></tr></thead><tbody>
${row(['', 'What it does', 'Is the alert made?'], 'Defender XDR: alert tuning, once called alert suppression', 'Hides, resolves, or turns the alert into a behavior', 'Yes, and hunting still finds it')}
${row(['', 'What it does', 'Is the alert made?'], 'Defender for Cloud: suppression rules', 'Dismisses matching alerts about Azure resources, with an end date if you want one', 'Yes, but dismissed')}
${row(['', 'What it does', 'Is the alert made?'], 'Sentinel: suppression in an analytics rule', 'Stops the whole rule for a time after it fires', '<b>No</b>. The rule does not run')}
</tbody></table></div>
<div data-w="ask" data-d="askSup"></div>
<details class="deep"><summary>Microsoft's own tuning rules</summary><div><ul class="dense">
<li>Since April 2026, built-in rules quiet known harmless alerts from Defender for Endpoint and Defender for Office 365. You can turn each one off.</li>
<li>They do not affect email notifications or automatic investigation. If an investigation finds something bad, the alert comes back.</li>
<li>They do not touch custom detections or your own indicators.</li>
<li>If you use the Phishing Triage Agent, turn off the built-in rule about email reported by users. The agent does not look at suppressed alerts.</li></ul></div></details>
<details class="deep"><summary>Defender for Cloud suppression rules</summary><div><ul class="dense">
<li><b>Defender for Cloud &gt; Security alerts &gt; Suppression rules</b>. One rule covers a subscription. For many subscriptions, use Azure Policy.</li>
<li>The alert must have fired at least once before you can make a rule for it.</li>
<li><b>Simulate</b> shows what the rule would have dismissed. Deleting a rule does not bring those alerts back.</li></ul></div></details>` },
  ],
  data,
  traps: [
    'Threat intelligence notifications on the exam means the Threat analytics tab: reports by Microsoft, not indicators.',
    'An Actions email rule does not cover actions that a custom detection rule takes.',
    'Hide does not delete. The alert is still in AlertInfo and AlertEvidence.',
    'Hide works for Defender for Endpoint alerts only.',
    'Set as behavior moves the record to BehaviorInfo and BehaviorEntities.',
    'An antivirus exclusion is not alert tuning. It makes the scanner skip a file, and the alert may still come.',
    'Alerts from Sentinel analytics rules are not correlated by default. That is not a fault.',
    'Incidents with different owners do not merge.',
  ],
  cards: [
    ['Which three tabs does the email notifications page of Defender XDR have?', 'Incidents, Actions, and Threat analytics.'],
    ['One incident sends 14 emails. What do you turn on?', 'Send only one notification per incident.'],
    ['Which email rule reports that attack disruption isolated a device?', 'An Actions rule, with the source set to automated.'],
    ['Which characters may the name of a Threat analytics rule have?', 'English letters and numbers only. No spaces.'],
    ['Where are email rules about new vulnerabilities?', 'Settings, Endpoints, Email notifications, Vulnerabilities tab.'],
    ['What is the older name of alert tuning?', 'Alert suppression.'],
    ['What are the three tuning actions?', 'Hide alert, Resolve alert, and Set as behavior.'],
    ['Which tuning action keeps a closed incident that you can count?', 'Resolve alert.'],
    ['Which tuning action works only for Defender for Endpoint?', 'Hide alert.'],
    ['Where does an alert go when you set it as a behavior?', 'To the hunting tables BehaviorInfo and BehaviorEntities.'],
    ['How many conditions can one tuning rule have?', '200'],
    ['Does Tune alert, started from an alert, match the title or the type?', 'The type. To match a title, make the rule in the settings.'],
    ['With which operators does the star wildcard work in a tuning rule?', 'Equals and Not equals.'],
    ['How do you write a range of addresses in a tuning condition?', 'With a slash, such as 192.0.2.0/24.'],
    ['Are Sentinel analytics rules correlated by default?', 'No. The tenant switch is off.'],
    ['Are custom detections correlated by default?', 'Yes. You can turn it off in each rule.'],
    ['Which tag keeps an analytics rule out of correlation?', '#DONT_CORR#, at the very start of the description.'],
    ['Name three things that stop two incidents from merging.', 'One is closed, they have different owners, or they have different classifications.'],
    ['What does the tag Redirected mean?', 'The incident was merged into another one and closed.'],
    ['What does suppression do in a Sentinel analytics rule?', 'It stops the rule for a time after it raises an alert.'],
  ],
  quiz: [
    { q: 'The on-call engineer gets a new email each time an alert joins the same incident. The engineer must still hear about every new high severity incident. What should you change?', o: ['Raise the severity threshold in the email rule', 'Turn on one notification per incident', 'Limit the rule to one device group', 'Add a tuning rule for those alerts'], a: 1, why: 'The emails are updates about one incident. The severity is already right, and a smaller scope would drop other incidents.' },
    { q: 'A manager wants an email whenever attack disruption contains something, and also when that fails. Which rule do you create?', o: ['Actions rule, automated source, completed and failed', 'Incidents rule, high severity, all device groups', 'Threat analytics rule with the tag Ransomware', 'Actions rule, manual source, completed and failed'], a: 0, why: 'Attack disruption is an automated action. An Incidents rule reports the attack, not what was done and whether it worked.' },
    { q: 'You have a custom detection rule that isolates devices. The Actions email rule never reports it. Why?', o: ['The email rule needs a device group', 'Isolation is reported only as an incident', 'Actions rules do not support custom detections', 'The email rule covers only actions done by hand'], a: 2, why: 'This is a documented limit. No setting in the rule changes it.' },
    { q: 'A vulnerability scanner sets off the same Defender for Endpoint alert each night. Nobody should have to open it, but the auditors want a list of closed incidents each month. What do you create?', o: ['An antivirus exclusion for the folder of the scanner\'s program', 'A tuning rule for the scanner that hides every alert', 'A tuning rule for the scanner that resolves the alert', 'A tuning rule for the scanner that sets a behavior'], a: 2, why: 'Only Resolve makes an incident that is already closed. Hide and behavior make no incident at all.' },
    { q: 'You hid an alert with a tuning rule last month. Now you need to know how often it would have appeared. What is true?', o: ['It is lost, because Hide deletes the alert', 'It is in AlertInfo, and a query can count it', 'It is in BehaviorInfo, and a query can count it', 'It comes back when you delete the rule'], a: 1, why: 'Hide takes the alert out of the queue, not out of the hunting tables. BehaviorInfo is for Set as behavior.' },
    { q: 'A tuning rule has this condition. It matches nothing, although programs in that folder set off alerts. What is wrong?', x: 'File path   Contains   C:\\Tools\\*', o: ['Contains treats the star as a normal character', 'Contains works only together with the file\'s hash', 'A tuning rule cannot use a file path', 'The path must have a star at both ends'], a: 0, why: 'The star is a wildcard only with Equals and Not equals. Take the star away, or use Equals.' },
    { q: 'Alerts from your new Sentinel analytics rules never join Defender\'s incidents. The workspace is the primary one. What is the most likely reason?', o: ['The rules run less often than Defender checks for them', 'The rules have no entity mapping', 'Correlation is off for analytics rules by default', 'The alerts have a lower severity than Defender\'s'], a: 2, why: 'The tenant default leaves analytics rules out. Turn it on in the rule or for the tenant. Severity plays no part.' },
    { q: 'You want attack stories to include Sentinel alerts. One compliance rule must still make its own incident every time. What do you set?', o: ['Tenant default on, and Disabled in the compliance rule', 'Tenant default off, and Disabled in the compliance rule', 'Tenant default on, and a tuning rule for the compliance alert', 'Tenant default off, and a lower severity for the compliance rule'], a: 0, why: 'The setting in a rule overrules the tenant default. With the default off, none of the other rules would join.' },
    { q: 'Two open incidents are clearly about the same laptop, but Defender keeps them apart. Which reasons are possible? (Choose two.)', o: ['They have different severities', 'They are assigned to different people', 'They come from different products', 'They have different classifications', 'One of them has more alerts'], a: [1, 3], why: 'Defender does not mix the work of two people or two different verdicts. Severity, product, and size do not matter.' },
    { q: 'A test server in Azure sets off Defender for Cloud alerts during a project that ends on Friday. What is the best way to dismiss them?', o: ['A tuning rule in Defender XDR that hides them', 'A suppression rule in Defender for Cloud with an end date', 'Turning off the Defender for Cloud plan for servers until Friday', 'Suppression in a Sentinel analytics rule'], a: 1, why: 'It covers only the matching alerts and ends by itself. Hide is for Defender for Endpoint, and turning off the plan leaves the server unprotected.' },
    { q: 'Your team sees hundreds of alerts about a script used by IT. The alerts need no triage, but the hunting team wants the activity kept apart from alerts. Which action fits?', o: ['Resolve alert', 'Hide alert', 'Allow indicator', 'Set as behavior'], a: 3, why: 'A behavior is a record for hunting, in its own tables, with no alert and no incident.' },
    { q: 'Which statement about the exam topic "Threat intelligence notifications" is right?', o: ['You get an email when an indicator matches a device', 'You get an email when Microsoft publishes a threat report', 'You get an email when a threat hunter leaves a comment', 'You get an email when an indicator is about to expire'], a: 1, why: 'It is the Threat analytics tab. The reports describe attackers and their methods.' },
    { q: 'A tuning rule for "suspicious PowerShell" was made from an alert about the backup server, without conditions. What is the danger?', o: ['The backup stops, because its script is blocked', 'The detection is turned off for the backup server', 'An attacker\'s PowerShell alert is hidden as well', 'The rule ends after the next alert of that type'], a: 2, why: 'Without a condition, the rule covers every alert of the type on every device. Add the program that starts the script.' },
    { q: 'Which role or permission lets an analyst create alert tuning rules without giving more than needed?', o: ['Global Administrator', 'Security Reader', 'Response (manage)', 'Detection tuning (manage)'], a: 3, why: 'This permission covers tuning, custom detections, and indicators. Response is for acting on devices, and a reader changes nothing.' },
  ],
};

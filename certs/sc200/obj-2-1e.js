// Lesson 2.1e: alerts from Microsoft Purview (data loss prevention and insider risk).
// Raj Patel's downloads and all counts about them come from the practice data in data.js.
import { respond } from './fig-2-1b.js';
import { signals } from './fig-2-1e.js';
const row = (l, ...c) => `<tr>${c.map((x, i) => `<td${i ? ` data-l="${l[i]}"` : ''}>${x}</td>`).join('')}</tr>`;
const table = (title, head, rows, cap) => `<div class="fig"><div class="bar"><b>${title}</b></div><div class="scroll"><table class="t stk"><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => row(head, ...r)).join('')}</tbody></table></div>${cap ? `<div class="cap">${cap}</div>` : ''}</div>`;
const PV = ['', 'In Purview'];
const C = { dlp: '#3451d1', irm: '#8e4ec6', app: '#0e9f8e', a: '#3451d1', b: '#d4890b', c: '#c8333b', d: '#5b6475' };
const sec = s => s.role !== 'irm', irm = s => s.role !== 'sec', NOIRM = 'Needs an insider risk role.', NOSEC = 'Needs a security role.';

const data = {
  start: {
    problem: 'Friday evening: the account of a sales employee downloads 64 customer files. There is no malware, and the employee may open each file. Is this a thief, a stolen account, or somebody who prepares for Monday?',
    idea: 'With malware, you ask whether the <b>thing</b> is bad. With data, every single step can be allowed. So look at three things:',
    points: ['<b>The files:</b> what is in them?', '<b>The person:</b> what is usual for them?', '<b>The reason:</b> logs tell you <b>what</b> happened, never <b>why</b>. The right person has to ask.'],
    know: ['Tell what data loss prevention sees, and what insider risk management sees', 'Find an alert that did not reach your queue', 'Separate unusual facts from normal ones', 'Choose a response that fits what you really know'],
  },
  askNames: {
    q: 'Insider risk management shows a code instead of a name. An analyst complains: "I work better if I know who it is." What is the best answer?',
    o: [
      ['Purview does not know who the person is', false, 'It must know, or it could not connect the actions of one person. So the name is hidden on purpose. From whom, and why?'],
      ['The name is hidden because the case is already proven', false, 'It is the other way around. At this point, nothing is proven. What could a name do to your judgment?'],
      ['Most are innocent, and a name can sway you', true, 'Unusual is not guilty, and liking or disliking somebody changes how you read the facts. A code protects the person from talk, and you from a wrong first idea.'],
      ['Names are shown only for employees who have already resigned', false, 'Resigning is not a crime, so that would be unfair too. What do you need for a fair look at the facts?'],
    ],
  },
  askSilent: {
    q: 'You look at the Defender incident queue. "There has been no DLP alert since October," says a colleague. "So nobody shares card numbers anymore." What do you think?',
    o: [
      ['The matches still exist, but as behaviors', true, 'In early October 2026, a built-in tuning rule began to turn DLP alerts in Defender into behaviors. The policies work as before, and Purview still lists the alerts.'],
      ['The colleague is right, because a match always makes an incident', false, 'That was so for a long time, and older material still says it. What does the tuning rule do with a match now?'],
      ['The DLP policies have stopped working and must be made again', false, 'Do not repair what may not be broken. Where could you look to see whether the policies still find something?'],
    ],
  },
  askWho: {
    q: 'So far, you do not know who sat at the keyboard. Which new fact would point most strongly to a <b>stolen account</b>, and away from Raj?',
    o: [
      ['There were 640 customer files, not 64, in the same half hour', false, 'That makes it more serious. But Raj could download 640 files as well as a thief could. What would be different if somebody else had signed in?'],
      ['The files were worth a lot of money', false, 'That tells you why somebody would want them. It does not tell you who took them.'],
      ['Raj had resigned that morning', false, 'This would give Raj a reason, so it points the other way. Look for a fact about the sign-in, not about the files.'],
      ['The session came from an unknown device, with a high risk', true, 'Now somebody else may hold the session, and Raj is the victim: revoke the sessions, and reset the password. So check the sign-in <b>before</b> you judge the person.'],
    ],
  },
  example: {
    title: 'A DLP alert', q: 'A DLP alert: an employee in the travel team sent a file with <b>120 passport numbers</b> to a private mail address. This case is made up.',
    rows: [
      ['The policy matched. The numbers are real passport numbers.', 'So the alert is right about the <b>content</b>. It feels like theft, but one match says nothing about the person.', 'Look at the account, and then at what happened before and after.'],
      ['The usual laptop, the office address, and no risky sign-in.', 'Nothing points to a stolen account. Resetting the password would solve a problem that is not there.', 'Leave the account alone.'],
      ['The mail says "to finish at home". No other files, nothing renamed, nothing deleted.', 'Somebody who steals usually hides it. This looks careless, not planned. But that is still a guess.', 'Ask the manager to talk to the employee.'],
      ['The employee had a deadline and confirms it.', 'So is it over? No. The numbers still lie in a private mailbox.', ['Repair the damage:', 'have the file deleted there', 'show the approved way to work at home', 'write down what happened']],
    ],
    end: 'check the content, the account, and the pattern in the logs. For the reason, somebody has to ask. Then repair the damage, even if nobody meant harm.',
  },
  askHide: {
    q: 'One person downloads 900 files. Another downloads 50, gives them harmless names, and packs them in a ZIP file. Why can the <b>second</b> story be the more worrying one?',
    o: [
      ['ZIP files usually contain harmful software', false, 'This is not about malware. All 50 files belong to the company. What does a new name change, and for whom?'],
      ['Hiding has few honest reasons, and downloading has many', true, 'A new project may need 900 files. But a harmless name makes sense only if nobody should notice. So the <b>order</b> of actions counts, not only the amount.'],
      ['A DLP policy cannot be used for files that were downloaded', false, 'It does not matter here which product could see them. Think about the person. Why would they take this extra step?'],
    ],
  },
  recall: { id: '21e', items: [
    ['No DLP alert has reached the incident queue since October. How do you find out what is going on?', ['Look in two places:', '<b>Purview</b> still lists the alerts', '<b>Defender:</b> the built-in tuning rule turns them into behaviors, which you find in the hunting tables']],
    ['Why do you check the sign-ins before you judge the person?', ['If the account was stolen, the person is a victim.', 'You then revoke the sessions and reset the password. You do not send a reminder']],
    ['Why do you not ask the person in the team chat?', ['You would accuse them in public.', 'they may be innocent', 'if they are not, you have warned them', 'the manager or HR asks in the right way']],
    ['Why do you escalate an insider risk case when the legal department needs it?', ['The two tools do different jobs.', '<b>The case</b> tells the story', '<b>eDiscovery</b> keeps content unchanged and exports it, which a court needs']],
  ] },
  kinds: {
    title: 'Three products that watch data', layout: 'chips',
    cmp: { cols: ['The question it answers', 'What sets it off', 'Can it block?', 'Names of people'], rows: [
      ['Did secret content go where it should not?', 'One match with a policy', 'Yes', 'Shown'],
      ['Does this person\'s behavior look risky over time?', 'A start signal, then many scored actions', 'Not by itself', 'Hidden by default'],
      ['Does this account or app act strangely in a cloud service?', 'Unusual activity', 'Yes, by limiting sessions and accounts', 'Shown'],
    ] },
    items: [
      { k: 'Data loss prevention', color: C.dlp, text: 'Short: <b>DLP</b>. It looks at content, such as card numbers in a file or a mail. Part of Microsoft Purview.' },
      { k: 'Insider risk management', color: C.irm, text: 'It looks at people: somebody who resigned, then downloads, renames, and copies files. Part of Microsoft Purview. Codes replace the names (<b>pseudonymized</b>), to protect the innocent.' },
      { k: 'Defender for Cloud Apps', color: C.app, text: 'It looks at accounts and apps in cloud services. See lesson 2.1d.' },
    ],
  },
  which: {
    title: 'Which product raises the alert?', buckets: ['Data loss prevention', 'Insider risk management', 'Defender for Cloud Apps'], items: [
      ['A file with 200 card numbers is shared with everybody', 'Data loss prevention', 'It is about the content of one file.'],
      ['Someone resigns, then collects and renames files for a week', 'Insider risk management', 'It is about a pattern over time.'],
      ['One account is active in two distant countries within an hour', 'Defender for Cloud Apps', 'Impossible travel is unusual behavior of an account.'],
      ['A mail with a passport number goes to a private address', 'Data loss prevention', 'The policy finds the number in the mail.'],
      ['An unknown app reads thousands of mails', 'Defender for Cloud Apps', 'It watches apps that users let in.'],
      ['A person deletes traces after copying files to a USB drive', 'Insider risk management', 'Several steps in a row: that is a sequence.'],
    ],
  },
  sig: {
    title: 'Show insider risk alerts in Defender',
    sets: [
      { k: 'tune', t: 'Built-in tuning rule for DLP', help: 'Defender portal, on since October 2026', o: [['on', 'On'], ['off', 'Off']] },
      { k: 'share', t: 'Data sharing', help: 'A setting of insider risk management', o: [['on', 'On'], ['off', 'Off']] },
      { k: 'role', t: 'Your role', help: 'Who is looking', o: [['sec', 'Security Reader'], ['irm', 'Insider Risk Management Analysts'], ['both', 'Both']] },
    ],
    places: ['Purview portal', 'Defender incident queue', 'Defender hunting tables'],
    signals: [
      { t: 'A DLP match', sub: 'A file with card numbers was shared by a link.', at: s => sec(s) ? [[true, 'In the DLP alerts, for 30 days.'], s.tune === 'on' ? [false, 'The rule turns it into a behavior.'] : [true, 'As an alert in an incident.'], s.tune === 'on' ? [true, 'BehaviorInfo and BehaviorEntities.'] : [true, 'AlertInfo and AlertEvidence.']] : [[false, NOSEC], [false, NOSEC], [false, NOSEC]] },
      { t: 'An insider risk alert', sub: 'Someone downloads far more than usual.', at: s => [irm(s) ? [true, 'In the insider risk alerts.'] : [false, NOIRM], ...['As an alert in an incident.', 'AlertInfo, DataSecurityBehaviors, and more.'].map(t => s.share === 'off' ? [false, 'Data sharing is off.'] : !irm(s) ? [false, NOIRM] : !sec(s) ? [false, NOSEC] : [true, t])] },
    ],
    tasks: [
      { id: '21e-quiet', t: 'Quiet queue', q: 'You are a Security Reader. Since October, no DLP alert has reached the incident queue, although the policies work. <b>Bring them back. Change nothing else.</b>', start: { tune: 'on', share: 'off', role: 'sec' }, want: { tune: 'off', share: 'off', role: 'sec' }, why: { tune: 'This rule turns DLP alerts into behaviors. They exist, but only in the hunting tables.', share: 'This setting is about insider risk, not about DLP. Leave it off.', role: 'A Security Reader can see DLP alerts. The role is not the problem.' }, note: 'Settings &gt; Microsoft Defender XDR &gt; Alert tuning. Check this rule before you touch any DLP policy.' },
      { id: '21e-raj', t: 'Insider risk too', q: 'Purview has an insider risk alert. <b>You want to work on it in the Defender incident queue.</b> Leave the DLP rule as it is.', start: { tune: 'on', share: 'off', role: 'sec' }, want: { tune: 'on', share: 'on', role: 'both' }, why: { tune: 'The task says: leave the DLP rule as it is.', share: 'Purview keeps insider risk to itself until you turn on data sharing.', role: 'You need two roles at once: one for security, and one for insider risk.' }, note: 'Data sharing, plus both roles. A change of status in one portal reaches the other within 30 minutes.' },
      { id: '21e-hr', t: 'Smallest role', q: 'A colleague works on insider risk cases only. <b>They must see these alerts in Purview, and no security alerts at all.</b> Settings stay as they are.', start: { tune: 'on', share: 'on', role: 'both' }, want: { tune: 'on', share: 'on', role: 'irm' }, why: { tune: 'Settings stay as they are.', share: 'Settings stay as they are.', role: 'Which role shows insider risk and nothing else?' }, note: 'Alerts about people are sensitive. Give each person the smallest role that does the job.' },
      { id: '21e-hunt', t: 'Only hunt', q: 'You have both roles. <b>You want insider risk alerts in the queue, and DLP matches only in the hunting tables.</b>', start: { tune: 'off', share: 'off', role: 'both' }, want: { tune: 'on', share: 'on', role: 'both' }, why: { tune: 'DLP matches are still in your queue.', share: 'Insider risk alerts have not reached Defender yet.', role: 'You need both roles to see both kinds.' }, note: 'A behavior is something worth knowing, but not worth an alert. You find it when you hunt.' },
    ],
    end: 'A simplified model with three roles. The integration of insider risk with Defender is in preview.',
  },
  hunt: {
    title: 'Try it: unusual downloads', tasks: [
      { id: '21e-top', t: 'Who stands out?', q: 'Who downloaded the most <b>different</b> files this week? <b>Count them per person as <code>Files</code>, and show only the first.</b>', s: 'CloudAppEvents\n| where ActionType == "FileDownloaded"\n| summarize Files = ', a: 'CloudAppEvents\n| where ActionType == "FileDownloaded"\n| summarize Files = dcount(ObjectName) by AccountDisplayName\n| top 1 by Files', need: ['AccountDisplayName', 'Files'], hint: '<code>dcount(ObjectName) by AccountDisplayName</code>, then <code>| top 1 by Files</code>.', note: 'Raj Patel, by a wide margin. A large number is a reason to look, not a verdict.' },
      { id: '21e-when', t: 'What and when?', q: 'The unusual files are named <code>Customer</code> and a number. <b>Show their number as <code>Files</code>, the first and last time as <code>First</code> and <code>Last</code>, for each address.</b>', s: 'CloudAppEvents\n| where ObjectName startswith "Customer"\n| summarize ', a: 'CloudAppEvents\n| where ObjectName startswith "Customer"\n| summarize Files = count(), First = min(Timestamp), Last = max(Timestamp) by IPAddress', need: ['IPAddress', 'Files', 'First', 'Last'], hint: '<code>Files = count(), First = min(Timestamp), Last = max(Timestamp) by IPAddress</code>', note: '64 files in 24 minutes, on Friday from 21:04 to 21:28. The address is not the one of the office (192.0.2.10).' },
      { id: '21e-addr', t: 'Whose address?', q: 'Who else used the address <code>192.0.2.140</code>? <b>Count the events as <code>Times</code>, for each person and type of action.</b>', s: 'CloudAppEvents\n| where IPAddress == "192.0.2.140"\n| summarize ', a: 'CloudAppEvents\n| where IPAddress == "192.0.2.140"\n| summarize Times = count() by AccountDisplayName, ActionType', hint: '<code>Times = count() by AccountDisplayName, ActionType</code>', note: 'Only Raj, and only downloads. The city is Saint Paul, next to Minneapolis, where the office is. It may be a home. The logs do not say.' },
    ],
  },
  raj: {
    id: '21e-triage', title: 'Which facts are unusual?', q: 'You have ten minutes for Raj Patel\'s week. <b>Tap the facts that are unusual for Raj.</b>', cols: ['When', 'What the logs show'],
    rows: [
      { c: ['Tue to Fri', 'Opens and changes Rates 2026.xlsx, from the office'], why: 'Daily work of a sales employee, from the office address.' },
      { c: ['Thu 16:51', 'Downloads Holiday rota.docx'], why: 'One harmless file, during working hours.' },
      { c: ['Fri 21:04', '64 files are downloaded in 24 minutes'], hit: true, why: 'Nobody else downloads more than three different files on any day of this week.' },
      { c: ['Fri 21:04', 'Each of the 64 is a customer file'], hit: true, why: 'Raj opens no such file on any other day. And this is data that a competitor would like.' },
      { c: ['Fri 21:04', 'The address is one that nobody else uses'], hit: true, why: 'On all other days, Raj works from the office address.' },
      { c: ['Fri 21:04', 'The work happens late in the evening'], hit: true, why: 'All other activity of the week lies between 07:00 and 17:00.' },
      { c: ['Fri 21:04', 'Windows 11 and Edge, as on all other days'], why: 'Nothing new. It speaks a little against a stolen account.' },
      { c: ['Sun 02:25', 'A failed sign-in from Brazil'], why: 'Part of a password spray against 26 accounts. None was opened. It has nothing to do with Friday.' },
    ],
    ok: 'Four facts, and all belong to one half hour. They say that it is unusual. They do not say why.',
    end: 'Possible innocent reasons: Raj takes over customers from a colleague, or prepares a trip. The logs cannot tell you. Someone has to ask.',
  },
  act: {
    title: 'Practice: decide three cases', cases: [
      { id: '21e-case', t: 'Raj\'s downloads', q: 'Insider risk management has an alert: <b>unusual downloads of 64 customer files</b>. No sign of a stolen account. You do not know the reason.',
        facts: [['Person', 'Shown as a code, not as a name'], ['Status', 'Needs review'], ['Shared outside?', 'Nothing seen']], who: 'The state of things now',
        acts: [
          { k: 'look', t: 'Read the user activity in the alert', say: 'You see what was done before and after. No upload, no USB drive, no mail to a private address.' },
          { k: 'conf', t: 'Confirm the alert, and create a case', say: 'The case holds everything about this one person. Only people with an insider risk role can open it.' },
          { k: 'hr', t: 'Ask the manager or HR for a business reason', say: 'HR (human resources) knows about new tasks and about resignations. They ask in the right way.' },
          { k: 'call', t: 'Ask Raj in the team chat', say: 'Now the whole team knows. And if it was theft, Raj is warned.' },
          { k: 'off', t: 'Disable the account at once', say: 'A sales employee cannot work, and nobody knows whether anything is wrong.' }],
        rows: [
          { t: 'Do you know what happened?', f: s => s.has('look') ? s.has('hr') ? ['up', 'The facts, and the reason.'] : ['part', 'The facts, but not the reason.'] : ['down', 'Only a title and a number.'] },
          { t: 'Is it written down in one place?', f: s => s.has('conf') ? ['up', 'In a case.'] : ['down', 'Nobody could follow it later.'] },
          { t: 'Is Raj treated fairly?', f: s => s.has('call') || s.has('off') ? ['down', 'Everybody notices.'] : ['up', 'Only a few people know.'] }],
        need: { look: 'Read first. The title alone tells you little.', conf: 'Keep it together, in a case.', hr: 'The logs cannot tell you why. Who can?' },
        ban: { call: 'You accuse in public, and warn a possible thief.', off: 'There is no sign of a stolen account, and no damage so far. This step is too big for what you know.' }, order: s => !s.before('look', 'conf') ? 'You confirmed the alert before you read it.' : '',
        solve: ['look', 'conf', 'hr'], note: 'If there is a good reason, resolve the case as <b>Benign</b>. If not, resolve it as <b>Confirmed policy violation</b>.' },
      { id: '21e-card', t: 'A stolen account', q: 'A DLP alert: a file with card numbers was shared by a link that works for <b>anybody</b>. The account had a high-risk sign-in ten minutes earlier.',
        facts: [['File', 'In SharePoint'], ['The user says', '"I shared nothing"'], ['Address', '203.0.113.45, abroad']],
        acts: [
          { k: 'un', t: 'Unshare the file', say: 'The link is dead.' },
          { k: 'id', t: 'Revoke the sessions, and reset the password', say: 'The attacker is out of the account.' },
          { k: 'who', t: 'Find out who opened the link', say: 'You learn whether card numbers must be reported as lost.' },
          { k: 'mail', t: 'Send the user a reminder of the rules', say: 'The attacker reads it with interest.' }],
        rows: [
          { t: 'Can strangers open the file?', f: s => s.has('un') ? s.has('id') ? ['ok', 'The link is gone.'] : ['warn', 'Not until they share it again.'] : ['bad', 'With the link, no sign-in needed.'] },
          { t: 'Can they use the account?', f: s => s.has('id') ? ['ok', 'No session, new password.'] : ['bad', 'And share more files.'] }],
        need: { un: 'The link still works for anybody.', id: 'It looks like a careless user, but it is a stolen account. Treat it as one.', who: 'Was the file opened? Somebody will ask.' },
        ban: { mail: 'The user did not do it. A reminder helps nobody.' }, order: () => '',
        solve: ['un', 'id', 'who'], note: 'A data alert can be the last step of an identity attack. Always check the sign-ins.' },
      { id: '21e-legal', t: 'The last week', q: 'Somebody has resigned. In one week they downloaded 900 files, packed and renamed them, and uploaded them to a <b>private cloud drive</b>. The legal department wants to go to court.',
        facts: [['Alert', 'Insider risk, High'], ['Sequence', 'Collect, hide, take out'], ['Last day', 'Tomorrow']], who: 'The state of things now',
        acts: [
          { k: 'conf', t: 'Confirm the alert, and create a case', say: 'All events of this person are in one place.' },
          { k: 'esc', t: 'Escalate the case for investigation', say: 'This opens a case in eDiscovery, the tool that keeps and exports content for legal use.' },
          { k: 'note', t: 'Send a friendly reminder, and close', say: 'They have been warned, and your case is closed.' },
          { k: 'dlp', t: 'Write a new DLP policy', say: 'Good for next time. The 900 files are gone.' }],
        rows: [
          { t: 'Is the story in one place?', f: s => s.has('conf') ? ['up', 'One case, one person.'] : ['down', 'Spread over many events.'] },
          { t: 'Can legal work with it?', f: s => s.before('conf', 'esc') && s.has('esc') ? ['up', 'Content is kept, and can be exported.'] : ['down', 'They need content that nobody can change.'] }],
        need: { conf: 'You escalate a case, so you need one first.', esc: 'Legal needs content that is kept and exported. An insider risk case does not do that.' },
        ban: { note: 'This was not an accident. It was planned, and legal is waiting.', dlp: 'It does nothing about what has been taken.' }, order: s => !s.before('conf', 'esc') ? 'You can only escalate a case, so create it first.' : '',
        solve: ['conf', 'esc'], note: 'Insider risk management finds the story. eDiscovery keeps the content for court.' },
    ],
    end: 'Cases two and three are made up. For Raj, the logs give no reason, so the lesson does not either.',
  },
  seq: {
    title: 'A sequence: four stages of taking data', rows: [
      ['1', 'Collect', 'Download many files from SharePoint, or copy them from a server.', C.a],
      ['2', 'Hide', 'Pack them in a ZIP file, or rename them. Purview calls this obfuscation.', C.b],
      ['3', 'Take out', 'Mail them, upload them, or copy them to a USB drive. This is called exfiltration.', C.c],
      ['4', 'Clean up', 'Delete the copies and the traces.', C.d],
    ],
    end: 'One stage alone can be normal work. Several in this order are not. In our data, Raj\'s Friday shows only the first.',
  },
  life: {
    title: 'The life of a DLP alert', steps: ['Trigger: something matches a policy', 'Notify: the alert is created', 'Triage: decide whether it is real', 'Investigate: who, what, and where to', 'Remediate: unshare, delete, or label', 'Tune: change the policy, if it was wrong'],
    notes: ['For example, card numbers in a shared file.', 'In Purview, and in Defender as an alert or a behavior.', 'Look at the matched content.', 'Look at the account too.', 'Repair the damage.', 'So that the same false alarm does not come back.'],
  },
};

export default {
  id: '2-1e', minutes: 50, widgets: { respond, signals },
  summary: 'Find out where alerts about data end up, and who may open them. Then judge a colleague\'s late downloads, which may be innocent.',
  sections: [
    { id: 'kinds', title: 'DLP and insider risk alerts', covers: [0], html: `
<p class="lede">Microsoft Purview watches data, not malware. One part looks at <b>content</b>, the other at <b>people</b>.</p>
<ul><li><b>Content:</b> a card number in a file is wrong at first sight. One match is enough, and the product can block it.</li>
<li><b>People:</b> a person who downloads a file is doing their job. Only many actions together can tell you more.</li></ul>
<div data-w="explorer" data-d="kinds"></div>
<div data-w="ask" data-d="askNames"></div>
<div data-w="sorter" data-d="which"></div>` },
    { id: 'where', title: 'Where did this alert go?', covers: [0], html: `
<p class="lede">The same alert can sit in the Purview portal, in the Defender queue, or in neither one for you. Two settings and your role decide.</p>
<ul><li><b>An alert</b> asks somebody to act now.</li>
<li><b>A behavior</b> is only a note: something happened that may be useful later. Defender keeps it in the hunting tables.</li>
<li><b>For DLP</b>, a built-in tuning rule makes this choice, to keep the queue short.</li></ul>
<div data-w="ask" data-d="askSilent"></div>
<p>Insider risk is different, because it is about colleagues:</p>
<ul><li>Nothing leaves Purview until somebody turns on <b>data sharing</b>.</li>
<li>An ordinary security role is not enough.</li></ul>
<div data-w="signals" data-d="sig"></div>
<div class="callout trap"><b>Exam trap</b> Older material says that DLP alerts always reach the incident queue.<ul>
<li><b>Since early October 2026,</b> a built-in rule stores them as behaviors, in <code>BehaviorInfo</code> and <code>BehaviorEntities</code>.</li>
<li><b>To get the alerts back,</b> turn the rule off: Settings &gt; Microsoft Defender XDR &gt; Alert tuning.</li></ul></div>
<div class="callout trap"><b>Exam trap</b> For insider risk alerts in Defender, <b>Security Administrator alone is not enough</b>. You need Security Operator or Security Reader, <b>plus</b> an insider risk role group.</div>
<details class="deep"><summary>Tables, times, and automation</summary><div><ul class="dense">
<li>With data sharing on, you can hunt insider risk in <code>DataSecurityBehaviors</code> and <code>DataSecurityEvents</code>.</li>
<li>The Purview list of DLP alerts goes back 30 days. The Defender portal keeps incidents for 6 months.</li>
<li>In Sentinel, automation on insider risk incidents can fail, because they arrive without alerts. Use the data connector for insider risk instead.</li>
</ul>
<p>When you classify an insider risk alert in Defender, Purview follows. This takes up to 30 minutes.</p>
<div class="scroll"><table class="t stk"><thead><tr><th>In Defender</th><th>In Purview</th></tr></thead><tbody>
${row(PV, 'True positive', '<b>Confirmed</b>')}
${row(PV, 'Benign or false positive', '<b>Dismissed</b>')}
${row(PV, 'New, or in progress', '<b>Needs review</b>')}
</tbody></table></div></div></details>` },
    { id: 'raj', title: 'Investigate unusual downloads', covers: [0], html: `
<p class="lede">Raj Patel works in sales. On Friday evening, the account downloads a lot of files.</p>
<ul><li>A number means nothing until you know what is usual for this person.</li>
<li>So compare Raj with Raj, and then with the others.</li></ul>
<div data-w="kql" data-d="hunt"></div>
<div data-w="triage" data-d="raj"></div>
<div data-w="ask" data-d="askWho"></div>` },
    { id: 'dlp', title: 'Work on a DLP alert', covers: [0], html: `
<p class="lede">A match is only the start. Is it real? Who shared what, and with whom? Then repair the damage.</p>
<div data-w="order" data-d="life"></div>
${table('What you can do from a DLP alert', ['About', 'Action', 'Use it when'], [
    ['The file', 'Unshare', 'A link or a guest has access, and should not'],
    ['The file', 'Apply a sensitivity label', 'The file should be protected wherever it goes'],
    ['The file', 'Apply a retention label', 'The file must be kept for a set time'],
    ['The file', 'Delete', 'The file should not be there at all'],
    ['A mail', 'Download the mail', 'You need to read what was sent'],
    ['The user', 'Actions on the account', 'The account looks stolen'],
    ['The device', 'Actions on the device', 'The copy was made on a computer']], 'File actions are for SharePoint and OneDrive. To see the text that matched the policy, you also need the role <b>Data classification content viewer</b>.')}` },
    { id: 'irm', title: 'Work on an insider risk case', covers: [0], html: `
<p class="lede">Insider risk management looks for a story: several actions that make sense only together.</p>
<div data-w="steps" data-d="seq"></div>
<div data-w="ask" data-d="askHide"></div>
<p>When you confirm an alert, you open a case about this <b>one</b> person. There you choose what happens next.</p>
${table('What you can do with an insider risk case', ['Action', 'What it does'], [
    ['Send an email notice', 'Reminds the person of the rules. The case stays <b>open</b>'],
    ['Open a team, or run a flow', 'Brings people together in Teams, or starts a Power Automate flow'],
    ['Escalate for investigation', 'Opens a case in <b>eDiscovery</b>, the tool that keeps content unchanged and exports it for legal use'],
    ['Resolve the case', 'Closes it as <b>Benign</b> or as <b>Confirmed policy violation</b>']])}
${table('Two scales that get mixed up', ['', 'Alert severity', 'Insider risk level'], [
    ['Values', 'High, Medium, Low', 'Elevated, Moderate, Minor'],
    ['Belongs to', 'One alert', 'One person'],
    ['Used for', 'Which alert to open first', 'Stricter rules for that person, set automatically']], 'The automatic part is named <b>Adaptive Protection</b>. It passes the risk level to DLP, Conditional Access, and data lifecycle management.')}
<details class="deep"><summary>Facts about cases</summary><div><ul class="dense">
<li>A case is Active or Closed.</li>
<li>Notes in a case cannot be changed or deleted.</li>
<li>Policies have templates, such as <b>Data theft by departing users</b>.</li>
<li>That one learns about resignations from a connector to the HR system, or from the deleted account in Entra ID.</li>
<li>Other templates are <b>Data leaks</b>, <b>Risky AI usage</b>, and <b>Security policy violations</b>. The last one needs alerts from Defender for Endpoint.</li>
<li>A DLP policy can start an insider risk policy. For that, it must create alerts with <b>High</b> severity.</li></ul></div></details>` },
    { id: 'act', title: 'Decide what to do', covers: [0], html: `
<p class="lede">An alert about data can have three causes, and each answer fits only one of them.</p>
<ul><li><b>A careless user:</b> a reminder.</li>
<li><b>A thief:</b> a legal case.</li>
<li><b>A stolen account:</b> a new password.</li></ul>
<div data-w="worked" data-d="example"></div>
<p>Now your turn, with three cases.</p>
<div data-w="respond" data-d="act"></div>` },
  ],
  data,
  traps: [
    'DLP looks at content. Insider risk management looks at a person\'s behavior over time.',
    'Since October 2026, DLP matches are behaviors in Defender by default, not alerts.',
    'Insider risk alerts reach Defender only if data sharing is on.',
    'For insider risk alerts in Defender you need a security role and an insider risk role.',
    'Elevated, Moderate, and Minor are risk levels of a person. High, Medium, and Low are severities of an alert.',
    'Keeping content for a court case is a job for eDiscovery, not for DLP.',
    'An email notice does not close an insider risk case.',
    'Unusual is not the same as guilty. Logs show what happened, not why.',
  ],
  cards: [
    ['What does DLP stand for?', 'Data loss prevention'],
    ['What does DLP look at?', 'Content, such as card numbers in a file or a mail.'],
    ['What does insider risk management look at?', 'The behavior of a person over time.'],
    ['Which of the two hides names by default?', 'Insider risk management.'],
    ['Why do DLP alerts not appear in the Defender incident queue?', 'A built-in tuning rule turns them into behaviors, since October 2026.'],
    ['Where do you turn off the tuning rule for DLP?', 'Settings > Microsoft Defender XDR > Alert tuning'],
    ['Which tables hold DLP behaviors?', 'BehaviorInfo and BehaviorEntities'],
    ['What must be on for insider risk alerts in Defender?', 'Data sharing, in the settings of insider risk management.'],
    ['Which roles do you need for insider risk alerts in Defender?', 'Security Operator or Security Reader, plus an insider risk role group.'],
    ['How long does the Purview portal list DLP alerts?', '30 days'],
    ['Which role shows the content that matched?', 'Data classification content viewer'],
    ['Name the four stages of a sequence.', 'Collection, obfuscation, exfiltration, and clean-up.'],
    ['What are the insider risk levels?', 'Elevated, Moderate, and Minor.'],
    ['What does Adaptive Protection do?', 'It applies stricter rules to people with a higher risk level.'],
    ['How many people is an insider risk case about?', 'One'],
    ['What happens when you escalate a case?', 'A case is created in eDiscovery, where content is kept and exported.'],
    ['How can you close an insider risk case?', 'As Benign, or as Confirmed policy violation.'],
    ['What does True positive in Defender become in Purview?', 'Confirmed'],
    ['A shared file from a stolen account: what do you do?', 'Unshare the file, revoke sessions, and reset the password.'],
    ['What does the action Unshare do?', 'It removes the sharing of a file in SharePoint or OneDrive.'],
  ],
  quiz: [
    { q: 'Since October, no DLP alerts appear in the Defender incident queue. In Purview, new DLP alerts arrive every day. What do you check first?', o: ['The built-in alert tuning rule for DLP', 'The sensitive content types in each DLP policy', 'The license of the users', 'The connector for insider risk in Microsoft Sentinel'], a: 0, why: 'The rule turns DLP alerts into behaviors. The policies work, as Purview shows.' },
    { q: 'You are a Security Administrator. Data sharing is on, but you cannot see insider risk alerts in the Defender portal. What do you need?', o: ['The Global Administrator role', 'A new insider risk policy that covers your account', 'Security Operator or Reader, and an insider risk role', 'The role Data classification content viewer'], a: 2, why: 'Two roles are needed together. Security Administrator is not one that opens these alerts.' },
    { q: 'An employee who has resigned downloads files for a week, renames them, and uploads them to a private drive. Which product shows this as one story?', o: ['Data loss prevention', 'Insider risk management', 'Defender for Endpoint', 'Defender for Office 365'], a: 1, why: 'It connects single actions of one person into a sequence. DLP sees each match on its own.' },
    { q: 'The legal department needs the content of an insider risk case kept and exported. What do you do?', o: ['Create a DLP policy that blocks the files', 'Export the audit log as a file and mail it', 'Resolve the case as Benign', 'Escalate the case for investigation'], a: 3, why: 'Escalating creates a case in eDiscovery, which keeps and exports content.' },
    { q: 'What stands out in this summary?', x: 'User  Day  Files  From          Hour\nA     Fri  3      192.0.2.10    10\nB     Fri  64     192.0.2.140   21\nC     Fri  2      192.0.2.10    15\nD     Fri  1      192.0.2.10    09', o: ['User A, because the number is above the average of C and D', 'User B, because amount, address, and hour differ', 'User D, because the work starts early', 'Nothing, since all users downloaded files'], a: 1, why: 'Three things are unusual at once. That is a reason to look closer. It is not proof.' },
    { q: 'A file with card numbers was shared by a public link. The account had a high-risk sign-in shortly before. What is the best response?', o: ['Send the user a reminder about the rules for sharing files', 'Turn off the DLP policy until the user answers', 'Unshare the file, and handle the account as stolen', 'Create an insider risk case for the user'], a: 2, why: 'The sign-in suggests an attacker. Stop the leak, and take the account back.' },
    { q: 'You find DLP matches by hunting in Defender while the built-in tuning rule is on. Which table do you use?', o: ['AlertInfo', 'DeviceFileEvents', 'EmailEvents', 'BehaviorInfo'], a: 3, why: 'With the rule on, a DLP match is stored as a behavior, in BehaviorInfo and BehaviorEntities.' },
    { q: 'A user has the insider risk level Elevated. What does that mean?', o: ['Adaptive Protection can apply stricter rules to them', 'One of their alerts has a High severity', 'Their account has been disabled', 'Their password was found on the internet'], a: 0, why: 'Elevated, Moderate, and Minor describe a person. Adaptive Protection uses them to tighten rules.' },
    { q: 'You see an insider risk alert about a colleague who downloaded many files. There is no sign of a stolen account. What do you do first?', o: ['Disable the account, to be on the safe side', 'Ask the colleague in the team chat', 'Read the user\'s activity in the alert', 'Delete the files from the colleague\'s laptop'], a: 2, why: 'Get the facts first, and quietly. The colleague may be innocent, or may be warned by your question.' },
    { q: 'Which two statements about an insider risk case are true? (Choose two.)', o: ['It is about one person', 'It can hold all people of a department', 'An email notice closes it', 'Its notes cannot be deleted'], a: [0, 3], why: 'One case, one person, and notes stay as they are. After a notice, the case remains open.' },
    { q: 'You classify an insider risk alert as True positive in the Defender portal. What happens in Purview?', o: ['Nothing, because the portals are separate', 'The status changes to Confirmed', 'The case is closed as Benign', 'A DLP policy is created for this user automatically'], a: 1, why: 'The status syncs in both directions, within 30 minutes.' },
    { q: 'You open a DLP alert, but you cannot see the text that matched the policy. What is missing?', o: ['The setting Data sharing', 'An eDiscovery case for the file', 'A retention label on the file', 'The role Data classification content viewer'], a: 3, why: 'Seeing the content itself takes an extra role, because it can be sensitive.' },
    { q: 'A DLP policy should start an insider risk policy. What must be true?', o: ['The DLP policy creates High severity alerts', 'The DLP policy blocks every match without exception', 'Both policies cover the same single user', 'The built-in tuning rule is turned off'], a: 0, why: 'Only DLP alerts with High severity can act as the start signal.' },
    { q: 'A document in SharePoint is shared with a guest who should not have it. The document itself must stay. Which action do you take from the DLP alert?', o: ['Delete', 'Apply a retention label to the document', 'Unshare', 'Download the document'], a: 2, why: 'Unshare removes the access and leaves the file where it is.' },
  ],
};

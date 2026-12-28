// Lesson 2.1b: compromised cloud identities in Microsoft Entra ID.
// The queries run on the practice data. The other users on the response desk are extra situations, not in that data.
import { respond } from './fig-2-1b.js';
const C = { sign: '#3451d1', user: '#8e4ec6', stop: '#c8333b', fix: '#0e9f8e', warn: '#d4890b', off: '#5b6475' };
const row = (l, ...c) => `<tr>${c.map((x, i) => `<td${i ? ` data-l="${l[i]}"` : ''}>${x}</td>`).join('')}</tr>`;
const FE = ['', 'In Microsoft 365'], RT = ['', 'Sign-in risk', 'User risk'], RL = ['', 'Least role that can do it'];

const act = (k, t, say) => ({ k, t, say });
const CONFIRM = act('confirm', 'Confirm user compromised', 'The user risk is now High, and Microsoft learns from it. Nothing else has changed: this only marks the account.');
const REVOKE = act('revoke', 'Revoke sessions', s => (!s.has('block') && !s.has('reset') ? 'Every open session must sign in again. The attacker knows the password, though, and can do just that.' : 'Every open session must sign in again, and nobody can renew an old one. Access that was already handed out can last up to an hour.'));
const RESET = act('reset', 'Reset the password', 'The old password is useless. Sessions that are already open may go on: it depends on how they were started.');
const BLOCK = act('block', 'Block sign-in', 'Nobody can start a new session with this account. That includes its owner.');
const DISMISS = act('dismiss', 'Dismiss user risk', 'The risk is gone from the report. The password and the sessions are exactly as before.');
const SAFE = act('safe', 'Confirm user safe', 'The risk is removed, and Entra ID learns that this is normal for this user.');
const LATE = s => (s.has('confirm') && s.before('reset', 'confirm') ? 'The reset closed the risk. By confirming after it, you set the risk to High again. Confirm first, then reset.' : '');

const data = {
  start: {
    problem: 'Priya Nair signed in on a fake page. Minutes later, you reset the password. An hour after that, somebody abroad still reads Priya\'s mail, without a new sign-in and without the new password. How can that be?',
    idea: 'A stolen account has <b>more than one way in</b>, and each response closes only one. Ask which ways the attacker has, close each one, and check:',
    points: ['the <b>password</b>', '<b>sessions</b> that are already open', '<b>sign-in methods</b> that were added', '<b>apps</b> that were allowed in'],
    know: ['Tell sign-in risk from user risk, and say what settles each one', 'Explain why a new password may not stop an attacker', 'Choose the right steps for an account, in the right order', 'Decide between safe, dismissed, and compromised'],
  },
  askProof: {
    q: 'Omar\'s password was found on a criminal\'s list. Omar signs in and passes MFA. Why does that <b>not</b> settle the user risk?',
    o: [
      ['The password is still on the list, and it still works', true, 'MFA proves only that <b>this</b> sign-in is Omar. The next person can still try the password. Only a new one makes the list worthless, so a policy asks for that.'],
      ['Passing MFA lowers the risk only after a few days', false, 'Time does not help here. Ask what the criminals have, and whether MFA has changed it.'],
      ['The attacker has already signed in as Omar and is waiting', false, 'You do not know that. The password was found on a list, not in use. What makes the account unsafe, even if nobody has tried it yet?'],
    ],
  },
  askLate: {
    q: 'A policy asks for MFA at every risky sign-in. On Monday it let an attacker\'s sign-in pass. In the evening, a detection for that sign-in appears. What went wrong?',
    o: [
      ['The policy was turned off during the sign-in', false, 'It can be on and still do nothing. A policy decides at one moment. What did Entra ID know then?'],
      ['The detection is a mistake, or the policy would have acted', false, 'It is tempting to trust the policy. But some signs can be seen only afterwards. What does that mean for the moment of the sign-in?'],
      ['The risk was not yet known when the policy decided', true, 'A policy can use only what is found <b>during</b> the sign-in. Some detections need more data and come later, perhaps hours later. So check what happened after the sign-in.'],
      ['MFA cannot be required for a risky sign-in', false, 'It can, and it is the usual answer to a sign-in risk. Think about when the policy decides, and when the detection came.'],
    ],
  },
  askMfa: {
    q: 'The attacker\'s sign-in says <b>MFA: satisfied</b>. A colleague wants to close the alert because of that. Why is this wrong?',
    o: [
      ['The attacker has guessed the MFA code', false, 'Nobody had to guess anything. Go back to step 1 of the figure. Who approved the sign-in on the phone?'],
      ['Priya passed MFA, and the session carries that proof', true, 'The proof belongs to the session, and the thief has a copy of it. So "MFA: satisfied" says how the session began, and not who is using it now.'],
      ['The log must be wrong, because an attacker cannot pass MFA', false, 'The log is right. But it says that MFA was passed for this session. Does it say who is using the session now?'],
    ],
  },
  askGap: {
    q: 'An attacker knows the password and has added their own phone for approvals. You <b>revoke the sessions first</b>, and reset the password five minutes later. What can happen in between?',
    o: [
      ['The attacker waits, because a revoked account cannot sign in', false, 'Revoking does not lock the account. Look at the table: which step stops new sign-ins?'],
      ['The old session comes back to life', false, 'A revoked session stays revoked. But is that session the only way in that this attacker has?'],
      ['Nothing, because both steps are done in the end', false, 'Count what the attacker still has during those five minutes: the password, and a phone that approves. What would you do with these?'],
      ['The attacker signs in again and gets a new session', true, 'The old password still works, and their phone approves. The reset may not end that new session. So close the entrance first: block the sign-in, or reset before you revoke.'],
    ],
  },
  example: {
    title: 'Which ways in does this attacker have?', q: 'This case is made up. Nina Berg, a cloud-only account, has a <b>High</b> user risk. Nina says: "I approved something on my phone last night. I thought it was my own laptop."',
    rows: [
      ['A sign-in last night from an unknown device. The password was right, and MFA was passed.', ['MFA was passed, so was it Nina? No, Nina approved a sign-in that somebody else had started. So the attacker has:', '<b>the password</b>', '<b>an open session</b>'], 'Write down two ways in. Reset the password now, so that no new session can start.'],
      ['The same device goes on opening files after the reset.', 'Was the reset useless? No, it closed one way in. The session is the other one.', 'Revoke the sessions. A last access token can work for up to an hour, so look again after that.'],
      ['No new inbox rule, no new phone, and no new app.', 'It is tempting to remove Nina\'s phone, to be safe. But the attacker did not add it, and Nina needs it.', 'Leave it alone. Nothing else was opened.'],
      ['The same address also signed in to a second account.', 'Whoever has one password often tries others. Closing the case now would leave that account to them.', 'Start again with the second account: which ways in are there?'],
    ],
    end: 'list the ways in that the attacker has, close each one, check that it worked, and look for the next account.',
  },
  recall: { id: '21b', items: [
    ['Why can an attacker go on reading mail after you have reset the password?', ['Two ways in are still open:', '<b>The session:</b> it is proof enough, and a reset does not end every session. Revoke the sessions', '<b>Apps</b> that were allowed in: they do not use the password at all. Check them']],
    ['Why does sign-in risk call for MFA, and user risk for a new password?', ['They ask about different things.', '<b>Sign-in risk:</b> one moment, and a second proof can settle it', '<b>User risk:</b> something that stays wrong, such as a known password. It must be changed']],
    ['Why do you shut the attacker out before you clean up?', 'While they can still sign in, they can add the rule, the phone, or the app again.'],
    ['How do you choose between Confirm safe and Dismiss?', ['Ask whether there was a real risk.', '<b>Safe:</b> a false alarm, and Entra ID learns from it', '<b>Dismiss:</b> a real risk that did no harm, such as an approved test']],
  ] },
  token: {
    title: 'What the attacker stole at 08:34', rows: [
      ['1', 'Priya signs in on a fake page', 'The page passes everything to the real Microsoft page: the name, the password, and the approval on the phone.', C.off],
      ['2', 'Microsoft hands out a session', 'The sign-in was correct, so the browser gets a session. The fake page keeps a copy.', C.sign],
      ['3', 'The attacker uses the copy', 'No password and no phone are needed now. The session says: this person has already proved who they are.', C.stop],
      ['4', 'The session renews itself', 'A short-lived <b>access token</b> opens the mailbox, for about an hour. A long-lived <b>refresh token</b> gets the next one.', C.warn],
      ['5', 'You revoke the sessions', 'The refresh token stops working. When the last access token runs out, this stolen session is over. Apps with <b>continuous access evaluation</b> react much sooner.', C.fix],
    ],
    end: 'The name of this attack: <b>attacker in the middle</b>, or adversary in the middle (AiTM). A token is a digital pass. To the user, everything looks normal, so the alert is often the first sign.',
  },
  detect: {
    title: 'Detections you should recognize', layout: 'chips',
    cmp: { cols: ['Kind of risk', 'When it is found', 'What it means'], rows: [
      ['User', 'Later', 'A correct name and password were found outside. Always High. Synced accounts need password hash sync'],
      ['User', 'Later', 'The session went through a phishing page'],
      ['Sign-in', 'During the sign-in, or later', 'A session has odd properties, and may be stolen'],
      ['Sign-in', 'During the sign-in, or later', 'Many accounts were tried, and this password worked'],
      ['Sign-in', 'During the sign-in', 'A new device, place, or network for this user'],
      ['Sign-in', 'During the sign-in', 'The address hides where the person is'],
      ['Sign-in', 'During the sign-in', 'Two sign-ins from places far apart, and one is unusual for this user'],
      ['Sign-in', 'Later', 'Two actions so far apart that nobody could travel that fast'],
      ['Sign-in', 'During the sign-in', 'The address belongs to a known attacker group'],
      ['User', 'Later', 'The user got a prompt they did not start, and reported it'],
    ] },
    items: [
      { k: 'Leaked credentials', color: C.user, text: 'For accounts that come from Active Directory in your office, it works only with <b>password hash sync</b>, even if people sign in another way. Only then is there a scrambled copy (hash) in the cloud to compare the leaked password with.' },
      { k: 'Attacker in the middle', color: C.user, text: 'Reported by Defender for Cloud Apps. It sets the user risk to High.' },
      { k: 'Anomalous token', color: C.sign, text: 'It can be noisy at the low and medium levels, so look at what happened after the sign-in.' },
      { k: 'Password spray', color: C.sign, text: 'It appears only if the attack <b>found a valid password</b>. A wrong password puts no account at risk, so failed tries alone do not cause it.' },
      { k: 'Unfamiliar sign-in properties', color: C.sign, text: 'It first learns for at least 5 days what is normal for a user. Travel often sets it off.' },
      { k: 'Anonymous IP address', color: C.sign, text: 'For example the Tor network. You see this one without a premium license too.' },
      { k: 'Atypical travel', color: C.sign, text: 'It compares the time between the sign-ins with the time a journey would take, and with the habits of this user.' },
      { k: 'Impossible travel', color: C.sign, text: 'Reported by Defender for Cloud Apps. Like Atypical travel, it can mean that two people use one account.' },
      { k: 'Verified threat actor IP', color: C.sign, text: 'Microsoft links the address to a state or to a crime group.' },
      { k: 'User reported suspicious activity', color: C.user, text: 'The feature must be turned on. A prompt nobody asked for means that somebody typed the right password.' },
    ],
  },
  hunt: {
    title: 'Try it: is Priya\'s account stolen?', tasks: [
      { id: '21b-risk', t: 'The risky sign-ins', q: 'Start with the sign-ins that got a <b>high</b> risk. <b>Show the time, the user, the address, and the app.</b>', s: 'SigninLogs\n| where RiskLevelDuringSignIn == ""\n| project ', a: 'SigninLogs\n| where RiskLevelDuringSignIn == "high"\n| project TimeGenerated, UserPrincipalName, IPAddress, AppDisplayName', need: ['TimeGenerated', 'UserPrincipalName', 'IPAddress', 'AppDisplayName'], hint: 'The columns are <code>TimeGenerated</code>, <code>UserPrincipalName</code>, <code>IPAddress</code>, and <code>AppDisplayName</code>.', note: 'Two sign-ins, one user, one address. The second app is a command line tool that Priya, in accounts payable, has no reason to use.' },
      { id: '21b-abroad', t: 'Abroad is not enough', q: 'Is every foreign sign-in bad? <b>Show successful sign-ins from outside the US</b> with the user, the country, whether the device is managed, and the risk. Name the device column <code>Managed</code>.', s: 'SigninLogs\n| where ResultType == "0"\n| where Location != "US"\n| project UserPrincipalName, Location, Managed = DeviceDetail.isManaged, ', a: 'SigninLogs\n| where ResultType == "0"\n| where Location != "US"\n| project UserPrincipalName, Location, Managed = DeviceDetail.isManaged, RiskLevelDuringSignIn', need: ['UserPrincipalName', 'Location', 'Managed', 'RiskLevelDuringSignIn'], hint: 'Only the risk is missing: <code>RiskLevelDuringSignIn</code>.', note: 'Mei is in Canada too, but on a company laptop and without risk. Priya\'s come from a device that nobody manages.' },
      { id: '21b-did', t: 'What they did', q: 'Now follow the address <code>203.0.113.45</code> into Microsoft 365. <b>For each action, count the events and find the first one.</b> Name them <code>Times</code> and <code>First</code>.', s: 'CloudAppEvents\n| where IPAddress == "203.0.113.45"\n| summarize ', a: 'CloudAppEvents\n| where IPAddress == "203.0.113.45"\n| summarize Times = count(), First = min(Timestamp) by ActionType\n| sort by First asc', hint: '<code>summarize Times = count(), First = min(Timestamp) by ActionType</code>', note: 'An inbox rule at 08:50, 23 records of opened mail from 08:52, and access for an app at 09:26. Each of these must be undone, or at least written down.' },
      { id: '21b-rule', t: 'The inbox rule', q: 'Rules are not always bad. <b>Compare all new inbox rules:</b> the person, the address, and the name of the rule.', s: 'CloudAppEvents\n| where ActionType == "New-InboxRule"\n| project ', a: 'CloudAppEvents\n| where ActionType == "New-InboxRule"\n| project AccountDisplayName, IPAddress, ObjectName', need: ['AccountDisplayName', 'IPAddress', 'ObjectName'], hint: 'The name of the rule is in <code>ObjectName</code>, and the person in <code>AccountDisplayName</code>.', note: 'Grace sorted newsletters from the office. The rule in Priya\'s mailbox is named with a single dot, so that it is easy to overlook. It hides mail with the word "bank".' },
    ],
  },
  desk: {
    title: 'The response desk',
    end: 'Priya is the case from the practice data, with one addition: the new phone is not in those tables. The other four situations are made up.',
    cases: [
      { id: '21b-priya', t: 'Stolen session', q: '<b>Priya Nair, High.</b> The session was stolen, and the attacker has been busy for an hour. Shut them out, clean up, and give Priya the account back.',
        facts: [['Detections', 'Attacker in the middle, Anomalous token'], ['Seen since', 'An inbox rule that hides mail, a new phone for approvals, and access for an app named Invoice Sync'], ['Account', 'Exists only in the cloud']],
        acts: [CONFIRM, BLOCK, RESET, REVOKE,
          act('phone', 'Remove the unknown phone', 'The attacker can no longer approve sign-ins as Priya.'),
          act('rule', 'Delete the inbox rule', 'New mail about the bank reaches Priya again.'),
          act('app', 'Disable the app Invoice Sync', 'The app can get no new access. It had its own key, so Priya\'s password never mattered to it.'),
          act('open', 'Unblock sign-in', s => (s.has('block') ? 'The account is open again, for everyone who can prove to be Priya.' : 'It was not blocked, so nothing changes.')), DISMISS],
        rows: [
          { t: 'Go on in the stolen session', f: s => (s.has('revoke') ? ['ok', 'Ended. The last pass can work for up to an hour.'] : s.has('reset') || s.has('block') ? ['warn', 'It may still be open. Nothing you did ends it for sure.'] : ['bad', 'It works from anywhere, without a password.']) },
          { t: 'Sign in again as Priya', f: s => (s.has('block') && !s.has('open') ? ['ok', 'The account is blocked for everyone.'] : s.has('reset') && s.has('phone') ? ['ok', 'The password is new, and their phone is gone.'] : s.has('reset') ? ['warn', 'New password, but their phone may help them to reset it.'] : s.has('phone') ? ['warn', 'They know the password. Another tricked approval is enough.'] : ['bad', 'They know the password, and their own phone approves.']) },
          { t: 'Read new mail through the app', f: s => (s.has('app') ? ['ok', 'The app is disabled.'] : ['bad', 'It signs in as itself. Nothing about Priya\'s account stops it.']) },
          { t: 'Hide mail from Priya', f: s => (s.has('rule') ? ['ok', 'The rule is gone.'] : ['bad', 'Mail with the word "bank" is moved out of sight.']) },
          { t: 'Can Priya work?', f: s => (s.has('block') && !s.has('open') ? ['down', 'Not until you unblock the account.'] : ['up', s.has('reset') ? 'Yes, with a new password.' : 'Yes, but side by side with the attacker.']) },
        ],
        ban: { dismiss: 'Dismissing says that there is no danger. It changes no password and ends no session.' },
        need: { revoke: 'The stolen session was never ended. A new password alone may leave it open.', reset: 'The attacker still knows the password.', phone: 'The attacker\'s phone can still approve sign-ins as Priya.', app: 'Invoice Sync still reads the mailbox. It does not need the password.', rule: 'The inbox rule still hides mail from Priya.', confirm: 'Nobody has told Entra ID that this was real. Confirm the user as compromised.', open: s => (s.has('block') ? 'Priya is still locked out. Unblock the account as the last step.' : '') },
        order: s => (s.has('open') && s.has('block') && s.last !== 'open' ? 'You unblocked the account before the cleanup was finished. Make that the last step.' : !s.has('block') && s.before('revoke', 'reset') ? 'You ended the sessions while the old password still worked, so the attacker could sign in again at once. Block first, or reset before you revoke.' : ['rule', 'phone', 'app'].some(k => ['block', 'reset'].every(b => !s.before(b, k))) ? 'You cleaned up while the attacker was still able to sign in, so they could simply do it all again. Shut them out first.' : s.before('reset', 'confirm') ? 'A reset clears the risk. By confirming after it, you set the risk to High again, and Priya may be asked for yet another password.' : ''),
        solve: ['block', 'confirm', 'revoke', 'reset', 'phone', 'app', 'rule', 'open'], note: 'Shut out, clean up, then open again. That is the order of Microsoft\'s own guide. Now find out what was read: 23 records of opened mail are waiting.' },
      { id: '21b-omar', t: 'Leaked password', q: '<b>Omar Haddad, High.</b> Omar\'s name and password turned up in a list that criminals trade. Do what is needed, and no more.',
        facts: [['Detection', 'Leaked credentials'], ['Sign-ins', 'All from the office, on the usual laptop'], ['Mailbox', 'No new rules, apps, or phones']],
        acts: [CONFIRM, BLOCK, RESET, REVOKE, act('ask', 'Tell Omar', 'Omar uses the same password on two other sites, and will change it there too.'), DISMISS, SAFE],
        rows: [
          { t: 'Use the leaked password', f: s => (s.has('reset') ? ['ok', 'It is no longer the password.'] : s.has('block') ? ['ok', 'Not while the account is blocked. The password is still known.'] : ['bad', 'It is correct. Only the second proof stands in the way.']) },
          { t: 'Go on in a stolen session', f: () => ['ok', 'There is no sign that anyone has one.'] },
          { t: 'Is the risk still open?', f: s => (s.has('dismiss') || s.has('safe') ? ['part', 'Gone from the report, but the danger is not.'] : s.has('reset') && !(s.has('confirm') && s.before('reset', 'confirm')) ? ['ok', 'The reset by an administrator closed it.'] : ['down', 'Yes, it is still High.']) },
          { t: 'Can Omar work?', f: s => (s.has('block') ? ['down', 'No. The account is blocked.'] : ['up', s.has('reset') ? 'Yes, after choosing a new password.' : 'Yes, as before.']) },
        ],
        ban: { dismiss: 'The password is on a list that criminals trade. Dismissing the risk leaves it valid.', safe: 'The detection is correct: the password did leak. "Safe" would teach Entra ID the opposite.', block: 'Nobody has used the password yet. Blocking stops Omar\'s work, and a reset removes the danger just as fast.' },
        need: { reset: 'The leaked password still works.' },
        order: LATE,
        solve: ['reset', 'ask'], note: 'A reset is enough, because the logs show no foreign sign-in. Ending the sessions as well does no harm. Telling Omar matters, since people use one password in many places.' },
      { id: '21b-mei', t: 'A traveler', q: '<b>Mei Tanaka, Medium.</b> Two sign-ins from Winnipeg, Canada, on Friday. Decide whether this is an attack.',
        facts: [['Detection', 'Unfamiliar sign-in properties'], ['Device', 'Mei\'s company laptop, managed'], ['Afterwards', 'Teams and email, during office hours. No new rules or apps']],
        who: 'What we know now',
        acts: [act('ask', 'Call Mei', 'Mei picks up: "I am at the Winnipeg depot this week." The manager agrees.'), SAFE, DISMISS, CONFIRM, RESET, REVOKE, BLOCK],
        rows: [
          { t: 'Was it Mei?', f: s => (s.has('ask') ? ['up', 'Yes. Mei says so, and the details fit.'] : ['part', 'Everything points to it. Nobody has asked yet.']) },
          { t: 'Does Entra ID know that?', f: s => (s.has('confirm') ? ['down', 'It believes that the account is stolen.'] : s.has('safe') ? ['up', 'Yes, and it learns from it.'] : s.has('dismiss') ? ['part', 'The risk is closed, but nothing is learned.'] : ['down', 'The risk is still open.']) },
          { t: 'Can Mei work?', f: s => (s.has('block') ? ['down', 'No. The account is blocked, far from home.'] : s.has('reset') || s.has('revoke') ? ['part', 'After signing in again on the road.'] : ['up', 'Yes, as before.']) },
        ],
        ban: { block: 'There is no sign of an attacker, and Mei cannot work.', confirm: 'That raises the risk to High and teaches Entra ID something wrong.', reset: 'Nobody else has the password. This only costs Mei time.', revoke: 'There is no stolen session to end.', dismiss: 'Dismiss is for a real risk that did no harm, such as an approved test. This was a false alarm, so mark it as safe.' },
        need: { ask: 'One call would settle it. Do not decide for a user whom you can ask.', safe: 'The risk is still open. Mark the user as safe.' },
        order: s => (s.before('safe', 'ask') ? 'You said "safe" first and asked later. If the answer had been no, an attacker would have been marked as normal.' : ''),
        solve: ['ask', 'safe'], note: 'Unfamiliar is not the same as harmful. "Safe" removes the risk and teaches Entra ID what is normal for Mei.' },
      { id: '21b-luis', t: 'An odd prompt', q: '<b>Luis Romero.</b> At 06:50 the phone asked Luis to approve a sign-in. Luis was having breakfast, refused, and reported it.',
        facts: [['Detection', 'User reported suspicious activity'], ['The sign-in', 'The right password, from an unknown address. It failed at the second proof'], ['Afterwards', 'No session, no changes']],
        acts: [CONFIRM, RESET, REVOKE, BLOCK, act('mfa', 'Turn off approvals for Luis', 'No more prompts for Luis. A correct password is now enough to get in.'), SAFE, DISMISS],
        rows: [
          { t: 'Pass the first step, the password', f: s => (s.has('reset') ? ['ok', 'The password they know is worthless.'] : s.has('block') ? ['ok', 'Not while the account is blocked.'] : ['bad', 'They typed it correctly.']) },
          { t: 'Pass the second step, the approval', f: s => (s.has('mfa') ? ['bad', 'You removed the second step.'] : ['ok', 'Luis refused. Next time Luis may be tired.']) },
          { t: 'Go on in a stolen session', f: () => ['ok', 'The sign-in never finished, so there is none.'] },
          { t: 'Can Luis work?', f: s => (s.has('block') ? ['down', 'No. The account is blocked.'] : ['up', s.has('reset') ? 'Yes, with a new password.' : 'Yes, as before.']) },
        ],
        ban: { mfa: 'The approval is the only thing that stopped the attacker.', safe: 'It was not Luis, so it was not safe. Somebody has the password.', dismiss: 'The risk is real, and the password is still known.', block: 'The attacker never got in. A new password ends this without stopping Luis.' },
        need: { reset: 'Somebody out there still knows the password.' },
        order: LATE,
        solve: ['confirm', 'reset'], note: 'A prompt that the user did not start means that the password is known. The second proof held, so a new password closes the case. Thank Luis.' },
      { id: '21b-dana', t: 'Account from the office', q: '<b>Dana Wolfe, High.</b> The account comes from Active Directory and is copied to the cloud. The attacker has used it in both places. Shut them out of both. Dana is on leave, so nobody needs the account today.',
        facts: [['Detections', 'Password spray, then a sign-in from an unknown address'], ['Account', 'Made in Active Directory, synced to Microsoft Entra ID'], ['Also seen', 'A sign-in to a file server in the office']],
        acts: [act('cloud', 'Disable in Entra ID', 'New cloud sign-ins fail. The office network does not ask Entra ID.'), act('ad', 'Disable in Active Directory', 'New sign-ins in the office fail.'), act('once', 'Reset the password once, in the office', 'A new password. Active Directory can still remember the old one for a short time.'), act('twice', 'Reset it a second time', s => (s.has('once') ? 'Now the old password is gone from memory everywhere.' : 'This is only the first reset so far.')), act('revoke', 'Revoke sessions', 'Open cloud sessions must sign in again, and cannot.'), DISMISS],
        rows: [
          { t: 'Sign in to servers in the office', f: s => (s.has('ad') ? ['ok', 'The account is off there.'] : s.has('once') && s.has('twice') ? ['ok', 'The old password is gone everywhere.'] : s.has('once') || s.has('twice') ? ['warn', 'A stolen copy of the old password can still work for a while.'] : ['bad', 'The account is on, and they know the password.']) },
          { t: 'Sign in to Microsoft 365', f: s => (s.has('cloud') ? ['ok', 'The account is off in the cloud.'] : s.has('ad') || s.has('once') ? ['warn', 'Not once the change has been copied to the cloud. Until then, perhaps.'] : ['bad', 'The account is on, and they know the password.']) },
          { t: 'Go on in an open cloud session', f: s => (s.has('revoke') ? ['ok', 'Ended, apart from passes of up to an hour.'] : ['bad', 'Nothing has ended it.']) },
        ],
        ban: { dismiss: 'The account is in use by an attacker.' },
        need: { ad: 'In the office the account is still on. Disabling it in the cloud does not reach there.', cloud: 'Disable it in Entra ID as well. Do not wait for the next sync.', once: 'The attacker still knows the password.', twice: 'Reset it twice. One reset can leave the old password usable for a while in the office network.', revoke: 'Open cloud sessions go on until you revoke them.' },
        solve: ['ad', 'once', 'twice', 'cloud', 'revoke'], note: 'Two directories, so two places to act. For accounts like this, Microsoft says to reset the password <b>twice</b>, and also to disable the devices that the attacker used.' },
    ],
  },
  which: {
    title: 'Safe, dismissed, or compromised?', items: [
      { q: 'A penetration tester, hired by your company, signs in through the Tor network.', o: ['Confirm safe, it was no risk', 'Dismiss the risk', 'Confirm compromised'], a: 1, why: 'The risk was real, but not malicious. "Dismiss" closes it, and similar sign-ins will still be flagged.' },
      { q: 'The new head office has a new address, and 40 people are flagged for unfamiliar sign-ins.', o: ['Confirm safe', 'Dismiss the risk for good', 'Confirm compromised'], a: 0, why: 'A false alarm. Tell Entra ID that this is normal, and add the address to the named locations.' },
      { q: 'A user says that a sign-in from another country was not theirs.', o: ['Confirm safe', 'Dismiss the user risk', 'Confirm compromised'], a: 2, why: 'This sets the user risk to High, so that your policies act. Then change the password and end the sessions.' },
      { q: 'A leaked password was changed in the office yesterday. The user risk still says High.', o: ['Confirm compromised', 'Dismiss the risk', 'Reset it in the cloud each day'], a: 1, why: 'The danger is gone, but the cloud does not know it. There is a setting that lets an office password change clear the risk.' },
    ],
  },
};

export default {
  id: '2-1b', minutes: 50, widgets: { respond },
  summary: 'Read a risky sign-in, decide whether the account is stolen, and shut the attacker out in the right order. You will see why a new password alone is often not enough.',
  sections: [
    { id: 'risk', title: 'Two questions about risk', covers: [0], html: `
<p class="lede">Microsoft Entra ID holds the accounts of a company. Its feature ID Protection asks two questions, and scores each as Low, Medium, or High.</p>
<ul><li><b>Sign-in risk</b> is about a moment. A second proof in that moment can settle it.</li>
<li><b>User risk</b> is about something that stays wrong, such as a password that others know. It ends only when that thing is changed.</li></ul>
<div class="scroll"><table class="t stk"><thead><tr><th></th><th>Sign-in risk</th><th>User risk</th></tr></thead><tbody>
${row(RT, 'The question', 'Is this sign-in really the owner?', 'Is this account in the hands of somebody else?')}
${row(RT, 'It is about', 'One sign-in', 'The account, until somebody fixes it')}
${row(RT, 'Example', 'From an address that hides its location', 'The password was found on a criminal\'s list')}
${row(RT, 'What a policy can ask for', 'Multifactor authentication (MFA), a second proof', 'A new password')}
</tbody></table></div>
<div data-w="ask" data-d="askProof"></div>
<p>You can work out the kind of risk in the next table. Ask what Microsoft saw:</p>
<ul><li><b>The sign-in itself was odd:</b> sign-in risk.</li>
<li><b>The sign came from somewhere else,</b> such as a list of stolen passwords or a report from another product: user risk, usually found later.</li></ul>
<div data-w="explorer" data-d="detect"></div>
<div data-w="ask" data-d="askLate"></div>
<ul><li><b>Real-time and offline</b> are Microsoft's names for detections made during the sign-in and later. Only a real-time one can stop the sign-in itself.</li>
<li><b>License:</b> the details of most detections need <b>Microsoft Entra ID P2</b>. Without it, you see only the title <b>Additional risk detected</b>.</li></ul>
<details class="deep"><summary>What reaches Defender</summary><div><ul class="dense">
<li>In the Defender portal these alerts have the product name <b>AAD Identity Protection</b>.</li>
<li>Since December 11, 2025, the default is to bring in <b>high-risk detections only</b>. You can choose more under Settings &gt; Microsoft Defender XDR &gt; Alert service settings.</li></ul></div></details>` },
    { id: 'hunt', title: 'Check the evidence', covers: [0], html: `
<p class="lede">A risk level is a guess, because people travel and buy new laptops. Look for two things:</p>
<ul><li><b>Several odd facts</b> about one sign-in.</li>
<li><b>What happened next.</b></li></ul>
<p>The Microsoft Entra admin center has three reports under <b>ID Protection</b>: Risky users, Risky sign-ins, and Risk detections. The queries show the same case in the logs.</p>
<div data-w="kql" data-d="hunt"></div>
<div class="callout note"><b>Look at five things after a bad sign-in.</b> Attackers use them to hide, or to come back after you have changed the password.<ul>
<li>Inbox rules</li>
<li>New sign-in methods</li>
<li>Access given to apps</li>
<li>Role changes</li>
<li>Sign-ins to other accounts from the same address</li></ul></div>` },
    { id: 'token', title: 'Why a new password is not enough', covers: [0], html: `
<p class="lede">After you sign in, something else proves that it is you. Whoever has that proof needs no password.</p>
<div class="scroll"><table class="t stk"><thead><tr><th>At a festival</th><th>In Microsoft 365</th></tr></thead><tbody>
${row(FE, 'At the gate you show your ticket and your ID', 'You sign in with a password and MFA')}
${row(FE, 'You get a wristband. Inside, people look only at that', 'You get a <b>session</b>. Apps look only at that')}
${row(FE, 'A thief copies the wristband. A new ticket for you changes nothing', 'An attacker copies the session. A new password alone may change nothing')}
${row(FE, 'The festival must declare the old wristbands invalid', 'You must <b>revoke the sessions</b>')}
</tbody></table></div>
<div data-w="steps" data-d="token"></div>
<div data-w="ask" data-d="askMfa"></div>
<div class="callout trap"><b>Exam trap</b> Passing MFA closes many sign-in risks, but <b>not</b> these. Older material says otherwise.<ul>
<li>Anomalous token</li>
<li>Attacker in the middle</li>
<li>Verified threat actor IP</li>
<li>Token issuer anomaly</li>
<li>Microsoft Entra threat intelligence</li></ul></div>` },
    { id: 'steps', title: 'What each step really does', covers: [0], html: `
<p class="lede">Each button does one thing. Most mistakes come from expecting it to do two.</p>
<ul><li><b>A reset</b> changes what the attacker <b>knows</b>.</li>
<li><b>Revoking</b> ends what is already <b>open</b>.</li>
<li><b>Blocking</b> closes the entrance for everybody.</li>
<li><b>The other buttons</b> only change the risk that Entra ID sees.</li></ul>
<div class="fig"><div class="bar"><b>Compare the responses</b></div><div class="scroll"><table class="t stk"><thead><tr><th>Step</th><th>Changes the password</th><th>Ends sessions</th><th>What happens to the risk</th></tr></thead><tbody>
${[['Reset the password', 'Yes', 'Not for sure', 'Closed, when an administrator does it in Entra'], ['Revoke sessions', 'No', '<b>Yes</b>', 'No change'], ['Block sign-in', 'No', 'Stops new ones only', 'No change'], ['Confirm user compromised', 'No', 'No', 'Set to High'], ['Confirm user safe', 'No', 'No', 'Removed, and Entra learns'], ['Dismiss user risk', 'No', 'No', 'Closed'], ['User passes MFA', 'No', 'No', 'Closes a sign-in risk only']].map(r => row(['', 'Changes the password', 'Ends sessions', 'Risk'], ...r)).join('\n')}
</tbody></table></div><div class="cap">A reset ends many sessions, but not all. It depends on how the person signed in, and on the page where you reset it. So always revoke as well.</div></div>
<p>None of these steps touches an <b>app</b> that was given access. It has its own key, so disable the app itself (lesson <a href="#obj-2-1d">2.1d</a>).</p>
<div data-w="ask" data-d="askGap"></div>
<div data-w="pick" data-d="which"></div>
<details class="deep"><summary>How fast is "revoked"?</summary><div><ul class="dense">
<li>Revoking stops every <b>refresh token</b> at once. An <b>access token</b> that was already handed out lasts for 1 hour by default.</li>
<li>Apps with <b>continuous access evaluation</b> react much sooner, almost at once.</li>
<li>Some apps keep a session of their own. Entra cannot end that. You must sign the user out in the app itself.</li>
<li>In PowerShell, <code>Revoke-MgUserSignInSession</code> ends the sessions, and <code>Update-MgUser</code> with <code>-AccountEnabled:$false</code> blocks the account.</li></ul></div></details>` },
    { id: 'desk', title: 'Your turn: five users', covers: [0], html: `
<p class="lede">Do not learn one fixed list of steps. Ask which ways in this attacker has, and close exactly those.</p>
<div data-w="worked" data-d="example"></div>
<p>Now your turn, with five people from the risk report. Choose the steps and their order.</p>
<div data-w="respond" data-d="desk"></div>` },
    { id: 'policy', title: 'Let users fix it themselves', covers: [0], html: `
<p class="lede">With risk-based policies, most small risks never reach you. Conditional Access checks the risk at each sign-in and asks for what fits:</p>
<ul><li><b>A risky moment:</b> proof.</li>
<li><b>A risky account:</b> a new password.</li></ul>
<div class="scroll"><table class="t stk"><thead><tr><th>The policy looks at</th><th>It asks for</th><th>Good to know</th></tr></thead><tbody>
${row(['', 'It asks for', 'Good to know'], 'Sign-in risk', 'MFA', 'If the user passes, the sign-in risk is closed')}
${row(['', 'It asks for', 'Good to know'], 'User risk, with Require password change', 'MFA, then a new password', 'The user must have set up MFA before')}
${row(['', 'It asks for', 'Good to know'], 'User risk, with Require risk remediation', 'What fits the user: a new password, or a new sign-in', 'Newer. It also ends sessions, and works for people without a password')}
</tbody></table></div>
<div class="scroll"><table class="t stk"><thead><tr><th>Task</th><th>Least role that can do it</th></tr></thead><tbody>
${row(RL, 'Look at the risk reports', 'Global Reader')}
${row(RL, 'Dismiss risk, or confirm it', 'Security Operator')}
${row(RL, 'Reset a password', 'User Administrator')}
${row(RL, 'Change a Conditional Access policy', 'Conditional Access Administrator')}
${row(RL, 'Disable an administrator\'s account', 'Privileged Authentication Administrator')}
${row(RL, 'Disable a device', 'Cloud Device Administrator')}
</tbody></table></div>
<div class="callout note"><b>Apps and services</b> also have identities, called <b>workload identities</b>. These can be risky too.<ul>
<li>There is no user to ask, and no MFA.</li>
<li>So replace their secret or certificate.</li></ul></div>
<details class="deep"><summary>Special cases</summary><div><ul class="dense">
<li>Full details about risky workload identities need Workload Identities Premium. Managed identities are not covered.</li>
<li>A password change in the office clears the cloud risk only if <b>Allow on-premises password change to reset user risk</b> is on, and password hash sync runs.</li>
<li>Error 50053 can mean that Entra blocked a sign-in because it was almost certainly an attack.</li>
<li>You cannot dismiss the risk of a user who was deleted.</li></ul></div></details>` },
  ],
  data,
  traps: [
    'A password reset may leave a stolen session open. Revoke the sessions as well.',
    'Dismissing a risk changes no password and ends no session.',
    'MFA does not prove that a session is in the right hands. It may have been stolen after the MFA.',
    'The detection Password spray means that a password worked. Failed tries alone do not cause it.',
    'Confirm user compromised only marks the account. It blocks nothing unless a policy reacts to it.',
    'For an account synced from Active Directory, act in both directories and reset the password twice.',
    'Confirm safe is for a false alarm. Dismiss is for a real risk that did no harm.',
    'By default, only high-risk detections become alerts in the Defender portal.',
  ],
  cards: [
    ['What does sign-in risk measure?', 'The chance that one sign-in was not made by the owner of the account.'],
    ['What does user risk measure?', 'The chance that the account is in the hands of somebody else.'],
    ['Which detection is always High?', 'Leaked credentials.'],
    ['What must run for leaked credentials to cover accounts from Active Directory?', 'Password hash sync.'],
    ['What does an attacker-in-the-middle page steal?', 'The signed-in session, besides the password.'],
    ['What does Revoke sessions do?', 'It makes all refresh tokens of the user invalid, so every session must sign in again.'],
    ['How long does an access token last by default?', '1 hour.'],
    ['What makes some apps react to a revoke almost at once?', 'Continuous access evaluation.'],
    ['What does Confirm user compromised do?', 'It sets the user risk to High. It does not block, reset, or revoke.'],
    ['What does Dismiss user risk do to the password?', 'Nothing.'],
    ['Confirm safe or Dismiss for an approved security test?', 'Dismiss. The risk was real, but not malicious.'],
    ['Which policy asks for MFA?', 'One that looks at the sign-in risk.'],
    ['Which policy asks for a new password?', 'One that looks at the user risk.'],
    ['Why reset a synced account\'s password twice?', 'In Active Directory the old password can be usable for a while after one reset.'],
    ['Which license gives you most risk detections?', 'Microsoft Entra ID P2.'],
    ['What do you see without that license?', 'The title Additional risk detected, with no details.'],
    ['Which least role can dismiss a user risk?', 'Security Operator.'],
    ['Which least role can reset a normal user\'s password?', 'User Administrator.'],
    ['How do you respond to a risky app identity?', 'Replace its secret or certificate. There is no password.'],
    ['Which risk detections become Defender alerts by default?', 'High-risk ones only.'],
  ],
  quiz: [
    { q: 'A user\'s session was stolen by a phishing page. You reset the password, and an hour later the attacker still reads mail in the same session. What did you forget?', o: ['To dismiss the user risk', 'To revoke the sessions', 'To raise the sign-in risk to High', 'To reset the password twice'], a: 1, why: 'A reset does not end every session. Revoke sessions makes all refresh tokens invalid. Two resets are for accounts from Active Directory.' },
    { q: 'You mark a user as compromised in ID Protection. No Conditional Access policy looks at user risk. What changes?', o: ['The user is blocked at the next sign-in', 'All sessions of the user end', 'Only the user risk, which becomes High', 'The user must choose a new password at the next sign-in'], a: 2, why: 'The action only sets the risk. A policy, or you, must do the rest.' },
    { q: 'An account is reported with the detection Password spray. What do you know?', o: ['The attack found the right password', 'Many wrong passwords were tried, and all failed', 'The account is locked', 'The attacker passed the second proof'], a: 0, why: 'This detection appears only if a password was valid. It does not tell you whether the attacker got past MFA.' },
    { q: 'A user in accounts payable shows this sign-in, two minutes after opening an odd link. MFA was passed. What is the best reading?', x: 'Address:  203.0.113.45 (NL)\nDevice:   Linux, not managed\nMFA:      satisfied\nRisk:     High, Anomalous token', o: ['A normal sign-in, because MFA was passed', 'A stolen session is being used', 'A wrong password was tried', 'The user forgot to enroll a new laptop'], a: 1, why: 'The session already holds the proof of MFA. An odd token from an unknown device right after a phishing link points to theft.' },
    { q: 'A sales manager is flagged for unfamiliar sign-in properties while at a trade fair. The laptop is managed, and the manager confirms the trip. What do you select?', o: ['Confirm user compromised', 'Block user', 'Reset password', 'Confirm user safe'], a: 3, why: 'It was a false alarm. "Safe" removes the risk and teaches Entra what is normal for this person.' },
    { q: 'Your company wants users with a high sign-in risk to prove who they are, without calling the help desk. What should the policy do?', o: ['Require MFA when the sign-in risk is high', 'Require a new password when the sign-in risk is high', 'Block access when the user risk is high', 'Send an email to the user\'s manager'], a: 0, why: 'Passing MFA closes a sign-in risk. A new password is the usual answer to a high user risk.' },
    { q: 'An account is synced from Active Directory. An attacker is using it in the office and in Microsoft 365. What do you do? (Choose two.)', o: ['Dismiss the user risk in ID Protection', 'Disable it in Active Directory and reset the password twice', 'Delete the user from Entra ID only', 'Disable it in Entra ID and revoke the sessions', 'Wait for the next sync, then check the account'], a: [1, 3], why: 'The account lives in two directories, so act in both. Waiting for the sync gives the attacker time.' },
    { q: 'After you revoked the sessions of a user, one app still lets the attacker in for about 40 minutes. What explains this?', o: ['The revoke failed, and must be repeated', 'The user risk was dismissed too early', 'The access token had not run out yet', 'The attacker has the new password'], a: 2, why: 'A token that was handed out before lasts up to an hour by default. Apps with continuous access evaluation react sooner.' },
    { q: 'You see only "Additional risk detected" for a risky sign-in. Why are there no details?', o: ['You need the Security Administrator role or a higher one', 'The tenant has no Microsoft Entra ID P2 license', 'The detection is still being calculated', 'The user has been deleted'], a: 1, why: 'Without a premium license, premium detections show this general title.' },
    { q: 'The SOC sees some Entra risk alerts in the Defender portal, but none with a medium level. What is the reason?', o: ['Medium risks are never sent to Defender', 'Medium risks go to Microsoft Purview', 'The analysts lack the Global Reader role', 'By default, only high-risk detections come in'], a: 3, why: 'That is the default since December 2025. You can bring in medium or all detections in the alert service settings.' },
    { q: 'A user refused an MFA prompt that they had not started, and reported it. No session was opened. What is the best response?', o: ['Reset the user\'s password', 'Turn off MFA for the user', 'Confirm the user as safe', 'Remove the user\'s phone'], a: 0, why: 'The prompt came because somebody entered the right password. MFA did its job, so keep it.' },
    { q: 'Synced users change a leaked password in the office. Their user risk in the cloud stays High. Password hash sync is running. What helps?', o: ['Give the users the Security Reader role', 'Turn on "Allow on-premises password change to reset user risk"', 'Turn off password hash sync', 'Create a policy that blocks all high-risk users'], a: 1, why: 'With this setting, a password change in the office clears the risk. It is off until you turn it on.' },
    { q: 'You are the only analyst on duty. An attacker is working in a mailbox right now, and has added their own phone for approvals. What comes first?', o: ['Delete the inbox rules', 'Find out which mails were read', 'Block sign-in and revoke the sessions', 'Remove the phone, then wait for the next alert'], a: 2, why: 'Shut the attacker out first. While they are signed in, they can undo each cleanup step.' },
    { q: 'Which role is the least that lets an analyst dismiss user risks?', o: ['Global Reader', 'Security Operator', 'Conditional Access Administrator', 'User Administrator'], a: 1, why: 'Security Operator can dismiss and confirm risks. Global Reader can only look, and User Administrator resets passwords.' },
  ],
};

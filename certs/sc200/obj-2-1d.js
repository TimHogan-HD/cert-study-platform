// Lesson 2.1d: alerts from Defender for Cloud (servers, storage, vaults) and Defender for Cloud Apps (accounts and apps).
// Counts about Invoice Sync and FILE-01 come from the practice data in data.js. The cloud estate in the figures is made up.
import { respond } from './fig-2-1b.js';
import { planboard } from './fig-2-1d.js';
const row = (l, ...c) => `<tr>${c.map((x, i) => `<td${i ? ` data-l="${l[i]}"` : ''}>${x}</td>`).join('')}</tr>`;
const table = (title, head, rows, cap) => `<div class="fig"><div class="bar"><b>${title}</b></div><div class="scroll"><table class="t stk"><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => row(head, ...r)).join('')}</tbody></table></div>${cap ? `<div class="cap">${cap}</div>` : ''}</div>`;
const C = { a: '#3451d1', b: '#c8333b', c: '#d4890b', d: '#1a7f4b' };

const data = {
  start: {
    problem: 'Somebody reads 40 passwords from a key vault, the safe in the cloud. No alert appears. Elsewhere, an app reads mail, even after two password resets. Why no alert in one case, and no effect in the other?',
    idea: 'In the cloud, every resource, app, and account is watched and controlled in <b>its own place</b>. So always ask: what exactly was attacked, and where is it managed?',
    points: ['<b>An alert</b> exists only if somebody watches that place.', '<b>A response</b> works only if you act in that place.'],
    know: ['Explain why an attack can happen without an alert', 'Choose the first step for a server, a vault, or a storage account', 'Stop an app that keeps its access after a password reset', 'Choose between an access policy and a session policy'],
  },
  askQuiet: {
    q: 'A manager says: "We have had no alert about our storage accounts for a year, so they are safe." What do you check before you agree?',
    o: [
      ['Whether the Servers plan is on, since it covers storage too', false, 'Look at the board again. When you turn on Servers alone, do you hear about the files that are copied?'],
      ['Whether the Storage plan is on at all', true, 'No alert has two possible reasons: nothing happened, or nobody was watching. Both look the same from outside. Only when the plan is on does silence mean something.'],
      ['Whether the files are important enough for an alert', false, 'An alert depends on what happens to the storage account. But something else must be true first. What did you have to do on the board before any alert appeared?'],
      ['Nothing, because a year without an alert is proof', false, 'The attack on the board had six steps even when all plans were off. How many did you hear about then?'],
    ],
  },
  askRm: {
    q: 'An alert from the Resource Manager plan says that ten new virtual machines were created from an unknown address. A colleague changes the administrator password <b>inside</b> each machine. Why does that not stop the attacker?',
    o: [
      ['The attacker works from outside, with a stolen Azure account', true, 'Machines are created by asking Azure, not by signing in to one. That account can make ten more. Take it away: end its sessions, change its password, remove its rights.'],
      ['The attacker will guess the new password too', false, 'Even a password that nobody can guess would not help. Ask how a virtual machine is created. Do you have to sign in to it for that?'],
      ['The machines must all be restarted before the new password counts', false, 'A restart changes nothing for this attacker. What did they need in order to create machines in the first place?'],
    ],
  },
  example: {
    title: 'A brute force alert', q: 'Alert: <b>Suspected successful brute force attack</b>, on a database in Azure. Brute force means trying one password after another. The login is <code>report-reader</code>. This case is made up.',
    rows: [
      ['Thousands of failed sign-ins from 198.51.100.77, then one that worked.', 'Such guessing happens every day, so is this just noise? No. The last try <b>worked</b>, so somebody is inside.', 'Stop it at the resource: block the address in the firewall of the database.'],
      ['The address is blocked. The login still has the same password.', 'A new address costs the attacker nothing. What they really hold is the password.', 'Give the login a new password. Tell the owner of the reports, because the reports use it too.'],
      ['The firewall lets in the whole internet.', 'This is what made the guessing possible. Without a change here, it starts again tonight.', 'Allow only the server that makes the reports.'],
      ['The log shows that the table of customers was read.', 'Close the case, because the database is safe now? No. Data that was read cannot be called back.', ['Two things are left:', 'write down what was read and when', 'tell the people who must decide about it']],
    ],
    end: 'stop it at the resource, take away what the attacker holds, close the way in, and find out what was lost.',
  },
  askApp: {
    q: 'You reset Priya\'s password, end the sessions, and make sure that MFA is required. Invoice Sync still reads mail. Why?',
    o: [
      ['The changes take a day to reach the app', false, 'You could wait a week. Look at steps 3 and 4 of the figure. Whose permission is it, and whose secret?'],
      ['The app stored the new password', false, 'The app never had the old one either. With what does it sign in?'],
      ['The app signs in as itself, with its own secret', true, 'All three steps protect <b>Priya\'s</b> sign-in, and the app does not use it. The permission belongs to the app. So disable the app, and take its permissions away.'],
      ['The password of another user was stolen as well', false, 'That is possible, but it is not needed to explain this. Does this app need any user at all?'],
    ],
  },
  askDoor: {
    q: 'Staff may read files on private computers, but not save them there. A colleague blocks private computers with an <b>access policy</b>. What happens?',
    o: [
      ['Reading works, and downloads are blocked', false, 'That is the goal. But an access policy says only yes or no at the door. Can it tell reading from saving?'],
      ['Staff cannot open the app there at all', true, 'An access policy decides once, before the user is in, and sees no single actions. To allow one and stop another, something must watch the session: a <b>session policy</b>.'],
      ['Nothing changes until the computers are managed', false, 'The policy is aimed at computers that are not managed, so it acts on them right away. What is the only thing that it can do?'],
    ],
  },
  recall: { id: '21d', items: [
    ['Why can an attack on a key vault cause no alert, although the Servers plan is on?', ['Each plan watches one type of resource.', 'The Servers plan does not see the vault', 'Without the Key Vault plan, nobody is watching there']],
    ['Why does an app keep reading mail after a password reset, and what stops it?', ['It signs in as itself, with its own secret. To stop it:', 'disable the app in Entra ID', 'remove its permissions', 'check who else let it in']],
    ['Why does a suspended user sometimes become active again?', ['The account is managed in Active Directory.', '<b>Why:</b> the cloud holds a copy, and the next sync writes over your change', '<b>So:</b> disable it in Active Directory']],
    ['How do you choose between an access policy and a session policy?', ['Ask what the user may do.', '<b>Must not get in:</b> access policy', '<b>May get in, but not do everything:</b> session policy']],
  ] },
  plans: {
    title: 'Which steps do you hear about?', plans: [['srv', 'Servers'], ['arm', 'Resource Manager'], ['kv', 'Key Vault'], ['sto', 'Storage'], ['sql', 'Databases'], ['con', 'Containers']],
    steps: [
      ['09:10', 'Guesses the password of a virtual machine, and gets in', 'srv', 'Successful brute force attack', 'High'],
      ['09:32', 'Turns antimalware off, and runs a program', 'srv', 'Antimalware disabled and code execution in your virtual machine', 'High'],
      ['09:50', 'Steals an identity there, and gives it more rights in Azure', 'arm', 'An alert about an unusual role assignment', 'Alert'],
      ['10:05', 'Lists and reads all secrets in a key vault', 'kv', 'Suspicious secret listing and query in a key vault', 'Medium'],
      ['10:20', 'Copies far more files than usual from a storage account', 'sto', 'Unusual amount of data extracted from a storage account', 'High'],
      ['10:55', 'Guesses a database password, and gets in', 'sql', 'Suspected successful brute force attack', 'High'],
    ],
    tasks: [
      { id: '21d-first', t: 'The way in', q: 'You can pay for one plan this month. <b>Make sure you hear about the first two steps.</b>', want: ['srv'], miss: { srv: 'The first two steps happen on a virtual machine. Which plan watches machines?' }, note: 'Defender for Servers brings Defender for Endpoint to the machine. After that, you are blind to the rest of the attack.' },
      { id: '21d-ctrl', t: 'Azure itself', q: 'Someone is changing Azure from the outside: roles, new machines, settings. <b>Turn on the one plan that watches those changes.</b>', want: ['arm'], miss: { arm: 'Every change to Azure goes through one service, Azure Resource Manager. That is the plan you need.' }, note: 'Such an alert is about a stolen <b>identity</b>.' },
      { id: '21d-data', t: 'Secrets and files', q: 'You can pay for two plans. <b>You must hear when secrets are read, and when files leave.</b>', want: ['kv', 'sto'], miss: { kv: 'Secrets are kept in a key vault. Nothing you turned on watches it.', sto: 'The files are in a storage account. Nothing you turned on watches it.' }, note: 'You learn about the theft, but not about the way in. Each plan covers one type of resource.' },
      { id: '21d-all', t: 'The whole story', q: '<b>See all six steps, and pay for nothing you do not need.</b>', want: ['srv', 'arm', 'kv', 'sto', 'sql'], miss: { srv: 'The first two steps are still silent.', arm: 'The role change at 09:50 is still silent.', kv: 'The reading of secrets at 10:05 is still silent.', sto: 'The copying of files at 10:20 is still silent.', sql: 'The database at 10:55 is still silent.' }, note: 'Five plans, six steps. There are no containers in this attack. In the Defender portal the alerts can end up in one incident.' },
    ],
    end: 'The attack is made up, and the alert names are real. Example severities: Microsoft gives some of these alerts more than one.',
  },
  cloud: {
    title: 'Three cloud alerts', cases: [
      { id: '21d-vault', t: 'Key vault', q: 'A key vault is a safe for passwords and keys. An alert says: <b>Suspicious secret listing and query in a key vault</b>. The account is one you know.',
        facts: [['Account', '<code>nightly-job</code>, used by a script'], ['What it did', 'Listed and read 40 secrets'], ['Address', '203.0.113.77, never seen before']],
        acts: [
          { k: 'ask', t: 'Ask the owner of the script about the address', say: 'The owner does not know it. So somebody else has the password of this account.' },
          { k: 'fw', t: 'Let only your own networks reach the vault', say: 'You set the firewall of the vault. The unknown address is shut out.' },
          { k: 'list', t: 'Find out which secrets were read', say: 'The log lists 40, among them database passwords and two keys.' },
          { k: 'rot', t: 'Replace the secrets that were read', say: s => s.has('fw') ? 'The stolen copies are worthless now.' : 'New secrets are in the vault, and the attacker can still read them.' },
          { k: 'dis', t: 'Dismiss: the account is known', say: 'The alert is gone. The attacker is not.' }],
        rows: [
          { t: 'Read the vault again?', f: s => s.has('fw') ? ['ok', 'Only your networks get in.'] : ['bad', 'From anywhere.'] },
          { t: 'Use the stolen secrets?', f: s => !s.has('rot') ? ['bad', 'All 40 still work.'] : s.before('fw', 'rot') ? ['ok', 'They have been replaced.'] : ['warn', 'The new ones may be read too.'] }],
        need: { ask: 'Microsoft\'s first step is to find the source. Ask the owner.', fw: 'The vault still answers to anybody with the right password.', list: 'Which systems are at risk? First find out what was read.', rot: 'The attacker still holds 40 working secrets.' },
        ban: { dis: 'A known name proves nothing. This alert exists to catch stolen accounts.' }, order: s => !s.before('fw', 'rot') ? 'You replaced the secrets while the attacker could still read them. Close the vault first.' : '',
        solve: ['ask', 'fw', 'list', 'rot'], note: 'Source, respond, measure, replace: the order that Microsoft gives for key vault alerts. The script needs a new password as well.' },
      { id: '21d-rdp', t: 'Open port', q: 'A virtual machine is hit by thousands of password guesses a day, on its Remote Desktop port. <b>None has worked.</b> Administrators need that port twice a week.',
        facts: [['Machine', 'WEB-VM-02'], ['Port', '3389, open to the internet'], ['Plan', 'Defender for Servers Plan 1']],
        who: 'The state of things now',
        acts: [
          { k: 'sup', t: 'Create a suppression rule for the alert', say: 'It is quiet now. The guessing goes on.' },
          { k: 'p2', t: 'Turn on Defender for Servers Plan 2', say: 'Plan 2 adds just-in-time access, among other things.' },
          { k: 'jit', t: 'Turn on just-in-time access for port 3389', say: s => s.has('p2') ? 'The port is closed. An administrator asks, and it opens for that address and a limited time.' : 'Not available. This needs Plan 2.' },
          { k: 'iso', t: 'Isolate the machine', say: 'The website is offline, although nobody got in.' }],
        rows: [
          { t: 'Can the internet reach the port?', f: s => s.before('p2', 'jit') && s.has('jit') ? ['ok', 'Closed until somebody asks.'] : ['bad', 'Open day and night.'] },
          { t: 'Can administrators work?', f: s => s.has('iso') ? ['down', 'The machine is cut off.'] : ['up', s.before('p2', 'jit') && s.has('jit') ? 'They ask for access first.' : 'As before.'] },
          { t: 'Would you hear of a break-in?', f: s => s.has('sup') ? ['part', 'Similar alerts are hidden.'] : ['up', 'Alerts still arrive.'] }],
        need: { p2: 'Just-in-time access is not part of Plan 1.', jit: 'The port is still open to the internet.' },
        ban: { sup: 'It hides the attack, and leaves the port open.', iso: 'No guess has worked. You took down a healthy website.' }, order: s => !s.before('p2', 'jit') ? 'Just-in-time access was not available yet when you tried. Start over, with Plan 2 first.' : '',
        solve: ['p2', 'jit'], note: 'When the time is up, the port closes. A connection that is already open is <b>not</b> cut.' },
      { id: '21d-blob', t: 'Open storage', q: 'A container is a folder in a storage account. The alert says: <b>The access level of a sensitive storage blob container was changed to allow unauthenticated public access</b>.',
        facts: [['Changed by', '<code>build-user</code>, at 10:20'], ['Address', '203.0.113.77'], ['The owner says', '"That was not me"']],
        acts: [
          { k: 'priv', t: 'Turn public access off', say: 'Strangers can no longer read the files.' },
          { k: 'id', t: 'Reset the account, and revoke its sessions', say: 'The attacker has lost the account.' },
          { k: 'key', t: 'Replace the keys and shared links of the storage account', say: 'Old keys and links stop working.' },
          { k: 'del', t: 'Delete the storage account', say: 'The files are gone for your company too.' }],
        rows: [
          { t: 'Can anybody read the files?', f: s => s.has('priv') ? s.has('id') ? ['ok', 'The container is private.'] : ['warn', 'Private, until they open it again.'] : ['bad', 'No password needed.'] },
          { t: 'Can they use the account?', f: s => s.has('id') ? ['ok', 'New password, no sessions.'] : ['bad', 'It still works.'] },
          { t: 'Can they use copied keys?', f: s => s.has('key') ? ['ok', 'The keys are new.'] : ['warn', 'If they copied the keys.'] }],
        need: { priv: 'The files are open to the whole internet.', id: 'The attacker can open the container again with the same account.', key: 'A key works without any account. Assume that they copied it.' },
        ban: { del: 'You destroy company data and evidence.' }, order: s => s.last === 'priv' ? 'The files stayed open while you did everything else. Close the leak first.' : '',
        solve: ['priv', 'id', 'key'], note: 'Leak, account, keys. Then check the logs for who read the files while they were open.' },
    ],
    end: 'Companies and names here are made up. For real alerts, read the <b>Take action</b> tab first.',
  },
  apps: {
    title: 'Three alerts from cloud apps', cases: [
      { id: '21d-oauth', t: 'Invoice Sync', q: 'Priya\'s password was reset, and the sessions were revoked. An app that was allowed in from Priya\'s account <b>still reads mail</b>.',
        facts: [['App', 'Invoice Sync'], ['May do', 'Read mail without a signed-in user (<code>Mail.Read</code>)'], ['So far', '47 requests, one every 30 minutes']],
        who: 'What the app can do now',
        acts: [
          { k: 'pw', t: 'Reset Priya\'s password again', say: 'The app does not use Priya\'s password. It signs in as itself.' },
          { k: 'off', t: 'Disable the app', say: 'It gets no new access. An access token it already holds works until it expires.' },
          { k: 'perm', t: 'Remove its permissions', say: 'The right to read mail is taken back.' },
          { k: 'who', t: 'Check who else allowed it in', say: 'Tom Reyes, an administrator, approved it two minutes after Priya\'s account did. Tell Tom what it was.' },
          { k: 'pol', t: 'Require an administrator to approve new apps', say: 'Users can no longer let an unknown app in by themselves. Administrators must check each app before they approve it.' }],
        rows: [
          { t: 'Get fresh access to mail?', f: s => s.has('off') || s.has('perm') ? ['ok', 'Refused.'] : ['bad', 'Every 30 minutes.'] },
          { t: 'Come back if somebody accepts it again?', f: s => s.has('off') || s.has('pol') ? ['ok', s.has('off') ? 'The app is disabled.' : 'Not without a check by an administrator.'] : ['bad', 'Nothing prevents it.'] },
          { t: 'Could the next bad app get in?', f: s => s.has('pol') ? ['ok', 'Not without a check by an administrator.'] : ['bad', 'Any user can agree.'] }],
        need: { off: 'Disable the app, so that nobody can bring it back.', perm: 'The permissions are still written down. Clean them up.', who: 'You know about Priya. Are there others?', pol: 'The next app with a nice name gets in the same way.' },
        ban: { pw: 'A new password does nothing to an app. That is the point of this attack.' }, order: () => '',
        solve: ['off', 'perm', 'who', 'pol'], note: 'Stop the app, clean up, look for others, and close the door.' },
      { id: '21d-sync', t: 'Back again', q: 'An account downloads hundreds of files from abroad. A colleague chose <b>Suspend user</b> in Defender for Cloud Apps. <b>One hour later the account is active again.</b>',
        facts: [['Account', 'A sales employee'], ['Managed in', 'Active Directory, copied to the cloud'], ['The user says', '"I am at my desk in the office"']],
        acts: [
          { k: 'sus', t: 'Suspend the user again', say: 'It holds until the next synchronization.' },
          { k: 'ad', t: 'Disable the account in Active Directory', say: 'This is where the account is managed. The change is copied to the cloud, and stays.' },
          { k: 'rev', t: 'Require the user to sign in again', say: 'Open sessions end.' }],
        rows: [
          { t: 'Sign in tomorrow?', f: s => s.has('ad') ? ['ok', 'Disabled at the source.'] : ['bad', s.has('sus') ? 'The synchronization turns it on again.' : 'The account is active.'] },
          { t: 'Go on in an open session?', f: s => s.has('rev') ? ['ok', 'The sessions are revoked.'] : ['bad', 'Files can still be copied.'] }],
        need: { ad: 'The account is managed in Active Directory. Act there.', rev: 'Open sessions are still alive.' },
        ban: { sus: 'It worked for one hour last time. Active Directory wins each time it is copied to the cloud.' }, order: () => '',
        solve: ['ad', 'rev'], note: 'Act where the account is managed. Then end its sessions, and reset the password.' },
      { id: '21d-vpn', t: 'Thirty travelers', q: 'Thirty employees raise an <b>Impossible travel</b> alert on the same morning: first Winnipeg, minutes later Dublin.',
        facts: [['Winnipeg address', 'Your own depot, already added as corporate'], ['Dublin address', '198.51.100.20, the same for all'], ['Sign-ins', 'All with a second factor'], ['News', 'The company VPN got a new exit yesterday']],
        who: 'The state of things now',
        acts: [
          { k: 'ask', t: 'Ask the network team about the address', say: 'They confirm: it is the new exit of your own VPN.' },
          { k: 'tag', t: 'Add the address range as corporate', say: 'Both ends of the trip are now known as yours, so the policy ignores it. One known end would not be enough.' },
          { k: 'dis', t: 'Close the alerts as not malicious', say: 'Thirty alerts are off the list.' },
          { k: 'sus', t: 'Suspend all thirty users', say: 'Thirty people cannot work.' },
          { k: 'pol', t: 'Turn the policy off', say: 'No more alerts, not even for real attacks.' }],
        rows: [
          { t: 'Same false alarm tomorrow?', f: s => s.has('tag') || s.has('pol') ? ['ok', 'The address no longer causes it.'] : ['bad', 'Everybody uses that VPN.'] },
          { t: 'Would you see a real case?', f: s => s.has('pol') ? ['down', 'The policy is off.'] : ['up', 'The policy is active.'] },
          { t: 'Can the thirty work?', f: s => s.has('sus') ? ['down', 'They are locked out.'] : ['up', 'As usual.'] }],
        need: { ask: 'You assume that it is your VPN. Get it confirmed.', tag: 'Tomorrow you will have the same thirty alerts.', dis: 'The alerts are still open.' },
        ban: { sus: 'Thirty people with one address, on the day of a change, are not thirty attacks.', pol: 'That removes the protection for all other cases.' }, order: s => !s.before('ask', 'tag') ? 'You trusted the address before you knew whose it is. Ask first.' : '',
        solve: ['ask', 'tag', 'dis'], note: 'Confirm, teach the product, close. The policy stays on.' },
    ],
    end: '<b>VPN</b> (virtual private network): a protected line into the company network. Traffic comes out at one address, its exit.',
  },
  why: {
    title: 'How an app gets in without a password', rows: [
      ['1', 'A user, or an attacker in their account, selects Accept', 'The screen says: "Invoice Sync wants to read your mail." This is called giving <b>consent</b>. The sign-in system behind it is named <b>OAuth</b>.', C.c],
      ['2', 'An administrator approves the app', 'An app that works <b>without a signed-in user</b> needs this. Here, Tom Reyes from IT approved it two minutes later.', C.c],
      ['3', 'Entra ID writes the permission down', 'It belongs to the <b>app</b> now, not to the browser or the password.', C.a],
      ['4', 'The app fetches the mail', 'It signs in with its own secret. No user, no second factor.', C.b],
      ['5', 'You disable the app, and remove its permissions', 'New requests are refused as soon as its last access token expires.', C.d],
    ],
  },
  sess: {
    title: 'Create a policy for a browser session', fields: [
      { k: 'type', t: 'Kind of policy', o: [['acc', 'Access policy'], ['ses', 'Session policy']], help: 'Access: let in or not. Session: let in, and watch.' },
      { k: 'dev', t: 'Devices', o: [['all', 'All devices'], ['un', 'Not managed by the company'], ['man', 'Managed by the company']] },
      { k: 'act', t: 'Action', o: [['mon', 'Monitor only'], ['dl', 'Block downloads'], ['up', 'Block uploads with malware'], ['blk', 'Block access']] },
    ],
    tasks: [
      { id: '21d-ses1', t: 'Home computers', q: 'Staff may read SharePoint files on their home computers. <b>The files must not be saved there.</b> Company laptops work as usual.', start: {}, want: { type: 'ses', dev: 'un', act: 'dl' }, why: { type: 'They may come in, but not do everything. That is a session policy.', dev: 'Company laptops should work as usual. Choose the others.', act: 'Reading is fine, saving is not.' }, note: 'The user can open the file in the browser, and sees a message when they try to download it.' },
      { id: '21d-ses2', t: 'Keep them out', q: 'The payroll app may be opened <b>only on company laptops</b>. All other devices must not get in at all.', start: {}, want: { type: 'acc', dev: 'un', act: 'blk' }, why: { type: 'It is a plain yes or no at the door. That is an access policy.', dev: 'Which devices do you want to keep out?', act: 'They must not get in at all.' }, note: 'An access policy decides at the door. It cannot limit single actions inside.' },
      { id: '21d-ses3', t: 'First watch', q: 'You want to know what people do in a new app, <b>on every device, without disturbing anybody</b>.', start: { dev: 'un' }, want: { type: 'ses', dev: 'all', act: 'mon' }, why: { type: 'You want to see actions inside the app. That is a session policy.', dev: 'The task says every device.', act: 'Do not disturb anybody. Only watch.' }, note: 'Start by watching. Then you know what a block would break.' },
    ],
    end: 'A practice version of two screens: Cloud Apps &gt; Policies &gt; Policy management. A Conditional Access policy in Entra ID must first send the app through Defender for Cloud Apps.',
  },
  hunt: {
    title: 'Try it: the app, and the server', tasks: [
      { id: '21d-cons', t: 'Who let it in?', q: 'Find the moment when an app was allowed in. <b>Show the time, the user, the app name, and the address.</b> The app name is in <code>ObjectName</code>.', s: 'CloudAppEvents\n| where ActionType has "Consent"\n| project ', a: 'CloudAppEvents\n| where ActionType has "Consent"\n| project Timestamp, AccountDisplayName, ObjectName, IPAddress', need: ['Timestamp', 'AccountDisplayName', 'ObjectName', 'IPAddress'], hint: 'Columns: <code>Timestamp, AccountDisplayName, ObjectName, IPAddress</code>.', note: 'Priya\'s account, from 203.0.113.45. That is the attacker\'s address from the morning, so it was not Priya who accepted. A second row, <code>Add app role assignment to service principal</code>, shows that the administrator Tom Reyes approved the app at 09:28.' },
      { id: '21d-calls', t: 'What did it do?', q: 'How often did the app read mail, and is it still going on? <b>Count its requests as <code>Calls</code>, and show the last one as <code>Last</code>.</b>', s: 'MicrosoftGraphActivityLogs\n| where UserAgent startswith "InvoiceSync"\n| summarize ', a: 'MicrosoftGraphActivityLogs\n| where UserAgent startswith "InvoiceSync"\n| summarize Calls = count(), Last = max(TimeGenerated)', hint: '<code>summarize Calls = count(), Last = max(TimeGenerated)</code>', note: '47 requests. The last one was at 08:30 on Tuesday, half an hour before the clock stops. It is still reading.' },
      { id: '21d-srv', t: 'The cloud alert', q: 'Defender for Cloud raised one alert this week. What is it about? <b>Show the title, and the type, device, account, and file of each piece of evidence.</b>', s: 'AlertInfo\n| where ServiceSource == "Microsoft Defender for Cloud"\n| join kind=inner AlertEvidence on AlertId\n| project ', a: 'AlertInfo\n| where ServiceSource == "Microsoft Defender for Cloud"\n| join kind=inner AlertEvidence on AlertId\n| project Title, EntityType, DeviceName, AccountName, FileName', need: ['Title', 'EntityType', 'DeviceName', 'AccountName', 'FileName'], hint: 'Columns: <code>Title, EntityType, DeviceName, AccountName, FileName</code>.', note: 'svc-backup ran vssadmin.exe on FILE-01. It deletes the shadow copies, the saved older versions of files. Attackers do that right before they encrypt. For the server itself, see lesson <a href="#obj-2-2b">2.2b</a>.' },
    ],
  },
};

export default {
  id: '2-1d', minutes: 55, widgets: { respond, planboard },
  summary: 'Go from an alert about a server, a key vault, or a storage account to the right first step. Then stop an app that keeps reading mail after the password was changed.',
  sections: [
    { id: 'plans', title: 'Defender for Cloud plans', covers: [0], html: `
<p class="lede">Microsoft Defender for Cloud protects what a company runs in Azure and other clouds. You pay per <b>plan</b>, and each plan watches one type of resource.</p>
<ul><li><b>An attack looks different on each type:</b> guessed passwords on a server, or many secrets read at once in a vault.</li>
<li><b>So each plan knows only its own type.</b> A step on anything else happens in silence.</li></ul>
<div data-w="planboard" data-d="plans"></div>
<div data-w="ask" data-d="askQuiet"></div>
<div class="callout note"><b>Two similar names.</b> The exam uses both.<ul>
<li><b>Defender for Cloud</b> protects machines, storage, and databases that you run.</li>
<li><b>Defender for Cloud Apps</b> watches accounts and apps in services such as Microsoft 365.</li></ul></div>` },
    { id: 'table', title: 'From alert to first step', covers: [0], html: `
<p class="lede">The alert tells you which resource is in trouble. The fix is often a change in Azure, not a button in Defender. Two questions lead you to it:</p>
<ol><li>How do I stop it on <b>this</b> resource?</li><li>What let it in?</li></ol>
${table('Alert, and first step', ['Plan', 'An alert to recognize', 'First step'], [
    ['Servers', 'Suspicious Volume Shadow Copy Activity', 'Isolate the server, disable the account'],
    ['Storage', 'Malicious blob uploaded to storage account', 'Remove the file, find who uploaded it'],
    ['Key Vault', 'Suspicious secret listing and query in a key vault', 'Find the source, limit the firewall'],
    ['Databases', 'Potential SQL injection', 'Block the address, repair the query'],
    ['Containers', 'A program that was not part of the image (binary drift)', 'Stop the container, repair the image'],
    ['Resource Manager', 'Azure managed from a suspicious address', 'Treat it as a stolen identity'],
    ['AI services', 'A jailbreak attempt was detected (somebody tries to talk an AI app out of its rules)', 'Block the user or address, check what the app can reach']], 'The alert\'s <b>Take action</b> tab has steps for that very alert. You can also trigger an automated response there, or suppress similar alerts.')}
<p>The <b>severity</b> says how sure Microsoft is:</p>
<ul><li><b>High:</b> probably compromised, look now.</li>
<li><b>Medium:</b> suspicious, often unusual activity.</li>
<li><b>Low:</b> may be harmless, or a blocked attack.</li>
<li><b>Informational:</b> useful only together with other alerts.</li></ul>
<div data-w="ask" data-d="askRm"></div>
<p>For servers there are two plans. Plan 1 puts Defender for Endpoint on the server, much as on a laptop. The extra tools need Plan 2.</p>
${table('Defender for Servers: Plan 1 or Plan 2?', ['Feature', 'Plan 1', 'Plan 2'], [
    ['Defender for Endpoint on the server', 'Yes', 'Yes'], ['Just-in-time access to ports', '<b>No</b>', 'Yes'], ['File integrity monitoring: reports changed files and registry keys. Off until you turn it on', '<b>No</b>', 'Yes'], ['Agentless scanning for weak spots, malware, and secrets', '<b>No</b>', 'Yes'], ['Free log ingestion, 500 MB a day for each server', '<b>No</b>', 'Yes']])}
${table('Who may do what in Defender for Cloud', ['Role', 'See alerts', 'Dismiss alerts, turn plans on', 'Use Fix on a resource'], [
    ['Security Reader', 'Yes', 'No', 'No'], ['Security Admin', 'Yes', 'Yes', '<b>No</b>'], ['Contributor or Owner of the subscription', 'Yes', 'Yes', 'Yes']], '<b>Fix</b> applies a recommendation, so it changes the resource.')}
<div class="callout trap"><b>Exam trap</b> The status of a Defender for Cloud alert syncs both ways with the Defender portal. A Defender for <b>Endpoint</b> alert on a cloud server does <b>not</b>: close it in both portals.</div>
<details class="deep"><summary>What arrives where, suppression, and malware scans</summary><div><ul class="dense">
<li>All alerts except Informational ones also show in the Defender portal.</li>
<li>Defender for Cloud keeps an alert for 90 days, even if the resource is deleted.</li>
<li>Changes to Azure itself are in the hunting table <code>CloudAuditEvents</code>.</li>
<li>A <b>suppression rule</b> dismisses matching alerts on its own. The alert must have fired once before.</li>
<li>Defender for Storage can scan new files for malware, up to 50 GB each.</li>
<li>It can also delete the bad ones so that you can still restore them (soft delete).</li></ul></div></details>` },
    { id: 'cloud', title: 'Respond: cloud workloads', covers: [0], html: `
<p class="lede">First stop it, then take away what the attacker already holds. Closing the door does not make a copied key useless.</p>
<div data-w="worked" data-d="example"></div>
<p>Now your turn. Wrong steps are allowed, and you see what they cost.</p>
<div data-w="respond" data-d="cloud"></div>
<p>Remember from these cases:</p>
<ul class="dense">
<li><b>Key vault alert:</b> find the source, limit access, find out which secrets were read, then replace them.</li>
<li><b>Just-in-time access, before:</b> it blocks the management ports (22, 3389, 5985, 5986) in the network security group.</li>
<li><b>On request:</b> it opens one port, for a set address and time.</li>
<li><b>When the time is up:</b> a connection that is already open is <b>not</b> cut.</li></ul>
<div class="callout trap"><b>Exam trap</b> <b>Trigger automated response</b> on a Defender for Cloud alert is not the automated investigation of Defender XDR.<ul>
<li>It starts a <b>logic app</b>, a workflow that you built.</li>
<li>To start one automatically, set up <b>workflow automation</b>. It reacts to alerts, recommendations, and changes in regulatory compliance.</li></ul></div>` },
    { id: 'oauth', title: 'OAuth apps with access to data', covers: [1], html: `
<p class="lede">Defender for Cloud Apps finds strange behavior of accounts, and risky apps that somebody has let in.</p>
<div class="callout note"><b>A key of its own</b> An app is like a cleaning company that has a key to your office. A new key for you does not stop them. Take back theirs.</div>
<div data-w="steps" data-d="why"></div>
<div data-w="ask" data-d="askApp"></div>
<div class="callout trap"><b>Exam trap</b> A password reset, revoked sessions, and MFA do <b>not</b> stop an OAuth app. Act on the app.</div>
<p><b>App governance</b>, a part of Defender for Cloud Apps, watches such OAuth apps in Entra ID, Google, and Salesforce. It has its own policies and alerts.</p>
<ul><li>Look closer if an app has <b>high permissions</b> but is <b>rarely used</b> by other organizations.</li>
<li>Or if few users allowed it.</li>
<li>Or if its name or publisher imitates a known one.</li></ul>
<h3>Stop it today, and tomorrow</h3>
<p>Two things must stop: the access that the app has today, and the next time somebody lets it in. Many actions do only one.</p>
${table('Actions on an app', ['Action', 'Access it has today', 'Access tomorrow'], [
    ['Remove its permissions, or revoke it (Google, Salesforce)', 'Taken away', '<b>A user can agree again</b>'],
    ['Ban it (Google, Salesforce)', 'Taken away', 'Blocked'],
    ['Ban it (Microsoft 365)', '<b>Stays</b>', 'Blocked'],
    ['Disable it in Entra ID', 'Ends with its last token', 'Blocked']], 'In Microsoft 365, a ban alone is not enough. Disable the app in Entra ID: Enterprise apps &gt; the app &gt; Properties.')}` },
    { id: 'apps', title: 'Respond: cloud apps', covers: [1], html: `
<p class="lede">Act where the account is managed. If that is Active Directory, the next sync writes over a change that you make in the cloud.</p>
${table('Actions on an account', ['Action', 'What it does', 'Watch out'], [
    ['Suspend user', 'No sign-in, no access', 'Is undone if the account is managed in Active Directory'],
    ['Require user to sign in again', 'Ends open sessions', 'With a stolen password, the attacker signs in again'],
    ['Confirm user compromised', 'Sets the user risk to High', 'Blocks nothing without a policy that reacts to risk']])}
<p>Now three cases: one app, one user, and one false alarm.</p>
<div data-w="respond" data-d="apps"></div>
<p>Every action, by a person or a policy, is in <b>Cloud apps &gt; Governance log</b>. You can undo some of them there.</p>
<details class="deep"><summary>Names that have changed</summary><div><p>Since June 2025, Microsoft has replaced many old policies with detections that it maintains itself. Older study material uses the names on the left.</p><ul class="dense">
<li>Activity from anonymous IP addresses: now <b>Activity from a TOR IP address</b>, and <b>Anonymous proxy activity</b>.</li>
<li>Activity performed by terminated user: now <b>Activity by a deprovisioned user</b>.</li>
<li>Impossible travel still exists as a policy with a sensitivity setting. It compares countries, and neighboring countries do not count.</li>
<li>It stays quiet if both addresses are tagged as your own, unless the sensitivity is High.</li>
<li>Unusual behavior is judged after a learning period of 7 days.</li>
<li>File policies end for SharePoint and OneDrive on January 6, 2027. Microsoft Purview takes over. See lesson 2.1e.</li></ul></div></details>` },
    { id: 'session', title: 'Limit a session', covers: [1], html: `
<p class="lede">Sometimes the user is fine and the device is the risk. Then you let them in, and limit what they can do.</p>
<ul><li><b>An access policy</b> stands at the door and says yes or no.</li>
<li><b>A session policy</b> goes in with the user and watches each action, such as a download.</li></ul>
<div data-w="form" data-d="sess"></div>
<div data-w="ask" data-d="askDoor"></div>` },
    { id: 'hunt', title: 'Look it up', covers: [0, 1], html: `
<p class="lede">Three questions about our own incident: who let the app in, what it did, and what the cloud alert is about.</p>
<div data-w="kql" data-d="hunt"></div>` },
  ],
  data,
  traps: [
    'Defender for Cloud protects workloads such as servers and storage. Defender for Cloud Apps watches accounts and apps.',
    'Without the plan for a resource type, Defender for Cloud raises no threat alerts for it.',
    'Just-in-time access needs Defender for Servers Plan 2.',
    'A suppression rule hides an alert. It closes no port and stops no attacker.',
    'A password reset does not stop an OAuth app.',
    'Banning a Microsoft 365 app blocks new consent. Access that was already given stays.',
    'Suspending a user who is synced from Active Directory is undone at the next sync.',
    'A Resource Manager alert means a stolen identity, not a problem inside a virtual machine.',
  ],
  cards: [
    ['What does a Defender for Cloud plan do?', 'It turns on threat alerts for one type of resource, such as servers or storage.'],
    ['Which plan includes just-in-time access?', 'Defender for Servers Plan 2.'],
    ['What does just-in-time access do?', 'It keeps ports closed, and opens them for a set address and time on request.'],
    ['What happens to an open connection when just-in-time access ends?', 'It stays open. Only new connections are blocked.'],
    ['Give the order of steps for a key vault alert.', 'Find the source, limit access, find out what was read, replace the secrets.'],
    ['What does an alert from Defender for Resource Manager point to?', 'A stolen or misused identity that changes Azure.'],
    ['What does Trigger automated response start?', 'A logic app.'],
    ['Can a Security Admin apply Fix on a resource?', 'No. That takes the Contributor or Owner of the subscription.'],
    ['Which Defender for Cloud alerts do not reach the Defender portal?', 'Informational ones.'],
    ['What is a suppression rule?', 'A rule that dismisses matching Defender for Cloud alerts on its own.'],
    ['What is OAuth consent?', 'A user or administrator allows an app to use data, without giving it a password.'],
    ['How do you stop a bad app in Microsoft 365?', 'Disable it in Entra ID, remove its permissions, and check who else agreed to it.'],
    ['What does Ban app do in Microsoft 365?', 'It blocks new consent. Access already given is not revoked.'],
    ['How do you stop users from letting unknown apps in?', 'Limit user consent, and require approval by an administrator.'],
    ['Why does a suspended user become active again?', 'The account is managed in Active Directory, and the sync undoes the change.'],
    ['What does Confirm user compromised do?', 'It sets the user risk in Entra to High. Only a risk-based policy then acts.'],
    ['What is a session policy?', 'It lets the user in, and limits actions such as downloads.'],
    ['What is an access policy?', 'It allows or blocks the way into an app.'],
    ['What do session and access policies need in Entra ID?', 'A Conditional Access policy that sends the app through Defender for Cloud Apps.'],
    ['What do you do when your own VPN causes impossible travel alerts?', 'Confirm the address, add it as corporate, and close the alerts.'],
  ],
  quiz: [
    { q: 'Attackers read secrets from an Azure key vault. The Defender for Servers plan is on, and no alert appeared. Why?', o: ['The alert was suppressed by a logic app', 'The severity was too low for the portal', 'The plan for Key Vault is off', 'Key vaults can only be watched by Microsoft Sentinel'], a: 2, why: 'Each plan covers one type of resource. Defender for Servers does not watch key vaults.' },
    { q: 'A virtual machine is hit by password guesses on port 3389. Administrators need the port now and then. The machine has Defender for Servers Plan 2. What do you do?', o: ['Turn on just-in-time access', 'Create a suppression rule for the alert', 'Isolate the virtual machine from the network', 'Move the machine to Plan 1 to stop the alerts'], a: 0, why: 'The port stays closed and opens on request, for one address and a limited time.' },
    { q: 'A user\'s password was reset and the sessions were revoked. An app that the user had allowed still reads the mailbox. What do you do first?', o: ['Reset the password a second time', 'Delete the mailbox rules of the user', 'Require a second factor for the user', 'Disable the app in Entra ID'], a: 3, why: 'The app has its own access and does not use the password. You must act on the app.' },
    { q: 'A key vault alert names an account that runs a nightly script, with an address you have never seen. What is the best first step?', o: ['Dismiss the alert, because the account is known to you and does this every night', 'Ask the owner whether the address is theirs', 'Delete the key vault', 'Turn off the plan for Key Vault for this subscription'], a: 1, why: 'Find the source first. A known account from an unknown address can mean that its password was stolen.' },
    { q: 'You suspend a user in Defender for Cloud Apps. An hour later the user is active again. What is the reason?', o: ['Suspension lasts for one hour only', 'The user passed a second factor', 'Your role allows only temporary actions', 'The account is synced from Active Directory'], a: 3, why: 'The sync brings the state from Active Directory back to the cloud. Disable the account in Active Directory.' },
    { q: 'Employees may open SharePoint on private computers, but must not download files there. What do you create?', o: ['An access policy that blocks private devices', 'A session policy that blocks downloads', 'An app governance policy', 'A suppression rule for SharePoint downloads'], a: 1, why: 'A session policy lets the user in and limits what they can do. An access policy would keep them out.' },
    { q: 'Which plan would raise an alert for this event?', x: 'Time    10:12\nIdentity ops-automation\nFrom    203.0.113.77 (new)\nAction  Create role assignment\nScope   Subscription', o: ['Defender for Resource Manager', 'Defender for Servers Plan 2', 'Defender for Storage', 'Defender for Containers'], a: 0, why: 'Changes to Azure itself, such as roles, go through Azure Resource Manager.' },
    { q: 'You ban an OAuth app that is connected to Microsoft 365. Which statement is true?', o: ['The app loses all access at once, for every user', 'Users who agreed must reset their password', 'New consent is blocked, and existing access stays', 'The app is reported to its publisher and removed'], a: 2, why: 'For Microsoft 365 the ban does not revoke what was given. Disable the app in Entra ID as well.' },
    { q: 'A Defender for Endpoint alert on an Azure server is closed in the Defender portal. It is still open in Defender for Cloud. What do you do?', o: ['Close it there too', 'Install the agent again', 'Reconnect the integration between both products', 'Wait a day, until the status has been synced'], a: 0, why: 'These alerts do not sync their status. Alerts from Defender for Cloud itself do, in both directions.' },
    { q: 'Forty employees raise impossible travel alerts. The network team confirms that the second address is the new exit of the company VPN. What do you do?', o: ['Turn off the impossible travel policy', 'Suspend the users until the end of the day', 'Add the address range as corporate, and close the alerts', 'Set the sensitivity of the policy to High, so that it learns the address'], a: 2, why: 'Tell the product that the address is yours. The policy stays on for real cases.' },
    { q: 'An attacker opened a storage container to the public with a stolen account. You have made it private again. Which two steps come next? (Choose two.)', o: ['Delete the storage account', 'Revoke the sessions and reset the stolen account', 'Turn off the Storage plan', 'Replace the keys of the storage account'], a: [1, 3], why: 'The account could open the container again, and copied keys work without any account.' },
    { q: 'What happens if you select Trigger automated response on an alert in Defender for Cloud?', o: ['Defender XDR starts an automated investigation', 'A logic app runs', 'The resource is isolated', 'Security Copilot writes a report and closes the alert'], a: 1, why: 'It starts a logic app that you choose. The name sounds like automated investigation, but it is not the same.' },
    { q: 'You are a Security Admin. You can see a recommendation in Defender for Cloud, but the Fix button does not work for you. Why?', o: ['Fix works only in the Defender portal', 'The recommendation is older than 90 days', 'Fix needs the Global Administrator role', 'Fix changes a resource, and your role does not allow that'], a: 3, why: 'Contributors and Owners of the subscription can apply Fix. A Security Admin can dismiss alerts and turn plans on.' },
    { q: 'You choose Confirm user compromised in Defender for Cloud Apps. The user can still sign in without any change. What is missing?', o: ['A risk-based policy', 'A license for app governance', 'The Suspend user action in Active Directory', 'An alert with a High severity'], a: 0, why: 'The action only sets the user risk to High. A policy that reacts to the risk must do the rest.' },
  ],
};

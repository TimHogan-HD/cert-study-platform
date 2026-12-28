// Lesson 3.2b: auto attendants and call queues: accounts and numbers, menus, queues, who may change them.
import { flowlab, whorings } from './fig-3-2b.js';
const row = (l, ...c) => `<tr>${c.map((x, i) => `<td${i ? ` data-l="${l[i]}"` : ''}>${x}</td>`).join('')}</tr>`;
const table = (l, ...rows) => `<div class="scroll"><table class="t${l.length > 2 ? ' stk' : ''}"><thead><tr>${l.map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r => row(l, ...r)).join('')}</tbody></table></div>`;
// A finished account and queue, for tasks that start later.
const RA = 'New-CsOnlineApplicationInstance -UserPrincipalName main-ra@contoso.com -DisplayName "Contoso Main" -ApplicationId ce933385-9390-45d1-9512-c8d228074e07\n';
const LICENSE = 'Update-MgUser -UserId main-ra@contoso.com -UsageLocation US\n$sku = Get-MgSubscribedSku | Where-Object SkuPartNumber -eq "PHONESYSTEM_VIRTUALUSER"\nSet-MgUserLicense -UserId main-ra@contoso.com -AddLicenses @{SkuId = $sku.SkuId} -RemoveLicenses @()';
const TEAM = '$team = (Get-Team -DisplayName "Support Desk").GroupId\n', QUEUE = `${TEAM}New-CsCallQueue -Name "Support" -DistributionLists $team -RoutingMethod RoundRobin -PresenceBasedRouting $true`;

const data = {
  start: {
    problem: 'On December 25, a customer calls Contoso. A friendly voice says "press 1 for Support". The customer presses 1, hears music for 45 minutes, and is cut off. <b>Every part worked. So what went wrong?</b>',
    idea: 'Two machines share the work. The <b>auto attendant</b> decides where a call goes. The <b>call queue</b> holds it until a person answers. Follow one caller through both to find the fault.',
    points: ['<b>Auto attendant:</b> knows the time, the holidays, and the menu', '<b>Call queue:</b> knows the agents and the waiting callers', '<b>Resource account:</b> gives either of them a number'],
    know: ['Choose between a menu and a queue, and give them the right account, license, and number', 'Build a menu with hours, holidays, an operator, and a search by name', 'Choose who rings, and what happens when nobody can answer', 'Find the setting behind a lost call', 'Let a team lead change a greeting, and nothing else'],
  },
  askHours: {
    q: 'The queue Support has its own number, and customers call it directly. At night they wait in the queue until they are cut off. How do you add opening hours?',
    o: [
      ['Set the hours in the call queue', false, 'You can look for a long time. Which of the two machines knows what time it is?'],
      ['Ask the agents to sign out each evening', false, 'It works until one of them forgets. And what would the caller hear about tomorrow?'],
      ['Put an auto attendant in front, and give it the number', true, 'Only the auto attendant knows hours. It sends calls to the queue by day, and does something else at night.'],
      ['Set the longest wait of the queue to zero', false, 'Then callers are sent away at noon too. What should differ between day and night?'],
    ],
  },
  askPay: {
    q: 'A menu with a Microsoft number sends calls to a queue. When the queue is full, it calls an outside mobile. That call fails. Who needs the Pay-As-You-Go plan?',
    o: [
      ['The resource account of the menu', true, 'What counts is the account that answered the call first. The queue only works further down the line.'],
      ['Each agent of the queue', false, 'No agent makes this call. Which part of the system places it?'],
      ['The resource account of the queue', false, 'The queue decides about the call, but was it the first to answer?'],
      ['The owner of the mobile', false, 'They only receive a call. Who pays when a call leaves your company?'],
    ],
  },
  order: { title: 'Put the first setup in order', steps: ['Order the free license and a voice app number', 'Create the resource account for the menu', 'Set its location, and assign the license', 'Give the account its number', 'Create the call queue', 'Create the holidays', 'Create the auto attendant, and link the account', 'Call it at each kind of time'], notes: ['Teams Phone Resource Account, in the Microsoft 365 admin center', 'Voice > Resource accounts', 'The location must match the number', 'Not possible before the license', 'The menu needs it as a destination', 'The menu can only choose holidays that exist', 'Now every part it points to exists', 'Day, night, holiday, and lunch'] },
  time: { title: 'Which flow does the caller get?', rows: [
    ['1', 'Is today a holiday?', 'Then the flow of that holiday plays, whatever the hour.', 'var(--ac)'],
    ['2', 'Is it outside the opening hours?', 'Then the after-hours flow plays. There is one for each auto attendant.', 'var(--ac)'],
    ['3', 'Neither?', 'Then the flow for business hours plays.', 'var(--ac)'],
  ], end: 'The clock is the time zone of the auto attendant, not that of the caller.' },
  example: {
    title: 'Why do customers land at a stranger?', q: 'Callers should press 9 for Sales, or type the name of a person. Some who type "Will" reach the Sales queue at once. This case is made up.',
    rows: [
      ['The menu has key 9 for Sales, and also dial by name.', ['Is somebody called Will in Sales?', 'It happens to other names too'], 'Look at the keys, not at the people.'],
      ['On a phone, W is on key <b>9</b>.', 'Teams compares keys first. The first letter of Will already is a menu choice, so the search never starts.', 'Do not mix menu keys with a search.'],
      ['Both services are needed.', ['Leave out one of them?', 'No. One auto attendant can lead to another'], 'Make a second one only for the search, and put it on a key of the first menu.'],
    ],
    end: 'press the keys yourself, one at a time, and ask after each one what the machine makes of it.',
  },
  askOperator: {
    q: 'You name Liam as the operator. The greeting says "press 0 to speak to a person". Callers press 0 and stay in the menu. What is missing?',
    o: [
      ['A Calling Plan for Liam', false, 'The call to him stays inside Teams. And the menu does not even try. Where does it learn what 0 means?'],
      ['The key 0, with the operator as its destination', true, 'Naming an operator is one step, and giving the caller a key is another. Without the key, the way does not exist.'],
      ['A second resource account for the operator', false, 'Liam is a person with an account of his own. What does the menu know about key 0?'],
      ['A longer greeting, so that callers hear it', false, 'They heard it, and they did press 0. What happened with the key?'],
    ],
  },
  askBusy: {
    q: 'At noon all five agents are on calls, and new callers wait. For <b>no agents</b>, you chose voicemail. Why does nobody reach voicemail?',
    o: [
      ['Voicemail does not work with queues', false, 'It does, as shared voicemail. First ask whether the rule started at all.'],
      ['The rule needs five more minutes', false, 'It has no timer. What exactly must be true about the agents?'],
      ['The queue is not full yet', false, 'Full is a different trigger, called overflow. What does "no agents" look at?'],
      ['Busy agents still count as agents', true, 'The rule starts when nobody is signed in or opted in. For busy agents, use the longest wait: the timeout.'],
    ],
  },
  askLead: {
    q: 'Kira leads the support shift. You add her as an authorized user of the queue. She still cannot change the greeting. Why?',
    o: [
      ['She must also be a Teams Administrator', false, 'Then she could change far more than a greeting. There is a smaller way, and it has two halves.'],
      ['Authorized users can only read reports', false, 'They can change things, within a limit. Who sets this limit?'],
      ['No voice applications policy allows it', true, 'Two things are needed: her name on the queue, and a policy that says what she may change. In Global, everything is off.'],
      ['The queue needs its own phone number', false, 'A number is for callers. What decides about the rights of a person?'],
    ],
  },
  which: {
    title: 'Menu or queue?', items: [
      { q: 'Callers should hear another message on public holidays.', o: ['Auto attendant', 'Call queue'], a: 0, why: 'Only the auto attendant knows dates and hours.' },
      { q: 'Callers should hear music until one of eight people answers.', o: ['Auto attendant', 'Call queue'], a: 1, why: 'Holding calls and offering them to agents is the job of the queue.' },
      { q: 'Callers should say the name of the person they want.', o: ['Auto attendant', 'Call queue'], a: 0, why: 'Dial by name belongs to the auto attendant.' },
      { q: 'When 20 callers wait, the next one should go to voicemail.', o: ['Auto attendant', 'Call queue'], a: 1, why: 'Only the queue counts who is waiting.' },
      { q: 'Urgent callers should be answered before the others.', o: ['Two queues with the same agents', 'One queue, and a priority on the menu key'], a: 1, why: 'The key of the auto attendant sets the priority, and the queue sorts by it. Two queues know nothing of each other.' },
    ],
  },
  queue: {
    title: 'Call queue: Support', fields: [
      { k: 'how', t: 'Routing method', o: [['att', 'Attendant'], ['ser', 'Serial'], ['rr', 'Round robin'], ['idle', 'Longest idle']] },
      { k: 'from', t: 'Agents come from', o: [['chan', 'A Teams channel'], ['one', 'People, added one by one'], ['grp', 'A group'], ['shift', 'Shifts']] },
      { k: 'full', t: 'Overflow: maximum calls waiting', o: [['0', '0'], ['10', '10'], ['50', '50'], ['200', '200']] },
      { k: 'wait', t: 'Timeout: longest wait', o: [['2', '2 minutes'], ['20', '20 minutes'], ['45', '45 minutes']] },
    ],
    tasks: [
      { id: '32b-vip', t: 'First Liam', q: 'The executive line: <b>Liam always gets the call first</b>. If he does not answer, Kira, then Dan.', start: { how: 'att', from: 'grp', full: '50', wait: '20' }, want: { how: 'ser', from: 'one' }, why: { how: 'Does this method keep to a fixed list, with Liam on top?', from: 'Here you cannot decide who comes first. Which kind of member has an order?' }, note: 'With a group, a channel, or Shifts, the order is not yours to set.' },
      { id: '32b-fair', t: 'Fair share', q: 'The support agents complain: some take 40 calls a day, others 10. <b>All should get the same number of calls.</b> New colleagues join the group Support Desk and should be agents without more work.', start: { how: 'ser', from: 'one', full: '50', wait: '20' }, want: { how: 'rr', from: 'grp' }, why: { how: 'Which method counts calls, not time or speed?', from: 'Would a new colleague become an agent just by joining the group?' }, note: 'Longest idle would share the rest time. A new group member can take up to 8 hours to appear.' },
      { id: '32b-rota', t: 'Changing shifts', q: 'The shops plan their staff in Shifts, and <b>only people on duty</b> should ring. Nobody should wait longer than 2 minutes.', start: { how: 'rr', from: 'grp', full: '50', wait: '45' }, want: { from: 'shift', wait: '2' }, why: { from: 'People who are off duty would ring too.', wait: 'Which of these is the time that one caller waits?' }, note: 'A change in Shifts reaches the queue after about 15 minutes.' },
      { id: '32b-full', t: 'No long line', q: 'When <b>10 callers wait</b>, the next one should get the message for a full line. The first ten may wait up to 20 minutes.', start: { how: 'rr', from: 'grp', full: '50', wait: '20' }, want: { full: '10', wait: '20' }, why: { full: 'This number is the length of the line.', wait: 'The first ten may keep waiting.' }, note: 'Overflow is checked when a call arrives. Timeout is checked while it waits.' },
    ],
    end: 'The page is <b>Voice &gt; Call queues</b>. What happens on overflow and timeout is chosen beside each limit.',
  },
  make: { title: 'A small menu: 1 for Support, 0 for the operator', setup: `${RA}${QUEUE}`, out: true, q: '# where the keys lead\n$queue = New-CsAutoAttendantCallableEntity -Type ConfigurationEndpoint -Identity (Get-CsCallQueue -NameFilter "Support").Identity\n$liam = New-CsAutoAttendantCallableEntity -Type User -Identity (Get-CsOnlineUser liam.chen@contoso.com).Identity\n$key1 = New-CsAutoAttendantMenuOption -Action TransferCallToTarget -DtmfResponse Tone1 -CallTarget $queue\n$key0 = New-CsAutoAttendantMenuOption -Action TransferCallToOperator -DtmfResponse Tone0\n\n# what the caller hears, and the flow\n$hello = New-CsAutoAttendantPrompt -TextToSpeechPrompt "Thank you for calling Contoso."\n$text = New-CsAutoAttendantPrompt -TextToSpeechPrompt "For Support press 1. For the operator press 0."\n$menu = New-CsAutoAttendantMenu -Name "Open" -MenuOptions @($key1, $key0) -Prompts @($text)\n$flow = New-CsAutoAttendantCallFlow -Name "Open" -Greetings @($hello) -Menu $menu\n\n# the auto attendant, linked to its account\n$aa = New-CsAutoAttendant -Name "Contoso Main" -DefaultCallFlow $flow -LanguageId "en-US" -TimeZoneId "Pacific Standard Time" -Operator $liam\n$ra = (Get-CsOnlineUser main-ra@contoso.com).Identity\nNew-CsOnlineApplicationInstanceAssociation -Identities @($ra) -ConfigurationId $aa.Id -ConfigurationType AutoAttendant' },
  shell: {
    title: 'Try it: accounts and queues with PowerShell', tasks: [
      { id: '32b-ra', t: 'Account', q: 'Create the resource account <b>main-ra@contoso.com</b> for an <b>auto attendant</b>. Its display name is Contoso Main.', s: 'New-CsOnlineApplicationInstance ', a: RA.trim(), hint: 'It wants <code>-UserPrincipalName</code>, <code>-DisplayName</code> and <code>-ApplicationId</code>. The two application IDs are in the first section.', note: 'The application ID says what the account is for. It is the same in every company.' },
      { id: '32b-num', t: 'Number', q: 'The account has its license. Find a free number <b>for a voice app</b>, and assign it.', setup: RA + LICENSE, s: 'Get-CsPhoneNumberAssignment -PstnAssignmentStatus Unassigned -CapabilitiesContain VoiceApplicationAssignment', a: 'Set-CsPhoneNumberAssignment -Identity main-ra@contoso.com -TelephoneNumber +12065550100 -NumberType CallingPlan', hint: 'Run the first line. Take the number with the type CallingPlan, and give it with <code>Set-CsPhoneNumberAssignment</code>.', note: 'The Direct Routing number would fit too, but then you need a voice routing policy for calls out.' },
      { id: '32b-q', t: 'Queue', q: 'Create the queue <b>Support</b> for the group in <code>$team</code>. Calls are shared <b>evenly by number</b>, and only agents who are <b>Available</b> ring.', s: TEAM, a: QUEUE, hint: 'The settings are <code>-DistributionLists</code>, <code>-RoutingMethod</code> and <code>-PresenceBasedRouting</code>.', note: 'Look at the values you did not set: 50 calls, 1,200 seconds, then Disconnect.' },
      { id: '32b-wait', t: 'Repair', q: 'Callers of Support wait 20 minutes and are cut off. After <b>3 minutes</b> they should reach the <b>shared voicemail</b> of the group.', setup: QUEUE, s: `${TEAM}$queue = (Get-CsCallQueue -NameFilter "Support").Identity\nSet-CsCallQueue -Identity $queue `, a: `${TEAM}$queue = (Get-CsCallQueue -NameFilter "Support").Identity\nSet-CsCallQueue -Identity $queue -TimeoutThreshold 180 -TimeoutAction SharedVoicemail -TimeoutActionTarget $team -TimeoutSharedVoicemailTextToSpeechPrompt "Please leave a message"`, hint: 'You need the time in seconds, the action, the group, and a greeting: <code>-TimeoutSharedVoicemailTextToSpeechPrompt "Please leave a message"</code>.', note: 'Shared voicemail always wants a greeting. And the group must accept mail from outside the company.' },
    ],
  },
  recall: { id: '32b', items: [
    ['Why do you put an auto attendant in front of a queue?', 'Only the auto attendant knows hours, holidays, and menus. The queue knows only agents and waiting callers.'],
    ['When does a part of the call flow need a number, and when does it not?', 'It needs one if outside callers dial it directly. A queue behind a menu needs none, and often not even a resource account.'],
    ['Overflow, timeout, no agents: what starts each of them?', ['Three different things:', 'Overflow: too many callers wait', 'Timeout: this caller has waited too long', 'No agents: nobody is signed in or opted in']],
    ['A menu passes a call to a queue, and the queue calls an outside mobile. Whose account needs a way out?', 'The account that answered first, so the one of the menu. With a Microsoft number it needs Pay-As-You-Go or Communications Credits.'],
    ['How does a team lead get the right to change one greeting?', 'Two halves: the name as authorized user on the menu or queue, and a voice applications policy that allows this change.'],
  ] },
};

const T = ['', 'Auto attendant', 'Call queue'];
export default {
  id: '3-2b', minutes: 60, widgets: { flowlab, whorings },
  summary: 'Build a phone menu and a waiting line that never lose a caller. Give them accounts and numbers, choose who rings, and decide what happens at night, on holidays, and when nobody can answer.',
  sections: [
    { id: 'two', title: 'Two machines, two jobs', covers: [0], html: `
<p class="lede">An <b>auto attendant</b> is a phone menu: "for Sales, press 1". A <b>call queue</b> is a waiting line in front of a group of people.</p>
${table(T, ['<b>Job</b>', 'Decides where the call goes', 'Holds the call until a person answers'], ['<b>Knows hours and holidays</b>', '<b>Yes</b>', '<b>No</b>'], ['<b>Menu, speech, search by name</b>', 'Yes', 'No'], ['<b>Rings people</b>', 'Only by passing the call to one', 'Up to 200 agents'], ['<b>Music while you wait</b>', 'No', 'Yes'], ['<b>When it goes wrong</b>', 'The operator', 'Overflow, timeout, no agents'], ['<b>Page</b>', 'Voice &gt; Auto attendants', 'Voice &gt; Call queues'])}
<div data-w="ask" data-d="askHours"></div>
<h3>The account behind them</h3>
<p>A machine cannot have a phone number, but an account can. So a <b>resource account</b> stands in for it.</p>
<ul><li><b>License:</b> Teams Phone Resource Account. It is free, but you must order and assign it. The tenant needs at least one Teams Phone license.</li>
<li><b>Sign-in:</b> blocked, and it stays so.</li>
<li><b>Number:</b> only if outside callers dial it directly. Then a voice app number, or one from Operator Connect or Direct Routing.</li>
<li><b>Agents</b> need Enterprise Voice and TeamsOnly mode.</li></ul>
<h3>A queue behind a menu</h3>
${table(['', 'As a voice app (direct)', 'Through a resource account'], ['<b>Account and license for the queue</b>', 'Not needed', 'Needed'], ['<b>Agents see on the call</b>', 'The name of the queue', 'The name of the account'], ['<b>Choose it</b>', 'By default', 'If team leads change it in the Queues app, or if it also has a number of its own'])}
<div data-w="ask" data-d="askPay"></div>
<h3>When the machine calls out</h3>
<ul><li><b>When:</b> a call goes on to an outside number, at a callback, or when agents show the number of the queue.</li>
<li><b>Who:</b> the account that <b>answered first</b> must be able to call out.</li></ul>
${table(['Its number comes from', 'It also needs'], ['<b>Microsoft</b>', 'A funded Pay-As-You-Go plan, or Communications Credits'], ['<b>Operator Connect</b>', 'Nothing more'], ['<b>Direct Routing</b>', 'A voice routing policy. A number is optional'])}
<details class="deep"><summary>Roles, application IDs, and caller ID</summary><div><ul class="dense">
<li><b>Roles</b> for menus and queues: Teams Administrator, Teams Communications Administrator, or Teams Telephony Administrator. To <b>create a resource account</b>, you also need User Administrator.</li>
<li><b>Application ID of an auto attendant:</b> <code>ce933385-9390-45d1-9512-c8d228074e07</code></li>
<li><b>Application ID of a call queue:</b> <code>11cd3e2e-fccb-42ad-ad00-878b93575e07</code></li>
<li><b>Passed to an outside number,</b> the call shows the original caller. With Direct Routing it can show the resource account instead, if the gateway is set for that.</li>
<li>There is no limit on the number of menus and queues in a tenant.</li></ul></div></details>
<div data-w="order" data-d="order"></div>` },
    { id: 'menu', title: 'Build the menu', covers: [0], html: `
<p class="lede">An auto attendant has three kinds of answer: for business hours, after hours, and holidays. First it looks at the calendar and the clock.</p>
<div data-w="steps" data-d="time"></div>
<h3>The steps in the admin center</h3>
${table(['Step', 'You choose', 'Good to know'], ['<b>General info</b>', 'Name, account, language, voice, voice inputs, operator', 'The operator also needs a key in the menu'], ['<b>Hours</b>', 'Time zone, and one or more blocks a day', 'Default 9:00 to 17:00, <b>every day</b>'], ['<b>Business hours</b>', 'A greeting, then one route', 'Hang up, redirect, or play a menu'], ['<b>After hours</b>', 'The same choices', 'One flow'], ['<b>Holidays</b>', 'One flow for each', 'Make the dates first, under Voice &gt; Holidays'], ['<b>Dial scope</b>', 'Who can be found by name', 'Default: all online users. Exclude beats include'], ['<b>Authorized users</b>', 'Who may change parts of it', 'Up to 15'], ['<b>Review</b>', 'A picture of the flow', 'You can save it as a PDF file'])}
<h3>Where a key can lead</h3>
<ul><li><b>Person</b> in the company, who must have Enterprise Voice. Or the <b>operator</b>.</li>
<li><b>Voice app or resource account:</b> another menu, a queue, or a Teams Phone Agent.</li>
<li><b>External phone number,</b> if the first account can call out.</li>
<li><b>Voicemail:</b> the shared mailbox of a group.</li>
<li><b>Announcement:</b> address or hours, then back to the menu.</li></ul>
<p>Keys are 0 to 9, * and #, in any order. With <b>Force listen</b>, the menu ignores keys until it has finished speaking.</p>
<div data-w="ask" data-d="askOperator"></div>
<h3>Search for a person</h3>
${table(['', 'Dial by name', 'Dial by extension'], ['<b>The caller</b>', 'Says or types a name. A part is enough', 'Says or types the <b>whole</b> extension'], ['<b>Teams reads</b>', 'The display name', 'A phone field in Microsoft Entra ID, such as +12065550100;ext=1234'], ['<b>The person needs</b>', 'No number, and no Calling Plan', 'An extension in that field'])}
<ul><li><b>One way for each auto attendant.</b> For both, make a second one.</li>
<li><b>More than 5 matches?</b> The caller must give more letters. With 2 to 5, the menu reads the names.</li>
<li><b>Two people with one name?</b> Enhanced search context adds the office or department. It came in November 2026.</li>
<li><b>Not found:</b> people outside the dial scope, or hidden from the address list.</li></ul>
<div data-w="worked" data-d="example"></div>
<details class="deep"><summary>Limits, sound files, and search keys</summary><div><ul class="dense">
<li><b>Holidays:</b> 20 sets for each auto attendant, 50 dates in each set. A whole day ends at 12:00 AM <b>the next day</b>.</li>
<li><b>Greeting:</b> 1,000 typed characters, or a WAV or MP3 file up to 5 MB. New WMA files are refused since November 2026.</li>
<li><b>Languages:</b> 54 to speak, 14 that understand speech.</li>
<li><b>Typing a name:</b> 0 is a space, # ends it, * repeats.</li>
<li><b>Other forms of an extension:</b> +&lt;number&gt;x&lt;ext&gt; and x&lt;ext&gt;. The number field of Teams is not read.</li>
<li>One exception to "no keys with a search": a single spare key, such as 9 for back, in the sample of Microsoft.</li>
<li><b>Quick setup</b> is for one simple route. <b>Advanced setup</b> has all the steps.</li>
<li><b>Teams Phone Agent</b> is a third kind of voice app. It works with AI and needs Copilot credits.</li>
<li>If the resource account itself forwards its calls, the auto attendant never answers them.</li></ul></div></details>` },
    { id: 'queue', title: 'Build the queue: who rings?', covers: [0], html: `
<p class="lede">A queue has one question to answer again and again: a call waits, so whose phone rings? You choose the method, and presence can narrow it down.</p>
${table(['Method', 'Who rings', 'Best for', 'Watch out'], ['<b>Attendant</b>, the default', 'Everybody at once', 'Small teams, fast answers', 'Noisy'], ['<b>Serial</b>', 'One at a time, from the top of the list', 'A first choice with backups', 'The first agent gets most calls'], ['<b>Round robin</b>', 'One at a time, so that all get the same number of calls', 'A fair share', 'Slower if people ignore calls'], ['<b>Longest idle</b>', 'Who was Available the longest', 'Fair rest', 'Turns on presence-based routing. With few calls, the two longest idle ring'])}
<div data-w="whorings"></div>
<ul><li><b>Presence-based routing on</b> is recommended: only agents who are <b>Available</b> get calls.</li>
<li><b>Off:</b> every agent who is opted in gets calls, also during a call. Only busy on busy can stop that.</li>
<li><b>Alert time:</b> how long one agent rings, 15 to 180 seconds. 20 or more is recommended.</li>
<li><b>Conference mode</b> connects caller and agent faster. Microsoft recommends it.</li>
<li><b>Opt out:</b> you decide whether agents may leave the queue for a while.</li></ul>
<h3>Where the agents come from</h3>
${table(['', 'Teams channel', 'People and groups', 'Shifts'], ['<b>Size</b>', 'A team up to 200. Standard channel only', '20 people one by one, up to 200 with groups', 'Who is on shift'], ['<b>A change shows after</b>', 'Up to 24 hours', 'Up to 8 hours for a new group member', 'About 15 minutes'], ['<b>You set the order</b>', 'No', 'Only for people added one by one', 'No'], ['<b>Good for</b>', 'Working together in one place', 'Most queues', 'Changing staff'])}
<details class="deep"><summary>More queue settings</summary><div><ul class="dense">
<li><b>Group over 200?</b> The first 200 people with Enterprise Voice count, in alphabetical order.</li>
<li><b>Alert time</b> with Bluetooth on Windows: 120 seconds at most.</li>
<li><b>Greeting and music:</b> no greeting is fine. The music of Teams runs about 2 minutes, or use your own.</li>
<li><b>Caller ID for agents:</b> resource accounts whose number agents can show when they call out.</li>
<li><b>Service level target:</b> 0 to 40 minutes, and below the longest wait. It is only for reports.</li>
<li><b>Transfer mode,</b> with conference mode off, is the old way. Microsoft plans to remove it.</li>
<li><b>Templates</b> add recording, compliance recording, and shared call history.</li>
<li>Agents hear no caller? Check <b>Mode for IP audio</b> in their meeting policy.</li>
<li>Gateways with Location-Based Routing do not work with queues.</li></ul></div></details>` },
    { id: 'exceptions', title: 'When nobody can answer', covers: [0], html: `
<p class="lede">A queue has three emergency exits. They look alike, but each one watches something else.</p>
${table(['', 'Overflow', 'Timeout', 'No agents'], ['<b>Starts when</b>', 'Too <b>many</b> callers wait', 'This caller has waited too <b>long</b>', '<b>Nobody</b> is signed in or opted in'], ['<b>Limit</b>', '0 to 200 calls, default 50', '0 seconds to 45 minutes', 'None'], ['<b>Checked</b>', 'When a call arrives', 'While it waits', 'On arrival. Also for waiting calls, if you choose all calls'], ['<b>Then</b>', 'Hang up or redirect', 'Hang up or redirect', '<b>Queue the call</b> (default), hang up, or redirect'])}
<div data-w="ask" data-d="askBusy"></div>
<ul><li><b>With presence-based routing,</b> no agents also means: all of them <b>Appear offline</b>.</li>
<li><b>Redirect</b> can go to a person, a voice app, a resource account, an external number, a personal voicemail, or a shared voicemail.</li>
<li><b>Shared voicemail</b> needs a greeting. The group must accept mail from outside, see lesson 3.2a.</li></ul>
<div data-w="form" data-d="queue"></div>
<h3>Who comes first in the line</h3>
<ul><li><b>Priority 1 to 5:</b> the key in the auto attendant sets it. 1 is very high, 3 is normal, 5 is very low.</li>
<li><b>Order:</b> the highest priority first, then who has waited the longest.</li></ul>
<h3>Callback instead of music</h3>
<p>A caller presses a key, hangs up, and keeps the place in the line. You choose what starts the offer:</p>
<ul><li><b>Time in the queue,</b> for the caller at the front.</li><li><b>Number of waiting calls,</b> or <b>calls for each agent</b>, for new callers.</li></ul>
<div class="callout trap"><b>The offer that never comes</b> Teams offers a callback only when the current music ends. With 2 minutes of music and a timeout of 120 seconds, that is too late.</div>
<details class="deep"><summary>Rare questions</summary><div><ul class="dense">
<li>Overflow set to 0 sends every call away, and the greeting does not play.</li>
<li>For no agents, <b>new calls only</b> does not work properly with Longest idle. This is a known issue.</li>
<li>For a callback, the resource account must be able to call out. The number must be a normal one, not a premium number.</li>
<li>If a callback fails, a group can get an email. The timeout also counts for a callback.</li>
<li>In PowerShell, a new queue has a timeout of 1,200 seconds.</li></ul></div></details>` },
    { id: 'lab', title: 'Repair a call flow', covers: [0], html: `
<p class="lede">Now both machines together. Six callers try your phone menu. For each goal, say first which machine is to blame. Then change only what is needed.</p>
<div data-w="flowlab"></div>
<div data-w="pick" data-d="which"></div>` },
    { id: 'lead', title: 'Let a team lead help', covers: [0], html: `
<p class="lede">Shops change their greetings often. A team lead can do that without an admin role, if two things come together.</p>
<ol><li><b>Authorized user:</b> the name of the person on this menu or queue, up to 15 each.</li>
<li><b>Voice applications policy:</b> what these people may change. In Global, everything is off. Make a custom policy.</li></ol>
<div data-w="ask" data-d="askLead"></div>
${table(['No extra license', 'Needs Teams Premium'], ['Greetings of the auto attendant', 'Who the agents are, and opt out'], ['Welcome greeting and music of the queue', 'Routing method, presence, and conference mode'], ['Voicemail greeting for overflow and timeout', 'Where overflow, timeout, and no agents lead'], ['', 'Greeting for no agents, and the language'])}
<div class="callout note"><b>Queues app</b> Agents and team leads can work with their queues in this Teams app. Each person needs Teams Phone and Teams Premium.</div>` },
    { id: 'shell', title: 'Do it with PowerShell', covers: [0], html: `
<p class="lede">In PowerShell you see the parts one by one: an account, a queue, a menu, and the link between them.</p>
<div data-w="pwsh" data-d="shell"></div>
<h3>Read a whole menu</h3>
<p>Read it from the inside out: keys, menu, flow, auto attendant, link.</p>
<div data-w="pscode" data-d="make"></div>
<ul><li><b>Hours:</b> <code>New-CsOnlineSchedule</code> with <code>-Complement</code>. You list the <b>open</b> hours, and Complement turns them into the closed ones.</li>
<li><b>License of the account:</b> set its country first, then assign <code>PHONESYSTEM_VIRTUALUSER</code> with <code>Set-MgUserLicense</code>.</li></ul>
<div class="callout note"><b>Practice output</b> The console knows the settings of this lesson. The real commands have many more.</div>` },
  ],
  data,
  traps: [
    'A call queue knows no opening hours and no holidays. Put an auto attendant in front.',
    'Naming an operator is not enough. The menu also needs a key for the operator.',
    'No agents means nobody is signed in or opted in. Busy agents do not count as no agents.',
    'The account that answered first needs the way out, not the last one in the chain.',
    'A queue behind a menu needs no number, and as a voice app not even a resource account.',
    'Serial order cannot be set for a group, a channel, or Shifts.',
    'Longest idle always turns on presence-based routing.',
    'An authorized user can change nothing without a voice applications policy.',
  ],
  cards: [
    ['What does an auto attendant do?', 'It greets callers and decides where the call goes, by menu, hours, and holidays.'],
    ['What does a call queue do?', 'It holds callers with music and offers them to agents.'],
    ['Which license does the account of a menu or queue need?', 'Teams Phone Resource Account. It is free, but must be ordered and assigned.'],
    ['Should sign-in be enabled for a voice resource account?', 'No. It stays blocked.'],
    ['When does a queue need no resource account?', 'When it is reached only through another voice app, directly.'],
    ['What does an account with a Microsoft number need to call out?', 'A funded Pay-As-You-Go plan or Communications Credits.'],
    ['Which roles do you need to create a resource account?', 'A Teams role for voice, and User Administrator.'],
    ['In which order does an auto attendant choose its flow?', 'Holiday, then after hours, then business hours.'],
    ['What are the default hours of an auto attendant?', '9:00 to 17:00, every day.'],
    ['Where do you create holiday dates?', 'Voice, Holidays. Then add a holiday flow to the auto attendant.'],
    ['How do you enter a holiday that lasts the whole day?', 'It ends at 12:00 AM the next day.'],
    ['Dial by name and dial by extension in one menu?', 'Not possible. One way for each auto attendant.'],
    ['What does the dial scope decide?', 'Who can be found by name. Exclude beats include.'],
    ['What are the four routing methods?', 'Attendant, Serial, Round robin, and Longest idle. Attendant is the default.'],
    ['Which method gives all agents the same number of calls?', 'Round robin.'],
    ['Who gets calls with presence-based routing?', 'Only agents whose status is Available.'],
    ['How many agents can a queue have?', 'Up to 200. 20 can be added one by one.'],
    ['What starts overflow?', 'Too many waiting calls. The default limit is 50, the most is 200.'],
    ['What starts a timeout?', 'One caller has waited longer than the limit, at most 45 minutes.'],
    ['What starts the rule for no agents?', 'Nobody is signed in or opted in. With presence-based routing, also when all appear offline.'],
    ['What is the default action for no agents?', 'Queue the call.'],
    ['How do urgent callers get ahead in one queue?', 'The menu key sets a priority from 1 (very high) to 5 (very low).'],
    ['When is a callback offered?', 'When the current music ends, and before the timeout.'],
    ['What two things let a team lead change a greeting?', 'Being an authorized user, and a voice applications policy that allows it.'],
  ],
  quiz: [
    { q: 'Contoso wants callers to hear "we are closed" on evenings and weekends. During the day, eight agents should share the calls. One phone number is available. What should you do?', o: ['Give the number to a call queue with business hours', 'Give the number to an auto attendant that leads to a queue', 'Give the number to a queue that leads to an auto attendant', 'Give the number to a user who forwards the calls'], a: 1, why: 'The auto attendant knows the hours and passes calls on. A queue has no hours, so putting it first would let callers wait at night.' },
    { q: 'On December 25, callers hear the normal after-hours message. The company wants a special one, only on that day. What should you do?', o: ['Change the after-hours greeting on December 24', 'Set the hours of Friday to closed', 'Add a holiday, and a flow for it', 'Create a second auto attendant for December'], a: 2, why: 'The holiday flow comes before after hours, and only on its dates. Closing Friday changes every Friday.' },
    { q: 'You create an auto attendant with a new resource account. You cannot assign the free voice app number to the account. What is the most likely cause?', o: ['The account has no Teams Phone Resource Account license', 'The account has no Exchange Online mailbox for its voicemail', 'Sign-in is blocked for the resource account', 'The account has no Domestic Calling Plan license'], a: 0, why: 'The license comes before the number. Sign-in should be blocked, and answering calls needs no Calling Plan.' },
    { q: 'A main menu has a Microsoft number and leads to a queue. On timeout, the queue sends calls to an outside mobile. These calls fail. The account of the queue has a funded Pay-As-You-Go plan. What should you do?', o: ['Assign a phone number to the queue', 'Give the agents Domestic Calling Plans', 'Raise the timeout of the queue', 'Assign the plan to the account of the menu'], a: 3, why: 'The account that answered first must be able to call out. That is the menu. Agents play no part in this call.' },
    { q: 'A queue uses Attendant routing with presence-based routing. At lunch, all agents are busy and callers wait up to 40 minutes. The no agents rule leads to voicemail. Callers should reach voicemail after 5 minutes. What should you change?', o: ['The no agents rule, to all calls', 'The routing method, to Serial', 'The overflow limit, to 5 calls', 'The timeout, to 5 minutes'], a: 3, why: 'Timeout measures how long one caller waits. Busy agents are still signed in, so no agents does not start. Overflow counts callers, not minutes.' },
    { q: 'Agents complain that one of them gets most calls. All agents come from a group. Calls should be spread so that everybody gets the same number. What should you set?', o: ['Round robin', 'Serial', 'Attendant', 'Longest idle'], a: 0, why: 'Round robin evens out the number of calls. Longest idle evens out the rest time, and Serial prefers the top of the list.' },
    { q: 'A law firm wants calls to ring at the senior partner first, then at the assistant, then at the front desk. What should you configure?', o: ['Serial routing with a security group', 'Attendant routing with three users', 'Serial routing with three users', 'Longest idle with a Teams channel'], a: 2, why: 'Serial keeps to a list, and only people added one by one have an order. With a group, you cannot choose who is first.' },
    { q: 'The operator of an auto attendant is set to Adele. The menu has key 1 for Sales and key 2 for Support. Callers cannot reach Adele. What should you do?', o: ['Assign a resource account to Adele', 'Add a key that leads to the operator', 'Turn off Force listen in the menu', 'Add Adele to the dial scope'], a: 1, why: 'The operator needs a key in the menu. The dial scope matters only for a search by name.' },
    { q: 'You read the settings of a queue. Ten callers wait, and all agents are busy. One more caller arrives. What happens to this call?', x: 'Agents:     5, all busy\nMax calls:  10, then voicemail\nMax wait:   20 minutes, then hang up\nNo agents:  hang up', o: ['The call goes to voicemail at once', 'The call waits for up to 20 minutes', 'The call ends, because no agent is free', 'The call replaces the first one in the line'], a: 0, why: 'The line already holds 10 calls, so overflow starts on arrival. No agents does not start, because busy agents are still signed in.' },
    { q: 'Callers with an emergency should be answered before all others. The same six agents answer both kinds of call. What should you do?', o: ['Create a second queue with the same agents', 'Shorten the timeout of the queue', 'Set Serial routing for the queue', 'Set priority 1 on the menu key for emergencies'], a: 3, why: 'One queue sorts its callers by priority. Two queues do not know of each other, so there is no order between them.' },
    { q: 'A shop manager should change the welcome greeting of one call queue. The manager has no Teams Premium. You must give as few rights as possible. Which two actions should you take? Choose two.', o: ['Add the manager as an authorized user of the queue', 'Assign the Teams Telephony Administrator role', 'Add the manager to the agents of the queue', 'Assign a custom voice applications policy', 'Change the Global voice applications policy'], a: [0, 3], why: 'Both halves are needed: the name on the queue, and a policy that allows the change. A role gives far more, and changing Global affects everybody. Greetings need no Teams Premium.' },
    { q: 'A company wants callers to find staff by name or by extension. What should you configure?', o: ['One auto attendant with both ways of search', 'One call queue with a dial scope', 'Two auto attendants, one for each way', 'One auto attendant with a key for each person'], a: 2, why: 'Each auto attendant has one way of search. A main menu can lead to both. A queue has no search.' },
    { q: 'You set up a callback. A caller can ask for it after 60 seconds. The music lasts two minutes, and the timeout is 120 seconds. No caller ever gets the offer. What should you do?', o: ['Lower the number of waiting calls', 'Raise the timeout of the queue', 'Turn off presence-based routing', 'Assign more agents to the queue'], a: 1, why: 'The offer comes only when the music ends, and at that moment the call already times out. A longer timeout leaves room for it.' },
    { q: 'Shop staff change every day, and the plan is kept in Shifts. Only people who are working should get calls from the queue. You want no daily work. What should you do?', o: ['Use Shifts for the call answering of the queue', 'Add the staff to the queue one by one', 'Use a Teams channel with all the staff as its members', 'Use a group, and change it each morning'], a: 0, why: 'With Shifts, the queue follows the plan after about 15 minutes. A new member of a group can take up to 8 hours.' },
  ],
};

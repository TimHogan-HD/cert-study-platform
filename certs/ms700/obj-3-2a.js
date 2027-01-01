// Lesson 3.2a: phone numbers, assigning them, voice policies, voicemail, and calling policies.
import { phonedesk } from './fig-3-2a.js';
const row = (l, ...c) => `<tr>${c.map((x, i) => `<td${i ? ` data-l="${l[i]}"` : ''}>${x}</td>`).join('')}</tr>`;
const table = (l, ...rows) => `<div class="scroll"><table class="t${l.length > 2 ? ' stk' : ''}"><thead><tr>${l.map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r => row(l, ...r)).join('')}</tbody></table></div>`;

const data = {
  start: {
    problem: 'Three people cannot call London. One has no number, one has no way out, and one is not allowed. They all send you the same sentence: "My phone does not work." <b>Where do you look first?</b>',
    idea: 'A phone call answers a row of small questions, and <b>each question has its own setting</b>. Find the question that got no answer, and you know which page to open.',
    points: ['<b>Can they call at all?</b> License, number, calling policy', '<b>What did they dial?</b> Dial plan', '<b>Which way out?</b> Calling Plan, operator, or voice routing policy', '<b>Is it allowed, and what if nobody answers?</b> Restrictions and voicemail'],
    know: ['Choose between the four ways to connect Teams to the phone network', 'Order, port, assign, and take back phone numbers', 'Find the one voice policy behind a complaint', 'Decide what voicemail and the calling policy do for a group of people'],
  },
  askWay: {
    q: 'A warehouse has its own phone system and analog gate phones. The contract with its phone company still runs for three years. Which way fits?',
    o: [
      ['Calling Plans, because they are the simplest', false, 'Simple, but Microsoft would then be the phone company. What about the contract and the gate phones?'],
      ['Direct Routing, with a certified SBC', true, 'It takes any carrier and connects old equipment. The price is work: you run the session border controller and the call routes.'],
      ['Operator Connect, to keep the carrier', false, 'It keeps a carrier only if that carrier takes part in the program. And who would connect the gate phones?'],
      ['Teams Phone Mobile, with new SIM cards', false, 'That is for people who live on their mobiles. Is a gate phone one of them?'],
    ],
  },
  askFree: {
    q: 'A shop hotline should be free for callers. The company has 40 Domestic Calling Plans. You order a toll-free number. What else is needed?',
    o: [
      ['Nothing, the Calling Plans have enough minutes', false, 'Those minutes are for calls that people make. Who pays when a customer calls a toll-free number?'],
      ['A Calling Plan for each agent of the hotline', false, 'The agents only answer. Which side of this call costs money?'],
      ['One more user number for the hotline', false, 'User numbers are never toll-free, and a hotline is not a person. Think about the bill instead.'],
      ['Funded billing for the minutes', true, 'Toll-free means that you pay for each minute the caller talks. That needs Communications Credits or pay-as-you-go billing.'],
    ],
  },
  kinds: {
    title: 'Which number does it need?', items: [
      { q: 'A new accountant gets a desk phone.', o: ['User number', 'Voice app number', 'Conference number'], a: 0, why: 'One person, a few calls at a time.' },
      { q: 'The main menu of the company should answer hundreds of callers at once.', o: ['User number', 'Voice app number', 'Conference number'], a: 1, why: 'An auto attendant answers through a resource account, and that wants a voice app number.' },
      { q: 'People should dial in to meetings on a number that only your company uses.', o: ['User number', 'Voice app number', 'Conference number'], a: 2, why: 'A dedicated number goes on the conference bridge.' },
      { q: 'A number must be free of charge for the people who call support.', o: ['A toll user number', 'A toll-free voice app number', 'A shared bridge number'], a: 1, why: 'Only service numbers can be toll-free.' },
      { q: 'The phone in the warehouse corridor needs a number.', o: ['User number', 'Voice app number', 'Conference number'], a: 0, why: 'A shared phone counts as a user here.' },
    ],
  },
  example: {
    title: 'A number that cannot be assigned', q: 'Ana changed shops and should get a new Seattle number. The button Assign gives an error. This case is made up.',
    rows: [
      ['Ana has Microsoft 365 E3, Teams Phone Standard, and a Domestic Calling Plan.', ['Is a license missing?', 'No. Phone and minutes are both there'], 'Go on to the number.'],
      ['The number is free, and comes from Microsoft. Its use is <b>Voice app</b>.', ['Is it blocked, or in the wrong country?', 'Neither. But it was ordered for a menu, not for a person'], 'Take a free number with the use <b>User</b>.'],
      ['The new number needs an emergency location.', 'It is a US number from Microsoft. The rescue service must know where she is.', 'Choose her new shop, and save.'],
    ],
    script: '# which free numbers can a person have?\nGet-CsPhoneNumberAssignment -PstnAssignmentStatus Unassigned -CapabilitiesContain UserAssignment\n\n# the place for emergency calls, then the number\n$loc = Get-CsOnlineLisLocation -City "Seattle"\nSet-CsPhoneNumberAssignment -Identity ana.lima@contoso.com -TelephoneNumber +12065550142 -NumberType CallingPlan -LocationId $loc.LocationId',
    end: 'license, use, country, address. Check them in this order, and stop at the first one that does not fit.',
  },
  askRemove: {
    q: 'Omar has a primary number and two alternate numbers. You want to take one alternate away, and remove the primary by mistake. What happens?',
    o: [
      ['He loses all three numbers', true, 'Alternates hang on the primary. Without it they go too, and his phone features are switched off with the last number.'],
      ['The first alternate becomes the primary', false, 'Teams does not promote a number by itself. What do alternates depend on?'],
      ['Only calls out stop working', false, 'Losing the number touches both directions. What else was attached to it?'],
      ['Nothing, until his license is removed', false, 'The license is only one part. Which part tells the phone network where he is?'],
    ],
  },
  path: { title: 'What happens to 0177 in a Direct Routing company', rows: [
    ['1', 'Dial plan', 'The rule <code>^(\\d{4})$</code> fits four digits. 0177 becomes +1 206 555 0177.'],
    ['2', 'Voice routing policy', 'It holds a list of usages, such as "US and Canada". Teams reads them from the top.'],
    ['3', 'Voice route', 'Each usage points to routes with a number pattern and a priority. The first usage with a fitting route wins, and the search stops.'],
    ['4', 'SBC', 'Teams tries the SBCs of that route in random order. If all fail, it takes the route with the next priority.'],
    ['5', 'Nothing left', 'With a Calling Plan or Operator Connect number, the call goes that way. Without one, it ends.'],
  ], end: 'A usage is only a label that joins a policy with routes. Without Direct Routing, only step 1 matters.' },
  dialrule: { title: 'Dial plan for four-digit numbers', q: '# four digits become a whole number\n$rule = New-CsVoiceNormalizationRule -Parent Global -Name ShopFourDigit -Pattern \'^(\\d{4})$\' -Translation \'+1206555$1\' -InMemory\nNew-CsTenantDialPlan -Identity Shops -NormalizationRules @{Add=$rule}\nGrant-CsTenantDialPlan -Identity kira.patel@contoso.com -PolicyName Shops\n\n# what does Teams make of it for Kira?\nTest-CsEffectiveTenantDialPlan -DialedNumber "0177" -Identity kira.patel@contoso.com', out: true },
  routing: { title: 'Direct Routing voice route', q: 'Set-CsOnlinePstnUsage -Identity Global -Usage @{Add="US and Canada"}\n\nNew-CsOnlineVoiceRoute -Identity "Seattle" -NumberPattern "^\\+1(425|206)(\\d{7})$" -Priority 1 `\n  -OnlinePstnGatewayList sbc1.contoso.com,sbc2.contoso.com -OnlinePstnUsages "US and Canada"\n\nNew-CsOnlineVoiceRoutingPolicy "US Only" -OnlinePstnUsages "US and Canada"\nGrant-CsOnlineVoiceRoutingPolicy -Identity farid.nasser@contoso.com -PolicyName "US Only"' },
  askParis: {
    q: 'Farid uses Direct Routing and has no Calling Plan. He reaches Seattle. When he dials +33 and a number in Paris, the call ends at once. What do you change?',
    o: [
      ['The dial plan, with a rule for France', false, 'He typed the number in full. Is there anything left for a dial plan to translate?'],
      ['The caller ID policy, so that France accepts him', false, 'The call never leaves your company. Which setting chooses the way out?'],
      ['His voice routing policy, with a route for abroad', true, 'His usages hold only routes for +1. Add a usage with an international route, and Teams finds a way.'],
      ['The SBC, because it is out of order', false, 'Seattle works through the same kind of device. What is different about this number?'],
    ],
  },
  which: { title: 'Whose fault is it?', pairs: [['"I cannot dial four digits"', 'Dial plan'], ['"Direct Routing, but nothing goes out"', 'Voice routing policy'], ['"Customers see my own number"', 'Caller ID policy'], ['"Security is not told when I dial 911"', 'Emergency calling policy'], ['"112 is not known as an emergency number"', 'Emergency call routing policy'], ['"I cannot forward to my assistant"', 'Calling policy']] },
  cid: { title: 'Everyone in support shows the main number', q: '$main = (Get-CsOnlineApplicationInstance -Identity main@contoso.com).ObjectId\nNew-CsCallingLineIdentity -Identity MainLine -CallingIDSubstitute Resource -EnableUserOverride $false -ResourceAccount $main -CompanyName "Contoso"\nGrant-CsCallingLineIdentity -Identity kira.patel@contoso.com -PolicyName MainLine\n\n# calls inside the country only. Note the name: no "Online" in it\nGrant-CsDialoutPolicy -Identity kira.patel@contoso.com -PolicyName DialoutCPCandPSTNDomestic' },
  askSite: {
    q: 'Building security in Denver must be told about <b>every</b> emergency call from that office. Visitors from other offices call there too. Where do you assign the emergency calling policy?',
    o: [
      ['To the group with all Denver staff', false, 'That fits the staff, wherever they are. Who else picks up a phone in Denver?'],
      ['To the Denver network site', true, 'Teams sees that the caller is at the site, and its policy beats the one of the person. Visitors are covered.'],
      ['To the security team in Denver', false, 'They receive the message. Whose call should start it?'],
      ['Nowhere: change Global for everyone', false, 'Then Denver would hear about calls from every city. What makes a call a Denver call?'],
    ],
  },
  vm: {
    title: 'Three places for voicemail', fields: [
      { k: 'call', t: 'Calling policy: Voicemail for inbound calls', o: [['user', 'Let users decide'], ['on', 'On'], ['off', 'Off']] },
      { k: 'text', t: 'Voicemail policy: Transcription', o: [['on', 'On'], ['off', 'Off']] },
      { k: 'len', t: 'Voicemail policy: Maximum recording length', o: [['1', '1 minute'], ['5', '5 minutes'], ['10', '10 minutes']] },
      { k: 'ext', t: 'Group of the shared voicemail: mail from outside', o: [['no', 'Not allowed'], ['yes', 'Allowed']] },
    ],
    tasks: [
      { id: '32a-legal', t: 'Legal', q: 'The legal team wants to <b>hear</b> its messages, but nothing may be written down. Everything else stays at the default.', start: { call: 'user', text: 'on', len: '5', ext: 'no' }, want: { call: 'user', text: 'off', len: '5', ext: 'no' }, why: { call: 'Then they lose the choice, or the messages. Only the written text should go.', text: 'The text of each message would still arrive by email.', len: 'The length has nothing to do with the text.', ext: 'This is about a group mailbox. The legal team uses personal voicemail.' }, note: 'You do not even need a policy of your own: assign the built-in <b>TranscriptionDisabled</b>.' },
      { id: '32a-factory', t: 'Factory', q: 'The phone on the factory floor must <b>never</b> take a message. Nobody would hear it.', start: { call: 'user', text: 'on', len: '5', ext: 'no' }, want: { call: 'off' }, why: { call: 'With this choice, a caller can still end up in voicemail.' }, note: 'The calling policy decides whether calls go to voicemail. The voicemail policy only shapes the messages.' },
      { id: '32a-lost', t: 'Lost messages', q: 'At night, the phone menu sends callers to the shared voicemail of Support. They hear the greeting and speak, but <b>no message arrives</b>.', start: { call: 'user', text: 'on', len: '5', ext: 'no' }, want: { call: 'user', text: 'on', len: '5', ext: 'yes' }, why: { call: 'That setting is for calls to a person. Here a menu sends the call to a group.', text: 'The message is lost as a whole, not only its text.', len: 'Short messages get lost too.', ext: 'The message comes from outside the company. Will the group take it?' }, note: 'The switch is called <b>Let people outside the organization email this team</b>.' },
    ],
    end: 'The last setting belongs to the Microsoft 365 group, not to a Teams policy.',
  },
  calling: {
    title: 'Calling policy', fields: [
      { k: 'priv', t: 'Make private calls', o: [['on', 'On'], ['off', 'Off']] },
      { k: 'in', t: 'Forwarding and simultaneous ring to people in your organization', o: [['on', 'On'], ['off', 'Off']] },
      { k: 'ext', t: 'Forwarding and simultaneous ring to external phone numbers', o: [['on', 'On'], ['off', 'Off']] },
      { k: 'busy', t: 'Busy on busy during calls', o: [['off', 'Off'], ['on', 'On'], ['un', 'Use unanswered settings'], ['user', 'Let users decide']] },
      { k: 'sip', t: 'SIP devices can be used for calls', o: [['off', 'Off'], ['on', 'On']] },
    ],
    tasks: [
      { id: '32a-traders', t: 'No mobiles', q: 'Finance staff may forward calls to colleagues, but <b>never to a private mobile</b>.', start: { priv: 'on', in: 'on', ext: 'on', busy: 'off', sip: 'off' }, want: { priv: 'on', in: 'on', ext: 'off', busy: 'off', sip: 'off' }, why: { priv: 'This is the main switch. It takes away calls between colleagues too.', in: 'Forwarding to colleagues should stay.', ext: 'A private mobile is a number outside the company.', busy: 'This is about a second call, not about forwarding.', sip: 'This is about old desk phones.' }, note: 'Two switches, because the risk is not the same. A colleague is inside the company, a mobile is not.' },
      { id: '32a-second', t: 'Second call', q: 'When a support agent is on a call, a second caller should go <b>to voicemail</b>. For all agents, voicemail is what they set for unanswered calls.', start: { priv: 'on', in: 'on', ext: 'on', busy: 'off', sip: 'off' }, want: { priv: 'on', in: 'on', ext: 'on', busy: 'un', sip: 'off' }, why: { priv: 'Then nobody can call the agents at all.', in: 'This would change forwarding.', ext: 'This would change forwarding.', busy: 'What does the second caller get with this choice: ringing, a busy tone, or voicemail?', sip: 'This is about old desk phones.' }, note: 'On would only play a busy tone. Off would let the phone ring again.' },
      { id: '32a-old', t: 'Old phones', q: 'The shops keep their old SIP desk phones, connected over SIP Gateway. The phones <b>will not sign in</b>. Nothing else may change.', start: { priv: 'on', in: 'on', ext: 'on', busy: 'off', sip: 'off' }, want: { priv: 'on', in: 'on', ext: 'on', busy: 'off', sip: 'on' }, why: { priv: 'This is the main switch for calls, and it was right.', in: 'Forwarding was right.', ext: 'Forwarding was right.', busy: 'A phone that is not signed in is never busy.', sip: 'Old phones are SIP devices. What is the default for them?' }, note: 'It is one of the few switches in this policy that are off by default.' },
    ],
    end: 'The page is <b>Voice &gt; Calling policies</b> in the Teams admin center.',
  },
  shell: {
    title: 'Try it: numbers and policies with PowerShell', tasks: [
      { id: '32a-free', t: 'Free numbers', q: 'Which numbers are <b>free, and may go to a person</b>?', s: 'Get-CsPhoneNumberAssignment', a: 'Get-CsPhoneNumberAssignment -PstnAssignmentStatus Unassigned -CapabilitiesContain UserAssignment', need: ['TelephoneNumber'], hint: '<code>-PstnAssignmentStatus</code> takes Unassigned, and <code>-CapabilitiesContain</code> takes UserAssignment.', note: '+1 206 555 0100 is free too, but it was ordered for a menu or the conference bridge.' },
      { id: '32a-give', t: 'Assign', q: 'Give Ben Okafor <b>+12065550142</b>, a number from Microsoft. The emergency location is already in <code>$loc</code>.', s: '$loc = Get-CsOnlineLisLocation -City "Seattle"\n', a: '$loc = Get-CsOnlineLisLocation -City "Seattle"\nSet-CsPhoneNumberAssignment -Identity ben.okafor@contoso.com -TelephoneNumber +12065550142 -NumberType CallingPlan -LocationId $loc.LocationId', hint: 'The command is <code>Set-CsPhoneNumberAssignment</code>. It wants the person, the number, <code>-NumberType</code> and <code>-LocationId</code>.', note: 'Assigning also switches on Enterprise Voice, which lets Ben use the phone features.' },
      { id: '32a-leave', t: 'Take back', q: 'Kira Patel leaves. Take back <b>+12065550151</b>, and let nobody have it for <b>180 days</b>.', s: 'Remove-CsPhoneNumberAssignment -Identity kira.patel@contoso.com ', a: 'Remove-CsPhoneNumberAssignment -Identity kira.patel@contoso.com -TelephoneNumber +12065550151 -NumberType CallingPlan -AssignmentBlockedDays 180', hint: 'Name the number and its type, and add <code>-AssignmentBlockedDays</code>.', note: 'You still own the number. For good, it would be -AssignmentBlockedForever.' },
      { id: '32a-notext', t: 'No transcripts', q: 'Mona Haddad wants no written text of her voicemail. Give her the <b>built-in</b> policy for that.', s: 'Get-CsOnlineVoicemailPolicy', a: 'Grant-CsOnlineVoicemailPolicy -Identity mona.haddad@contoso.com -PolicyName TranscriptionDisabled', hint: 'Look at the list of policies first. Then <b>Grant</b> the one that fits.', note: 'She still gets the recording by email.' },
      { id: '32a-front', t: 'New policy', q: 'Make the calling policy <b>Front Desk</b>: no forwarding to outside numbers, and a second caller follows the unanswered settings. Give it to Liam Chen.', s: 'New-CsTeamsCallingPolicy -Identity "Front Desk" ', a: 'New-CsTeamsCallingPolicy -Identity "Front Desk" -AllowCallForwardingToPhone $false -BusyOnBusyEnabledType Unanswered\nGrant-CsTeamsCallingPolicy -Identity liam.chen@contoso.com -PolicyName "Front Desk"', hint: 'The settings are <code>-AllowCallForwardingToPhone</code> and <code>-BusyOnBusyEnabledType</code>. Then Grant it.', note: 'New makes a policy, and Grant gives it to somebody. Without the second line, nothing changes for Liam.' },
    ],
  },
  recall: { id: '32a', items: [
    ['Why does only Direct Routing need a voice routing policy?', 'With the other three, Microsoft or the operator finds the way out. With Direct Routing the SBC is yours, so you must say which calls go where.'],
    ['What must be true before a Microsoft number can be assigned to a person?', ['Four things fit together:', 'Teams Phone and a Calling Plan', 'A number for users, not for a menu', 'The same country as the usage location', 'An emergency location']],
    ['A user gets a dial plan of their own. What happens to the rules in Global?', 'They no longer count for this user. Teams uses the user plan or the Global plan, never both, plus the rules of the country.'],
    ['Where do you switch voicemail off, and why not in the voicemail policy?', 'In the calling policy. It decides where unanswered calls go. The voicemail policy only decides about the text, length, and language of messages.'],
    ['Somebody left Direct Routing, and calls out fail. What is your first idea?', 'A voice routing policy is left over, perhaps in Global. Teams checks voice routes first, so calls still go to the old SBC.'],
  ] },
};

const W = ['', 'Phone company', 'Runs the SBC', 'Numbers from', 'Pick it when'], N = ['', 'Goes to', 'Toll-free?', 'Many calls at once'], WHO = ['', 'Calling Plan', 'Operator Connect, Mobile', 'Direct Routing'], LINE = ['', 'Primary', 'Private', 'Alternate'], EM = ['', 'Emergency calling policy', 'Emergency call routing policy'];
export default {
  id: '3-2a', minutes: 75, widgets: { phonedesk },
  summary: 'Connect Teams to the phone network, give people and menus the right numbers, and find the one policy behind each phone complaint. Then shape voicemail and calling features for a group.',
  sections: [
    { id: 'ways', title: 'Four ways to the phone network', covers: [0], html: `
<p class="lede">To reach ordinary phones, Teams needs a phone company and an SBC, the device that joins its lines with Teams. The four ways differ in who runs what.</p>
${table(W, ['<b>Calling Plan</b>', 'Microsoft', 'Nobody on your side', 'Order or port in the Teams admin center', 'You want the simplest setup'], ['<b>Operator Connect</b>', 'A certified operator', 'The operator', 'The operator puts them in your tenant', 'You want to keep a carrier that takes part'], ['<b>Teams Phone Mobile</b>', 'A certified mobile operator', 'The operator', 'The number of the SIM card is the Teams number', 'Staff work on their mobiles'], ['<b>Direct Routing</b>', 'Any', '<b>You</b>, or a partner', 'Your carrier', 'An old phone system, analog devices, custom routes, or a country that the others lack'])}
<p>The more you run yourself, the more you must configure:</p>
<ul><li><b>Voice routing policy:</b> only for Direct Routing.</li>
<li><b>Emergency call routing policy:</b> for Direct Routing. The others know the emergency numbers of the country.</li>
<li><b>Menus, queues, and meeting numbers:</b> with all ways except Teams Phone Mobile.</li>
<li><b>Mixing</b> is fine, even for one person. Teams then tries the Direct Routing routes first, and the other number second.</li></ul>
<div data-w="ask" data-d="askWay"></div>
<details class="deep"><summary>Setup order of each way</summary><div><ul class="dense">
<li><b>Calling Plan:</b> assign licenses, get numbers, add emergency addresses, assign number and address. Microsoft promises 99.999% uptime.</li>
<li><b>Operator Connect:</b> <b>Voice &gt; Operators &gt; All operators</b>, choose one and its countries, fill in contact and company size, accept the data notice.</li>
<li>Then <b>Add as my operator</b>, order numbers from that operator with your tenant ID, and assign them.</li>
<li><b>Teams Phone Mobile:</b> the same page, filtered to mobile. The operator uploads the SIM numbers. You assign them and set a mobility policy.</li>
<li><b>Direct Routing:</b> connect the SBC, enable users, set voice routing, translate numbers.</li>
<li>For Operator Connect, Mobile and Direct Routing, users must be in <b>TeamsOnly</b> mode.</li></ul></div></details>
<details class="deep"><summary>Direct Routing: names, certificates, ports</summary><div><ul class="dense">
<li><b>Name:</b> a full name in a domain of your tenant. Names ending in onmicrosoft.com are not allowed.</li>
<li><b>Subdomain:</b> for sbc1.sip.contoso.com, register sip.contoso.com first and add one licensed user in it. Allow up to 24 hours.</li>
<li><b>Certificate:</b> from a public authority in the Microsoft Trusted Root Program. The wildcard *.contoso.com fits sbc.contoso.com, but not sbc.test.contoso.com.</li>
<li><b>Model:</b> only a certified SBC.</li>
<li><b>Signaling:</b> SIP over TLS to port <b>5061</b>. Back to you on a port you choose; in GCC High and DoD also 5061.</li>
<li><b>Names</b> to connect to, in order: sip, sip2, and sip3.pstnhub.microsoft.com.</li>
<li><b>Sound:</b> UDP <b>3478 to 3481</b> and <b>49152 to 53247</b> on the Microsoft side.</li>
<li><b>Addresses:</b> 52.112.0.0/14 and 52.120.0.0/14. Open both ranges whole.</li>
<li><b>Codecs:</b> SILK, G.711, G.722, G.729, and AMR-WB without media bypass.</li></ul></div></details>` },
    { id: 'stock', title: 'Get numbers: order and port', covers: [0], html: `
<p class="lede">Every number is made for one kind of use. Choose the use before you order, because a number of the wrong kind cannot be assigned.</p>
${table(N, ['<b>User</b>', 'A person or a shared phone', 'No', 'No, only a few'], ['<b>Voice app</b>', 'The resource account of a menu or queue', 'Yes', 'Yes, hundreds'], ['<b>Conference</b>', 'The conference bridge, for dialing in to meetings', 'Yes', 'Yes'])}
<ul><li><b>Service number</b> is the common name for the last two.</li>
<li><b>Toll:</b> the caller pays. <b>Toll-free:</b> your company pays by the minute.</li></ul>
<div data-w="ask" data-d="askFree"></div>
<h3>Order from Microsoft</h3>
<ol><li>Open <b>Voice &gt; Phone numbers &gt; Numbers &gt; Add</b>, and name the order.</li>
<li>Choose <b>From Operator</b>, the country, the number type, Microsoft, and how many.</li>
<li>Choose a location, then <b>Place order</b>. The numbers wait for you for <b>10 minutes</b>.</li>
<li>Follow it under <b>Order history</b>.</li></ol>
<ul><li><b>Before user numbers:</b> at least one Calling Plan license must be assigned.</li>
<li><b>No Voice menu?</b> It shows only with an E3, E5, Phone System, or Audio Conferencing license in the tenant.</li>
<li><b>Identity check:</b> some countries ask for one first. Most take up to 3 business days.</li>
<li><b>Roles:</b> Teams Administrator, Teams Communications Administrator, or Teams Telephony Administrator.</li></ul>
<h3>How many you can have</h3>
<ul><li><b>User numbers:</b> Domestic and International licenses together x 1.1, plus 10. Pay-As-You-Go adds one for each license.</li>
<li><b>Example:</b> 30 Domestic or International and 20 Pay-As-You-Go make 33 + 10 + 20 = <b>63</b>.</li>
<li><b>Service numbers:</b> depend on Teams Phone and Audio Conferencing licenses. The limit counts for toll and toll-free separately.</li>
<li><b>Ported numbers</b> do not count.</li></ul>
<details class="deep"><summary>Limits for service numbers</summary><div>
${table(['Licenses', 'Service numbers'], ['1 to 25', '5'], ['26 to 49', '10'], ['50 to 99', '20'], ['100 to 149', '30'], ['150 to 199', '40'], ['200 to 499', '65'], ['500 to 749', '90'], ['750 to 999', '110'], ['1,000 to 1,249', '125'], ['50,000 and more', '1,500'])}</div></details>
<h3>Port: move a number you already have</h3>
<p>Porting moves a number from the old phone company to Microsoft. The old company compares your request with its records, letter by letter.</p>
<ul><li><b>Letter of Authorization:</b> signed by the person who is authorized on the old account.</li>
<li><b>Exact match:</b> company name, account number, service address, and billing telephone number. A mobile number also needs its PIN.</li>
<li><b>Renamed company?</b> Use the name that the old account has.</li>
<li><b>Time:</b> usually 7 to 14 days, up to 30. Notice: 5 days in the US, 10 in Canada. Over 200 numbers take longer.</li>
<li><b>A freeze</b> on the old account stops the port. Have it removed first.</li></ul>
<div class="callout trap"><b>Do not cancel early</b> A <b>full port</b> closes the old account by itself. In a <b>partial port</b> some numbers stay, which the UK, for example, does not support.</div>
<details class="deep"><summary>Port status, other carriers, and Direct Routing numbers</summary><div>
${table(['Status', 'Meaning', 'You'], ['<b>Draft</b>', 'Started, not validated', 'Finish it'], ['<b>Not submitted</b>', 'The letter is not signed or sent', 'Sign and submit'], ['<b>Manual review</b>', 'With Microsoft support', 'Answer questions'], ['<b>Pending operator approval</b>', 'With the old carrier', 'Wait'], ['<b>Exception</b>', 'Rejected, often a wrong PIN, ZIP code, or name', 'Help Microsoft correct it'], ['<b>Approved</b>', 'The date is agreed', 'Assign the numbers to users in advance'], ['<b>Completed</b>', 'Live', 'Test, and report faults within 24 to 48 hours'])}
<ul class="dense"><li>The new wizard for the US and Canada takes an electronic signature. Other countries use the classic wizard. A US order holds up to 999 numbers.</li>
<li>To Operator Connect or Teams Phone Mobile, the operator does the port.</li>
<li><b>Direct Routing:</b> uploading numbers is optional, but gives you a list to search. Add single numbers, a range, or a CSV file with one column named TelephoneNumber.</li>
<li>PowerShell uploads up to 10,000 numbers at a time.</li>
<li>Release such a number before you port it: <code>New-CsOnlineTelephoneNumberReleaseOrder</code>.</li></ul></div></details>
<h3>Numbers of the conference bridge</h3>
<p>The bridge is what answers when somebody dials in to a meeting.</p>
${table(['', 'Shared number', 'Dedicated number'], ['<b>Used by</b>', 'Many companies', 'Only yours'], ['<b>You get it</b>', 'Automatically with Audio Conferencing', 'By order, then you assign it to the bridge'], ['<b>Kind</b>', 'Toll', 'Toll or toll-free'], ['<b>Spoken language</b>', 'Fixed', 'You can change it'])}
<ul><li><b>Default number:</b> meetings show it when they call out. It must be a toll number, <b>never toll-free</b>.</li>
<li><b>Any number works</b> for any of your meetings. The one in the invitation is a suggestion.</li>
<li><b>Only one team needs its own number?</b> Set it on those users, or in an audio conferencing policy. The policy wins.</li>
<li><b>Toll-free in invitations:</b> only through that policy.</li></ul>
<details class="deep"><summary>Set up the bridge</summary><div><ul class="dense">
<li><b>Voice &gt; Phone numbers</b>, a conference number, <b>Edit &gt; Assigned to: Conference bridge</b>. Then <b>Meetings &gt; Conference bridges</b>, a toll number, <b>Set as default</b>.</li>
<li>Defaults: entry and exit announcements on, as tones. PIN length 5. Automatic emails to users on.</li>
<li>No automatic toll number in Venezuela, Indonesia, and the United Arab Emirates.</li>
<li>A new number can take up to 24 hours to show in invitations. The Meeting Migration Service updates existing ones.</li>
<li>PowerShell: <code>Register-CsOnlineDialInConferencingServiceNumber</code> adds a number, and <code>Set-CsOnlineDialInConferencingBridge</code> with <code>-DefaultServiceNumber</code> sets the default.</li></ul></div></details>
<div data-w="pick" data-d="kinds"></div>` },
    { id: 'assign', title: 'Assign, change, and remove', covers: [1], html: `
<p class="lede">Assigning a number does two things: it makes the person reachable, and it switches on <b>Enterprise Voice</b>, the property behind all phone features. Removing it undoes both.</p>
${table(WHO, ['<b>License of a person</b>', 'Teams Phone and Calling Plan', 'Teams Phone', 'Teams Phone'], ['<b>Kind of number</b>', 'User', 'User', 'Any of your numbers'], ['<b>Country</b>', 'Same as the usage location', 'Same', 'Same'], ['<b>Emergency location</b>', '<b>Needed</b>', 'The operator decides', 'Optional'], ['<b>Voice routing policy</b>', 'No', 'No', '<b>Yes</b>, to call out'])}
<p>For a <b>resource account</b> of a menu or queue, three things differ:</p>
<ul><li><b>License:</b> Teams Phone Resource Account, before the number.</li><li><b>Number:</b> a voice app number, or one from Direct Routing.</li><li><b>Sign-in:</b> stays blocked. For a person it is enabled.</li></ul>
<div data-w="worked" data-d="example"></div>
<h3>Where you do it</h3>
<ul class="dense"><li><b>From the number:</b> <b>Voice &gt; Phone numbers</b>, a free number, <b>Edit</b>, search the user, <b>Assign</b>, emergency location.</li>
<li><b>From the person:</b> <b>Users &gt; Manage users</b>, the user, <b>Account &gt; Assign primary phone number</b>.</li>
<li><b>Resource account:</b> <b>Voice &gt; Resource accounts &gt; Assign/unassign</b>. A Direct Routing number with an extension: only PowerShell.</li>
<li><b>Change:</b> remove the old number, then assign the new one.</li>
<li><b>Remove:</b> the number goes back to your stock. You still own it.</li></ul>
<ul><li><b>Time:</b> up to 24 hours until the person can call.</li>
<li><b>Email:</b> the admin center tells the user about the new number, unless you switch that off.</li>
<li><b>Format:</b> +12065550142, without "tel:". With an extension: +14255550118;ext=1001. Several people can share one base number.</li>
<li><b>Old number, new owner?</b> Block it for 1 to 365 days, or forever, when you remove it.</li></ul>
<h3>More than one number for a person</h3>
${table(LINE, ['<b>How many</b>', '1', '1', 'Up to 9'], ['<b>Calls out</b>', 'Yes', '<b>No</b>, only in', 'Yes, chosen with Call As'], ['<b>Needs a primary first</b>', '', 'Yes', 'Yes'])}
<ul><li><b>Shared by all lines:</b> one voicemail and one set of call settings.</li>
<li><b>Not shared:</b> policies. An alternate number does not take the dial plan, caller ID, or emergency policy of its user. Set them for each number.</li>
<li><b>Alternates</b> can come from any country and any way to the network, with at most one from Teams Phone Mobile. They cannot serve a menu or queue.</li></ul>
<div data-w="ask" data-d="askRemove"></div>
<details class="deep"><summary>Special cases</summary><div><ul class="dense">
<li><b>Hybrid:</b> if on-premises Active Directory holds the number, clear <code>msRTCSIP-Line</code> there and let it sync. Otherwise the old value comes back.</li>
<li><b>From Direct Routing to Operator Connect:</b> remove the number and the voice routing policy, then assign the new one.</li>
<li><b>Emergency address:</b> in the US and Canada when you assign the number. In most other countries when you get it.</li>
<li><b>A Calling Plan license</b> should stay until the new number is in place. Without it, the user cannot call.</li>
<li><b>Older samples</b> write -PhoneNumber and -PhoneNumberType. The names today are -TelephoneNumber and -NumberType, and the old ones still work.</li>
<li><b>Multiple lines</b> came in May 2026 and are not available in India. Older material says one number for each person.</li></ul></div></details>` },
    { id: 'rules', title: 'Dial plans and voice routes', covers: [2], html: `
<p class="lede">Two settings are mixed up most. A <b>dial plan</b> says which number was meant. A <b>voice routing policy</b> says which way the call leaves.</p>
<div data-w="steps" data-d="path"></div>
<h3>Dial plan</h3>
<ul><li><b>Result:</b> the full international form, called E.164, with + and the country code.</li>
<li><b>Order:</b> rules are read from the top, and the first match wins. So put the special rules first.</li>
<li><b>Never both:</b> a user with a dial plan of their own gets nothing from your Global plan. Microsoft's rules for the country always stay.</li>
<li><b>Sites with different short numbers:</b> one dial plan for each site.</li></ul>
<div data-w="pscode" data-d="dialrule"></div>
<h3>Voice routing policy</h3>
${table(['Route', 'Numbers', 'Priority', 'SBCs'], ['<b>Seattle 1</b>', '+1 425 and +1 206', '1', 'sbc1, sbc2'], ['<b>Seattle 2</b>', '+1 425 and +1 206', '2', 'sbc3, sbc4'], ['<b>Other +1</b>', 'Any number with +1', '3', 'sbc5, sbc6'], ['<b>International</b>', 'Everything', '4', 'sbc2, sbc5'])}
<p>A policy named US Only holds the first three routes. Who has it and dials +44 finds no route.</p>
<div data-w="ask" data-d="askParis"></div>
<p><b>Your turn.</b> Five people, five phones that do not work. Find the setting that is missing or wrong.</p>
<div data-w="phonedesk"></div>
<div class="callout trap"><b>The policy that nobody removed</b> Voice routes come first, also those of a Global policy. After you leave Direct Routing, calls can still go to the old SBC.</div>
<details class="deep"><summary>Limits, and a voice route in PowerShell</summary><div><div data-w="pscode" data-d="routing"></div>
<ul class="dense"><li>Up to 5,000 dial plans in a tenant, with 1 to 400 rules each.</li>
<li>Characters: name 175, description 200, pattern 1,024, translation 100.</li></ul></div></details>` },
    { id: 'more', title: 'The other voice policies', covers: [2], html: `
<p class="lede">The rest is one small policy for each question. Learn the question, and the name follows.</p>
${table(['Question', 'Policy', 'Good to know'], ['What do others see when I call?', '<b>Caller ID</b>', 'My number, anonymous, or the number of a resource account'], ['Who is told about my emergency call?', '<b>Emergency calling</b>', 'For users or network sites'], ['Which emergency numbers exist, and which way do they go?', '<b>Emergency call routing</b>', 'Direct Routing and Shared Calling only'], ['Can I park a call for a colleague?', '<b>Call park</b>', 'Off by default'], ['What does a caller on hold hear?', '<b>Call hold</b>', 'Music on hold is also a switch in the calling policy'], ['May I call abroad?', '<b>Outbound calling restriction</b>', 'Ready-made policies only'], ['Which shared number do I call from?', '<b>Shared calling</b>', 'For users without a number'], ['Does my mobile ring in Teams or in its own dialer?', '<b>Mobility</b>', 'Teams Phone Mobile only'], ['May a team lead change a queue greeting?', '<b>Voice applications</b>', 'See lesson 3.2b'])}
<p>Most are under <b>Voice</b> in the Teams admin center, for a Teams Administrator or Teams Communications Administrator. A person gets them as in lesson 1.3b.</p>
<div class="callout trap"><b>Not to a group</b> Voice applications policies and outbound calling restrictions cannot be assigned to a group.</div>
<div data-w="matcher" data-d="which"></div>
<h3>Emergency calls</h3>
${table(EM, ['<b>Job</b>', 'Tell your security desk, and show a notice to the caller', 'Define the emergency numbers, and send them to the right SBC'], ['<b>For</b>', 'All ways to the phone network', 'Direct Routing and Shared Calling'], ['<b>Main settings</b>', 'Notify only, or join the call muted, with or without unmuting. A number to dial. Up to 50 people', 'Emergency number without +, dial masks such as 112;212, a usage'], ['<b>Assign to</b>', 'Users or network sites', 'Users or network sites'])}
<div data-w="ask" data-d="askSite"></div>
<ul><li><b>Another number, such as 112?</b> That is the routing policy, not the calling policy.</li>
<li><b>Dynamic emergency calling</b> sends the current place of the caller. In the routing policy it is off by default.</li>
<li><b>Test:</b> dial 933 in the US and Canada, but not with Direct Routing.</li>
<li><b>Network changes</b> take up to 4 hours.</li></ul>
<h3>Limit calls out, and block calls in</h3>
${table(['', 'Outbound restriction', 'Tenant call blocking', 'Spam filter'], ['<b>Stops</b>', 'Calls to places you do not allow', 'Calls from numbers that match a pattern', 'Nothing: it marks a call as Spam Likely'], ['<b>For</b>', 'A user', 'The whole tenant', 'A user, in the calling policy'], ['<b>Default</b>', 'Everything allowed', 'Empty', 'On'])}
<ul><li><b>Two parts of the restriction:</b> calls out <b>from meetings</b> you organize, and your <b>own calls</b>.</li>
<li><b>Own calls:</b> international and domestic, domestic, or none. Emergency calls always work.</li>
<li><b>From meetings:</b> any place, the country of the organizer, Zone A only, or none.</li>
<li><b>Ready-made:</b> you pick one of 12 policies, and cannot make your own.</li></ul>
<details class="deep"><summary>Caller ID and restrictions: commands and defaults</summary><div><div data-w="pscode" data-d="cid"></div>
<ul class="dense"><li>Caller ID defaults: the user's number, no company name, incoming caller ID not blocked, no change by the user.</li>
<li>A company name can have up to 200 characters. The old choice Service number is retired.</li>
<li>In the names of the 12 policies, CPC is the meeting part, and PSTN the own calls:</li></ul>
${table(['Policy', 'Meetings', 'Own calls'], ['<code>DialoutCPCand<wbr>PSTNInternational</code>, the default', 'Everywhere', 'Everywhere'], ['<code>DialoutCPCand<wbr>PSTNDomestic</code>', 'In the country', 'In the country'], ['<code>DialoutCPCInternational<wbr>PSTNDisabled</code>', 'Everywhere', 'None'], ['<code>DialoutCPCDisabled<wbr>PSTNDomestic</code>', 'None', 'In the country'])}<ul class="dense">
<li>Restrictions do not work for resource accounts.</li>
<li>Meeting part in the admin center: <b>Users &gt; Manage users &gt; Audio Conferencing</b>. Own calls: PowerShell.</li></ul></div></details>
<details class="deep"><summary>Blocking, call park, and location rules</summary><div><ul class="dense">
<li><b>Blocking</b> uses number patterns, only in PowerShell: <code>New-CsInboundBlockedNumberPattern</code>. A new pattern takes up to 24 hours.</li>
<li>Exceptions: <code>New-CsInboundExemptNumberPattern</code>. A blocked call is rejected or sent to a resource account.</li>
<li><code>Set-CsTenantBlockedCallingNumbers</code> with a new list replaces the old one. Save the old one first.</li>
<li><b>Call park:</b> pickup codes 10 to 99, or your own range from 10 to 9999. Both people need the same policy and Enterprise Voice.</li>
<li>A parked call rings back after 300 seconds. You can set 120 to 1,800.</li>
<li><b>Location-Based Routing:</b> for countries where the law forbids saving phone charges over the internet. Direct Routing only; India also has a version for Operator Connect.</li>
<li>It needs four switches: voice routing policy, network site, SBC, and <b>Prevent toll bypass</b> in the calling policy. Outside the trusted network, phone calls are blocked.</li>
<li>Microsoft warns not to use it as a general way to route calls by place.</li></ul></div></details>
<h3>Shared Calling: a phone without a number</h3>
<p>200 warehouse workers rarely call. They can share one number instead of having 200.</p>
<ul><li><b>In:</b> callers reach the auto attendant with that number.</li>
<li><b>Out:</b> everybody shows that number.</li>
<li><b>Each user</b> has Teams Phone and Enterprise Voice, but no number and no Calling Plan.</li>
<li><b>Policies:</b> shared calling, emergency call routing, and a voice routing policy whose usages are <b>empty</b>.</li></ul>
<details class="deep"><summary>More on Shared Calling</summary><div><ul class="dense">
<li>Voice without a number: <code>Set-CsPhoneNumberAssignment</code> with <code>-EnterpriseVoiceEnabled $true</code>.</li>
<li>The resource account needs an emergency location. With a Microsoft number, it also needs a Pay-As-You-Go plan.</li>
<li>Emergency callback numbers are of the same type as the shared number, unassigned, and in one policy only.</li>
<li>After an emergency call, one of them is held for 60 minutes for that person.</li>
<li>With an empty list, the shared number itself is used. That does not work with a toll-free Calling Plan number.</li>
<li>Only in the public cloud.</li></ul></div></details>` },
    { id: 'mail', title: 'Voicemail', covers: [3], html: `
<p class="lede">Three places have a say in voicemail, and each answers another question. The voicemail policy is only one of them.</p>
${table(['', 'Calling policy', 'Voicemail policy', 'Settings of the user'], ['<b>Question</b>', 'Do unanswered calls go there?', 'What can voicemail do?', 'How does mine sound?'], ['<b>Examples</b>', '<b>Let users decide</b> (default), On, Off', 'Written text, length, languages', 'Greeting, out-of-office greeting, language'], ['<b>Where</b>', 'Voice &gt; Calling policies', 'Voice &gt; Voicemail policies', 'The user page, Voicemail, or Teams itself'])}
<div class="callout trap"><b>On is strict</b> With voicemail set to On in the calling policy, calls go there after 30 seconds, and the user cannot change it.</div>
<h3>What the voicemail policy holds</h3>
${table(['Setting', 'Default', 'Good to know'], ['<b>Users can edit call answering rules</b>', 'On', ''], ['<b>Maximum recording length</b>', '5 minutes', '30 seconds to 10 minutes'], ['<b>Transcription</b>', 'On', 'The message as text'], ['<b>Translation of the text</b>', 'On', ''], ['<b>Mask profanity</b>', 'Off', ''], ['<b>First and second prompt language</b>', 'Not set', 'Set both or neither, and not the same. They beat the choice of the user'], ['<b>Audio before and after the greeting</b>', 'None', 'Can be made mandatory'])}
<ul><li><b>Built in:</b> <code>TranscriptionDisabled</code> and <code>Transcription<wbr>ProfanityMaskingEnabled</code>. You can assign them, but not edit or delete them.</li>
<li><b>No Teams Phone needed</b> for voicemail, but an Exchange mailbox.</li>
<li><b>Messages</b> come by email from noreply@<wbr>skype.voicemail.<wbr>microsoft.com. Do not block it. They also show in Teams, under Calls.</li>
<li><b>Changes</b> take up to 5 minutes.</li></ul>
<h3>Personal and shared voicemail</h3>
${table(['', 'Personal', 'Shared: Microsoft 365 group', 'Shared: distribution or mail-enabled security group'], ['<b>Fed by</b>', 'Unanswered calls to the person', 'Only a menu or a queue', 'Only a menu or a queue'], ['<b>Lands in</b>', 'Own mailbox', 'One group mailbox', 'A copy for each member'], ['<b>In Teams</b>', 'Calls', 'The channel of the queue, or the Queues app', 'Queues app only'], ['<b>Outlook rules</b>', 'Yes', 'No', 'Yes'])}
<div data-w="form" data-d="vm"></div>
<details class="deep"><summary>Rare questions</summary><div><ul class="dense">
<li>Recordings shorter than about one second are thrown away.</li>
<li>No text, and a note that the sound was not good enough? You see the same note when transcription is off.</li>
<li>Protected voicemail has a sensitivity label (Do Not Forward). It opens only in Outlook, not in Teams.</li>
<li>Use a separate group for each queue. Every member can hear every message.</li>
<li>One person: <code>Set-CsOnlineVoicemailUserSettings</code> with <code>-VoicemailEnabled $false</code>. The answer mode can be record, greeting only, or decline.</li>
<li>A shared desk phone needs an Exchange plan before it can have voicemail.</li>
<li>AI triage of messages is a private preview. The setting Share data is retired.</li>
<li>In GCC High and DoD, use PowerShell instead of the admin center.</li></ul></div></details>` },
    { id: 'calling', title: 'Calling policies', covers: [4], html: `
<p class="lede">The calling policy is the switchboard for the calling features of a person. It covers calls between colleagues and phone calls, but not where somebody may call.</p>
${table(['Setting', 'Default', 'What it does'], ['<b>Make private calls</b>', 'On', 'The main switch. Off stops <b>all</b> calls'], ['<b>Forward to people in the organization</b>', 'On', 'Also ringing at the same time'], ['<b>Forward to external numbers</b>', 'On', 'Also ringing at the same time'], ['<b>Voicemail for inbound calls</b>', 'Let users decide', 'On, Off, or their choice'], ['<b>Call groups</b>', 'On', 'Colleagues can pick up my calls'], ['<b>Delegation</b>', 'On', 'An assistant answers and calls for me'], ['<b>Busy on busy</b>', 'Off', 'What a second caller gets'], ['<b>Routing of phone calls</b>, and of calls from other companies', 'Default', 'Ring, use the unanswered settings, or go to voicemail'], ['<b>Music on hold</b>, <b>web calling</b>, <b>captions</b>, <b>spam filter</b>', 'On', ''], ['<b>SIP devices for calls</b>', '<b>Off</b>', 'Needed for old phones on SIP Gateway'], ['<b>Prevent toll bypass</b>', 'Off', 'Location-Based Routing'], ['<b>Answer meeting invites automatically</b>', 'Off', 'Teams phones'])}
<h3>Busy on busy: the second call</h3>
${table(['Choice', 'The second caller'], ['<b>Off</b>', 'Makes the phone ring again'], ['<b>On</b>', 'Hears a busy tone'], ['<b>Use unanswered settings</b>', 'Goes where unanswered calls go, such as voicemail'], ['<b>Let users decide</b>', 'Gets what the user chose in Teams'])}
<div data-w="form" data-d="calling"></div>
<h3>Recording: look at the kind of call</h3>
<ul><li><b>One to one, or a phone call:</b> the calling policy decides.</li>
<li><b>Group call or meeting:</b> the <b>meeting policy</b> decides.</li>
<li><b>Webinar or town hall:</b> the events policy decides.</li></ul>
<div class="callout trap"><b>Defaults changed</b> Since 2025, recording and transcription of calls are on for new tenants, and where nobody had changed Global. Older material says off. Check your own tenant.</div>
<h3>Who has the last word</h3>
<ul><li><b>On or Off</b> in the policy: the policy. The user cannot change it.</li>
<li><b>Let users decide:</b> the user.</li>
<li><b>Routing to voicemail</b> in the policy beats forwarding by the user. Without a voicemail, the call ends.</li>
<li><b>An assistant calls for the boss:</b> license, restrictions, and route come from the boss. Features also depend on the assistant, so give both the same calling policy.</li></ul>
<details class="deep"><summary>Answering for each other, and what is left</summary><div>
${table(['', 'Who answers', 'Limit', 'Calls for you'], ['<b>Forwarding</b>', 'Somebody else, at once', 'One target', 'No'], ['<b>Simultaneous ring</b>', 'You or them', 'One target', 'No'], ['<b>Group call pickup</b>', 'Any member of your group', 'One group, 25 members. A person can be in up to 25 groups', 'No'], ['<b>Delegation</b>', 'Your assistant', '25 or fewer recommended', '<b>Yes</b>'])}
<ul class="dense"><li>An admin sets these under <b>Users &gt; Manage users</b>, the user, <b>Voice</b>. No such tab? The user has no Teams Phone.</li>
<li>A pickup group rings all at once or in order. In order works for up to 5 people.</li>
<li>In PowerShell: <code>Set-CsUserCallingSettings</code>.</li>
<li>Before you switch off call groups or delegation, clear the existing ones. Calls would still go there.</li>
<li>Busy on busy does not apply to group calls.</li>
<li>A call recording expires after 60 days by default. That setting, and call redirect, exist only in PowerShell.</li>
<li>Require participant agreement keeps others muted until they agree to a recording. It does not work for queue calls.</li>
<li>A policy can open a web address in the browser for each incoming phone call, off by default. Copilot is on, and needs a saved transcript.</li></ul></div></details>` },
    { id: 'shell', title: 'Do it with PowerShell', covers: [1, 3, 4], html: `
<p class="lede">Numbers have their own commands. All policies use the verbs you know from lesson 1.3b.</p>
<div data-w="pwsh" data-d="shell"></div>
<div class="callout note"><b>Practice output</b> The console knows the settings of this lesson. The real commands have more, and answer more slowly.</div>` },
  ],
  data,
  traps: [
    'A user number cannot go on an auto attendant or a call queue.',
    'A toll-free number cannot be the default number of the conference bridge.',
    'Only Direct Routing needs a voice routing policy. For a Calling Plan it can do harm.',
    'A user dial plan replaces the Global one. The rules are not added together.',
    'Voicemail is switched off in the calling policy, not in the voicemail policy.',
    'Turning off Make private calls also stops calls between colleagues.',
    'Another emergency number, such as 112, belongs in the emergency call routing policy.',
    'Group calls and meetings follow the meeting policy. Recording in the calling policy does not stop them.',
  ],
  cards: [
    ['Which four ways connect Teams to the phone network?', 'Calling Plan, Operator Connect, Teams Phone Mobile, and Direct Routing.'],
    ['Which way needs a session border controller of your own?', 'Direct Routing. It must be a certified model.'],
    ['Which way has no numbers for menus, queues, and meetings?', 'Teams Phone Mobile.'],
    ['Which three kinds of number are there?', 'User, voice app, and conference. The last two are service numbers.'],
    ['Who pays for a call to a toll-free number?', 'Your company, by the minute. It needs Communications Credits or pay-as-you-go billing.'],
    ['How long are numbers held during an order?', '10 minutes.'],
    ['How many user numbers can you get with 100 Domestic plans?', '120. That is 100 x 1.1, plus 10.'],
    ['What does a port need above all?', 'A signed Letter of Authorization, and details that match the old account exactly.'],
    ['How long does a port usually take?', '7 to 14 days, and up to 30.'],
    ['Which number can be the default of the conference bridge?', 'Only a toll number.'],
    ['What does assigning a number switch on?', 'Enterprise Voice, the property behind the phone features.'],
    ['Which license does a user need for a Microsoft number?', 'Teams Phone and a Calling Plan.'],
    ['Which location must match the country of a number?', 'The usage location of the account.'],
    ['How long can it take before a user can call with a new number?', 'Up to 24 hours.'],
    ['What can a private line not do?', 'Call out. It only receives calls.'],
    ['How do you keep an old number out of use for a while?', 'Remove it with -AssignmentBlockedDays, 1 to 365, or -AssignmentBlockedForever.'],
    ['Dial plan or voice routing policy?', 'The dial plan says which number was meant. The voice routing policy says which way it leaves.'],
    ['In which order does Teams use dial plan rules?', 'From the top. The first match wins.'],
    ['What joins a voice routing policy with voice routes?', 'PSTN usages, read in order.'],
    ['Emergency calling or emergency call routing policy?', 'Calling: who is told. Routing: which numbers count and which way they go.'],
    ['Whose emergency policy wins, the site or the user?', 'The network site, while the user is there.'],
    ['Can you make your own outbound calling restriction?', 'No. There are 12 ready-made policies, and none can go to a group.'],
    ['What do Shared Calling users not have?', 'A number and a Calling Plan of their own.'],
    ['How long can a voicemail be?', '5 minutes by default. You can set 30 seconds to 10 minutes.'],
    ['Which built-in policy stops written voicemail?', 'TranscriptionDisabled.'],
    ['Busy on busy: On or Use unanswered settings?', 'On plays a busy tone. Use unanswered settings sends the call where unanswered calls go.'],
  ],
  quiz: [
    { q: 'Contoso opens an office in a country where Microsoft sells no Calling Plans. Its local phone company does not take part in any Teams program. Staff must make phone calls in Teams. What should you use?', o: ['Operator Connect with the local company', 'Direct Routing with a certified SBC', 'Teams Phone Mobile with local SIM cards', 'International Calling Plans from the US'], a: 1, why: 'Direct Routing works with any carrier. Operator Connect and Teams Phone Mobile need a certified operator, and a Calling Plan follows the country of the user.' },
    { q: 'You need a phone number for an auto attendant. In the Teams admin center you find a free number with the usage User. The resource account does not accept it. What should you do?', o: ['Assign a Calling Plan to the resource account', 'Order a number with the usage Voice app', 'Enable sign-in for the resource account', 'Set the number as private for the account'], a: 1, why: 'A menu needs a voice app number, which can take many calls at once. A Calling Plan does not change the use of the number, and sign-in must stay blocked.' },
    { q: 'A company has 50 Domestic Calling Plan licenses and 10 Pay-As-You-Go licenses. How many user numbers can it get from Microsoft?', o: ['60', '65', '70', '75'], a: 3, why: '50 x 1.1 is 55, plus 10 makes 65. Each Pay-As-You-Go license adds one more, so 75.' },
    { q: 'Fabrikam was renamed to Fabrikam Retail last year. It ports its numbers to Microsoft. All numbers are right, but the old carrier rejects the request. What should you do?', o: ['Use the name on the old account', 'Send the request again with the new name', 'Cancel the contract with the old carrier', 'Split the request into two partial ports'], a: 0, why: 'The old carrier compares the request with its own records, and those still have the old name. Canceling the contract early can lose the numbers.' },
    { q: 'You bought a toll-free number for meetings. You want calls that go out from meetings to show it as the caller. The admin center does not let you set it as the default. Why?', o: ['The number is not assigned to a user yet', 'A default change needs 24 hours to show', 'The default number must be a toll number', 'The bridge has more than one number now'], a: 2, why: 'The default is the caller ID of calls out from meetings, and a toll-free number cannot be that. People can still dial in on it, and a policy puts it into invitations.' },
    { q: 'A user moved from Seattle to London and has all licenses. You try to assign a UK number from Microsoft, and it fails. What should you do first?', o: ['Change the usage location to United Kingdom', 'Assign an International Calling Plan', 'Create a dial plan for the new London office', 'Order another number from the same city'], a: 0, why: 'The country of the number must match the usage location. An International plan allows calls abroad, but does not change where the user is.' },
    { q: 'An employee leaves. The phone number must go to nobody else for six months, and the license should be free today. What should you do?', o: ['Block sign-in and keep the number assigned', 'Remove the number with a block of 180 days', 'Move the number to a resource account until then', 'Turn off Make private calls for the user'], a: 1, why: 'The parameter -AssignmentBlockedDays keeps the number out of use, and nothing depends on the license any more. Leaving the number on the account keeps the license busy.' },
    { q: 'A manager wants a second number that only a few people know. It should ring in Teams, and nobody should be able to call from it. What do you assign?', o: ['An alternate number', 'A second primary number', 'A voice app number', 'A private line'], a: 3, why: 'A private line only receives calls. An alternate number can also be chosen for calls out.' },
    { q: 'Users of one shop get a dial plan of their own, with a rule for four digits. Since then, the short code 7 for reception fails for them. That rule is in the Global dial plan. What should you do?', o: ['Add the rule for 7 to the shop dial plan', 'Move the four-digit rule to the bottom', 'Assign the Global dial plan as well', 'Give the shop a voice routing policy'], a: 0, why: 'A user has either their own plan or Global, never both. So the shop plan needs every rule that the shop uses. Order matters only inside one plan.' },
    { q: 'You see this setup. The user dials +44 and a number in London. What happens?', x: 'User:      Direct Routing number\nLicense:   Teams Phone, no Calling Plan\nPolicy:    US Only\nUsages:    US and Canada\nRoutes:    ^\\+1(\\d{10})$', o: ['The call leaves through the first SBC', 'The call leaves through Microsoft', 'The call fails, because no route fits', 'The dial plan changes +44 to +1'], a: 2, why: 'The only route takes numbers with +1. With a Calling Plan, the call would fall back to it, but this user has none.' },
    { q: 'A company moved 300 users from Direct Routing to Calling Plans. The numbers are assigned. Calls out still reach the old session border controller. What is the most likely cause?', o: ['The emergency addresses are missing', 'The usage location was not changed', 'The Global voice routing policy still has usages', 'The dial plan still has the old rules'], a: 2, why: 'Teams checks voice routes before the Calling Plan. A dial plan only changes the number and does not choose the way.' },
    { q: 'Support agents should show the main number of the company when they call customers. Customers who call back should reach the auto attendant. What should you configure?', o: ['A calling policy with delegation', 'A caller ID policy with a resource account', 'An alternate number for each agent', 'A dial plan that contains the main number'], a: 1, why: 'The caller ID policy replaces the number of the agent with the one of the resource account. A dial plan works on the number that is dialed, not on the one that is shown.' },
    { q: 'Interns must not call abroad. They are in a security group. All other calls must work. What should you do?', o: ['Assign a domestic outbound restriction to each intern', 'Assign a domestic outbound restriction to the group', 'Turn off private calls in a calling policy for the group', 'Create a dial plan without international rules'], a: 0, why: 'These ready-made policies cannot be assigned to a group. Turning off private calls would stop every call, and a full number needs no dial plan rule.' },
    { q: 'A company in Europe uses Direct Routing. In Teams, 112 must work as an emergency number and reach the right gateway. What should you configure?', o: ['An emergency calling policy', 'A call park policy', 'A normalization rule for 112', 'An emergency call routing policy'], a: 3, why: 'The routing policy defines the emergency numbers and their way out. The calling policy only decides who is told.' },
    { q: 'The board wants voicemail as sound only, without any written text. You want to create as little as possible. What should you do?', o: ['Turn off voicemail in the calling policy', 'Set the recording length to 30 seconds', 'Assign the policy TranscriptionDisabled', 'Edit the Global voicemail policy'], a: 2, why: 'The built-in policy does exactly this for the people who get it. Editing Global would take the text away from the whole company.' },
    { q: 'At night, an auto attendant sends callers to the shared voicemail of a Microsoft 365 group. Test calls from inside the company arrive. Messages from customers do not. What should you do?', o: ['Allow mail from outside to the group', 'Raise the maximum recording length', 'Give the group members Teams Phone', 'Turn on transcription for the members'], a: 0, why: 'The group does not take mail from outside senders until you allow it. Length and text do not matter, because the messages of colleagues arrive.' },
    { q: 'HR must not record any calls. You assigned a calling policy without recording. A week later, a call with three people from HR was recorded. What should you do?', o: ['Wait another day for the calling policy', 'Assign the calling policy to the group of HR again', 'Turn on the agreement to be recorded', 'Assign a meeting policy without recording'], a: 3, why: 'With three people it is a group call, and the meeting policy decides about its recording. The calling policy covers calls between two people, and phone calls.' },
    { q: 'You prepare Direct Routing and Teams Phone for a site. Which two statements are correct? Choose two.', o: ['The name of the SBC can end in onmicrosoft.com', 'The SBC sends its signaling to port 5061', 'Users need a Calling Plan for calls out', 'Users need a voice routing policy for calls out', 'The certificate can come from your own authority'], a: [1, 3], why: 'Signaling is SIP over TLS to port 5061, and the policy names the way out. The name must be in your own domain, the certificate must be public, and your carrier replaces the Calling Plan.' },
  ],
};

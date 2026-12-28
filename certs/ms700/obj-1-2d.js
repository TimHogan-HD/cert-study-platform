// Lesson 1.2d: information barriers, communication compliance, and insider risk management.
// The people and teams are those of the practice company in tenant.js, which the console runs on.
import { barrierboard } from './fig-1-2d.js';
const row = (l, ...c) => `<tr>${c.map((x, i) => `<td${i ? ` data-l="${l[i]}"` : ''}>${x}</td>`).join('')}</tr>`;
const head = l => `<thead><tr>${l.map(x => `<th>${x}</th>`).join('')}</tr></thead>`;
const KIND = ['', 'Block policy', 'Allow policy'], OLD = ['What exists already', 'After the barrier'], MODE = ['Mode', 'Who can be added', 'When you use it'], ORG = ['Mode of the company', 'Segments', 'Segments for each person'];
const CC = ['Template', 'Looks for', 'Share that is reviewed'], IR = ['Template', 'What starts it, or what it needs'], ROLE = ['Task', 'Communication compliance', 'Insider risk'], TOOL = ['', 'Asks', 'Looks at', 'What it does'], NEAR = ['You need', 'Tool'];

const data = {
  start: {
    problem: 'Finance knows the results before anybody else. Marketing must not hear them. One accountant will leave soon. And somebody writes threats in a chat. <b>One tool cannot solve all of that. Which ones can?</b>',
    idea: 'Ask what the danger is: <b>who</b> talks to whom, <b>what</b> somebody says, or what somebody <b>does</b>. Each question has its own tool.',
    points: ['<b>Information barriers:</b> these two groups may not talk', '<b>Communication compliance:</b> a person reviews what was said', '<b>Insider risk management:</b> actions that look like a leak'],
    know: ['Plan the policies for a wall between departments, in both directions', 'Find out why a barrier does nothing', 'Handle teams and chats that are older than the barrier', 'Choose between barriers, communication compliance, insider risk, and DLP'],
  },
  example: {
    title: 'How many policies does it take?', q: 'Contoso wants Finance apart from Marketing, and Finance apart from Support. Marketing and Support may talk. How many policies are needed? This case is made up.',
    rows: [
      ['Two walls: Finance and Marketing, Finance and Support', ['Each wall has two sides', 'So first I think of four policies'], 'Write down each side: F to M, M to F, F to S, S to F.'],
      ['Finance appears twice as the first side', ['A segment can have only <b>one</b> policy', 'But a policy can block several segments'], 'Put both into one: Finance blocks Marketing <b>and</b> Support.'],
      ['Marketing and Support each have one side left', 'Without them the wall is one-sided, and Microsoft does not support that.', 'Marketing blocks Finance. Support blocks Finance. <b>Three policies</b> in total.'],
    ],
    script: 'New-InformationBarrierPolicy -Name "Finance wall" `\n  -AssignedSegment "Finance" -SegmentsBlocked "Marketing","Support" -State Inactive\nNew-InformationBarrierPolicy -Name "Marketing wall" `\n  -AssignedSegment "Marketing" -SegmentsBlocked "Finance" -State Inactive\nNew-InformationBarrierPolicy -Name "Support wall" `\n  -AssignedSegment "Support" -SegmentsBlocked "Finance" -State Inactive',
    end: 'count the segments that take part in a wall, not the walls. Each of them needs exactly one policy.',
  },
  askPartner: {
    q: 'Finance and Marketing are kept apart by barriers. A partner at Fabrikam, who is not a guest, chats with your people by external access. Whom can the partner reach?',
    o: [
      ['Nobody in Finance or Marketing', false, 'The barrier names two segments of your company. Does it name anybody at Fabrikam?'],
      ['People in both departments', true, 'Barriers work inside one company. Someone in another tenant is outside of them. To limit that, use the settings for external access.'],
      ['Only the department the partner wrote to first', false, 'Barriers do not remember who came first. They only compare segments.'],
      ['Only people without a segment', false, 'Those are reachable for sure. But what would stop the others?'],
    ],
  },
  askOld: {
    q: 'You apply a barrier between Farid and Hugo. They have an old 1:1 chat, and both are in an older group chat with Liam. What happens?',
    o: [
      ['Both chats are deleted for everybody', false, 'A barrier stops contact. Deleting messages is the job of another tool. Which one?'],
      ['Both chats go on, because they are older', false, 'Applying the policies also checks what exists already.'],
      ['The first can only be read, and the group chat loses members', true, 'A 1:1 chat becomes read-only. From a group chat, the people who break the policy are removed, but still see the earlier messages.'],
      ['Both chats can only be read from now on', false, 'Liam and the others did nothing wrong. Why should their group chat stop?'],
    ],
  },
  askThreat: {
    q: 'A communication compliance policy finds a threat in a group chat. The next morning the message is still there. Is something broken?',
    o: [
      ['Yes, matching messages are blocked at once', false, 'Another tool does that, and it looks for data such as card numbers. What does this one do first?'],
      ['Yes, the policy was never switched on', false, 'It found the message. So it is running.'],
      ['No, the message goes away after 24 hours', false, 'Nothing happens by itself here. Who decides?'],
      ['No, a person has to review and remove it', true, 'The tool finds and reports. An investigator reads the match in its context, and can then remove the message in Teams.'],
    ],
  },
  askScore: {
    q: 'You put 20 people into the insider risk policy for departing users. A week later nobody has a risk score. Why?',
    o: [
      ['A policy needs at least 100 people', false, 'There is no such minimum. What has to happen before the policy looks at somebody?'],
      ['Scoring starts only after a trigger', true, 'For this template, it is a resignation date from the HR connector, or an account deleted from Entra ID. Without that, nobody is scored.'],
      ['The people must agree to it first', false, 'No such step exists in the tool. Look at what the template waits for.'],
      ['Scores are shown only to the 20 people', false, 'They never see them. Analysts would. But is there anything to see yet?'],
    ],
  },
  recall: { id: '12d', items: [
    ['Two departments may not talk. How many policies, and why?', 'Two. A policy belongs to one segment and speaks only for that side. One-sided walls are not supported.'],
    ['The policies exist, but people still chat. What do you check?', ['The state: is every policy Active?', 'Was the application started?', 'Its status: finished, or failed?']],
    ['Why does an allow policy have to name its own segment?', 'It lists the only segments its people may reach. If their own is missing, they cannot even talk to each other.'],
    ['What does Owner Moderated do?', 'It compares each member only with the owner. So an owner who may talk to both sides can bring them into one team.'],
    ['Bullying, card numbers, a leaver with 4,000 downloads: which tools?', ['<b>Bullying:</b> communication compliance', '<b>Card numbers:</b> DLP', '<b>The leaver:</b> insider risk management']],
  ] },
  path: {
    title: 'From a department name to a wall', rows: [
      ['1', 'Attribute', 'Fill in a property for everybody in Entra ID, such as Department. Use the same property for all segments.', 'var(--c-blue)'],
      ['2', 'Directory', 'Teams admin center: switch on <b>scoped directory search</b>, then wait 24 hours. Check that audit logging is on.', 'var(--c-blue)'],
      ['3', 'Segments', 'Purview portal, <b>Information Barriers &gt; Segments &gt; New segment</b>. A segment is a filter, such as Department is Finance.', 'var(--c-violet)'],
      ['4', 'Policies', '<b>Policies &gt; Create policy</b>, one for each segment. Leave them inactive until all are there.', 'var(--c-violet)'],
      ['5', 'Active', 'Set the status of each policy to On.', 'var(--c-amber)'],
      ['6', 'Apply', '<b>Policy application &gt; Apply all policies</b>. Only now something happens. It starts within 30 minutes, then handles about 5,000 people an hour.', 'var(--c-teal)'],
      ['7', 'Old things', 'Change old teams from Open to Implicit. Switch barriers on for SharePoint and OneDrive.', 'var(--c-teal)'],
    ],
  },
  desk: {
    title: 'Which tool?', items: [
      { q: 'A broker promises a client a sure profit in a Teams chat. The supervisor must be able to find such messages.', o: ['Insider risk management', 'Communication compliance', 'Information barriers'], a: 1, why: 'It is about what somebody says. The regulatory compliance template looks for this.' },
      { q: 'An employee has resigned and copies 4,000 files in the last week.', o: ['Insider risk management', 'Communication compliance', 'A retention policy'], a: 0, why: 'It is about what somebody does. The template is Data theft by departing users.' },
      { q: 'A nurse types a health record number into a chat. It must not reach the recipient.', o: ['Communication compliance', 'Insider risk management', 'Data loss prevention'], a: 2, why: 'DLP acts by itself within seconds. Communication compliance would wait for a reviewer.' },
      { q: 'Traders and analysts of a bank may not chat, call, or meet, whatever they talk about.', o: ['Information barriers', 'Data loss prevention', 'A messaging policy'], a: 0, why: 'It is about who talks to whom. The content does not matter.' },
      { q: 'Staff report a chat message with a link to a false sign-in page.', o: ['Communication compliance', 'Insider risk management', 'Defender for Office 365'], a: 2, why: 'That is an attack. The report as a security risk goes to Defender, not to a compliance reviewer.' },
      { q: 'One intern must not use chat at all.', o: ['Information barriers', 'A messaging policy', 'Data loss prevention'], a: 1, why: 'Barriers separate groups. For one person and one feature, a Teams policy is enough.' },
      { q: 'A colleague sends hateful pictures. HR wants somebody to look at them and take them down.', o: ['Communication compliance', 'Data loss prevention', 'Information barriers'], a: 0, why: 'A template looks for such images, and an investigator can remove the message in Teams.' },
    ],
  },
  filter: 'New-OrganizationSegment -Name "Finance" -UserGroupFilter "Department -eq \'Finance\'"\n\n# talk only to HR, and among themselves\nNew-InformationBarrierPolicy -Name "Manufacturing-HR" `\n  -AssignedSegment "Manufacturing" `\n  -SegmentsAllowed "HR","Manufacturing" -State Inactive',
  modes: '# a team from before the barrier (Exchange Online)\nSet-UnifiedGroup -Identity "Winter Catalog" -InformationBarrierMode Implicit\n\n# barriers in SharePoint and OneDrive, together\nSet-SPOTenant -InformationBarriersSuspension $false',
  proof: '# do the policies stand between these two?\nGet-ExoInformationBarrierRelationship -RecipientId1 farid.nasser@contoso.com `\n  -RecipientId2 hugo.martin@contoso.com',
  shell: {
    title: 'Try it: build a wall with PowerShell', tasks: [
      { id: '12d-seg', t: 'Segments', q: 'The segment Finance exists. Make the segment <b>Marketing</b> for everybody whose department is Marketing.', setup: 'New-OrganizationSegment -Name "Finance" -UserGroupFilter "Department -eq \'Finance\'"', s: 'New-OrganizationSegment -Name "Marketing" ', a: 'New-OrganizationSegment -Name "Marketing" -UserGroupFilter "Department -eq \'Marketing\'"', hint: 'The filter is a text: <code>-UserGroupFilter "Department -eq \'Marketing\'"</code>. Single quotes go inside the double ones.', note: 'Choose the name with care. The name of a segment cannot be changed.' },
      { id: '12d-one', t: 'First side', q: 'Make the policy <b>Finance-Marketing</b>: Finance may not talk to Marketing. Leave it <b>inactive</b>.', setup: 'New-OrganizationSegment -Name "Finance" -UserGroupFilter "Department -eq \'Finance\'"\nNew-OrganizationSegment -Name "Marketing" -UserGroupFilter "Department -eq \'Marketing\'"', s: 'New-InformationBarrierPolicy -Name "Finance-Marketing" ', a: 'New-InformationBarrierPolicy -Name "Finance-Marketing" -AssignedSegment "Finance" -SegmentsBlocked "Marketing" -State Inactive', hint: '<code>-AssignedSegment</code> is the side the policy belongs to. <code>-SegmentsBlocked</code> is the other one. End with <code>-State Inactive</code>.', note: 'Inactive is a good start. First make all policies, then switch them on together.' },
      { id: '12d-two', t: 'Second side', q: 'One side alone is not supported. Make the policy <b>Marketing-Finance</b> for the other direction, inactive again.', setup: 'New-OrganizationSegment -Name "Finance" -UserGroupFilter "Department -eq \'Finance\'"\nNew-OrganizationSegment -Name "Marketing" -UserGroupFilter "Department -eq \'Marketing\'"\nNew-InformationBarrierPolicy -Name "Finance-Marketing" -AssignedSegment "Finance" -SegmentsBlocked "Marketing" -State Inactive', s: 'New-InformationBarrierPolicy -Name "Marketing-Finance" ', a: 'New-InformationBarrierPolicy -Name "Marketing-Finance" -AssignedSegment "Marketing" -SegmentsBlocked "Finance" -State Inactive', hint: 'The same command as before, with the two segments swapped.', note: 'Two segments, two policies. Nobody notices anything yet.' },
      { id: '12d-on', t: 'Activate', q: 'Both policies are ready. <b>Set every policy to Active.</b>', setup: 'New-OrganizationSegment -Name "Finance" -UserGroupFilter "Department -eq \'Finance\'"\nNew-OrganizationSegment -Name "Marketing" -UserGroupFilter "Department -eq \'Marketing\'"\nNew-InformationBarrierPolicy -Name "Finance-Marketing" -AssignedSegment "Finance" -SegmentsBlocked "Marketing" -State Inactive\nNew-InformationBarrierPolicy -Name "Marketing-Finance" -AssignedSegment "Marketing" -SegmentsBlocked "Finance" -State Inactive', s: 'Get-InformationBarrierPolicy | ForEach-Object {\n  \n}', a: 'Get-InformationBarrierPolicy | ForEach-Object {\n  Set-InformationBarrierPolicy -Identity $_.Guid -State Active\n}', hint: 'Inside the braces, <code>$_</code> is one policy. Use <code>Set-InformationBarrierPolicy -Identity $_.Guid -State Active</code>.', note: 'Active only means ready. Farid and Hugo can still chat.' },
      { id: '12d-go', t: 'Apply', q: 'The policies are active, but nothing changes for people. <b>Start the job that applies them.</b>', setup: 'New-OrganizationSegment -Name "Finance" -UserGroupFilter "Department -eq \'Finance\'"\nNew-OrganizationSegment -Name "Marketing" -UserGroupFilter "Department -eq \'Marketing\'"\nNew-InformationBarrierPolicy -Name "Finance-Marketing" -AssignedSegment "Finance" -SegmentsBlocked "Marketing" -State Active\nNew-InformationBarrierPolicy -Name "Marketing-Finance" -AssignedSegment "Marketing" -SegmentsBlocked "Finance" -State Active', s: '', a: 'Start-InformationBarrierPoliciesApplication', hint: 'The verb is <code>Start</code>, and the job is called <code>InformationBarrierPoliciesApplication</code>.', note: 'Run it again after every change to a segment or a policy.' },
      { id: '12d-look', t: 'Check', q: 'Did the job finish? <b>Show its status.</b>', setup: 'New-OrganizationSegment -Name "Finance" -UserGroupFilter "Department -eq \'Finance\'"\nNew-OrganizationSegment -Name "Marketing" -UserGroupFilter "Department -eq \'Marketing\'"\nNew-InformationBarrierPolicy -Name "Finance-Marketing" -AssignedSegment "Finance" -SegmentsBlocked "Marketing" -State Active\nNew-InformationBarrierPolicy -Name "Marketing-Finance" -AssignedSegment "Marketing" -SegmentsBlocked "Finance" -State Active\nStart-InformationBarrierPoliciesApplication', s: '', a: 'Get-InformationBarrierPoliciesApplicationStatus', hint: 'The same long name as before, with <code>Get</code> in front and <code>Status</code> at the end.', note: 'Add <code>-All</code> to see earlier runs too.' },
    ],
  },
};

export default {
  id: '1-2d', minutes: 55, widgets: { barrierboard },
  summary: 'Keep departments apart with information barriers, and know when communication compliance, insider risk management, or DLP is the right tool.',
  sections: [
    { id: 'wall', title: 'A wall between departments', covers: [0], html: `
<p class="lede">Some people in one company may not talk to each other. In a bank, for example, traders and researchers. <b>Information barriers</b> build that wall.</p>
<ul><li><b>Segment:</b> a group of people with the same property, such as Department is Finance.</li>
<li><b>Policy:</b> what one segment may not do, or may only do.</li>
<li><b>Application:</b> the job that makes active policies real.</li></ul>
<p>Teams checks the wall when somebody:</p>
<ul class="dense"><li>looks for a person, starts a chat, or places a call</li><li>adds a member to a team</li><li>invites people to a meeting, or shares a screen</li></ul>
<div class="scroll"><table class="t stk">${head(KIND)}<tbody>
${row(KIND, '<b>Says</b>', 'My segment may <b>not</b> talk to these', 'My segment may talk <b>only</b> to these')}
${row(KIND, '<b>Good for</b>', 'Most cases, says Microsoft', 'A segment that needs only a few others')}
${row(KIND, '<b>Take care</b>', 'The other side needs a policy too', 'Name your own segment too, or its people cannot reach each other')}
</tbody></table></div>
<div class="callout trap"><b>Two rules for every plan</b> A segment has only <b>one</b> policy. And a wall needs a policy on <b>both</b> sides, because Microsoft supports only two-way barriers.</div>
<div data-w="worked" data-d="example"></div>
<div data-w="ask" data-d="askPartner"></div>
<h3>What a barrier does not stop</h3>
<ul class="dense"><li><b>Email.</b> For that, Exchange has mail flow rules.</li>
<li><b>People in other companies</b> whom you reach by external access. Guests in your own tenant are covered.</li>
<li><b>Files,</b> until you switch barriers on for SharePoint and OneDrive.</li>
<li><b>Shared channels:</b> the barrier covers only the people of the company that owns the channel.</li></ul>` },
    { id: 'board', title: 'Build it', covers: [0], html: `
<p class="lede">A barrier is a chain of steps. If one is missing, nothing happens, and there is no error message.</p>
<div data-w="steps" data-d="path"></div>
<p><b>Your turn.</b> The figure has a team that is older than the barrier. Its <b>mode</b> decides who may be in it:</p>
<ul class="dense"><li><b>Open:</b> checks nobody.</li><li><b>Implicit:</b> all members must be allowed to talk to each other.</li><li><b>Owner Moderated:</b> each member must be allowed to talk to the owner.</li></ul>
<div data-w="barrierboard"></div>` },
    { id: 'old', title: 'Old chats, teams, and files', covers: [0], html: `
<p class="lede">A barrier also changes what exists already. So tell people before you apply it.</p>
<div class="scroll"><table class="t stk">${head(OLD)}<tbody>
${row(OLD, '<b>1:1 chat</b>', 'Can only be read')}
${row(OLD, '<b>Group chat</b>', 'The people who break the policy are removed, but still see the earlier messages')}
${row(OLD, '<b>Team</b>', 'The people who break the policy are removed. Not in a team with the mode Open')}
${row(OLD, '<b>Search</b>', 'The other side no longer appears')}
</tbody></table></div>
<div data-w="ask" data-d="askOld"></div>
<h3>Modes of a team</h3>
<div class="scroll"><table class="t stk">${head(MODE)}<tbody>
${row(MODE, '<b>Open</b>', 'Anybody', 'Teams made before barriers were on have it')}
${row(MODE, '<b>Implicit</b>', 'People who may talk to the members', 'The default of new teams')}
${row(MODE, '<b>Owner Moderated</b>', 'People who may talk to the owner', 'A manager leads a project across the wall')}
${row(MODE, '<b>Explicit</b> <span class="tag">preview</span>', 'People in the segments set for the team', 'Only a team with the mode Implicit can change to it')}
</tbody></table></div>
<div data-w="pscode" data-d="modes"></div>
<div class="callout trap"><b>Not a private channel</b> A private channel hides content from other members. It does not stop two people from talking to each other.</div>
<h3>Limits of the company</h3>
<div class="scroll"><table class="t stk">${head(ORG)}<tbody>
${row(ORG, '<b>Legacy</b>', '250', '1')}
${row(ORG, '<b>SingleSegment</b>', '5,000', '1')}
${row(ORG, '<b>MultiSegment</b>', '5,000', 'Up to 10')}
</tbody></table></div>
<details class="deep"><summary>More about modes, search, and meetings</summary><div><ul class="dense">
<li><code>Get-PolicyConfig</code> shows the mode of the company. <code>Set-PolicyConfig -InformationBarrierMode 'MultiSegment'</code> changes it, but only while there are no segments and policies.</li>
<li>In Legacy mode, first remove Exchange address book policies. There, an allow policy also hides people without a segment.</li>
<li>Only Microsoft 365 groups are supported. Distribution and security groups count as if they had no segment.</li>
<li>Outside Legacy mode, <code>Set-PolicyConfig</code> can let people <b>see</b> the other side in search again.</li>
<li>With barriers on, only members of the team can join a channel meeting. Nobody can join a meeting once its chat has 1,000 people.</li>
<li>The SharePoint switch takes about 1 hour and needs a SharePoint administrator.</li></ul></div></details>` },
    { id: 'shell', title: 'Do it with PowerShell', covers: [0], html: `
<p class="lede">Barriers are often built with a script, because every segment needs the same three things: a filter, a policy, and a start.</p>
<div data-w="pscode" data-d="filter"></div>
<ul class="dense"><li><b>Sign in</b> with <code>Connect-IPPSSession</code>.</li>
<li><b>Who may:</b> Compliance Administrator, IB Compliance Management, or Global Administrator.</li>
<li><b>Block or allow</b> cannot be changed later. Delete the policy and make a new one.</li></ul>
<div data-w="pwsh" data-d="shell"></div>
<div class="callout note"><b>Practice output</b> The console finishes at once. In a real company, 20,000 people take about four and a half hours: 30 minutes to start, then 5,000 an hour.</div>
<h3>It does not work. What now?</h3>
<ol><li><b>Is the policy Active?</b> <code>Get-InformationBarrierPolicy</code></li>
<li><b>Was it applied?</b> <code>Get-InformationBarrierPoliciesApplicationStatus</code></li>
<li><b>Failed?</b> Look for a person in two segments, or a segment with two policies.</li>
<li><b>Not started after 45 minutes?</b> Look in the audit log.</li></ol>
<div data-w="pscode" data-d="proof"></div>
<details class="deep"><summary>Remove a barrier, and licenses</summary><div><ul class="dense">
<li>To remove a policy: set it to Inactive, apply all policies again, then delete it.</li>
<li><code>Stop-InformationBarrierPoliciesApplication</code> stops a running job. It does not undo what is done.</li>
<li>Filters can also use <code>MemberOf</code>, <code>Company</code>, or <code>ExtensionAttribute1</code> to <code>15</code>.</li>
<li>Each person in a segment with a policy needs a license. Information barriers are one of the Purview features of Microsoft 365 E5.</li></ul></div></details>` },
    { id: 'said', title: 'Communication compliance: what people say', covers: [1], html: `
<p class="lede"><b>Communication compliance</b> looks for harmful messages and shows them to a reviewer. It blocks nobody by itself.</p>
<ol><li><b>Find:</b> the policy reads messages every hour. Text from Teams shows up after about 1 hour.</li>
<li><b>Review:</b> a person reads the match. Names are hidden behind a code at first.</li>
<li><b>Act:</b> tag it, warn the sender, escalate, or <b>Remove message in Teams</b>.</li></ol>
<div class="scroll"><table class="t stk">${head(CC)}<tbody>
${row(CC, '<b>Inappropriate text</b>', 'Threats, discrimination, harassment', '100%')}
${row(CC, '<b>Inappropriate content</b>', 'Hate, violence, sexual content, self-harm, found with AI', '100%')}
${row(CC, '<b>Inappropriate images</b>', 'Adult and racy images', '100%')}
${row(CC, '<b>Sensitive information</b>', 'Types such as card numbers', '10%')}
${row(CC, '<b>Regulatory compliance</b>', 'Stock manipulation, money laundering, gifts, complaints. Only messages in and out of the company', '10%')}
${row(CC, '<b>Conflict of interest</b>', 'Messages between two groups inside the company', '100%')}
${row(CC, '<b>Copilot interactions</b>', 'Risky prompts and answers', '100%')}
</tbody></table></div>
<div data-w="ask" data-d="askThreat"></div>
<h3>Messages that users report</h3>
<p>When someone selects <b>Report this message</b>, the reason decides where it goes:</p>
<ul><li><b>Inappropriate:</b> to communication compliance, into the built-in policy <b>User-reported messages</b>.</li>
<li><b>Security risk:</b> to Defender for Office 365.</li></ul>
<div class="callout note"><b>Your part as a Teams admin</b> The switch <b>Report inappropriate content</b> is in the <b>messaging policy</b> in the Teams admin center. It is on by default.</div>
<details class="deep"><summary>Set it up, and its limits</summary><div><ul class="dense">
<li><b>Path:</b> Purview portal, <b>Communication Compliance &gt; Policies &gt; Create policy</b>, a template, users, and reviewers.</li>
<li>A person as scope covers their chats. A team as scope covers its channels.</li>
<li>Attachments, text in images, and shared channels take 24 hours. Detection in Teams transcripts is in preview.</li>
<li>A policy holds 100 GB or 1 million messages, then it switches off. Mails warn at 80, 90, and 95 percent.</li>
<li>You cannot rename a policy, or make one with PowerShell.</li>
<li>The policy for reported messages can take up to 30 days to appear. You can change only its reviewers.</li>
<li>If the reporter joined the chat after the message was sent, the message cannot be removed.</li></ul></div></details>` },
    { id: 'did', title: 'Insider risk: what people do', covers: [1], html: `
<p class="lede"><b>Insider risk management</b> does not read opinions. It adds up actions, such as downloads and copies, and raises an alert when they look like a leak.</p>
<div class="callout trap"><b>First a trigger, then a score</b> Being in a policy changes nothing. The score starts only after a <b>triggering event</b>, such as a resignation date or a serious DLP alert.</div>
<div class="scroll"><table class="t stk">${head(IR)}<tbody>
${row(IR, '<b>Data theft by departing users</b>', 'HR connector (brings dates from the staff system), or account deleted from Entra ID')}
${row(IR, '<b>Data leaks</b>', 'DLP policy with high severity alerts, or an action that takes data out')}
${row(IR, '<b>Data leaks by priority users</b>', 'The same, plus a priority user group')}
${row(IR, '<b>Data leaks by risky users</b>', 'HR connector or communication compliance')}
${row(IR, '<b>Security policy violations</b>', 'Microsoft Defender for Endpoint')}
</tbody></table></div>
<div data-w="ask" data-d="askScore"></div>
<h3>Who may do what</h3>
<div class="scroll"><table class="t stk">${head(ROLE)}<tbody>
${row(ROLE, '<b>Make policies</b>', 'Communication Compliance Admins', 'Insider Risk Management Admins')}
${row(ROLE, '<b>First look at alerts</b>', 'Analysts', 'Analysts')}
${row(ROLE, '<b>Read content and act</b>', '<b>Investigators</b>. They can remove a Teams message', 'Investigators')}
${row(ROLE, '<b>Only look</b>', 'Viewers see reports', 'Auditors see the audit log')}
${row(ROLE, '<b>Everything</b>', 'Communication Compliance', 'Insider Risk Management')}
</tbody></table></div>
<div class="callout note"><b>Separate on purpose</b> The admin who makes a policy cannot read its alerts. That needs another role group, and new members wait up to 30 minutes.</div>
<details class="deep"><summary>Set it up, and how the tools connect</summary><div><ul class="dense">
<li><b>Before you start:</b> the Microsoft 365 audit log must be on. Reviewers of communication compliance need a mailbox in Exchange Online.</li>
<li><b>Order:</b> role groups, indicators in the settings, the HR connector or DLP policy, then <b>Policies &gt; Create policy</b>.</li>
<li><b>Limits:</b> 100 policies for each template. Its own audit log is always on and is kept for 180 days.</li>
<li><b>Adaptive Protection:</b> gives people a risk level, and DLP and Conditional Access can react to it.</li>
<li><b>From words to risk:</b> five or more risky messages in 24 hours can bring a person into an insider risk policy, within 48 hours.</li>
<li><b>Teams link</b> <span class="tag">preview</span>: each confirmed case gets its own team, with up to 100 analysts and investigators at first. Closing the case archives it.</li>
<li><b>License:</b> Microsoft 365 E5 has both. Office 365 E5 has communication compliance, and insider risk is not listed.</li></ul></div></details>` },
    { id: 'tool', title: 'Choose the tool', covers: [0, 1], html: `
<p class="lede">The exam gives you a story and four names that all sound right. Find the question behind the story.</p>
<div class="scroll"><table class="t stk">${head(TOOL)}<tbody>
${row(TOOL, '<b>Information barriers</b>', 'May these people talk?', 'Who', 'Prevents contact')}
${row(TOOL, '<b>DLP</b>', 'May this content go there?', 'Content of a message or file', 'Blocks at once')}
${row(TOOL, '<b>Communication compliance</b>', 'Does somebody say something harmful?', 'Text and images of messages', 'A person reviews')}
${row(TOOL, '<b>Insider risk management</b>', 'Does somebody act like a leaker?', 'Actions over time', 'Alert, then a case')}
${row(TOOL, '<b>Defender for Office 365</b>', 'Is this an attack?', 'Links, files, senders', 'The security team reviews')}
</tbody></table></div>
<div data-w="pick" data-d="desk"></div>
<h3>Smaller tools that look alike</h3>
<div class="scroll"><table class="t stk">${head(NEAR)}<tbody>
${row(NEAR, '<b>Only hide people in search</b>', 'Scoped directory search with address book policies')}
${row(NEAR, '<b>Stop one person from using chat</b>', 'Messaging policy')}
${row(NEAR, '<b>Stop talk with another company</b>', 'External access')}
</tbody></table></div>` },
  ],
  data,
  traps: [
    'An active barrier policy does nothing until all policies are applied.',
    'A wall between two segments needs two policies, one for each side.',
    'An allow policy must name its own segment too.',
    'Barriers do not stop email or chats with people in other companies.',
    'Teams from before the barrier have the mode Open, which checks nobody.',
    'Communication compliance finds and reviews. Only DLP blocks at once.',
    'An insider risk policy scores nobody before a triggering event.',
    'The admin who makes a compliance policy cannot read its alerts.',
  ],
  cards: [
    ['What is a segment in information barriers?', 'People who match a filter on an attribute, such as Department.'],
    ['How many barrier policies can a segment have?', 'One'],
    ['How many policies block two segments from each other?', 'Two, one for each side.'],
    ['Block policy or allow policy?', 'Block names who may not be reached. Allow names the only ones who may.'],
    ['Can you change a block policy into an allow policy?', 'No. Delete it and make a new one.'],
    ['Which cmdlet makes active barrier policies real?', 'Start-InformationBarrierPoliciesApplication'],
    ['How long does applying barriers take?', '30 minutes to start, then about 5,000 users per hour.'],
    ['What happens to an old 1:1 chat across a new barrier?', 'It becomes read-only.'],
    ['Which mode do teams from before the barrier have?', 'Open. Change it to Implicit.'],
    ['Which team mode lets a manager unite two blocked groups?', 'Owner Moderated. Members must be compatible with the owner.'],
    ['Which barrier mode allows a person in up to 10 segments?', 'MultiSegment'],
    ['What must be on before you make barriers?', 'Scoped directory search in Teams, and audit logging.'],
    ['Do barriers cover SharePoint and OneDrive?', 'Only after you switch them on there.'],
    ['Who may set up information barriers?', 'Compliance Administrator, IB Compliance Management, or Global Administrator.'],
    ['What does communication compliance do with a match?', 'It shows it to a reviewer. Nothing is blocked by itself.'],
    ['Which role group can remove a Teams message in communication compliance?', 'Communication Compliance Investigators'],
    ['Where do messages go that users report as inappropriate?', 'To communication compliance. Security risks go to Defender.'],
    ['Where is the switch Report inappropriate content?', 'In the messaging policy in the Teams admin center. On by default.'],
    ['What starts scoring in insider risk management?', 'A triggering event, such as a resignation date or a high severity DLP alert.'],
    ['What does Data theft by departing users need?', 'The HR connector, or an account deleted from Entra ID.'],
    ['What does Adaptive Protection do?', 'It gives people a risk level that DLP and Conditional Access can react to.'],
    ['Which of the two tools is not listed in Office 365 E5?', 'Insider risk management'],
  ],
  quiz: [
    { q: 'You create two barrier policies that block Sales and Research from each other. Both are Active. Two hours later, people from both sides still start new chats. What should you do?', o: ['Create the two segments again', 'Start the policy application', 'Change both policies to Allow', 'Turn off external access'], a: 1, why: 'Active only means ready. The policies take effect when the application runs. The segments are fine, and external access is about other companies.' },
    { q: 'A company wants to block the segments Legal and Trading from each other. What is the smallest number of policies?', o: ['One, assigned to either segment', 'Three, one of them for everybody else', 'Two, one assigned to each segment', 'Four, two for chats and two for calls'], a: 2, why: 'A policy speaks only for the segment it is assigned to, and only two-way barriers are supported. One policy covers chats and calls together.' },
    { q: 'You assign an allow policy to the segment Audit. After it is applied, two auditors cannot chat with each other. The policy is below. What is wrong?', x: 'AssignedSegment  Audit\nSegmentsAllowed  Legal\nState            Active', o: ['The segment Audit is not in the list', 'Legal has no allow policy for Audit', 'The state must be Inactive first', 'Both auditors are in the same team'], a: 0, why: 'An allow policy names the only segments its people may reach. Their own must be there as well. A policy for Legal would not help auditors among themselves.' },
    { q: 'Barriers separate two divisions. Six people, three from each side, must work in one new team. The wall must stay. The team leader may talk to both sides. What should you do?', o: ['Set the team to the mode Open', 'Make a private channel for the six', 'Set the two barrier policies to Inactive', 'Set the team to Owner Moderated'], a: 3, why: 'Owner Moderated compares members only with the owner. Open checks nobody at all, and a private channel does not change who may be in a team.' },
    { q: 'After barriers were applied, two blocked people are still members of a team that was made last year. What is the reason?', o: ['Private channels protect the members', 'The team still has the mode Open', 'Barriers cover only new members', 'The team has more than one owner'], a: 1, why: 'Teams from before the barrier are Open, and that mode checks nobody. Change it to Implicit, and existing members are checked too.' },
    { q: 'Barriers for 20,000 people must be in effect on Monday at 09:00. By when should you start the application?', o: ['At 08:30 on Monday', 'At 07:00 on Monday', 'At 04:30 on Monday', 'At 08:00 on Monday'], a: 2, why: 'It takes 30 minutes to start, then one hour for each 5,000 people. That is about four and a half hours.' },
    { q: 'Barriers keep Research and Sales apart in Teams. Sales can still open files that Research shares from OneDrive. What should you do?', o: ['Switch on barriers for SharePoint and OneDrive', 'Create a third policy for the files', 'Set all teams to Owner Moderated', 'Add the OneDrive sites to both segments'], a: 0, why: 'SharePoint and OneDrive are covered only after you switch barriers on there. The same segments and policies then count. Segments hold people, not sites.' },
    { q: 'Which two things should be in place before you create information barrier policies? (Choose two.)', o: ['A Teams Premium license for each user', 'Scoped directory search in Teams', 'An attribute that is filled in for users', 'A communication compliance policy'], a: [1, 2], why: 'Segments are filters on an attribute such as Department, and scoped directory search must be on. The other two have nothing to do with barriers.' },
    { q: 'HR wants to find bullying in Teams chats. Trained staff should read each case in context and remove messages if needed. What should you use?', o: ['Data loss prevention with a word list', 'Information barriers between the teams', 'Insider risk management with a DLP trigger', 'Communication compliance with investigators'], a: 3, why: 'It finds such text, and investigators can remove a message. DLP blocks patterns by itself and has no review in context.' },
    { q: 'A compliance analyst can open an alert about a Teams message, but there is no option to remove the message. What should you do?', o: ['Give the analyst the role Teams Administrator', 'Make the analyst an owner of the team', 'Add the analyst to the Investigators group', 'Add the analyst to the Admins role group'], a: 2, why: 'Only Communication Compliance Investigators can remove a message there. The Admins group makes policies and cannot even read alerts.' },
    { q: 'A company wants to notice when employees who have resigned download unusually many files. Which solution fits?', o: ['Insider risk management, departing users', 'Communication compliance, sensitive information', 'Data loss prevention for Teams messages', 'A retention policy for OneDrive accounts'], a: 0, why: 'It is about actions of a person who leaves. Communication compliance and DLP look at content, and retention only keeps the files.' },
    { q: 'An insider risk policy for departing users has given no alerts for a month, although several people resigned. What should you check first?', o: ['The thresholds of the alerts', 'The connector that brings HR dates', 'The size of the priority user group', 'The messaging policy of the leavers'], a: 1, why: 'Without the resignation date there is no trigger, and nobody is scored. Lower thresholds do not help when scoring never starts.' },
    { q: 'A user reports a Teams message as inappropriate. Where should you look for the report?', o: ['In the reports of Defender for Office 365', 'In insider risk management, under cases', 'In the Teams admin center, under alerts', 'In communication compliance, in the built-in policy'], a: 3, why: 'Inappropriate content goes to the policy User-reported messages. Only reports of a security risk go to Defender.' },
    { q: 'Messages with patient numbers must be stopped before other people can go on reading them, without waiting for a reviewer. What should you use?', o: ['Communication compliance', 'Insider risk management', 'Data loss prevention', 'Information barriers'], a: 2, why: 'DLP removes a matching message within seconds. Communication compliance finds it too, but a person has to act.' },
    { q: 'You created a communication compliance policy yourself. It reports matches, but you cannot open the alerts. Why?', o: ['The policy needs 30 days before alerts appear', 'You are only in the Admins role group', 'Names are hidden, so alerts stay closed', 'Alerts open only in the Teams admin center'], a: 1, why: 'Making policies and reading alerts are separate on purpose. Analysts and Investigators read them. Hidden names do not close an alert.' },
  ],
};

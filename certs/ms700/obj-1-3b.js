// Lesson 1.3b: update policies, policy packages, and how policies are assigned.
// The people, groups and policies are those of the practice company in tenant.js, which the console runs on.
import { policywins } from './fig-1-3b.js';
const row = (l, ...c) => `<tr>${c.map((x, i) => `<td${i ? ` data-l="${l[i]}"` : ''}>${x}</td>`).join('')}</tr>`;
const head = l => `<thead><tr>${l.map(x => `<th>${x}</th>`).join('')}</tr></thead>`;
const WAY = ['', 'Best for', 'Follows people when they move', 'Where'], OPT = ['Show Teams preview features', 'In PowerShell', 'Who gets previews', 'Can the user switch it off?'], ALIKE = ['', 'Teams update policy', 'Office update channel', 'Microsoft 365 release preferences'], PK = ['', 'Policy package', 'Single policy', 'Global policy'];

const data = {
  start: {
    problem: 'You give the group Retail Managers a new meeting policy. It works for everybody except Ana. Her settings are right in no list you look at. <b>Which policy does she really have, and why?</b>',
    idea: 'For each type of policy, a person has exactly <b>one</b>. Teams looks for it in a fixed order and stops at the first one it finds.',
    points: ['<b>Direct:</b> assigned to the person', '<b>Group:</b> assigned to a group the person is in, lowest rank first', '<b>Global:</b> the org-wide default, if nothing else is found'],
    know: ['Predict which policy a person gets, and prove it with one command', 'Choose between a user, a group, a batch, and a package', 'Repair a policy that does not arrive', 'Decide who sees preview features, and say what an update policy cannot do'],
  },
  example: {
    title: 'The messaging policy that does not work', q: 'Kira, a support agent, must not delete messages. The group Support got the policy Keep Messages. She can still delete. This case is made up.',
    rows: [
      ['Keep Messages is assigned to Support, with rank 1.', ['Wait longer, or make the rank better?', 'Rank 1 is already the best', 'So something above all groups may win'], 'Look at Kira, not at the policy.'],
      ['Her page under <b>Users &gt; Manage users</b> shows another messaging policy, assigned directly.', 'Direct beats every group. The policy is one she got when she started, two years ago.', 'Ask whether anybody still needs that exception.'],
      ['Nobody does.', ['Assign Keep Messages to her directly?', 'It would work today', 'But she would stay cut off from her group for good'], '<b>Remove</b> the direct assignment. Her group then decides.'],
    ],
    script: '# what does she have, and from where?\n(Get-CsUserPolicyAssignment -Identity kira.patel@contoso.com -PolicyType TeamsMessagingPolicy).PolicySource\n\n# take the direct assignment away\nGrant-CsTeamsMessagingPolicy -Identity kira.patel@contoso.com -PolicyName $null',
    end: 'start at the person, read the sources from the top, and remove what should not be there. Adding one more layer hides the problem.',
  },
  askMerge: {
    q: 'Global blocks recording. Your custom policy only changes the lobby, and leaves recording at its default, which is on. Hugo gets the custom policy. Can he record?',
    o: [
      ['No, because Global applies to everybody', false, 'Global is the last place Teams looks. Did it get that far for Hugo?'],
      ['Yes, because only his one policy counts', true, 'The custom policy is a full set of settings, and recording is on in it. Nothing is taken from Global. So check every setting when you make a custom policy.'],
      ['No, because the stricter setting wins', false, 'That would need Teams to compare two policies. How many policies of one type does a person have?'],
      ['Only in meetings that somebody else plans', false, 'That is about whose policy counts in a meeting. Here we ask which policy is Hugo\'s.'],
    ],
  },
  askBatch: {
    q: 'Last year, 4,000 people got a calling policy in a batch. Now you assign another one to their department groups, with rank 1. Nothing changes. Why?',
    o: [
      ['The groups are too large', false, 'Groups work well up to 50,000 people. What kind of assignment does a batch leave behind?'],
      ['A group needs up to 24 hours', false, 'Changes can take time, but these will still be waiting tomorrow. Which source stands above the group?'],
      ['A rank only works for meeting policies', false, 'Ranks exist for each policy type, and each type counts for itself. Look at how the 4,000 got theirs.'],
      ['A batch makes direct assignments', true, 'It is only a fast way to assign to users one by one. Remove them first, with <b>Unassign policies in bulk</b>. Then the groups decide.'],
    ],
  },
  askDelay: {
    q: 'The security team wants every Teams update held back for 60 days, to test it first. What do you tell them?',
    o: [
      ['Assign an update policy with the option Off', false, 'Off hides preview features. Does it stop the finished features from arriving?'],
      ['Teams updates itself, and no Teams policy holds it back', true, 'An update policy is only about previews. And an app more than 3 months old is blocked, so holding back updates would lock people out.'],
      ['Move them to a slower Office update channel', false, 'That decides which build of Word or Excel they get. Which product did they ask about?'],
      ['Let only the test group install Teams', false, 'Then nobody else can work. What would a test group need instead?'],
    ],
  },
  recall: { id: '13b', items: [
    ['In which order does Teams look for a person\'s policy?', ['It stops at the first one it finds:', 'A direct assignment', 'A group assignment, with the lowest rank first', 'The Global policy']],
    ['Why can a policy for a group fail for one member?', 'The person has a direct assignment, or is in another group with a better rank. Or they are only in a group inside the group.'],
    ['Why is a batch not the same as a group assignment?', 'A batch assigns directly to each person, once. People who join later get nothing, and later group assignments cannot win.'],
    ['What does a policy package really do?', 'It hands out several ordinary policies at once. To a user they count as direct, to a group as group assignments.'],
    ['Why can an update policy not delay an update?', 'It only decides who sees preview features. Finished updates arrive by themselves, and old versions are blocked after three months.'],
  ] },
  source: { title: 'Ask Teams where a policy comes from', q: 'Get-CsUserPolicyAssignment -Identity ana.lima@contoso.com -PolicyType TeamsMeetingPolicy |\n  Select-Object -ExpandProperty PolicySource', out: true },
  ways: {
    title: 'Which way to assign?', items: [
      { q: 'All nurses need a stricter messaging policy. New nurses join every month.', o: ['A batch, once a month', 'Their group', 'One by one'], a: 1, why: 'A new member gets the policy by joining the group. Nobody has to remember it.' },
      { q: 'Tonight, 3,000 people who share no group need the same calling policy, once.', o: ['A batch', 'A new custom package', 'The Global policy'], a: 0, why: 'A batch takes up to 5,000 people. Global would reach everybody else too.' },
      { q: 'Shop staff need messaging, meeting, calling, and app settings made for their job.', o: ['Four batches', 'A new Global policy', 'A policy package'], a: 2, why: 'One package carries several types. Assign it to their group and it also reaches new staff.' },
      { q: 'One director needs Executive Meetings until the end of the month.', o: ['A new group, rank 1', 'A direct assignment', 'A policy package'], a: 1, why: 'One person for a short time. Write down when to remove it.' },
      { q: 'Everybody in the company should lose Giphy, except people with a custom policy.', o: ['The Global policy', 'A batch for everyone', 'A group with everyone'], a: 0, why: 'Global reaches exactly those who have no other policy of that type.' },
    ],
  },
  update: {
    title: 'Teams update policy', fields: [
      { k: 'who', t: 'Assign the policy to', o: [['all', 'Everybody (Global)'], ['test', 'Group: Feature Testers'], ['one', 'One person']] },
      { k: 'opt', t: 'Show Teams preview features', o: [['follow', 'On for users in Current Channel (Preview)'], ['opt', 'Users can opt in'], ['on', 'On for everyone'], ['off', 'Off']] },
    ],
    tasks: [
      { id: '13b-test', t: 'Testers', q: 'Your testers should decide <b>for themselves</b> when to switch previews on. Nobody else may be offered it.', want: { who: 'test', opt: 'opt' }, why: { who: 'This would offer previews to the wrong people. Who tests?', opt: 'With this option the testers have no switch of their own.' }, note: 'They find the switch under Settings &gt; About Teams &gt; Early access.' },
      { id: '13b-train', t: 'Trainer', q: 'Ines records the training videos. She must <b>always</b> see features before the others do.', want: { who: 'one', opt: 'on' }, why: { who: 'Only Ines needs it.', opt: 'Would she always see them, whatever she or her Office channel does?' }, note: 'In PowerShell this option is called <b>Forced</b>, not Enabled.' },
      { id: '13b-calm', t: 'No previews', q: 'Omar\'s Office apps are on Current Channel (Preview), so he sees unfinished Teams features. <b>He wants them gone.</b>', start: { opt: 'follow' }, want: { who: 'one', opt: 'off' }, why: { who: 'Only Omar asked for it.', opt: 'With this option, would he be sure to see no previews?' }, note: 'He cannot switch them off himself. The default option follows his Office channel, and only Off stops it.' },
    ],
    end: 'The page is <b>Teams &gt; Teams Update policies</b> in the Teams admin center.',
  },
  shell: {
    title: 'Try it: assign and repair with PowerShell', tasks: [
      { id: '13b-new', t: 'Make one', q: 'Make an update policy named <b>Preview Testers</b> that lets people opt in to preview features.', s: 'New-CsTeamsUpdateManagementPolicy ', a: 'New-CsTeamsUpdateManagementPolicy -Identity "Preview Testers" -AllowPublicPreview Enabled', hint: '<code>-Identity</code> is the name. <code>-AllowPublicPreview</code> takes the option, and "may opt in" is called <b>Enabled</b>.', note: 'The policy exists now, but it does nothing until somebody has it.' },
      { id: '13b-group', t: 'To a group', q: 'Give <b>Preview Testers</b> to the group Feature Testers. Its identifier is already in <code>$group</code>.', setup: 'New-CsTeamsUpdateManagementPolicy -Identity "Preview Testers" -AllowPublicPreview Enabled', s: '$group = (Get-MgGroup -Filter "displayName eq \'Feature Testers\'").Id\n', a: '$group = (Get-MgGroup -Filter "displayName eq \'Feature Testers\'").Id\nGrant-CsTeamsUpdateManagementPolicy -Group $group -PolicyName "Preview Testers" -Rank 1', hint: 'New makes, <b>Grant</b> assigns. Use <code>-Group</code>, <code>-PolicyName</code> and <code>-Rank</code>.', note: 'Ranks count for each policy type, so rank 1 here does not touch the meeting policies.' },
      { id: '13b-why', t: 'Why Ana?', q: 'Ana Lima gets a meeting policy for shop staff. <b>Show where it comes from:</b> every source, in order.', s: 'Get-CsUserPolicyAssignment -Identity ana.lima@contoso.com', a: 'Get-CsUserPolicyAssignment -Identity ana.lima@contoso.com -PolicyType TeamsMeetingPolicy | Select-Object -ExpandProperty PolicySource', hint: 'Pipe the result to <code>Select-Object -ExpandProperty PolicySource</code>.', note: 'Two groups, and All Retail comes first. The reference is the identifier of the group.' },
      { id: '13b-rank', t: 'Repair it', q: 'Store managers must get <b>Manager Meetings</b>. Give it rank 1 for the group Retail Managers.', s: '$group = (Get-MgGroup -Filter "displayName eq \'Retail Managers\'").Id\n', a: '$group = (Get-MgGroup -Filter "displayName eq \'Retail Managers\'").Id\nGrant-CsTeamsMeetingPolicy -Group $group -PolicyName "Manager Meetings" -Rank 1', hint: 'The same command as before, for <code>TeamsMeetingPolicy</code>.', note: 'The other group moved down to rank 2 by itself. <code>Get-CsGroupPolicyAssignment</code> shows it.' },
      { id: '13b-batch', t: 'In a batch', q: 'Three people are listed in <code>staff.csv</code>. Give them the messaging policy <b>Keep Messages</b> in one batch.', s: '$people = (Import-Csv staff.csv).UserPrincipalName\n', a: '$people = (Import-Csv staff.csv).UserPrincipalName\nNew-CsBatchPolicyAssignmentOperation -PolicyType TeamsMessagingPolicy -PolicyName "Keep Messages" -Identity $people -OperationName "Shop staff"', hint: '<code>New-CsBatchPolicyAssignmentOperation</code> wants <code>-PolicyType</code>, <code>-PolicyName</code> and <code>-Identity</code>.', note: 'You get back the number of the operation. <code>Get-CsBatchPolicyAssignmentOperation</code> shows how far it is.' },
      { id: '13b-clean', t: 'Clean up', q: 'Ana also has a <b>direct</b> meeting policy, left over from last year. Remove it, so that her groups decide again.', setup: 'Grant-CsTeamsMeetingPolicy -Identity ana.lima@contoso.com -PolicyName "Executive Meetings"', s: 'Grant-CsTeamsMeetingPolicy -Identity ana.lima@contoso.com ', a: 'Grant-CsTeamsMeetingPolicy -Identity ana.lima@contoso.com -PolicyName $null', hint: 'There is no command to take a policy away. Assign <b>nothing</b>: <code>$null</code>.', note: 'Global is not the answer here. Nothing direct means: look at the groups next.' },
    ],
  },
};

export default {
  id: '1-3b', minutes: 45, widgets: { policywins },
  summary: 'Know which policy a person gets and why, assign policies so that they stay right, and decide who sees Teams features early.',
  sections: [
    { id: 'wins', title: 'Which policy wins', covers: [2], html: `
<p class="lede">A policy is a set of switches for one part of Teams, such as meetings or messages. The same question comes up every week: whose switches count?</p>
<div data-w="pscode" data-d="source"></div>
<p>Read it from the top. The first line wins, and the others wait behind it.</p>
<div data-w="worked" data-d="example"></div>
<p><b>Your turn.</b> Four small repairs. Before you change anything, say which source wins now.</p>
<div data-w="policywins"></div>
<div data-w="ask" data-d="askMerge"></div>` },
    { id: 'groups', title: 'Rules for groups and ranks', covers: [2], html: `
<p class="lede">A group assignment is the one that keeps itself right. In return, it has rules of its own.</p>
<ul><li><b>Rank 1 is the strongest.</b> The lower number wins, for each policy type separately.</li>
<li><b>No rank</b> means last place.</li>
<li><b>Ranks close up.</b> Remove rank 2 of 4, and the old 3 and 4 become 2 and 3.</li>
<li><b>Only direct members count.</b> A group inside a group gives its members nothing.</li>
<li><b>Any kind of group</b> works: Microsoft 365, security, or distribution list. Hidden membership does not.</li>
<li><b>Size:</b> up to 50,000 people is recommended. Larger groups work, but slowly.</li>
<li><b>Number:</b> up to 64 groups for each policy type.</li></ul>
<div class="callout trap"><b>Not to a group</b> App permission, upgrade, dial-out, and template policies cannot be assigned to a group. Only to users, or as Global.</div>
<h3>Where you do it</h3>
<ul class="dense"><li><b>A group:</b> open the policy page, such as <b>Meetings &gt; Meeting policies</b>, then <b>Group policy assignment &gt; Add</b>.</li>
<li><b>One person:</b> <b>Users &gt; Manage users</b>, the user, <b>Policies &gt; Edit</b>.</li>
<li><b>Who may:</b> Teams Administrator. For meeting and voice policies, also Teams Communications Administrator.</li></ul>
<details class="deep"><summary>Changing a rank, and the newer policy page</summary><div><ul class="dense">
<li>In the admin center you cannot edit a rank. Remove the assignment and add it again.</li>
<li>The newer page <b>Settings &amp; policies</b> has two tabs: <b>Org-wide default settings</b>, and <b>Custom policies for users &amp; groups</b>.</li></ul></div></details>` },
    { id: 'ways', title: 'Four ways to assign', covers: [2], html: `
<p class="lede">Ask one thing first: will this still be right when somebody changes jobs?</p>
<div class="scroll"><table class="t stk">${head(WAY)}<tbody>
${row(WAY, '<b>One user</b>', 'A few exceptions', 'No', 'Admin center or PowerShell')}
${row(WAY, '<b>Group</b>', 'A role or department', '<b>Yes</b>', 'Admin center or PowerShell')}
${row(WAY, '<b>Batch</b>', 'Hundreds or thousands, one time. Up to 5,000 in a batch', 'No, each one is a direct assignment', 'Tick several users in the admin center, or PowerShell')}
${row(WAY, '<b>Package</b>', 'Many policy types for one role', 'Only if a group gets it', 'Admin center or PowerShell')}
</tbody></table></div>
<div data-w="ask" data-d="askBatch"></div>
<h3>Undo many direct assignments</h3>
<ol><li>Open <b>Users &gt; Manage users &gt; Actions &gt; Unassign policies in bulk</b>.</li>
<li>Choose the type and the policy, then <b>Load data</b>. It shows how many people have it.</li>
<li>Select <b>Unassign</b>. It removes that policy from <b>all</b> its direct users.</li>
<li>Follow it under <b>Dashboard &gt; Activity log</b>, which goes back 30 days.</li></ol>
<div data-w="pick" data-d="ways"></div>
<details class="deep"><summary>Batches: what to know</summary><div><ul class="dense">
<li>Name people by object ID or SIP address. A sign-in name that differs from the SIP address fails.</li>
<li>States in the Activity log: Not started, In progress, Rolling out to users, Completed, Completed with errors.</li></ul></div></details>` },
    { id: 'packages', title: 'Policy packages', covers: [1], html: `
<p class="lede">A policy package is a named box with one policy of several types, made for a job. You assign the box, and Teams hands out what is inside.</p>
<ul><li><b>Inside:</b> for example messaging, meeting, app setup, calling, call park, caller ID, update, and events policies.</li>
<li><b>Built-in boxes:</b> education (teachers and students), frontline worker and manager, healthcare, public safety officer, small and medium business.</li>
<li><b>Names match:</b> the policies of Education (Teacher) are called <code>Education_Teacher</code>.</li></ul>
<div class="scroll"><table class="t stk">${head(PK)}<tbody>
${row(PK, '<b>Changes</b>', 'Many types at once', 'One type', 'One type, for all without another')}
${row(PK, '<b>Best for</b>', 'A clear job role', 'One exception', 'The baseline')}
${row(PK, '<b>Counts as</b>', 'Direct for a user, group for a group', 'The same', 'Last in line')}
</tbody></table></div>
<p>So a package is not a new level. It only makes ordinary assignments, and that explains the rest:</p>
<ul><li><b>Edit a policy in the box,</b> and it changes for everyone who has the package.</li>
<li><b>Give somebody a single policy afterwards,</b> and the newer direct assignment wins. The package does not come back by itself.</li>
<li><b>Delete a policy of the box,</b> and assigning the package again makes it new, with the original settings.</li>
<li><b>One person still has an old policy</b> after the group got the package? Look for a direct assignment.</li></ul>
<div class="callout trap"><b>Teams Premium</b> The built-in packages cost nothing extra. A <b>custom</b> package needs Teams Premium for each person who gets one.</div>
<h3>Where you do it</h3>
<ul class="dense"><li><b>Look inside or change:</b> <b>Policy packages</b>, the package, then a policy.</li>
<li><b>Several users:</b> tick the package, then <b>Manage users</b>. One user: their page, <b>Policies &gt; Policy package</b>.</li>
<li><b>A group:</b> <b>Policy packages &gt; Group package assignment &gt; Add</b>, with a rank for each policy type.</li>
<li><b>Another package for a group:</b> remove the first assignment, then add the new one.</li></ul>
<details class="deep"><summary>Schools, old entries, and PowerShell</summary><div><ul class="dense">
<li>Schools: put the strict settings for students in the <b>Global</b> policy, and give staff a package. A forgotten student is then still protected.</li>
<li>The list still names a live events policy. Live events retired on June 30, 2026.</li>
<li>Custom packages are not available in the US government clouds GCC High and DoD.</li>
<li>To a group: <code>Grant-CsGroupPolicyPackageAssignment</code> with <code>-PolicyRankings "TeamsMeetingPolicy, 1"</code>. In a batch: <code>New-CsBatchPolicyPackageAssignmentOperation</code>.</li></ul></div></details>` },
    { id: 'update', title: 'Update policies', covers: [0], html: `
<p class="lede">The name misleads. A Teams update policy decides who sees <b>preview features</b>. It does not steer updates.</p>
<div class="scroll"><table class="t stk">${head(OPT)}<tbody>
${row(OPT, '<b>On for users in Current Channel (Preview)</b>, the default', '<code>FollowOfficePreview</code>', 'People whose Office apps are on that channel', 'No')}
${row(OPT, '<b>Users can opt in</b>', '<code>Enabled</code>', 'Whoever switches it on', 'Yes')}
${row(OPT, '<b>On for everyone</b>', '<code>Forced</code>', 'Everyone with this policy', 'No')}
${row(OPT, '<b>Off</b>', '<code>Disabled</code>', 'Nobody', 'Nothing to switch')}
</tbody></table></div>
<div class="callout trap"><b>Enabled is not on</b> In PowerShell, <code>Enabled</code> only means that people <b>may</b> opt in. The one that switches it on is <code>Forced</code>.</div>
<div data-w="form" data-d="update"></div>
<h3>What happens without any policy</h3>
<p>Teams updates itself, usually twice a month, and in stages. An old app gets reminders and then stops:</p>
<ul><li><b>1 to 3 months old:</b> the user sees alerts.</li>
<li><b>More than 3 months old:</b> a page blocks the app. The user can update, contact IT, or use Teams on the web.</li></ul>
<div data-w="ask" data-d="askDelay"></div>
<div class="scroll"><table class="t stk">${head(ALIKE)}<tbody>
${row(ALIKE, '<b>Controls</b>', 'Preview features in Teams', 'Which build of the Office apps', 'When people get finished new features')}
${row(ALIKE, '<b>Can it delay?</b>', 'No', 'Office apps, not Teams', 'Yes, but only marked major features, for about 30 days')}
${row(ALIKE, '<b>Set in</b>', 'Teams admin center', 'Microsoft 365 Apps admin tools', 'Microsoft 365 admin center')}
</tbody></table></div>
<div class="callout note"><b>Targeted release is ending</b> It gave chosen people new features early. Microsoft retires it in January 2027. What stays is <b>Standard release</b>, and <b>Deferred release</b> for the 30-day delay.</div>
<details class="deep"><summary>Web, rooms, and government</summary><div><ul class="dense">
<li>Teams on the web: the default option acts as <b>Off</b>.</li>
<li>Teams Rooms on Windows: off, until you set <code>EnablePublicPreview</code> to True in the settings file. Try it on 5 to 10 rooms.</li>
<li>Public preview does not exist in the US government cloud GCC.</li>
<li>Windows gets Teams as an MSIX package. On a Mac, Microsoft AutoUpdate does the work.</li></ul></div></details>` },
    { id: 'shell', title: 'Do it with PowerShell', covers: [0, 2], html: `
<p class="lede">Every policy type uses the same five verbs. Learn them once, and you can read any command on the exam.</p>
<ul class="dense"><li><b>Get</b> reads. <b>New</b> makes a policy. <b>Set</b> changes its settings.</li>
<li><b>Grant</b> assigns it to a user, a group, or everyone.</li>
<li><b>Remove</b> deletes a custom policy. On Global, it puts back Microsoft's default settings.</li></ul>
<div data-w="pwsh" data-d="shell"></div>
<div class="callout note"><b>Practice output</b> The console knows the commands of this lesson. The real module has more settings, and changes there can take up to 24 hours.</div>` },
  ],
  data,
  traps: [
    'A direct assignment beats every group, whatever the rank.',
    'Rank 1 is the strongest. The bigger number does not win.',
    'Policies are never mixed. One whole policy counts for each type.',
    'A batch makes direct assignments, so later group assignments cannot win.',
    'Members of a group inside a group get nothing.',
    'Changing Global does nothing for people who have a custom policy.',
    'An update policy cannot delay Teams updates. Enabled means may opt in, and Forced means on.',
    'Only custom policy packages need Teams Premium.',
  ],
  cards: [
    ['In which order does Teams choose a policy?', 'Direct assignment, then group by lowest rank, then Global.'],
    ['Which rank is the strongest?', 'Rank 1. The lowest number wins.'],
    ['What happens to a group assignment without a rank?', 'It gets the last place.'],
    ['Are two policies of the same type combined?', 'No. One whole policy counts, the others are ignored.'],
    ['Do members of a nested group get the policy?', 'No. Only direct members of the group.'],
    ['Up to how many people is a group recommended for policy assignment?', '50,000'],
    ['How many people fit in one batch?', '5,000'],
    ['How does a batch assignment count?', 'As a direct assignment to each person.'],
    ['How do you remove a direct policy in PowerShell?', 'Grant the policy type with -PolicyName $null.'],
    ['Which command shows where a policy comes from?', 'Get-CsUserPolicyAssignment, with its property PolicySource.'],
    ['Which policies cannot be assigned to a group?', 'App permission, upgrade, dial-out, and template policies.'],
    ['Where do you remove a policy from all its direct users?', 'Users, Manage users, Actions, Unassign policies in bulk.'],
    ['Where do you follow a large assignment?', 'Dashboard, Activity log. It covers the last 30 days.'],
    ['What is a policy package?', 'A named set of policies of several types for one job role.'],
    ['Who needs Teams Premium for policy packages?', 'Each person who gets a custom package. Built-in ones need nothing extra.'],
    ['What does a Teams update policy control?', 'Who sees preview features. Not when updates arrive.'],
    ['What is the default of Show Teams preview features?', 'On for users whose Office apps are on Current Channel (Preview).'],
    ['AllowPublicPreview: Enabled or Forced?', 'Enabled lets people opt in. Forced switches previews on.'],
    ['What happens to a Teams app that is more than 3 months old?', 'It is blocked until it is updated. Teams on the web still works.'],
    ['What does Remove do to a Global policy?', 'It resets it to Microsoft\'s default settings.'],
  ],
  quiz: [
    { q: 'Omar is a member of two groups. The group Employees has the meeting policy Basic with rank 1. The group Managers has the policy Extended with rank 2. He has no direct policy. Which policy does he get?', o: ['Extended, because rank 2 is higher', 'Basic, because rank 1 is stronger', 'Global, because the two conflict', 'A mix with the stricter settings'], a: 1, why: 'The lowest rank number wins. Policies of two groups are never mixed, and a conflict does not lead back to Global.' },
    { q: 'You assign a calling policy to the group Sales with rank 1. One seller still has the old policy a day later. All others are fine. What is the most likely cause?', o: ['The seller has a direct calling policy', 'The group has more than 5,000 members', 'The Global policy has the wrong settings', 'The policy was not published to clients'], a: 0, why: 'Direct beats group. A problem with the group, the size, or Global would not hit just one member.' },
    { q: 'A company assigned a messaging policy to 4,200 users in a batch. From now on, the policy should follow the department groups. What should you do first?', o: ['Give the department groups rank 1', 'Delete the Global messaging policy', 'Remove the direct assignments in bulk', 'Run the batch again with the new policy'], a: 2, why: 'The batch left 4,200 direct assignments, and no rank beats those. A second batch would only replace them with new direct ones.' },
    { q: 'You assign a policy to the security group All Stores. Its members are 40 other groups, one for each store. No employee gets the policy. What should you do?', o: ['Wait until the policy has rolled out', 'Set a better rank for All Stores', 'Convert it to a Microsoft 365 group', 'Assign the policy to the store groups'], a: 3, why: 'Only direct members count, and All Stores has no people in it. Neither time nor a rank changes that. A Microsoft 365 group cannot hold other groups at all.' },
    { q: 'You need to see whether a user\'s meeting policy comes from a group or from a direct assignment. Which command do you use?', o: ['Get-CsTeamsMeetingPolicy', 'Get-CsUserPolicyAssignment', 'Get-CsGroupPolicyAssignment', 'Get-CsOnlineUser'], a: 1, why: 'It lists the sources in PolicySource. Get-CsOnlineUser shows direct assignments only, and the group command does not look at one user.' },
    { q: 'A user has the direct meeting policy Trial. You want the user\'s groups to decide again. Which command do you run?', o: ['Remove-CsTeamsMeetingPolicy -Identity Trial', 'Set-CsTeamsMeetingPolicy -Identity Global', 'Grant-CsTeamsMeetingPolicy with -PolicyName $null', 'Grant-CsTeamsMeetingPolicy with -Rank 1'], a: 2, why: 'Assigning nothing removes the direct assignment. Remove tries to delete the policy itself, which fails while someone has it.' },
    { q: 'Twelve testers should be able to switch on Teams preview features when they want. Other users must not be offered this. What should you configure?', o: ['The Global update policy set to Users can opt in', 'A custom update policy set to On for everyone', 'The Office update channel of the twelve testers', 'A custom update policy set to Users can opt in'], a: 3, why: 'The testers choose for themselves, and only they have the policy. Changing Global would offer it to the whole company.' },
    { q: 'Which value of AllowPublicPreview shows preview features to every user who has the policy, without a choice?', o: ['Forced', 'Enabled', 'FollowOfficePreview', 'Default'], a: 0, why: 'Forced means on for everyone. Enabled sounds right, but it only lets people opt in.' },
    { q: 'A company blocks all software updates on its Windows laptops, and Teams has not been updated for four months. What do the users see?', o: ['An alert that they can close for another month', 'A page that blocks Teams until it is updated', 'Teams without any of the preview features', 'Nothing, because an update policy covers them'], a: 1, why: 'Between one and three months there are alerts. After three months the app is blocked. Teams on the web still works.' },
    { q: 'An administrator wants to build a policy package named after the company, with their own choice of policies, for 200 store employees. What is needed?', o: ['Microsoft 365 E5 for the administrator', 'A Teams Rooms Pro license for each store', 'Teams Premium for each of the 200 people', 'Nothing beyond the normal Teams license'], a: 2, why: 'Custom packages need Teams Premium for each person who gets one. The built-in packages need nothing extra.' },
    { q: 'You assign the package Frontline worker to a user. A week later, a colleague gives the user a different messaging policy directly. Which messaging policy applies?', o: ['The one from the colleague', 'The one from the package', 'The one from the Global policy', 'The stricter of the two policies'], a: 0, why: 'For a user, a package only makes direct assignments. The newer one replaces the older one, and the package does not enforce itself again.' },
    { q: 'You change the Global messaging policy so that nobody can delete sent messages. Users in Marketing can still delete theirs. Why?', o: ['Global only applies to new users', 'Marketing uses Teams on the web', 'Marketing has its own messaging policy', 'Global needs a rank before it applies'], a: 2, why: 'Global only reaches people without another policy of that type. It has no rank and it is not limited to new users.' },
    { q: 'Which two policies can you assign to a group in the Teams admin center? (Choose two.)', o: ['Meeting policy', 'App permission policy', 'Dial-out policy', 'Messaging policy', 'Upgrade policy'], a: [0, 3], why: 'Meeting and messaging policies support groups. App permission, dial-out, and upgrade policies can only go to users or stay Global.' },
    { q: 'Read the output. Which meeting policy does the user have now, and what happens if you remove the first line?', x: 'AssignmentType PolicyName Reference\n-------------- ---------- ---------\nDirect         Executive\nGroup          Managers   3cd4d602...\nGroup          Employees  897fc00b...', o: ['Employees now, then Managers', 'Executive now, then Managers', 'Executive now, then Global', 'Managers now, then Employees'], a: 1, why: 'The list is in order, and the first line wins. Without the direct policy, the group with the best rank is next. Global comes only when nothing is left.' },
  ],
};

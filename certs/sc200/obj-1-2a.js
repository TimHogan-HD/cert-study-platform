// Lesson 1.2a: roles for Microsoft Sentinel.
// Loaded on demand, because tools/check.js reads this file outside a browser.
const rolefit = (el, d) => import('./fig-1-2a.js').then(m => m.rolefit(el, d));
const C = { azure: '#3451d1', entra: '#0e9f8e', def: '#8e4ec6', off: '#5b6475', bad: '#c8333b', ok: '#1a7f4b', order: '#d4890b' };

const data = {
  chain: {
    title: 'What one role assignment says', rows: [
      ['Who', 'A person, a group, or a service', 'Use groups. When someone changes jobs, you change the group, not ten assignments.', C.azure],
      ['What', 'A role: a list of allowed actions', 'For example, Microsoft Sentinel Responder may read data and manage incidents.', C.def],
      ['Where', 'The scope: the place where it counts', 'Usually the <b>resource group</b> that holds the workspace. A resource group is a folder for things in Azure.', C.entra],
      ['Result', 'Everything adds up', 'A person with several roles can do all that any of them allows. A small role never takes away what a big one gives.', C.order],
    ],
  },
  systems: {
    title: 'Three places that hand out access', layout: 'chips',
    cmp: { cols: ['Controls', 'Where you set it', 'Typical role'], rows: [
      ['The workspace, incidents, rules, workbooks, playbooks', 'Azure portal, on the resource group', 'Microsoft Sentinel Responder'],
      ['The whole data lake, and jobs that run in it', 'Microsoft Entra admin center', 'Security Operator'],
      ['Incidents, detections, and data across the Defender portal', 'Defender portal, Permissions', 'A custom role you build'],
    ] },
    items: [
      { k: 'Azure roles', color: C.azure, text: 'Also called Azure role-based access control (RBAC). This is where the roles with <b>Microsoft Sentinel</b> in the name live. Set them under <b>Access control (IAM)</b>.' },
      { k: 'Microsoft Entra roles', color: C.entra, text: 'They cover the whole organization, not one resource group. <b>Security Reader</b> can read every workspace in the data lake. <b>Security Operator</b> can also write to it and schedule jobs.' },
      { k: 'Defender unified roles', color: C.def, text: 'You choose single permissions and pack them into a role. They count for Sentinel only after someone <b>activates the workspace</b> for them.' },
    ],
  },
  fit: {
    title: 'Give each person the right role',
    groups: [['Microsoft Sentinel roles', ['reader', 'responder', 'contrib', 'pbo', 'auto']], ['Other Azure roles', ['wbc', 'lac', 'logs', 'azc']], ['Microsoft Entra roles', ['secread', 'secop']]],
    roles: { reader: 'Reader', responder: 'Responder', contrib: 'Contributor', pbo: 'Playbook Operator', auto: 'Automation Contributor', wbc: 'Workbook Contributor', lac: 'Logic App Contributor', logs: 'Log Analytics Contributor', azc: 'Contributor for all of Azure', secread: 'Security Reader', secop: 'Security Operator' },
    tasks: [
      { k: 'view', t: 'See logs, incidents, and workbooks', by: [['reader'], ['responder'], ['contrib'], ['logs'], ['azc']] },
      { k: 'manage', t: 'Assign and close incidents', by: [['responder'], ['contrib'], ['azc']] },
      { k: 'rules', t: 'Create analytics rules', by: [['contrib'], ['azc']] },
      { k: 'content', t: 'Install Content hub solutions', by: [['contrib'], ['azc']] },
      { k: 'wb', t: 'Create workbooks', by: [['contrib'], ['azc'], ['wbc', 'reader'], ['wbc', 'responder'], ['wbc', 'logs']] },
      { k: 'ret', t: 'Change how long tables keep data', by: [['logs'], ['azc']] },
      { k: 'run', t: 'Run a playbook by hand', by: [['pbo'], ['lac'], ['azc']] },
      { k: 'edit', t: 'Create and edit playbooks', by: [['lac'], ['azc']] },
      { k: 'attach', t: 'Be the service that adds playbooks to automation rules', by: [['auto']] },
      { k: 'other', t: 'Change anything else in the resource group', by: [['azc']] },
      { k: 'lake', t: 'Query every workspace in the data lake', by: [['secread'], ['secop']] },
      { k: 'jobs', t: 'Schedule query jobs in the data lake', by: [['secop']] },
    ],
    people: [
      { id: '12a-audit', t: 'Auditor', q: 'An <b>auditor</b> reads closed incidents and workbooks for two weeks and must not change anything.', need: ['view'], want: ['reader'], why: { responder: 'Responder can close incidents. An auditor who only reads needs Reader.' }, note: 'Reader sees the data, incidents, and workbooks, and changes nothing.' },
      { id: '12a-tier1', t: 'New analyst', q: 'A <b>new analyst</b> takes incidents from the queue, assigns them, and closes them.', need: ['view', 'manage'], want: ['responder'], why: { reader: 'Reader can only look. Closing an incident is a change.', contrib: 'Contributor can also change the detection rules. Closing incidents does not need that.' }, note: 'Responder is everything in Reader, plus managing incidents.' },
      { id: '12a-shift', t: 'Night shift', q: 'The <b>night shift</b> closes incidents and starts the finished playbook "Isolate device" by hand.', need: ['view', 'manage', 'run'], want: ['responder', 'pbo'], why: { contrib: 'Contributor sounds big enough, yet it cannot run a playbook. Playbooks are separate Azure resources with their own roles.', lac: 'Logic App Contributor can run playbooks, and also rewrite them. The night shift only starts them.' }, note: 'This pair is what Microsoft recommends for security analysts.' },
      { id: '12a-engineer', t: 'Detection engineer', q: 'A <b>detection engineer</b> installs solutions, writes rules and workbooks, and closes the test incidents.', need: ['view', 'manage', 'rules', 'content', 'wb'], want: ['contrib'], why: { azc: 'The Azure role called Contributor reaches everything in the resource group, playbooks and servers too. Take the Microsoft Sentinel one.', wbc: 'Microsoft Sentinel Contributor already creates workbooks.' }, note: 'Microsoft Sentinel Contributor covers rules, workbooks, and solutions. If this person also builds playbooks, add Logic App Contributor.' },
      { id: '12a-report', t: 'Report writer', q: 'A <b>report writer</b> builds workbooks for managers and must stay away from the detection rules.', need: ['view', 'wb'], want: ['reader', 'wbc'], why: { contrib: 'Contributor can create workbooks, but can change the rules too. That is what we must avoid.', wbc: 'Workbook Contributor alone does not open the logs. Add a role that can read them.', responder: 'Responder can also close incidents. Reader is enough here.' }, note: 'A small Sentinel role plus Workbook Contributor. Workbook Contributor changes workbooks only, not rules.' },
      { id: '12a-dev', t: 'Playbook developer', q: 'A <b>playbook developer</b> writes and tests playbooks. Incidents and logs are none of their business.', need: ['run', 'edit'], want: ['lac'], why: { pbo: 'Playbook Operator starts playbooks and cannot change them.', contrib: 'Microsoft Sentinel Contributor cannot edit a playbook, and shows all the incidents.' }, note: 'Playbooks are built in a service called Azure Logic Apps, so the role that edits them comes from there.' },
      { id: '12a-data', t: 'Data owner', q: 'A <b>data owner</b> checks how much the tables hold and sets how long each one keeps its data.', need: ['view', 'ret'], want: ['logs'], why: { contrib: 'Microsoft Sentinel Contributor manages rules and content, not the storage of the tables.' }, note: 'The tables belong to a Log Analytics workspace, the database under Sentinel. Its own Contributor role changes them.' },
      { id: '12a-hunter', t: 'Hunter', q: 'A <b>threat hunter</b> searches old data in every workspace of the data lake and schedules a weekly query job there.', need: ['lake', 'jobs'], want: ['secop'], why: { secread: 'Security Reader can query the lake but cannot create a job, because a job writes its results.', reader: 'Microsoft Sentinel Reader opens one workspace in the lake, not all of them, and creates no jobs.' }, note: 'Lake roles come from Microsoft Entra ID and reach every workspace at once.' },
      { id: '12a-service', t: 'Sentinel itself', q: 'Not a person: <b>the Sentinel service</b> must be allowed to add playbooks to automation rules.', need: ['attach'], want: ['auto'], why: { pbo: 'That is for people who start playbooks by hand.' }, note: 'Automation Contributor is only for the service. On the exam it is never the answer for a person.' },
    ],
    end: 'Reader, Responder, Contributor, Playbook Operator, and Automation Contributor all have <b>Microsoft Sentinel</b> in front of their full name.',
  },
  auto: {
    title: 'An automation rule runs a playbook: whose permission counts?', rows: [
      ['Incident', 'A new incident arrives at 03:00', 'Nobody is signed in. An automation rule picks it up. That is a rule of the form "when this happens, do that".', C.off],
      ['Check', 'May the Sentinel service run the playbook?', 'Sentinel uses its <b>own service account</b>, not the person who wrote the rule. That account needs permission on the resource group that holds the <b>playbook</b>.', C.order],
      ['No', 'The playbook is gray in the list, or the run fails', 'Giving the analyst more roles does not help. An <b>Owner</b> or <b>User Access Administrator</b> of that resource group must grant the permission.', C.bad],
      ['Yes', 'The playbook runs', 'From now on any automation rule can run any playbook in that resource group.', C.ok],
      ['Result', 'The playbook reports back', 'It can add its result to the incident as a comment, and the analyst reads it in the morning.', C.azure],
    ],
  },
  uni: {
    title: 'The same job with Defender unified roles',
    groups: [['Permissions in your custom role', ['basics', 'alerts', 'response', 'tuning', 'data']], ['Still an Azure role', ['pbo']]],
    roles: { basics: 'Security data basics (read)', alerts: 'Alerts (manage)', response: 'Response (manage)', tuning: 'Detection tuning (manage)', data: 'Data (manage)', pbo: 'Playbook Operator' },
    tasks: [
      { k: 'see', t: 'See incidents, alerts, and table settings', by: [['basics']] },
      { k: 'work', t: 'Manage alerts and incidents', by: [['basics', 'alerts']] },
      { k: 'act', t: 'Take response actions and approve waiting ones', by: [['basics', 'response']] },
      { k: 'detect', t: 'Create detections and tune alerts', by: [['basics', 'tuning']] },
      { k: 'keep', t: 'Change retention, tiers, and lake connectors', by: [['data']] },
      { k: 'run', t: 'Run a Sentinel playbook by hand', by: [['pbo']] },
    ],
    people: [
      { id: '12a-u1', t: 'Auditor', q: 'The <b>auditor</b> again: read only.', need: ['see'], want: ['basics'], note: 'This one permission equals Microsoft Sentinel Reader.' },
      { id: '12a-u2', t: 'Analyst', q: 'An <b>analyst</b> works on incidents and takes response actions.', need: ['see', 'work', 'act'], want: ['basics', 'alerts', 'response'], why: { tuning: 'Detection tuning changes the detections. An analyst who answers incidents does not need it.' }, note: 'These three equal Microsoft Sentinel Responder.' },
      { id: '12a-u3', t: 'Rule author', q: 'A <b>rule author</b> writes detections and reads the incidents they make. Other people close them.', need: ['see', 'detect'], want: ['basics', 'tuning'], why: { alerts: 'Other people manage the incidents. Leave this out.', response: 'Response actions are not part of this job.' }, note: 'With Azure roles you had to give all of Microsoft Sentinel Contributor. Here you leave out what is not needed.' },
      { id: '12a-u4', t: 'Data owner', q: 'The <b>data owner</b> looks at the table settings and changes how long data is kept.', need: ['see', 'keep'], want: ['basics', 'data'], note: 'No role with Microsoft Sentinel in its name has a match for Data (manage). It is a permission of its own.' },
      { id: '12a-u5', t: 'Night shift', q: 'The <b>night shift</b> works on incidents, takes response actions, and starts the Sentinel playbook "Isolate device".', need: ['see', 'work', 'act', 'run'], want: ['basics', 'alerts', 'response', 'pbo'], note: 'Playbook Operator has no match in unified roles, so you still assign it in Azure.' },
    ],
    end: 'In the portal, each permission sits in a group. The first three are under <b>Security operations</b>, Detection tuning is under <b>Authorization and settings</b>, and Data is under <b>Data operations</b>.',
  },
  review: {
    id: '12a-review', title: 'Access review: who has too much?', q: 'Contoso Freight checks its roles once a quarter. <b>Which assignments give more than the job needs?</b>', cols: ['Who and what for', 'Role', 'Where'],
    rows: [
      { c: ['Sam Ortiz, help desk. Looks up incidents to answer users.', 'Microsoft Sentinel Contributor', 'Sentinel resource group'], hit: true, why: 'Looking up needs Reader. Contributor could switch off every detection rule.' },
      { c: ['Analyst group. Closes incidents.', 'Microsoft Sentinel Responder', 'Sentinel resource group'], hit: false, why: 'Exactly right, and given to a group.' },
      { c: ['Detection engineer. Writes rules.', 'Microsoft Sentinel Contributor', 'Sentinel resource group'], hit: false, why: 'Rules need Contributor.' },
      { c: ['Partner consultant. Reads one workbook.', 'Reader and Contributor (Azure)', 'Whole subscription'], hit: true, why: 'Roles add up, so the result is Contributor, on everything in the subscription.' },
      { c: ['Night shift. Starts a finished playbook.', 'Logic App Contributor', 'Playbook resource group'], hit: true, why: 'It could rewrite the playbook. Playbook Operator is enough to start one.' },
      { c: ['Threat hunter. Creates jobs in the data lake.', 'Security Operator (Entra)', 'Whole organization'], hit: false, why: 'It looks wide, but it is the smallest of the three roles that can create lake jobs.' },
      { c: ['Report script, no person. Reads incident counts.', 'Microsoft Sentinel Contributor', 'Sentinel resource group'], hit: true, why: 'A script that only reads needs Reader. Its password can be stolen too.' },
    ],
    ok: 'Four to reduce. In all four, the person or script can do the job, so nobody complains. Too much access never raises an error, so somebody has to look for it.',
  },
  which: {
    title: 'What is missing?', items: [
      { q: 'A guest from a partner company has Responder, but cannot pick a name when assigning an incident.', o: ['Microsoft Sentinel Contributor', 'Directory Reader', 'Security Operator'], a: 1, why: 'Guests cannot look up people in the directory. Members can by default.' },
      { q: 'An engineer gets "not allowed" when creating a data collection rule, the setting that tells servers which logs to send.', o: ['Monitoring Contributor', 'Workbook Contributor', 'Playbook Operator'], a: 0, why: 'Data collection rules belong to Azure Monitor, so you need its role.' },
      { q: 'You gave a role on the workspace itself, and parts of Sentinel stay closed.', o: ['The Owner role on the workspace instead', 'The role Log Analytics Reader as well', 'The role on SecurityInsights as well'], a: 2, why: 'SecurityInsights is the Sentinel solution inside the workspace. A role on the resource group covers both at once.' },
      { q: 'Contoso wants to switch the workspace to a cheaper pricing tier.', o: ['Microsoft Sentinel Contributor', 'Azure Contributor', 'Automation Contributor'], a: 1, why: 'Pricing belongs to the workspace, so it takes the Azure role Contributor or Owner there.' },
      { q: 'A Reader wants to save a changed workbook.', o: ['Workbook Contributor as well', 'Microsoft Sentinel Responder instead', 'Security Reader as well'], a: 0, why: 'Responder adds incidents, not workbooks.' },
    ],
  },
};
const Y = '<span class="kt-y">Yes</span>', N = '<span class="kt-x">No</span>';
const T = ['', 'See data', 'Manage incidents', 'Create rules', 'Create workbooks', 'Run playbooks', 'Edit playbooks'], M = ['', 'Unified permissions'], S = ['', 'Limits by', 'Good for'], J = ['', 'Role you need', 'Given in'];
const row = (l, ...c) => `<tr>${c.map((x, i) => `<td${i ? ` data-l="${l[i]}"` : ''}>${x}</td>`).join('')}</tr>`, head = l => `<thead><tr>${l.map(x => `<th>${x}</th>`).join('')}</tr></thead>`;

export default {
  id: '1-2a', minutes: 40, widgets: { rolefit },
  summary: 'Give everyone who works with Microsoft Sentinel exactly the access their job needs. Spot the role that is missing, and the one that is too much.',
  sections: [
    { id: 'how', title: 'How access works', covers: [0], html: `
<p class="lede">Microsoft Sentinel collects a company's logs and finds attacks in them. A role decides what each person may do there.</p>
<div data-w="steps" data-d="chain"></div>
<div data-w="explorer" data-d="systems"></div>
<div class="callout note"><b>Least privilege</b> Give the smallest role that lets the person do the job. If a question offers two roles that both work, the smaller one is right.</div>` },
    { id: 'fit', title: 'Choose the role', covers: [0], html: `
<p class="lede">Sentinel's main roles build on each other. Playbooks and workbooks have roles of their own. A <b>playbook</b> is a set of automatic response steps, and a <b>workbook</b> is a dashboard.</p>
<div class="fig"><div class="bar"><b>What each role allows</b></div><div class="scroll"><table class="t stk">${head(['Role', ...T.slice(1)])}<tbody>
${row(T, 'Reader', Y, N, N, N, N, N)}
${row(T, 'Responder', Y, Y, N, N, N, N)}
${row(T, 'Contributor', Y, Y, Y, Y, N, N)}
${row(T, 'Playbook Operator', N, N, N, N, Y, N)}
${row(T, 'Logic App Contributor', N, N, N, N, Y, Y)}
${row(T, 'Reader and Workbook Contributor', Y, N, N, Y, N, N)}
</tbody></table></div><div class="cap">The first four have <b>Microsoft Sentinel</b> in front of their full name.</div></div>
<div data-w="rolefit" data-d="fit"></div>
<div class="callout trap"><b>Exam trap</b> <b>Microsoft Sentinel Contributor cannot run or edit a playbook.</b> To run one, add Playbook Operator. To edit one, add Logic App Contributor.</div>` },
    { id: 'service', title: 'When Sentinel runs the playbook', covers: [0], html: `
<p class="lede">If a person starts a playbook, that person needs a role. If a rule starts it, Sentinel itself needs one.</p>
<div data-w="steps" data-d="auto"></div>
<details class="deep"><summary>Where to give this permission</summary><div><ul class="dense">
<li>In the Defender portal, open the Sentinel settings and find the playbook permissions, or use the link in the automation rule when a playbook is gray.</li>
<li>Choose the resource group that holds the playbooks. It can be a different one from the workspace.</li>
<li>Sentinel then gives its service account the role <b>Microsoft Sentinel Automation Contributor</b> there. You must be <b>Owner</b> or <b>User Access Administrator</b> of that group.</li></ul></div></details>` },
    { id: 'where', title: 'Where the role counts', covers: [0], html: `
<p class="lede">The same role can reach one table or a whole company. Assign it at the resource group that holds the workspace.</p>
<div class="scroll"><table class="t stk">${head(['Assign it on', 'What it covers', 'Verdict'])}<tbody>
${row(['', 'Covers', 'Verdict'], 'The resource group', 'The workspace, Sentinel, and the playbooks and workbooks beside it', '<b>Recommended</b>')}
${row(['', 'Covers', 'Verdict'], 'The workspace only', 'The logs. You must repeat the role on the <code>SecurityInsights</code> solution, and keep both the same', 'Easy to get wrong')}
${row(['', 'Covers', 'Verdict'], 'The subscription', 'Every resource group in it', 'Usually too much')}
</tbody></table></div>
<h3>Show only part of the data</h3>
<div class="scroll"><table class="t stk">${head(['Method', ...S.slice(1)])}<tbody>
${row(S, 'Resource-context access', 'Who may see the server or resource the log came from', 'Server teams that read the logs of their own machines')}
${row(S, 'Table-level access', 'Table', 'A team that needs one log, such as the firewall')}
${row(S, 'Sentinel scopes (preview)', 'Row. New rows get a label as they arrive', 'Regions or business units that share a workspace')}
</tbody></table></div>
<details class="deep"><summary>More on Sentinel scopes</summary><div><ul class="dense">
<li>Create one under <b>System &gt; Permissions &gt; Microsoft Defender XDR &gt; Scopes</b>, use it in a custom unified role, then label rows with a rule on the table.</li>
<li>Only data that arrives afterward gets the label. Older rows have none.</li>
<li>Scopes add up, like roles. A tenant can have up to 100.</li>
<li>They work only with unified roles, not with Azure or Entra roles, and not for the tables that belong to Defender itself.</li></ul></div></details>` },
    { id: 'unified', title: 'Defender unified roles', covers: [0], html: `
<p class="lede">The Defender portal has its own permission system for all Defender products. Sentinel can join it.</p>
<div data-w="rolefit" data-d="uni"></div>
<div class="scroll"><table class="t stk">${head(['Azure role', 'The same in unified permissions'])}<tbody>
${row(M, 'Microsoft Sentinel Reader', 'Security data basics (read)')}
${row(M, 'Microsoft Sentinel Responder', 'The same, plus Alerts (manage) and Response (manage)')}
${row(M, 'Microsoft Sentinel Contributor', 'The same as Responder, plus Detection tuning (manage)')}
${row(M, 'Playbook Operator, Automation Contributor, Workbook Contributor', '<b>No match.</b> Keep them in Azure')}
${row(M, 'No Sentinel role', 'Data (manage): retention, tiers, and connectors for the data lake')}
</tbody></table></div>
<div class="callout trap"><b>Exam trap</b> After activation, change permissions in the Defender portal. Azure roles <b>still count</b>: a person with more rights in Azure can do more than the unified role shows.</div>
<details class="deep"><summary>Create one, and activate a workspace</summary><div><ul class="dense">
<li><b>System &gt; Permissions &gt; Microsoft Defender XDR &gt; Roles &gt; Create custom role</b>. Choose the permissions, then the people, then the data source, which is the workspace.</li>
<li>To activate a workspace you need Security Administrator in Microsoft Entra ID, <b>and</b> either Owner, or User Access Administrator together with Microsoft Sentinel Contributor.</li>
<li>Service principals, the accounts that programs use, cannot get unified roles. Give them an Azure role.</li></ul></div></details>` },
    { id: 'tasks', title: 'Special tasks, and a review', covers: [0], html: `
<p class="lede">Some tasks touch other services, so they need a role from there.</p>
<div class="scroll"><table class="t stk">${head(['Task', ...J.slice(1)])}<tbody>
${row(J, 'Install solutions from the Content hub', 'Microsoft Sentinel Contributor', 'Azure, on the resource group')}
${row(J, 'Connect a data source', 'Write access to the workspace, plus what the connector page asks for', 'Azure, sometimes Entra too')}
${row(J, 'Create a data collection rule', 'Monitoring Contributor', 'Azure')}
${row(J, 'Change the tier or retention of a table', 'Log Analytics Contributor, or Data (manage)', 'Azure, or Defender')}
${row(J, 'Change the pricing tier', 'Contributor or Owner on the workspace', 'Azure')}
${row(J, 'Assign incidents as a guest', 'Directory Reader and Microsoft Sentinel Responder', 'Entra and Azure')}
${row(J, 'Read all workspaces in the data lake', 'Security Reader', 'Entra')}
${row(J, 'Create and manage jobs in the data lake', 'Security Operator', 'Entra')}
</tbody></table></div>
<div data-w="pick" data-d="which"></div>
<div data-w="triage" data-d="review"></div>` },
  ],
  data,
  traps: [
    'Microsoft Sentinel Contributor cannot run or edit playbooks.',
    'Run a playbook: Playbook Operator. Edit one: Logic App Contributor.',
    'Responder manages incidents but cannot create an analytics rule.',
    'Automation Contributor is for the Sentinel service, never for a person.',
    'If an automation rule cannot run a playbook, fix the permission of Sentinel on the resource group of the playbook, not the role of the analyst.',
    'Security Reader is an Entra role that reads the whole data lake. Microsoft Sentinel Reader is an Azure role for one workspace.',
    'Roles add up. Adding Reader to someone who has Contributor limits nothing.',
    'Workbook Contributor is only for workbooks. It needs a role beside it that can read the data.',
  ],
  cards: [
    ['Where should you assign Microsoft Sentinel roles?', 'On the resource group that holds the workspace.'],
    ['What can Microsoft Sentinel Reader do?', 'See data, incidents, workbooks, and recommendations. It changes nothing.'],
    ['What does Responder add to Reader?', 'Managing incidents: assign, change status, close.'],
    ['What does Contributor add to Responder?', 'Creating rules and workbooks, and installing solutions.'],
    ['Which role runs a playbook by hand, and no more?', 'Microsoft Sentinel Playbook Operator'],
    ['Which role creates and edits playbooks?', 'Logic App Contributor'],
    ['Who gets Microsoft Sentinel Automation Contributor?', 'The Sentinel service, so that it can add playbooks to automation rules. Never a person.'],
    ['What do security analysts get, by Microsoft\'s recommendation?', 'Microsoft Sentinel Responder and Playbook Operator.'],
    ['What do security engineers get, by Microsoft\'s recommendation?', 'Microsoft Sentinel Contributor and Logic App Contributor.'],
    ['A person has two roles. Which one counts?', 'Both. Azure roles add up.'],
    ['Smallest access to create workbooks?', 'Microsoft Sentinel Reader and Workbook Contributor.'],
    ['Who must allow Sentinel to run playbooks in a resource group?', 'An Owner or User Access Administrator of that resource group.'],
    ['Which extra role does a guest need to assign incidents?', 'Directory Reader, a Microsoft Entra role.'],
    ['Smallest Entra role to create jobs in the data lake?', 'Security Operator'],
    ['Smallest role to change the retention of a table?', 'Log Analytics Contributor in Azure, or Data (manage) in unified roles.'],
    ['Which unified permission equals Microsoft Sentinel Reader?', 'Security data basics (read)'],
    ['Which unified permission does only Contributor have, not Responder?', 'Detection tuning (manage)'],
    ['Which Sentinel roles have no match in unified roles?', 'Playbook Operator, Automation Contributor, and Workbook Contributor.'],
    ['Which role creates data collection rules?', 'Monitoring Contributor'],
    ['What does a Sentinel scope limit?', 'Rows. New rows get a label, and people see only the labels in their role. It is in preview.'],
  ],
  quiz: [
    { q: 'New analysts must close incidents and manually start a playbook that isolates a device. They must not change the playbook. Which roles do you assign?', o: ['Microsoft Sentinel Contributor', 'Microsoft Sentinel Responder and Logic App Contributor', 'Microsoft Sentinel Responder and Playbook Operator', 'Microsoft Sentinel Reader and Automation Contributor'], a: 2, why: 'Responder closes incidents, and Playbook Operator starts playbooks. Logic App Contributor could also edit them, and Sentinel Contributor cannot run them at all.' },
    { q: 'An analyst creates an automation rule. The playbook they need is gray in the list and cannot be chosen. What solves it?', o: ['Give the analyst Logic App Contributor', 'Give the analyst Microsoft Sentinel Contributor', 'Give the analyst the Playbook Operator role', 'Let Sentinel run playbooks in that resource group'], a: 3, why: 'An automation rule runs the playbook as the Sentinel service, so that service needs the permission. No role for the analyst changes that.' },
    { q: 'A manager needs to build workbooks. The security team does not want this person to be able to change analytics rules. What do you assign?', o: ['Microsoft Sentinel Reader and Workbook Contributor', 'Microsoft Sentinel Contributor on the workspace', 'Microsoft Sentinel Responder and Playbook Operator', 'Workbook Contributor and Automation Contributor'], a: 0, why: 'Reader opens the data and Workbook Contributor saves workbooks. Sentinel Contributor would also allow changes to the rules.' },
    { q: 'A hunter must create a scheduled KQL job that reads all workspaces in the Microsoft Sentinel data lake. Which role has the fewest rights that still work?', o: ['Security Reader', 'Security Operator', 'Security Administrator', 'Microsoft Sentinel Contributor'], a: 1, why: 'Jobs need Security Operator or higher. Security Reader can query the lake but cannot create jobs, and Security Administrator is more than needed.' },
    { q: 'What do the permissions of this person add up to?', x: 'Resource group: rg-sentinel\n  Microsoft Sentinel Reader\nSubscription: Production\n  Contributor', o: ['Reader, because the closer scope wins', 'Reader, because the smaller role wins', 'Contributor on everything in the subscription', 'No access until one of them is removed'], a: 2, why: 'Azure roles add up. The resource group is inside the subscription, so Contributor counts there too. A small role never limits a bigger one.' },
    { q: 'You gave a colleague Microsoft Sentinel Responder on the workspace, not on the resource group. What else must you do?', o: ['Give the same role on the SecurityInsights solution', 'Add Log Analytics Reader on the workspace', 'Give the same role in the Microsoft Entra admin center', 'Turn on unified roles for the workspace'], a: 0, why: 'SecurityInsights is the Sentinel solution inside the workspace. Assigning on the resource group covers both, and that is why Microsoft recommends it.' },
    { q: 'A guest user from a partner has Microsoft Sentinel Responder. They can open incidents but cannot assign them to anyone. What is missing?', o: ['Microsoft Sentinel Contributor', 'Playbook Operator', 'Global Reader', 'Directory Reader'], a: 3, why: 'To assign an incident, you look up a person in the directory. Members of the organization can do that by default, but guests need Directory Reader.' },
    { q: 'Contoso activates its Sentinel workspace for Defender unified roles. Which Azure role must you keep assigning in Azure?', o: ['Microsoft Sentinel Reader', 'Microsoft Sentinel Playbook Operator', 'Microsoft Sentinel Responder', 'Microsoft Sentinel Contributor'], a: 1, why: 'Playbook Operator, Automation Contributor, and Workbook Contributor have no match in unified roles. The other three do.' },
    { q: 'In Defender unified roles, which permission lets a data engineer move a table to another tier and change its retention?', o: ['Security data basics (read)', 'Detection tuning (manage)', 'Data (manage)', 'Response (manage)'], a: 2, why: 'Data (manage) is under Data operations. Detection tuning is about detections, not about storage.' },
    { q: 'Which two statements about Microsoft Sentinel Contributor are true? (Choose two.)', o: ['It can create analytics rules', 'It can edit playbooks', 'It can install solutions from the Content hub', 'It can run playbooks by hand', 'It can create jobs across the whole data lake'], a: [0, 2], why: 'Rules, workbooks, and solutions are its work. Playbooks need Playbook Operator or Logic App Contributor, and lake jobs need an Entra role.' },
    { q: 'An auditor will review closed incidents and workbooks for two weeks. Which role do you assign?', o: ['Microsoft Sentinel Responder', 'Microsoft Sentinel Reader', 'Security Operator', 'Log Analytics Contributor'], a: 1, why: 'Reader shows data, incidents, and workbooks and changes nothing. Responder could reopen or change the incidents under review.' },
    { q: 'Two regions share one workspace. Each team may see only the rows of its own region, in the same tables. Which feature fits?', o: ['Table-level access', 'A second Microsoft Sentinel Reader assignment', 'The SecurityInsights solution', 'Sentinel scopes'], a: 3, why: 'Scopes limit by row, with a label that is added as the data arrives. Table-level access shows a whole table or nothing.' },
    { q: 'After activation of unified roles, a user can still edit rules although their unified role allows only reading. Why?', o: ['The user still has a bigger role in Azure', 'Unified roles take 30 days to start', 'Reading always includes editing', 'Rules are not part of the Defender portal'], a: 0, why: 'Azure permissions still count after activation. Remove the Azure role if the unified role should be the only one.' },
    { q: 'A script signs in as a service principal and creates analytics rules for you. How do you give it access?', o: ['A custom Defender unified role', 'Playbook Operator on the resource group', 'Microsoft Sentinel Contributor on the resource group', 'Automation Contributor on the subscription'], a: 2, why: 'Service principals cannot be assigned unified roles, so use the Azure role that can create rules. Automation Contributor is only for the Sentinel service.' },
  ],
};

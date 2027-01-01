// Lesson 1.3a: choosing data connectors, and collecting Azure activity and resource logs.
// Loaded on demand, because tools/check.js reads this file outside a browser.
const lazy = n => (el, d) => import('./fig-1-3a.js').then(m => m[n](el, d));
const C = { ms: '#3451d1', az: '#0e9f8e', agent: '#8e4ec6', api: '#d4890b', off: '#5b6475', bad: '#c8333b', ok: '#1a7f4b' };

const data = {
  start: {
    problem: 'A rule looks for failed sign-ins on the servers. The connector says <b>Connected</b>, and data comes in every minute. Weeks later, a tester guesses passwords all night. No alert appears, and no error. What went wrong?',
    idea: 'A log is like a letter, and a table is like a mailbox. A letter in the wrong mailbox is delivered, but nobody reads it. So start at the end:',
    points: ['Which table does the rule read? It reads <b>one table by name</b>.', 'What <b>fills</b> that table?', 'What <b>kind of thing</b> is the source?'],
    know: ['Work out the connector from the table that a rule reads', 'Decide from the kind of source whether you need an agent, a diagnostic setting, or an approval', 'Prove that data arrives, machine by machine', 'Tell apart what is done to an Azure resource and what happens inside it', 'Explain why old resources stay silent after you assign a policy'],
  },
  example: {
    title: 'Collect an application log', q: 'This case is made up. A Windows server <b>in Azure</b> runs a backup program. Crashes go to the <b>Application log</b> of Windows. A rule on the table <code>Event</code> must raise an alert.',
    rows: [
      ['The rule reads <code>Event</code>.', ['I start at the end: a plain Azure Monitor rule fills <code>Event</code>.', 'That is a data collection rule made in Azure Monitor, without a Sentinel connector'], 'Check each idea against this table.'],
      ['The Content hub offers <b>Windows Security Events via AMA</b>.', ['It is a Windows server, so this looks right. But the connector:', 'reads the <b>Security</b> log, and the crash is in the Application log', 'fills <code>SecurityEvent</code>'], 'Drop it, and choose the plain Azure Monitor rule.'],
      ['The source is a machine, and it runs in Azure.', ['On a machine I can install a program, so an agent can read the log.', 'Azure knows this machine already, so Azure Arc has nothing to add'], 'Put the agent on the server itself.'],
      ['The rule is saved, and the page shows no error.', 'That tells me that the setup was accepted. It does not tell me that a row has arrived.', 'Search <code>Event</code> for the newest row of this server.'],
    ],
    end: 'read the rule first, find what fills its table, ask what kind of thing the source is, and then look for a fresh row.',
  },
  askGreen: {
    q: 'Five servers use one connector. One of them stopped five days ago. The connector still says <b>Connected</b>. Why?',
    o: [
      ['The other four servers still send data', true, 'The status is about the connector as a whole. It has data, so it is satisfied. Only a query that groups by machine shows that one is missing.'],
      ['The status is updated only once a week', false, 'Waiting would not help. The status stays green next week too. Whose data is it looking at?'],
      ['The missing server keeps its events and sends them later', false, 'That could happen after a short break, but nothing here says that it will. The question is what the word Connected measures. Does it name any server?'],
      ['A server that is silent has nothing to report', false, 'A Windows server that is running writes events all day. Silence for five days is a fault. Why can the connector not see it?'],
    ],
  },
  askPast: {
    q: 'Your manager asks who downloaded a file from a storage account <b>last week</b>. Its resource log was never turned on. You turn it on now. What can you find out?',
    o: [
      ['Everything, because Azure keeps 90 days', false, 'Azure keeps the <b>activity log</b> for 90 days. Is a download something done to the storage account, or inside it?'],
      ['Nothing about last week, only about later downloads', true, 'Azure does not record what happens inside a resource until you ask for it. What was never written cannot be found later. So decide which resources matter <b>before</b> something happens.'],
      ['Who downloaded it, if you search AzureActivity', false, 'That table shows changes to the storage account, such as a new setting. Does a download change the account?'],
      ['The downloads of last week, after a day of waiting', false, 'Waiting helps if data is on its way. Was anybody writing these events down last week?'],
    ],
  },
  askTouch: {
    q: 'On Monday you assign the policy, without a remediation task. The old vault kv-orders stays silent. On Wednesday a colleague changes a setting of kv-orders, and soon after it <b>starts to send logs</b>. Why?',
    o: [
      ['The policy needed two days to reach the vault', false, 'Other old vaults would then have started too. Only kv-orders did. What is special about it?'],
      ['The colleague turned on the logs by accident', false, 'It could be any setting, even one that has nothing to do with logs. Think of the moments when a policy looks at a resource.'],
      ['The connector noticed the vault and connected it', false, 'The connector only receives. It does not go looking for vaults. Which part of the setup acts on resources?'],
      ['The change made the policy act on this vault', true, 'A policy acts when a resource is <b>created or changed</b>. This was such a moment. A remediation task goes through all old resources and does not wait for one.'],
    ],
  },
  recall: { id: '13a', items: [
    ['A rule is silent, and its connector says Connected. What do you check, and why?', ['Two things, because an empty result raises no error:', 'Which table does the rule read?', 'Does that table have fresh rows from each machine? The status does not name single machines']],
    ['How do you know if a source needs an agent?', ['Ask what it is:', '<b>A machine</b> can run a program, so it gets the agent', '<b>An Azure service</b> gets a diagnostic setting', '<b>A firewall</b> cannot run the agent, so it sends to a Linux machine that can']],
    ['Someone read a password in a key vault. Why is the activity log no help?', ['It records what is done <b>to</b> the vault, such as a new access rule.', 'Reading happens <b>inside</b>, and that is in the resource log', 'The resource log is off until a diagnostic setting turns it on']],
    ['Why does a new policy leave old resources silent, and what do you do?', 'It acts only when a resource is created or changed. A remediation task applies it to the old ones.'],
  ] },
  path: {
    title: 'From a source to a working rule', rows: [
      ['Source', 'Something writes a log', 'A server, a firewall, an Azure resource, or a cloud service.', C.off],
      ['Connector', 'A connector brings it in', 'Most connectors come inside a <b>solution</b> from the Content hub, together with rules and workbooks made for that source.', C.ms],
      ['Table', 'The connector writes to its own table', 'This is fixed. Windows Security events go to <code>SecurityEvent</code>, and Azure activity goes to <code>AzureActivity</code>.', C.az],
      ['Rule', 'A rule reads one table by name', 'If the data sits in another table, the rule finds nothing and shows no error.', C.agent],
    ],
    end: 'So choose backward: which <b>table</b> does the rule read, and which <b>connector</b> fills it?',
  },
  families: {
    title: 'Four types of connector', layout: 'chips',
    cmp: { cols: ['Use it for', 'You need', 'Examples'], rows: [
      ['Microsoft cloud services', 'To approve it once for the whole organization', 'Microsoft Entra ID, Microsoft 365, Defender XDR'],
      ['Resources in Azure', 'A diagnostic setting, often made by Azure Policy', 'Azure Activity, Key Vault, Azure Firewall'],
      ['Machines, and devices that cannot run an agent', 'The Azure Monitor Agent and a data collection rule', 'Windows Security Events, Syslog, Common Event Format'],
      ['Other clouds and products', 'Keys or a role on the other side', 'Amazon Web Services, Google Cloud'],
    ] },
    items: [
      { k: 'Service to service', color: C.ms, text: 'Microsoft moves the data itself. There is nothing to install.' },
      { k: 'Diagnostic settings', color: C.az, text: 'A setting on an Azure resource that says which logs go where. <b>Azure Policy</b> can put the same setting on many resources.' },
      { k: 'Agent', color: C.agent, text: 'The <b>Azure Monitor Agent (AMA)</b> is a small program that reads logs on a machine. A <b>data collection rule (DCR)</b> tells it what to send. It replaces the old Log Analytics agent.' },
      { k: 'API', color: C.api, text: 'The connector asks the other product for its data, or the product sends it. New ones use the Codeless Connector Framework, others run on Azure Functions.' },
    ],
  },
  route: {
    title: 'Route it: ten sources',
    groups: [['Agent', ['win', 'wef', 'dcr', 'cef', 'sys']], ['Diagnostic settings', ['act', 'kv']], ['Service to service', ['entra', 'm365', 'xdr']], ['API', ['aws']]],
    conns: { win: 'Windows Security Events via AMA', wef: 'Windows Forwarded Events', dcr: 'Plain Azure Monitor rule', cef: 'Common Event Format via AMA', sys: 'Syslog via AMA', act: 'Azure Activity', kv: 'Azure Key Vault', entra: 'Microsoft Entra ID', m365: 'Microsoft 365', xdr: 'Microsoft Defender XDR', aws: 'Amazon Web Services S3' },
    setups: { each: 'Agent on each machine', arc: 'Azure Arc, then the agent, on each machine', wec: 'Agent on one collector server', fwd: 'Agent on a Linux forwarder', pol: 'Assign an Azure Policy', tenant: 'Approve it for the organization', role: 'A role and a queue in the other cloud' },
    sources: [
      { id: '13a-win', t: 'Azure servers', name: 'Windows servers in Azure', rule: 'SecurityEvent', q: 'Windows servers that run <b>in Azure</b>. The rule looks for failed sign-ins in the Windows Security log.', want: ['win', 'each'], lands: { dcr: ['Event', 'A plain Azure Monitor rule can read the Security log too, but it writes to the table Event. The rule reads SecurityEvent.'], wef: ['WindowsEvent', 'Forwarded events land in WindowsEvent. That is for machines without an agent.'] }, not: { arc: 'Azure Arc is for machines outside Azure. These are already known to Azure.', wec: 'That is how you collect forwarded events. This connector reads each machine directly.' }, note: 'The connector installs the agent by itself on the Azure machines you select.' },
      { id: '13a-arc', t: 'Own servers', name: 'Windows servers in our building', rule: 'SecurityEvent', q: 'Windows servers in <b>our own building</b>. An agent is allowed. The same rule must work for them.', want: ['win', 'arc'], lands: { dcr: ['Event', 'The data would land in Event, and the rule reads SecurityEvent.'], wef: ['WindowsEvent', 'It works without an agent on each server, but the table is WindowsEvent, and this rule would need changing.'] }, not: { each: 'The servers do not even appear in the list. Azure must know a machine before it can manage the agent on it.', wec: 'This connector reads each machine directly.' }, note: 'Azure Arc makes a machine outside Azure visible to Azure. After that it works like an Azure machine.' },
      { id: '13a-wef', t: 'Plant computers', name: '800 plant computers', rule: 'WindowsEvent', q: '800 computers in a plant. The maker <b>forbids any agent</b> on them. They already forward their events to one Windows server.', want: ['wef', 'wec'], lands: { win: ['Nothing arrives', 'This connector needs the agent on every computer, and that is forbidden here.'] }, not: { each: 'Agents are forbidden on the computers. The events are on the collector already.', arc: 'Azure Arc is software on each computer too. Only the collector may need it.' }, note: 'Only the collector needs an agent. The table is WindowsEvent, so rules written for SecurityEvent must be changed.' },
      { id: '13a-cef', t: 'Firewall', name: 'Firewall that speaks CEF', rule: 'CommonSecurityLog', q: 'A <b>firewall</b>. It can send its log in Common Event Format, a shared layout with a name for each field.', want: ['cef', 'fwd'], lands: { sys: ['Syslog', 'It arrives, but each message is one long text. The rule reads the named columns of CommonSecurityLog.'] }, not: { each: 'You cannot install an agent on a firewall. It needs a Linux server that receives its messages.', arc: 'Neither Azure Arc nor an agent runs on a firewall.', wec: 'A Windows collector takes only Windows events.' }, note: 'The firewall sends to a Linux server, and the agent there passes it on. Lesson 1.3c sets this up.' },
      { id: '13a-sys', t: 'Linux server', name: 'Linux web server in Azure', rule: 'Syslog', q: 'A <b>Linux web server</b> in Azure. The rule looks for failed sign-ins in its own system log.', want: ['sys', 'each'], lands: { cef: ['Nothing arrives', 'The messages of a Linux system are plain syslog, not Common Event Format.'] }, not: { fwd: 'A forwarder is for devices that cannot run the agent. This server can.', arc: 'It is in Azure already.' }, note: 'Linux is the easy case: the agent reads the log on the machine itself.' },
      { id: '13a-act', t: 'Azure changes', name: 'Changes in 40 subscriptions', rule: 'AzureActivity', q: 'Someone deleted a virtual machine. The rule must see <b>changes to Azure resources</b> in 40 subscriptions, and in new ones.', want: ['act', 'pol'], lands: { entra: ['AuditLogs', 'That shows changes in the directory, such as new users. Virtual machines are Azure resources.'] }, not: { each: 'An agent sees what happens inside a machine, not who deleted it.', tenant: 'Azure activity is collected for each subscription, with a diagnostic setting.' }, note: 'The policy puts the diagnostic setting on every subscription. This table is free to bring in.' },
      { id: '13a-kv', t: 'Secrets', name: 'Azure Key Vault', rule: 'AzureDiagnostics', q: 'A key vault stores passwords for programs. The rule must see <b>who read a secret</b>.', want: ['kv', 'pol'], lands: { act: ['AzureActivity', 'That shows changes to the vault, such as new access rules. Reading a secret happens inside the vault.'] }, not: { each: 'A key vault is a service. There is no machine to put an agent on.', tenant: 'Each vault needs its own diagnostic setting.' }, note: 'Reading a secret is in the resource log of the vault, which is off until a diagnostic setting turns it on.' },
      { id: '13a-entra', t: 'Sign-ins', name: 'Microsoft Entra ID', rule: 'SigninLogs', q: 'The rule looks for <b>sign-ins to Microsoft 365</b> from new countries.', want: ['entra', 'tenant'], lands: { m365: ['OfficeActivity', 'That shows what people do in Exchange, SharePoint, and Teams. The sign-ins themselves belong to Entra ID.'], act: ['AzureActivity', 'That shows changes to Azure resources, not sign-ins.'] }, not: { pol: 'Entra ID is not an Azure resource in a subscription.' }, note: 'A Security Administrator approves it. Sign-in logs need Microsoft Entra ID P1 or P2.' },
      { id: '13a-m365', t: 'Teams and mail', name: 'Exchange and Teams', rule: 'OfficeActivity', q: 'The rule looks for <b>new mailbox rules</b> and new members in Teams.', want: ['m365', 'tenant'], lands: { entra: ['SigninLogs', 'You would see that people signed in, but not what they did in the mailbox.'], xdr: ['CloudAppEvents', 'Defender has similar events in CloudAppEvents, but this rule reads OfficeActivity.'] }, not: { pol: 'Microsoft 365 is not an Azure resource.' }, note: 'The connector was called Office 365 before. The table kept the name, and the data is free to bring in.' },
      { id: '13a-aws', t: 'Amazon', name: 'Amazon Web Services', rule: 'AWSCloudTrail', q: 'The web shop runs in <b>Amazon Web Services</b>. The rule must see changes to its accounts.', want: ['aws', 'role'], lands: { act: ['Nothing arrives', 'Azure Activity covers only Azure.'] }, not: { tenant: 'Your approval on the Microsoft side is not enough. The other cloud must let Sentinel read.', pol: 'Azure Policy works on Azure resources.' }, note: 'Amazon writes its logs to storage and puts a note in a queue. Sentinel reads the queue, then fetches the files.' },
    ],
    end: 'Change the connector and watch the table. When data lands in the wrong table, everything looks connected, and the rule stays silent.',
  },
  arrive: {
    title: 'Try it: is the data really coming in?', tasks: [
      { id: '13a-new', t: 'Newest event', q: 'The firewall connector says <b>Connected</b>. Prove it. <b>Show the time of the newest row in <code>CommonSecurityLog</code>.</b>', s: 'CommonSecurityLog\n| ', a: 'CommonSecurityLog\n| summarize Newest = max(TimeGenerated)', hint: '<code>max()</code> gives the latest time.', note: 'Tuesday 08:51, nine minutes before now. This source is alive.' },
      { id: '13a-who', t: 'Which servers', q: 'Contoso wants the Security log of <b>every</b> server: FILE-01, JUMP-02, SQL-01, DC-01, and DC-02. <b>Which computers have rows in <code>SecurityEvent</code>, and when was the newest one for each?</b>', s: 'SecurityEvent\n| summarize ', a: 'SecurityEvent\n| summarize Newest = max(TimeGenerated) by Computer', hint: 'Group by <code>Computer</code>.', note: 'Only three. SQL-01 and DC-02 have never sent anything, and DC-01 last did on December 10. The connector as a whole still looks fine.' },
      { id: '13a-all', t: 'All at once', q: 'Make a small overview: <b>the number of rows and the newest time for each of these tables</b>. The first line is done for you. It puts the table name in the column <code>Source</code>.', s: 'union withsource=Source SigninLogs, SecurityEvent, Syslog, CommonSecurityLog\n| ', a: 'union withsource=Source SigninLogs, SecurityEvent, Syslog, CommonSecurityLog\n| summarize Rows = count(), Newest = max(TimeGenerated) by Source', hint: 'The same as before, with <code>count()</code> added, and grouped by <code>Source</code>.', note: 'A good tile for a workbook. For an alert on a silent source, write a rule that looks for an old newest time.' },
    ],
  },
  logs: {
    id: '13a-logs', title: 'What is in the activity log?', q: 'You have only <code>AzureActivity</code>. <b>Which of these can you find there?</b>', cols: ['What happened', 'Where'],
    rows: [
      { c: ['A virtual machine was deleted', 'Subscription Production'], hit: true, why: 'Creating, changing, and deleting resources is what this log is for.' },
      { c: ['Someone read a password from a key vault', 'kv-payroll'], hit: false, why: 'That happens inside the vault. You need its resource log.' },
      { c: ['A new access rule was added to a key vault', 'kv-payroll'], hit: true, why: 'This changes the vault itself.' },
      { c: ['A person got the role Owner', 'Subscription Production'], hit: true, why: 'Giving someone an Azure role is a change to Azure.' },
      { c: ['A file was downloaded from storage', 'Storage account'], hit: false, why: 'Using the storage is in its resource log.' },
      { c: ['A firewall rule for a server was opened', 'Network security group'], hit: true, why: 'A changed setting is a change to a resource.' },
      { c: ['A person without rights tried to delete a server and was refused', 'Subscription Production'], hit: false, why: 'Requests refused for missing rights never appear here. Many people expect them.' },
      { c: ['A user signed in to the Azure portal', 'Microsoft Entra ID'], hit: false, why: 'Sign-ins are in SigninLogs.' },
    ],
    ok: 'Rule of thumb: something done <b>to</b> a resource is in the activity log. Something done <b>inside</b> it is in the resource log.',
  },
  policy: { title: 'Collect the logs of every key vault', q: 'Contoso has two subscriptions, Production and Test. <b>Every key vault must send its log, including the ones created next week.</b> Fill in the policy assignment.', end: 'The wizard opens from the page of the connector: <b>Launch Azure Policy Assignment wizard</b>. On the Parameters tab, clear the box that shows only parameters that need input, then choose your workspace.' },
  fix: {
    title: 'What is wrong?', items: [
      { q: 'After joining the Defender portal, the old Defender for Endpoint connector shows no data.', o: ['Connect it again', 'Install the agent again', 'Leave it as it is'], a: 2, why: 'The Defender XDR connector turned on by itself and took over. Choose the tables you want there.' },
      { q: 'A query on DeviceTvmSoftwareInventory in Sentinel returns no rows and no error.', o: ['Search it in advanced hunting', 'Connect Defender XDR again', 'Raise its retention time'], a: 0, why: 'The vulnerability tables are never sent to Sentinel. The query is accepted, and always empty.' },
      { q: 'Each Windows event is there twice since the new agent was installed.', o: ['Add a filter for duplicates', 'Turn off the old agent connector', 'Remove the new agent again'], a: 1, why: 'The old Log Analytics agent still sends the same events. Set its connector to None. You also pay twice.' },
      { q: 'The connector for Azure DDoS Protection is never shown as connected.', o: ['The policy is missing an Owner', 'The log goes to another table', 'That is normal without an attack'], a: 2, why: 'It sends data only while an attack is going on.' },
    ],
  },
};
const P = ['', 'Activity log', 'Resource logs'], S = ['', 'Connector', 'Table'], H = ['', 'Azure Policy', 'By hand'];
const row = (l, ...c) => `<tr>${c.map((x, i) => `<td${i ? ` data-l="${l[i]}"` : ''}>${x}</td>`).join('')}</tr>`, head = l => `<thead><tr>${l.map(x => `<th>${x}</th>`).join('')}</tr></thead>`, t = x => `<code>${x}</code>`;

export default {
  id: '1-3a', minutes: 50, widgets: { route: lazy('route'), policy: lazy('policy') },
  summary: 'Pick the connector that brings a log into the table your rules read. Collect the logs of all Azure resources, old and new, with one policy.',
  sections: [
    { id: 'path', title: 'How a log gets into Sentinel', covers: [0], html: `
<p class="lede">Microsoft Sentinel detects only what reaches it. A <b>data connector</b> brings in one kind of source and decides in which table it lands.</p>
<div data-w="steps" data-d="path"></div>
<p>There are only four ways in, and the way follows from <b>what the source is</b>:</p>
<ul><li><b>A machine:</b> you can install a program on it.</li>
<li><b>An Azure resource:</b> it has a setting for its log.</li>
<li><b>A cloud service of Microsoft:</b> the data is already in Microsoft's hands, so you only approve it.</li>
<li><b>Any other product:</b> it has to give you access.</li></ul>
<div data-w="explorer" data-d="families"></div>` },
    { id: 'route', title: 'Choose the connector', covers: [0], html: `
<p class="lede">First see how an engineer works backward from the rule. Then do the same for ten sources.</p>
<div data-w="worked" data-d="example"></div>
<p><b>Your turn.</b> Two hints:</p>
<ul><li><b>Look at the box Rule</b> before you choose. It names the table.</li>
<li><b>Azure can manage an agent only on machines it knows.</b> A machine outside Azure becomes known through a program called <b>Azure Arc</b>, so that comes first.</li></ul>
<div data-w="route" data-d="route"></div>` },
    { id: 'list', title: 'The list to know', covers: [0], html: `
<p class="lede">The table tells you where the data comes from. Many exam questions show only a query, and you work back from it. You can derive most rows:</p>
<ul><li><b>Microsoft's own services</b> have tables of their own, named after what they hold, such as sign-ins.</li>
<li><b>Devices of any maker</b> share a table, named after the <b>format</b> they speak: Syslog or Common Event Format.</li>
<li><b>The exception is the Windows Security log.</b> There are three ways to collect it, so it has <b>three</b> possible tables. Built-in rules mostly read <code>SecurityEvent</code>.</li></ul>
<div class="fig"><div class="bar"><b>Source, connector, table</b></div><div class="scroll"><table class="t stk">${head(['Source', ...S.slice(1)])}<tbody>
${row(S, 'Windows Security log', 'Windows Security Events via AMA', t('SecurityEvent'))}
${row(S, 'Windows events from a collector', 'Windows Forwarded Events', t('WindowsEvent'))}
${row(S, 'Windows Application or System log', 'Plain Azure Monitor rule', t('Event'))}
${row(S, 'Windows DNS server', 'Windows DNS Events via AMA', t('ASimDnsActivityLogs'))}
${row(S, 'Windows Firewall', 'Windows Firewall Events via AMA', t('ASimNetworkSessionLogs'))}
${row(S, 'Linux, switches', 'Syslog via AMA', t('Syslog'))}
${row(S, 'Firewalls, proxies', 'Common Event Format via AMA', t('CommonSecurityLog'))}
${row(S, 'Cisco ASA or FTD firewall', 'Cisco ASA/FTD via AMA', t('CommonSecurityLog'))}
${row(S, 'Text or JSON file of an app', 'Custom logs via AMA', 'Your own, ending in ' + t('_CL'))}
${row(S, 'Changes to Azure resources', 'Azure Activity', t('AzureActivity'))}
${row(S, 'Azure Key Vault, Azure SQL', 'A connector for each', t('AzureDiagnostics'))}
${row(S, 'Sign-ins and directory changes', 'Microsoft Entra ID', `${t('SigninLogs')}, ${t('AuditLogs')}`)}
${row(S, 'Sign-ins by apps, not people', 'Microsoft Entra ID', `${t('AADNonInteractiveUserSignInLogs')} (for a user), ${t('AADServicePrincipalSignInLogs')} (for itself)`)}
${row(S, 'Risky users', 'Microsoft Entra ID', t('AADRiskyUsers'))}
${row(S, 'Exchange, SharePoint, Teams', 'Microsoft 365', t('OfficeActivity'))}
${row(S, 'Defender products', 'Microsoft Defender XDR', `${t('SecurityIncident')}, ${t('SecurityAlert')}, and tables such as ${t('DeviceEvents')}`)}
${row(S, 'Defender for Cloud alerts', 'Tenant-based Microsoft Defender for Cloud', t('SecurityAlert'))}
${row(S, 'Sensitivity labels', 'Microsoft Purview Information Protection', t('MicrosoftPurviewInformationProtection'))}
${row(S, 'Amazon Web Services', 'Amazon Web Services S3', `${t('AWSCloudTrail')} and others`)}
${row(S, 'Google Cloud', 'GCP Pub/Sub Audit Logs', t('GCPAuditLogs'))}
</tbody></table></div></div>
<h3>Three surprises to expect</h3>
<ul class="dense"><li><b>The workspace joined the Defender portal.</b> The Defender XDR connector then turns on by itself. Older connectors for single Defender products still look connected but carry no data.</li>
<li><b>Vulnerability tables.</b> Tables that begin with <code>DeviceTvm</code> are never sent to Sentinel. Search them in advanced hunting.</li>
<li><b>The old Log Analytics agent.</b> The Azure Monitor Agent replaces it. With both, you store and pay for each log twice. Set the old connector to <b>None</b>.</li></ul>
<h3>What each connector asks for</h3>
<ul class="dense">
<li><b>Any solution:</b> Microsoft Sentinel Contributor on the resource group, to install it from the Content hub.</li>
<li><b>Any connector:</b> read and write permission on the workspace.</li>
<li><b>Microsoft Entra ID and Defender XDR:</b> also Security Administrator in the tenant. Sign-in logs need Entra ID P1 or P2.</li>
<li><b>Agent:</b> machines reach the internet on port 443. Machines outside Azure need Azure Arc first.</li>
<li><b>Azure Policy:</b> Owner on every scope where you assign it.</li></ul>` },
    { id: 'check', title: 'Check that the data arrives', covers: [0], html: `
<p class="lede">A green status says that data came once. Only the table shows whether it still comes, and from which machines.</p>
<div data-w="ask" data-d="askGreen"></div>
<div data-w="kql" data-d="arrive"></div>
<details class="deep"><summary>Connect a source, step by step</summary><div><ol class="dense">
<li>Defender portal: <b>Microsoft Sentinel &gt; Content management &gt; Content hub</b>. Find the solution and install it.</li>
<li><b>Microsoft Sentinel &gt; Configuration &gt; Data connectors</b>. Choose the connector, then <b>Open connector page</b>.</li>
<li>Meet the prerequisites listed there, then connect.</li>
<li>Search the table. Do not trust the status alone.</li></ol><p>A newer page, <b>Setup &amp; configuration &gt; Data &amp; connectors</b>, puts connectors and tables together. It is in preview.</p></div></details>` },
    { id: 'azure', title: 'Azure: two kinds of logs', covers: [1], html: `
<p class="lede">The <b>activity log</b> records what is done <b>to</b> Azure resources. <b>Resource logs</b> record what happens <b>inside</b> them.</p>

<div class="scroll"><table class="t stk">${head(['', ...P.slice(1)])}<tbody>
${row(P, 'If it were a bank', 'The book that notes that a safe was bought, moved, or given a new lock', 'The book that notes who opened the safe and what they took')}
${row(P, 'Example', 'Someone deleted the vault', 'Someone read a secret in the vault')}
${row(P, 'Recorded without setup', 'Yes. Azure keeps it 90 days', '<b>No.</b> It can be very long, and you pay for it, so Azure starts it only when you ask')}
${row(P, 'Diagnostic setting', 'One for each subscription', 'One for each resource')}
${row(P, 'Table', t('AzureActivity'), `${t('AzureDiagnostics')}, or a table of its own`)}
${row(P, 'Cost to bring in', 'Free', 'You pay')}
</tbody></table></div>
<div data-w="triage" data-d="logs"></div>
<p>The activity log usually leaves out <b>read operations</b>, and it never shows requests that were <b>refused</b> for missing rights.</p>
<div data-w="ask" data-d="askPast"></div>` },
    { id: 'policy', title: 'One policy for all resources', covers: [1], html: `
<p class="lede">Each resource needs its own diagnostic setting, and by hand somebody will forget one. <b>Azure Policy</b> gives the setting to every resource in a scope.</p>
<ul><li><b>Scope:</b> where the policy counts. This is a resource group, a subscription, or a management group, which holds several subscriptions.</li>
<li><b>Owner:</b> the policy works through an account of its own, which must be given rights. Contributor can change resources but cannot give rights to others.</li>
<li><b>Remediation task:</b> a separate run of the policy over what exists already. Try the figure with and without it.</li></ul>
<div data-w="policy" data-d="policy"></div>
<div data-w="ask" data-d="askTouch"></div>
<div class="scroll"><table class="t stk">${head(['', ...H.slice(1)])}<tbody>
${row(H, 'Good for', 'Many resources, and those that come later', 'One resource, or a quick test')}
${row(H, 'Existing resources', 'Need a <b>remediation task</b>', 'You set each one')}
${row(H, 'New resources', 'Included by themselves', 'Forgotten, until someone notices')}
${row(H, 'You need', '<b>Owner</b> on the scope', 'Permission to change that resource')}
${row(H, 'Where', '<b>Launch Azure Policy Assignment wizard</b> on the connector page', '<b>Diagnostic settings</b> in the menu of the resource')}
</tbody></table></div>
<p>A connector that uses a policy is green only if data came in the last <b>14 days</b>.</p>
<div data-w="pick" data-d="fix"></div>
<details class="deep"><summary>Good to know about Azure logs</summary><div><ul class="dense">
<li>By hand for the activity log: Azure portal, <b>Monitor &gt; Activity log &gt; Export Activity Logs &gt; Add diagnostic setting</b>.</li>
<li>The policy works through a managed identity, an account of its own. That account needs rights such as Monitoring Contributor and Log Analytics Contributor to create the settings.</li>
<li>The remediation task box in the wizard works for a <b>subscription</b>. For a management group, create the task afterwards on the Remediation page of Azure Policy.</li>
<li>For a storage account, set the account itself <b>and</b> each part you use: blobs, files, queues, and tables.</li>
<li>If the Azure Activity page still shows an old connection method, disconnect that first.</li></ul></div></details>` },
  ],
  data,
  traps: [
    'The Security log lands in SecurityEvent, WindowsEvent, or Event, depending on how you collect it.',
    '"Connected" does not prove that data arrives. Search the table.',
    'You cannot install an agent on a firewall. It sends to a Linux forwarder.',
    'Machines outside Azure need Azure Arc before the agent.',
    'A policy covers new resources. Existing ones need a remediation task.',
    'Assigning the policy from a connector needs Owner. Contributor is not enough.',
    'Reading a secret is not in AzureActivity. It is in the resource log of the vault.',
    'The DeviceTvm tables never reach Sentinel. Search them in advanced hunting.',
  ],
  cards: [
    ['What does a data connector do?', 'It brings one kind of source into Sentinel and writes it to a particular table.'],
    ['Where do most connectors come from?', 'From a solution in the Content hub.'],
    ['Which table does Windows Security Events via AMA fill?', 'SecurityEvent'],
    ['Which table do Windows Forwarded Events go to?', 'WindowsEvent'],
    ['The Security log is collected with a plain Azure Monitor rule. Which table?', 'Event'],
    ['Which table holds firewall logs in Common Event Format?', 'CommonSecurityLog'],
    ['Which table holds plain Linux system logs?', 'Syslog'],
    ['Which table shows who deleted a virtual machine?', 'AzureActivity'],
    ['Which table do Key Vault logs go to?', 'AzureDiagnostics'],
    ['Which table shows activity in Exchange, SharePoint, and Teams?', 'OfficeActivity'],
    ['What does a server outside Azure need before the Azure Monitor Agent?', 'Azure Arc'],
    ['What is a data collection rule?', 'It tells the agent which logs to send, and where.'],
    ['What replaced the Log Analytics agent (MMA)?', 'The Azure Monitor Agent (AMA).'],
    ['Activity log or resource log: someone read a secret?', 'Resource log. It happens inside the vault.'],
    ['How long does Azure keep the activity log by default?', '90 days'],
    ['Are resource logs collected by default?', 'No. Each resource needs a diagnostic setting.'],
    ['What does a remediation task do?', 'It applies the policy to resources that already exist.'],
    ['Which role do you need to assign the policy from a connector?', 'Owner on the scope.'],
    ['When does a policy-based connector show green?', 'If data arrived in the last 14 days.'],
    ['Which license do Entra ID sign-in logs need?', 'Microsoft Entra ID P1 or P2.'],
  ],
  quiz: [
    { q: 'Contoso assigned the Azure Policy of the Key Vault connector last week. New vaults send logs, but vaults created last year do not. What should you do?', o: ['Assign the policy again with the same scope', 'Create a remediation task for the policy', 'Install the Azure Monitor Agent for the vaults', 'Wait until the connector has been on for 14 days'], a: 1, why: 'A policy acts on resources that are created or changed after it. The remediation task repairs the older ones. Assigning it again changes nothing.' },
    { q: 'A built-in rule reads this. The Security log of the servers is collected with a plain Azure Monitor data collection rule, and the rule never fires. Why?', x: 'SecurityEvent\n| where EventID == 4625\n| summarize count() by Account', o: ['The events land in the table Event', 'The events land in the table Syslog', 'Event 4625 is never collected', 'The rule needs unified roles'], a: 0, why: 'A plain rule writes to Event. Use the connector Windows Security Events via AMA, which writes to SecurityEvent.' },
    { q: 'Your firewall can send its log as plain syslog or in Common Event Format. Your rules need the source address and the action as separate columns. What do you choose?', o: ['Syslog via AMA, on the firewall', 'Syslog via AMA, on a Linux forwarder', 'Common Event Format via AMA, on the firewall', 'Common Event Format via AMA, on a Linux forwarder'], a: 3, why: 'Common Event Format has named fields, which fill the columns of CommonSecurityLog. A firewall cannot run the agent, so a Linux server receives the messages.' },
    { q: 'You must find out who read a secret from an Azure key vault. AzureActivity shows nothing. What do you need?', o: ['A longer retention for AzureActivity', 'The Microsoft Entra ID connector', 'The resource log of the vault', 'The Microsoft 365 connector'], a: 2, why: 'The activity log has only changes to the vault. Reading happens inside it and is in the resource log, which needs a diagnostic setting.' },
    { q: 'Servers in your own building do not appear in the list when you add machines to the Windows Security Events connector. What comes first?', o: ['Connect the servers to Azure Arc', 'Install the Log Analytics agent on them', 'Open port 514 on the servers', 'Make yourself Owner of the workspace'], a: 0, why: 'Azure can manage the agent only on machines it knows. Azure Arc adds machines outside Azure. The Log Analytics agent is the old one.' },
    { q: 'Forty subscriptions must send their activity log to Sentinel, and new subscriptions will follow. What takes the least work over time?', o: ['A diagnostic setting by hand for each subscription', 'An Azure Policy assignment on the management group', 'The Azure Monitor Agent in each subscription', 'A script that copies the log every 90 days'], a: 1, why: 'The policy reaches all subscriptions under the management group, including later ones. By hand, each new one could be forgotten.' },
    { q: 'You launch the policy wizard from the Azure Activity connector, but cannot assign the policy to the subscription. You have Contributor there. Which role do you need?', o: ['Microsoft Sentinel Contributor', 'Security Administrator', 'Monitoring Contributor', 'Owner'], a: 3, why: 'Assigning the policy needs Owner on the scope of the assignment. Contributor can change resources but not assign the policy.' },
    { q: 'After the workspace joined the Defender portal, the separate Defender for Endpoint connector no longer brings data. What should you do?', o: ['Disconnect it and connect it again', 'Choose the tables in the Defender XDR connector', 'Install the agent on all devices', 'Create a diagnostic setting for Defender'], a: 1, why: 'The Defender XDR connector turns on by itself and takes over. The old connector may still look connected, but it carries nothing.' },
    { q: 'Which two are recorded in the Azure activity log? (Choose two.)', o: ['A virtual machine was created', 'A file was downloaded from a storage account', 'A user got a role on a subscription', 'A request was refused because of missing rights', 'A user signed in to Microsoft Teams'], a: [0, 2], why: 'It records changes to Azure. Downloads are in the storage resource log, sign-ins are in SigninLogs, and refused requests are not recorded there at all.' },
    { q: 'A query for software weaknesses in DeviceTvmSoftwareInventory runs in Sentinel without an error, but is always empty. What is the reason?', o: ['The table needs 24 hours to fill', 'Your role does not allow it', 'Sentinel never gets this table', 'The table was renamed to DeviceInfo'], a: 2, why: 'Tables of Defender Vulnerability Management are not sent to Sentinel. Run the query in advanced hunting in Defender.' },
    { q: 'You move servers from the old Log Analytics agent to the Azure Monitor Agent. Now every event exists twice. What is the best fix?', o: ['Set the old connector to None', 'Remove duplicates in every rule', 'Collect half of the events with each agent', 'Move SecurityEvent to the data lake'], a: 0, why: 'Both agents send the same events, so you pay twice as well. Turning off the old collection solves both.' },
    { q: 'A connector that uses Azure Policy turned from green to gray. Nobody changed anything. What does that mean?', o: ['The policy was deleted', 'No data came for more than 14 days', 'The workspace is full', 'The remediation task has ended'], a: 1, why: 'The status is green only if data arrived in the last 14 days. A quiet resource can cause this, so search the table before you change anything.' },
    { q: 'Which connector brings in new mailbox rules and changes in SharePoint?', o: ['Microsoft Entra ID', 'Azure Activity', 'Microsoft 365', 'Windows Forwarded Events'], a: 2, why: 'Its table is OfficeActivity. Entra ID brings sign-ins and directory changes, and Azure Activity brings changes to Azure resources.' },
    { q: 'You set up logging for a storage account, but downloads of blobs do not appear. What did you probably miss?', o: ['The diagnostic setting for the blob part', 'The agent on the storage account', 'The Owner role on the workspace', 'The Azure Arc connection'], a: 0, why: 'The account and each of its parts (blobs, files, queues, tables) have separate settings. Downloads are logged by the blob part.' },
  ],
};

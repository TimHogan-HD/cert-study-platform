// Case study 1: a manufacturer with 2,000 devices. Automation, device groups, and response rights.
export default {
  id: 'case-plants', title: 'Tailwind Castings',
  tabs: [
    ['Overview', `
<p>Tailwind Castings makes metal parts for trucks. It has a head office and two plants, and 2,000 devices with Windows:</p>
<ul><li>1,600 office laptops, which run Windows 11</li><li>120 servers</li><li>280 control computers in the plants. Their names start with PLT-, and they run Windows 11 too</li></ul>
<p>The security team has four analysts and one engineer, Mira. They work on weekdays from 08:00 to 18:00. Each plant has two plant engineers, who look after the control computers. A separate cloud team owns the Azure subscription.</p>`],
    ['Existing environment', `
<p>All devices are onboarded to Microsoft Defender for Endpoint Plan 2, with Defender Antivirus as the active antivirus. Attack disruption is on. Configuration Manager installs software and updates on the control computers.</p>
<p>These are the Defender device groups:</p>
<table class="t"><thead><tr><th>Rank</th><th>Group</th><th>Rule</th><th>Level</th><th>User access</th></tr></thead><tbody>
<tr><td>1</td><td>All clients</td><td>System is Windows 11</td><td>Full</td><td>Analysts</td></tr>
<tr><td>2</td><td>Control computers</td><td>Name starts with PLT-</td><td>Semi, all folders</td><td>Analysts, Plant engineers</td></tr>
<tr><td>3</td><td>All servers</td><td>System is Windows Server</td><td>Full</td><td>Analysts</td></tr></tbody></table>
<p>The analysts and the plant engineers have a role with Response (manage) and Alerts (manage).</p>
<p>One Microsoft Sentinel workspace is connected to the Defender portal. Firewall logs, 300 GB a day, have gone to the data lake tier only since 2025. KQL jobs are in use. Playbooks are in the resource group rg-playbooks. Mira has Microsoft Sentinel Contributor and Logic App Contributor.</p>`],
    ['Problems', `
<ul>
<li>Plant engineers cannot open the control computers in the Defender portal.</li>
<li>Defender removed a file from PLT-031 without asking. A press stood still for three hours.</li>
<li>Mira built a playbook that asks a plant manager before an account is turned off. In the automation rule, the playbook is greyed out.</li>
<li>In a test, all attack surface reduction rules ran in Audit mode on the control computers. The rule Block process creations originating from PSExec and WMI commands had 5,200 events. Nearly all came from the Configuration Manager client.</li>
<li>An analyst hunts for control computers that contact an unknown address. The query ends with <b>summarize Connections = count() by DeviceName</b>. The action Isolate device cannot be selected for the results.</li>
</ul>`],
    ['Requirements', `
<ul>
<li>On control computers, a file may be removed only after a person approves. On all other devices, harmful files are removed at once.</li>
<li>Attack disruption must protect every device.</li>
<li>A control computer must keep its network connection while its press is running. The control software is signed by its vendor, not by Microsoft, and must keep running.</li>
<li>Software updates on the control computers must not fail.</li>
<li>Everyone gets the least privilege that is enough. Nobody in the security team may be able to assign roles in Azure.</li>
<li>Firewall logs must not be brought into the analytics tier, because of the cost.</li>
<li>If a control computer contacted an address on the company's block list, an analytics rule must raise an alert by the next morning. The first check must cover the past 90 days.</li>
</ul>`],
  ],
  qs: [
    { obj: '1-1d', q: 'You need to meet the requirements for file removal, and let the plant engineers open the control computers. What should you do?',
      o: ['Move the group Control computers to rank 1', 'Add the plant engineers to the user access of All clients', 'Set the level of All clients to Semi, all folders', 'Give the plant engineers a role with System settings'], a: 0,
      why: 'The control computers run Windows 11, so they join All clients at rank 1, with the level Full. In first place, their own group brings the right level and the right access. Changing All clients would affect every laptop.' },
    { obj: '1-1c', q: 'You plan the attack surface reduction rules for the control computers. What should you do with the rule about PSExec and WMI commands?',
      o: ['Leave it in Audit mode, and watch its events', 'Set it to Block, with an antivirus exclusion for the client', 'Set it to Warn, so that a user can unblock an update', 'Set it to Block, with EDR in block mode on each device'], a: 0,
      why: 'The Configuration Manager client works through WMI, so Block would stop the updates that must not fail. This rule ignores antivirus exclusions for files and folders. Warn stops the action as well, until somebody unblocks it.' },
    { obj: '1-1e', q: 'You need to make sure that the automation rule can run Mira\'s playbook. What should you do?',
      o: ['Ask the cloud team to give Sentinel access to rg-playbooks', 'Ask the cloud team to make Mira Owner of rg-playbooks', 'Give Mira the role Microsoft Sentinel Playbook Operator', 'Give the playbook\'s identity Microsoft Sentinel Responder'], a: 0,
      why: 'Sentinel\'s service account needs Automation Contributor on the resource group. Mira as Owner could grant that, but nobody in the security team may assign roles. The identity of the playbook matters only once it runs.' },
    { obj: '2-2b', q: 'A harmful, unsigned program runs on PLT-031 while its press is working. The file is on no other device. An analyst must stop it now. Which action meets the requirements?',
      o: ['Stop and quarantine file', 'Isolate device', 'Restrict app execution', 'Contain device'], a: 0,
      why: 'It stops only the harmful program. Isolating or containing the device cuts its connection. Restrict app execution allows only files signed by Microsoft, so the control software would stop too.' },
    { obj: '3-1c', q: 'The analyst needs to isolate control computers directly from the results of the hunting query. What should the analyst change?',
      o: ['Keep DeviceId in the result of the query', 'Get a role with Advanced live response', 'Run the query on the tables in Sentinel', 'Save the query as a shared query'], a: 0,
      why: 'Take actions needs DeviceId, and after this summarize only the name is left. The analysts already have Response (manage), which is enough to isolate. Actions work on Defender data only.' },
    { obj: '3-2a', q: 'You need to alert on control computers that contacted an address on the block list. Which solution meets the requirements?',
      o: ['A daily KQL job that saves matches to the analytics tier, and a rule on that table', 'A summary rule with a daily bin over the firewall table, and a rule on its table', 'A scheduled analytics rule that queries the firewall table in the data lake', 'A hunting query on the firewall table that runs when the Hunting page opens'], a: 0,
      why: 'A KQL job reads the lake, can look back 90 days, and brings up only the few matches. A summary rule cannot fill in the past, and an analytics rule cannot read a table that is only in the lake.' },
  ],
};

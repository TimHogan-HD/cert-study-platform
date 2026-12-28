// Case study 2: a hospital group. Sentinel roles, the cost and retention of logs, and data connectors.
export default {
  id: 'hospital', title: 'Alderbrook Hospitals',
  tabs: [
    ['Overview', `<p><b>Alderbrook Hospitals</b> runs five hospitals and one data center. It has 3,800 employees.</p>
<p>A security team of six works in the <b>Microsoft Defender portal</b>, with one <b>Microsoft Sentinel</b> workspace. A partner company covers the nights.</p>
<ul><li>Employees have <b>Microsoft 365 E3</b>. Nobody has an E5 license or an audit add-on.</li>
<li>All servers and workstations are in one Active Directory domain.</li>
<li>The workspace is connected to the Microsoft Sentinel data lake.</li></ul>`],
    ['Existing environment', `<p>All Azure subscriptions are in the management group <b>mg-care</b>. The workspace is in the resource group <b>rg-soc</b>. The playbooks are in <b>rg-soc-playbooks</b>. Sentinel already has permission to run them, and automation rules use them every day.</p>
<table class="t"><thead><tr><th>Table</th><th>Share of the bill</th><th>Analytics and total retention</th></tr></thead><tbody>
<tr><td>CommonSecurityLog</td><td>61%</td><td>90 days, 90 days</td></tr>
<tr><td>SecurityEvent</td><td>14%</td><td>90 days, 1 year</td></tr>
<tr><td>OfficeActivity</td><td>Free to bring in</td><td>90 days, 2 years</td></tr></tbody></table>
<ul><li>One analytics rule reads CommonSecurityLog. It uses only <b>denied</b> connections, which are 7% of the rows.</li>
<li><b>340 imaging workstations</b> control scanners. They run Windows and stand in the hospitals. The vendor forbids added software on them.</li>
<li>Three subscriptions hold <b>26 key vaults</b>. None of them sends logs.</li></ul>`],
    ['Problems', `<ul><li>The firewall log makes the bill grow each month.</li>
<li>The night partner can open incidents, but cannot start the finished playbook <b>Block account</b>.</li>
<li>In November, somebody read a password in a key vault. The team could not find out who it was.</li>
<li>Failed sign-ins on the imaging workstations are seen only when a technician complains.</li>
<li>The privacy officer asks which SharePoint files a ward clerk downloaded <b>seven months ago</b>. The clerk still works there and has an E3 license.</li></ul>`],
    ['Requirements', `<ul><li><b>Least privilege:</b> the night partner closes incidents and starts playbooks. It must not be able to change a playbook or a rule.</li>
<li><b>Firewall:</b> every connection, allowed or denied, must stay searchable for 18 months. The existing rule must keep working. The cost must go down.</li>
<li><b>Imaging workstations:</b> Security events must reach Sentinel within a few minutes. New workstations must be included without work on a list.</li>
<li><b>Key vaults:</b> all vaults must send their logs, today's and those that are created later, with the least effort.</li>
<li><b>Old connections:</b> each week, the team must compare the last week with 12 months of allowed connections, and get an <b>incident</b> for each server that contacts a new country.</li>
<li>No new licenses may be bought this year.</li></ul>`],
  ],
  qs: [
    { obj: '1-2a', q: 'You must give the night partner the access it needs. Which roles should you assign?', o: ['Microsoft Sentinel Responder on rg-soc, and Playbook Operator on rg-soc-playbooks', 'Microsoft Sentinel Responder on rg-soc, and Logic App Contributor on rg-soc-playbooks', 'Microsoft Sentinel Responder and Playbook Operator, both on rg-soc', 'Microsoft Sentinel Contributor on rg-soc, and Automation Contributor on rg-soc-playbooks'], a: 0, why: 'Responder closes incidents, and Playbook Operator starts playbooks in the resource group that holds them. Logic App Contributor would also start them, but it can change them, and the requirements forbid that.' },
    { obj: '1-2b', q: 'You must lower the cost of CommonSecurityLog. What should you do?', o: ['Create a split rule that matches denied connections, and keep both parts for 18 months', 'Create a filter rule that matches allowed connections, and keep the rest for 18 months', 'Move the whole table to the data lake tier, and keep it there for 18 months', 'Create a split rule that matches allowed connections, and keep both parts for 18 months'], a: 0, why: 'The denied 7% stay in the analytics tier for the rule, and the rest goes to the cheap data lake. Moving the whole table saves more, but the rule could not read it any longer.' },
    { obj: '1-3b', q: 'How should you collect the Security events of the imaging workstations?', o: ['Source initiated forwarding with Minimize Latency, and the agent on a collector', 'Source initiated forwarding with Minimize Bandwidth, and the agent on a collector', 'Collector initiated forwarding with Normal delivery, and the agent on a collector', 'Azure Arc and the Azure Monitor Agent on every workstation, with the Common set'], a: 0, why: 'Forwarding is part of Windows, so nothing is added to the workstations, and Group Policy includes new ones. The agent on each machine is the usual way, but the vendor forbids it. Minimize Bandwidth can wait 6 hours.' },
    { obj: '1-3a', q: 'How should you meet the requirement for the key vaults?', o: ['Assign the policy to mg-care, then create a remediation task in Azure Policy', 'Assign the policy to mg-care, and wait for the next evaluation of the vaults', 'Add a diagnostic setting to each of the 26 vaults, and send it to the workspace', 'Connect Azure Activity for the three subscriptions, and raise its retention'], a: 0, why: 'The policy covers vaults that are created later, and the remediation task repairs the 26 that exist. Settings by hand would miss new vaults. The activity log does not show who read a secret.' },
    { obj: '2-3a', q: 'Where can you find the answer for the privacy officer?', o: ['In the table OfficeActivity, with a query on the data lake', 'In the audit log, with a search in the Purview portal', 'In the audit log, after you create a one-year retention policy', 'In the SharePoint site, with a content search in eDiscovery'], a: 0, why: 'With E3, the audit log keeps records for 180 days, so seven months is too long, and a new policy brings nothing back. Sentinel keeps OfficeActivity for 2 years. A content search finds files, not who downloaded them.' },
    { obj: '3-2a', q: 'The allowed connections are now only in the data lake. How should you meet the requirement for old connections?', o: ['A weekly KQL job that writes matches to the analytics tier, and an analytics rule on them', 'A weekly analytics rule that reads the last 12 months of the table in the data lake', 'A hunting query on the data lake that is saved as a favorite, and run each Monday', 'A workbook that reads the data lake, with auto refresh set to once a day'], a: 0, why: 'A KQL job can read a year of lake data, and an analytics rule can turn its results into incidents. A rule alone would be the usual answer, but it cannot read a table that is only in the lake.' },
  ],
};

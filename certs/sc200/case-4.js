// Case study 4: an online retailer. Hunting over long periods, the data lake, and a shop that must stay online.
export default {
  id: 'case-shop', title: 'Birchwick Home Goods',
  tabs: [
    ['Overview', `
<p>Birchwick Home Goods sells furniture and kitchen goods, only online. It has 900 employees, one office, and two warehouses. The busiest time of the year is November to January.</p>
<p>The web shop runs on six Windows servers in Azure, WEB-01 to WEB-06. Each one handles a different part of the shop, so none can replace another.</p>
<p>The security team has five analysts and one engineer, Owen. The team hunts for threats every week.</p>`],
    ['Existing environment', `
<p>The company has Microsoft 365 E3, with Microsoft Defender for Endpoint Plan 2 as an extra license. All servers and laptops are onboarded.</p>
<p>One Microsoft Sentinel workspace is connected to the Defender portal. It joined the Sentinel data lake in 2025. These are the settings of the main tables:</p>
<table class="t"><thead><tr><th>Table</th><th>Analytics retention</th><th>Total retention</th></tr></thead><tbody>
<tr><td>CommonSecurityLog (firewall, 400 GB a day)</td><td>None, data lake tier only</td><td>3 years</td></tr>
<tr><td>SigninLogs</td><td>90 days</td><td>2 years</td></tr>
<tr><td>DeviceNetworkEvents, DeviceProcessEvents</td><td>30 days</td><td>30 days</td></tr></tbody></table>
<p>Five KQL jobs start every day at 02:00. Each one runs for 30 to 40 minutes.</p>
<p>The analysts have Security Reader in Microsoft Entra ID and Microsoft Sentinel Responder on the workspace. Only Owen can create jobs.</p>`],
    ['Problems', `
<ul>
<li>A partner reports that the address 203.0.113.140 has collected stolen payment cards since February. Nobody knows which servers of Birchwick have contacted it. A test query for this address took three minutes for one month of firewall logs.</li>
<li>WEB-03 shows signs of an unknown program that starts with Windows. No evidence has been saved yet.</li>
<li>Last week, Owen added a sixth daily KQL job, also at 02:00. It has never produced a result. The other five work.</li>
<li>In a hunt on device events, the trail ended after 30 days.</li>
<li>Owen wrote a KQL job that looks for slow password guessing in two years of sign-ins. It always stops before it is done. A test with four months of data took 40 minutes.</li>
</ul>`],
    ['Requirements', `
<ul>
<li>The answer about 203.0.113.140 must be one row for each server, with the number of connections since February. The question will be asked only once.</li>
<li>All servers of the web shop must stay reachable for customers during an investigation. Running programs, open connections, and startup entries must be saved before anything is changed.</li>
<li>The results of all daily jobs must be ready by 06:00. The five older jobs must not be changed.</li>
<li>Events of devices must be available for fast hunting and for Sentinel analytics rules for 90 days. They must be kept for 180 days in total.</li>
<li>The search for slow password guessing must cover two years at once. It must run each month without a person.</li>
<li>Analysts must be able to create and manage jobs in the data lake. Everyone gets the least privilege that is enough.</li>
<li>No new licenses may be bought, and no new resources may be created in Azure. Costs for storage must be as low as possible.</li>
</ul>`],
  ],
  qs: [
    { obj: '3-2a', q: 'You need to find out which servers contacted 203.0.113.140. The result must meet the requirements. What should you use?',
      o: ['A one-time KQL job on the data lake', 'A search job on CommonSecurityLog', 'A restore of CommonSecurityLog since February', 'A summary rule with a bin of one day'], a: 0,
      why: 'A KQL job can read the lake back to February and count the connections for each server. A search job finds the rows too, but it cannot count them. Restore does not work for a table that is only in the lake.' },
    { obj: '3-2a', q: 'You need to make the sixth KQL job produce its result. What should you do?',
      o: ['Start the sixth job at 04:00', 'Start the sixth job at 02:00 on a Large pool', 'Limit the sixth job to one hour of logs', 'Save the result of the sixth job in the data lake tier'], a: 0,
      why: 'Only five KQL jobs can run at once in a tenant, and a sixth is rejected, not queued. By 04:00 the other five are done, and there is time until 06:00. A shorter job would still be rejected at 02:00.' },
    { obj: '1-2b', q: 'You need to configure the retention of DeviceNetworkEvents and DeviceProcessEvents. What should you do?',
      o: ['Set analytics retention to 90 days and total retention to 180 days', 'Set analytics retention to 180 days and total retention to 180 days', 'Send the tables to the data lake tier only and keep them for 180 days', 'Buy Microsoft 365 E5 and keep the present settings of both tables'], a: 0,
      why: 'Ninety days stay fast and readable for analytics rules, and the other 90 days sit in the cheaper lake. With the lake tier only, rules could not read the tables in Sentinel. New licenses are ruled out.' },
    { obj: '1-2a', q: 'You need to let the analysts create and manage KQL jobs. Which role should you assign?',
      o: ['Security Operator', 'Microsoft Sentinel Contributor', 'Security Administrator', 'Log Analytics Contributor'], a: 0,
      why: 'Jobs in the data lake need Security Operator, Security Administrator, or Global Administrator in Microsoft Entra ID, and the first is the smallest. Microsoft Sentinel Contributor covers rules and workbooks in the workspace, but not these jobs.' },
    { obj: '2-2b', q: 'You start the investigation of WEB-03. What should you do first?',
      o: ['Collect an investigation package', 'Isolate the device from the network', 'Stop and quarantine the unknown program', 'Restart the server and run a full scan'], a: 0,
      why: 'The package saves processes, connections, and startup entries, and the server stays online. Isolation is the usual first step, but WEB-03 would then stop serving customers. The other actions change the server before the evidence is saved.' },
    { obj: '3-2b', q: 'You need a solution for the search for slow password guessing. What should you use?',
      o: ['A scheduled data lake notebook job', 'A notebook in a new Azure Machine Learning workspace', 'The same KQL job with a new start time', 'A hunting query on SigninLogs, marked as a favorite'], a: 0,
      why: 'Two years need about four hours. A KQL job stops after one hour, whenever it starts, and a notebook job may run for eight. A machine learning workspace would be a new Azure resource. A hunting query reads only the last 90 days.' },
  ],
};

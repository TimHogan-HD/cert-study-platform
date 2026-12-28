// Case study 3: a law firm with hybrid identity, after a phishing and identity attack. The company is made up.
export default {
  id: 'law', title: 'Maple Quay Legal',
  tabs: [
    ['Overview', `<p>Maple Quay Legal is a law firm with 640 employees in three offices. Courts send filings and deadlines by email, so staff depend on their mailboxes.</p>
<p>Four analysts and one security engineer protect the firm. They work in the Microsoft Defender portal. Nobody works at night.</p>`],
    ['Existing environment', `<p><b>Identity.</b> Accounts are created in Active Directory and synced to Microsoft Entra ID, with password hash sync. There are three domain controllers: DC-01, DC-02, and DC-03. DC-03 was added last week. Defender for Identity sensors run on DC-01 and DC-02.</p>
<p><b>Email.</b> All mailboxes are in Exchange Online. No mailbox is on hold.</p>
<table class="t"><thead><tr><th>Product</th><th>License or setting</th></tr></thead><tbody>
<tr><td>Defender for Office 365</td><td>Plan 1</td></tr>
<tr><td>Microsoft Entra ID</td><td>P2</td></tr>
<tr><td>Defender for Identity</td><td>All users</td></tr>
<tr><td>Microsoft Sentinel</td><td>Workspace connected to the Defender portal, data lake in use since spring 2026</td></tr>
</tbody></table>
<p><b>Microsoft Sentinel.</b> The table SigninLogs is in the analytics tier. Its analytics retention and total retention are both 90 days. Several analytics rules read it.</p>
<p>The connector Windows Security Events via AMA collects the set <b>Common</b> from all domain controllers.</p>`],
    ['Problems', `<p><b>The phish.</b> On Monday, 310 employees each received one copy of an email with the subject "Updated court fee account". Every copy has a different sender. All copies are still in the inboxes.</p>
<p><b>The account.</b> Ines, a paralegal, signed in on the fake page and passed multifactor authentication. Since then, an unknown device has used the session to read mail. The same account also signed in to a file server in the office.</p>
<p><b>The alert.</b> Last week, a DCSync alert named DC-03 as the source. The time matches the hour when DC-03 joined the domain and copied the directory. The engineer confirms this work.</p>
<p><b>The gaps.</b></p>
<ul><li>The engineer wrote an analytics rule for Kerberoasting. It reads event 4769 (Kerberos service tickets) from the domain controllers, and never finds a row.</li>
<li>During an earlier investigation, sign-ins older than 90 days were gone.</li></ul>`],
    ['Requirements', `<ul><li>No new licenses may be bought this year.</li>
<li>Recipients must be able to recover an email that the security team removes by mistake.</li>
<li>A stolen account must be shut out of the office network and the cloud on the same day.</li>
<li>Changes that affect the whole domain need proof of an attack.</li>
<li>Sign-in logs must be kept for three years, at the lowest cost. The existing analytics rules must continue to work.</li>
<li>New log collection must add as little data as possible.</li>
<li>Once a week, sign-ins from the last 12 months must be compared with a list of harmful addresses. An analytics rule must be able to read the matches.</li></ul>`],
  ],
  qs: [
    { obj: '2-1a', q: 'You need to remove the email "Updated court fee account" from the 310 mailboxes. The solution must meet the requirements. What should you do?', o: ['Search by subject in eDiscovery, then purge with the SoftDelete type', 'Search by subject in eDiscovery, then purge with the HardDelete type', 'Find the messages in Threat Explorer, then take the Soft delete action', 'Add the subject and all of the senders to the Tenant Allow/Block List'], a: 0, why: 'Deleting in Threat Explorer needs Plan 2, and no license may be bought. A search and purge in eDiscovery works without it. Recipients cannot recover a hard-deleted message.' },
    { obj: '2-1b', q: 'You need to shut the attacker out of the account of Ines. The solution must meet the requirements. What should you do?', o: ['Disable it in both directories, reset the password twice, and revoke sessions', 'Disable it in Microsoft Entra ID, reset the password once, and revoke sessions', 'Confirm the user as compromised, and require MFA for all risky sign-ins', 'Disable it in Active Directory, and wait until the next sync has finished'], a: 0, why: 'The account is synced and was used in the office and in the cloud. So act in both directories, reset twice in Active Directory, and end the stolen session. MFA was already passed in that session.' },
    { obj: '2-1c', q: 'You need to respond to the DCSync alert about DC-03 and prevent the same false alarm. The solution must meet the requirements. What should you do?', o: ['Install a Defender for Identity sensor on DC-03', 'Reset the KRBTGT password twice, 10 hours apart', 'Isolate DC-03 and remove it from the domain', 'Turn off replication between DC-03 and DC-01'], a: 0, why: 'Without a sensor, Defender for Identity may not know that DC-03 is a domain controller. Its replication was expected. Resetting KRBTGT affects the whole domain, and there is no proof of an attack.' },
    { obj: '1-2b', q: 'You need to change the retention of the table SigninLogs. The solution must meet the requirements. What should you configure?', o: ['Analytics tier, 90 days analytics and 3 years total retention', 'Analytics tier, 2 years analytics and 3 years total retention', 'Data lake tier only, with 3 years of total retention', 'Analytics tier, 90 days analytics and 90 days total retention'], a: 0, why: 'The rules keep reading the 90 days in the analytics tier, and the rest sits in the cheaper data lake. With the data lake tier only, the rules would stop working. Two years of analytics retention cost more.' },
    { obj: '1-3b', q: 'You need to make the Kerberoasting rule work. The solution must meet the requirements. What should you change in the data collection rule for the domain controllers?', o: ['Collect event 4769 with a custom XPath filter as well', 'Replace the set Common with the set All Security Events', 'Replace the set Common with the set Minimal', 'Collect the System log of the domain controllers as well'], a: 0, why: 'The set Common does not include event 4769. A custom filter adds just this event. The set All Security Events contains it too, but brings far more data than allowed.' },
    { obj: '3-2a', q: 'The new retention has been in place for more than a year. You need to build the weekly comparison of sign-ins with harmful addresses. The solution must meet the requirements. What should you create?', o: ['A scheduled KQL job that writes to the analytics tier', 'A summary rule that counts the sign-ins of each week', 'A hunting query that is marked as a favorite', 'A search job that is started again each week'], a: 0, why: 'A KQL job can read old data in the data lake, join it with a list, and save the matches where a rule can read them. A summary rule sees only new data, and a search job cannot join tables.' },
  ],
};

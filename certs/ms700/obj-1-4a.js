// Lesson 1.4a: external access, domain lists for single users, sharing levels for files, and who pays for outsiders.
// First of three lessons about outsiders: talk (here), let in (1.4b), share a room (1.4c).
import { outways, fedsim, spshare } from './fig-1-4a.js';
const row = (l, ...c) => `<tr>${c.map((x, i) => `<td${i ? ` data-l="${l[i]}"` : ''}>${x}</td>`).join('')}</tr>`;
const head = l => `<thead><tr>${l.map(x => `<th>${x}</th>`).join('')}</tr></thead>`;
const table = (l, rows) => `<div class="scroll"><table class="t${l.length > 3 || /<code/.test(rows) ? ' stk' : ''}">${head(l)}<tbody>${rows.map(r => row(l, ...r)).join('')}</tbody></table></div>`;

const data = {
  start: {
    problem: 'Contoso is building a web shop with Fabrikam. Mona writes to Pat at Fabrikam, and Teams refuses. Your settings allow every company in the world. <b>What is stopping the chat, and can you repair it alone?</b>',
    idea: 'A conversation between two companies has <b>two gatekeepers</b>. It gets through only when both sides allow it, for the company and for the person.',
    points: ['<b>Your side:</b> your organization, then your user', '<b>Their side:</b> their organization, then their user', '<b>Files</b> have a separate gate, in SharePoint'],
    know: ['Say which side blocks a chat, and which setting there', 'Give one team its own list of allowed companies', 'Choose a sharing level for the organization and for one site', 'Say who needs a license when outsiders join in'],
  },
  example: {
    title: 'The supplier that cannot be found', q: 'Hugo searches for Lena at Litware and finds nobody. Last week it worked. This case is made up.',
    rows: [
      ['Liam in Support still chats with Lena.', ['Did Litware block us?', 'Then Liam could not reach her either', 'So it is about Hugo'], 'Leave both organization settings alone.'],
      ['Hugo has the external access policy <b>Agencies</b>. It allows only two domains.', 'Litware is not one of them. The organization allows it, but a custom policy replaces that list.', 'Ask who gave Hugo the policy, and why.'],
      ['Marketing got it on Monday, for its advertising agencies.', ['Remove the policy from Hugo?', 'Then he could reach everybody', 'Marketing wanted a short list'], 'Add <b>litware.com</b> to the policy. All of Marketing gets it back.'],
    ],
    end: 'first find out who is affected: everybody, one person, or one partner. That names the side and the layer.',
  },
  askBoth: {
    q: 'Your organization allows only fabrikam.com. Chats with Fabrikam fail for everybody at Contoso. Your list has no spelling mistake. What do you do next?',
    o: [
      ['Change to Allow all external domains', false, 'Fabrikam is allowed on your side already. Would an even more open setting on your side reach the other side?'],
      ['Ask Fabrikam to allow contoso.com', true, 'Your side is right, and it fails for everybody. So the other gatekeeper is next, and only a Fabrikam administrator can change it.'],
      ['Invite the people from Fabrikam as guests', false, 'That gives them an account in your directory. Is an account needed just to chat?'],
      ['Give every user a custom policy', false, 'A policy replaces your own list. Is your own list the problem?'],
    ],
  },
  askCeil: {
    q: 'You want only Procurement to talk to outsiders. You turn external access off for the organization and give Procurement a policy with Allow all. What happens?',
    o: [
      ['Procurement can chat, all others cannot', false, 'That is the goal. But one of the two settings stands above every policy. Which one?'],
      ['Everybody can chat', false, 'Who would open it for people without the policy?'],
      ['Procurement can only answer, not start', false, 'That is a choice for personal accounts, not for companies.'],
      ['Nobody can chat', true, 'The switch is a ceiling for all policies. Leave it on, use an empty allow list for the organization, and give Procurement the policy.'],
    ],
  },
  askSite: {
    q: 'Legal must never share a file without sign-in. Marketing needs links that anyone can open. What do you set?',
    o: [
      ['The organization stays at Anyone, the Legal site gets stricter', true, 'A site may be stricter than the organization, but never more open. So the open level goes on top, and the exception on the site.'],
      ['The organization gets stricter, the Marketing site stays at Anyone', false, 'Can a site be more open than the organization?'],
      ['Two organization settings, one for each department', false, 'There is one level for the whole organization. Where is the second place for a level?'],
      ['A stricter external access policy for Legal', false, 'That policy decides about chats and meetings. Does it know about files?'],
    ],
  },
  askPay: {
    q: 'You invite 300 contractors with Gmail addresses to several teams. Which licenses do you buy for them?',
    o: [
      ['300 of the cheapest Microsoft 365 plan', false, 'Do guests need a Teams license from the company that invites them?'],
      ['Entra ID P1 for each contractor', false, 'P1 is about rules for other tenants. Does a person with Gmail have a tenant?'],
      ['One license for every five guests', false, 'Older material has such ratios. The current price page counts something else. What?'],
      ['None', true, 'Guest access is part of your subscription. Guest accounts are counted by active users in a month, and the first 50,000 are free for core features.'],
    ],
  },
  recall: { id: '14a', items: [
    ['Which four checks does a chat between two companies pass?', ['Two on each side:', 'Your organization settings and your user\'s policy', 'Their organization settings and their user\'s policy']],
    ['A custom policy and the organization list disagree. Which one counts?', 'The custom policy, in both directions. Only the switch for the whole organization stands above it.'],
    ['How do you let just one department talk to outsiders?', 'Keep external access on, clear the allowed list of the organization, and give the department a policy that allows its partners.'],
    ['Why can a guest chat in a team but not open its files?', 'Files live in SharePoint, which has its own sharing levels. Teams settings do not change them.'],
    ['Which way of working with outsiders needs Entra ID P1 on both sides?', 'Shared channels with another company. External access needs nothing extra, and guests are billed by monthly active users.'],
  ] },
  orgset: { title: 'What the organization allows today', q: 'Get-CsTenantFederationConfiguration', out: true },
  results: { title: 'Which setting decides?', items: [
    { q: 'The organization allows only litware.com. Farid\'s policy allows only fabrikam.com. Can he chat with Litware?', o: ['Yes, by the organization list', 'No, his policy replaces it', 'Yes, both lists are added'], a: 1, why: 'A custom policy with its own list takes the place of the organization list.' },
    { q: 'The organization blocks fabrikam.com. Ines has a policy with Allow all. Can she chat with Fabrikam?', o: ['Yes, her policy counts', 'No, a block always wins', 'Only in meetings'], a: 0, why: 'A policy can be more open than the organization list. Only the switch for the organization is a ceiling.' },
    { q: 'The organization blocks fabrikam.com. A person works at shop.fabrikam.com. What happens by default?', o: ['Blocked with the main domain', 'Blocked for calls only', 'Allowed, it is a subdomain'], a: 2, why: 'Subdomains are only blocked with BlockAllSubdomains.' },
    { q: 'AllowFederatedUsers is False. Omar has a policy with Allow all. Can he chat with Litware?', o: ['Yes, his policy counts', 'No, the switch is off', 'Yes, if Litware agrees'], a: 1, why: 'With the switch off, no policy can open anything.' },
    { q: 'One person at a large customer insults your staff. The customer is important. What do you do?', o: ['Block that user', 'Block the domain', 'Turn off chat for staff'], a: 0, why: 'The list of blocked users holds up to 200 people and leaves their company alone.' },
  ] },
  shell: {
    title: 'Try it: external access with PowerShell', tasks: [
      { id: '14a-look', t: 'Look', q: 'Before you change anything: <b>which domains are allowed, and which are blocked</b>, for the whole organization?', s: 'Get-CsTenant', a: 'Get-CsTenantFederationConfiguration', need: ['AllowedDomains', 'BlockedDomains'], hint: 'External access is also called <b>federation</b>. The command starts with <code>Get-CsTenantFederation</code>.', note: 'AllowAllKnownDomains is the default: everybody except the blocked list.' },
      { id: '14a-block', t: 'Block one', q: 'Staff get false prize messages from <b>prizes.example</b>, and also from its subdomains. Block them all.', s: '$x = New-CsEdgeDomainPattern -Domain "prizes.example"\n', a: '$x = New-CsEdgeDomainPattern -Domain "prizes.example"\nSet-CsTenantFederationConfiguration -BlockedDomains @{Add=$x} -BlockAllSubdomains $true', hint: 'Use <code>Set-CsTenantFederationConfiguration</code>. <code>@{Add=$x}</code> adds to the blocked list instead of replacing it.', note: 'Without BlockAllSubdomains, mail.prizes.example would still get through.' },
      { id: '14a-new', t: 'Own list', q: 'Make a policy named <b>Finance Partners</b>. People who have it may talk to <b>fabrikam.com</b> and to no other company.', s: 'New-CsExternalAccessPolicy ', a: 'New-CsExternalAccessPolicy -Identity "Finance Partners" -CommunicationWithExternalOrgs AllowSpecificExternalDomains -AllowedExternalDomains "fabrikam.com"', hint: '<code>-CommunicationWithExternalOrgs</code> takes the choice <code>AllowSpecificExternalDomains</code>. The list goes into <code>-AllowedExternalDomains</code>.', note: 'Up to 100 domains fit in one policy.' },
      { id: '14a-give', t: 'Assign', q: 'Give <b>Finance Partners</b> to Mona Haddad.', setup: 'New-CsExternalAccessPolicy -Identity "Finance Partners" -CommunicationWithExternalOrgs AllowSpecificExternalDomains -AllowedExternalDomains "fabrikam.com"', s: '', a: 'Grant-CsExternalAccessPolicy -Identity mona.haddad@contoso.com -PolicyName "Finance Partners"', hint: 'As with every policy, <b>Grant</b> assigns it. It wants <code>-Identity</code> and <code>-PolicyName</code>.', note: 'Mona no longer follows the organization list, not even where that list is more open.' },
      { id: '14a-only', t: 'All others out', q: 'Mona has her policy. Now <b>nobody without a policy</b> may talk to outsiders. Do not break Mona\'s policy.', setup: 'New-CsExternalAccessPolicy -Identity "Finance Partners" -CommunicationWithExternalOrgs AllowSpecificExternalDomains -AllowedExternalDomains "fabrikam.com"\nGrant-CsExternalAccessPolicy -Identity mona.haddad@contoso.com -PolicyName "Finance Partners"', s: 'Set-CsTenantFederationConfiguration ', a: 'Set-CsTenantFederationConfiguration -AllowedDomains $null', hint: 'Do not touch <code>AllowFederatedUsers</code>. Empty the allowed list: <code>-AllowedDomains $null</code>.', note: 'An empty allow list blocks everybody by default. AllowFederatedUsers stays True, so policies still work.' },
      { id: '14a-home', t: 'Personal accounts', q: 'Staff may write to people with a personal Teams account. <b>Those people must not find your staff or write first.</b>', s: 'Set-CsTenantFederationConfiguration ', a: 'Set-CsTenantFederationConfiguration -AllowTeamsConsumer $true -AllowTeamsConsumerInbound $false', hint: 'Two settings: <code>AllowTeamsConsumer</code> is the switch, <code>AllowTeamsConsumerInbound</code> decides who may start.', note: 'Your people must now start every such chat.' },
    ],
  },
  pays: { title: 'Who pays for what?', buckets: ['Nothing extra', 'Counted by active guests', 'Entra ID P1 with you', 'Entra ID P1 on both sides'], items: [
    ['Chat with a partner by external access', 'Nothing extra', 'External access has no license of its own.'],
    ['Files opened by 60,000 guests in a month', 'Counted by active guests', 'The first 50,000 active users a month are free.'],
    ['A shared channel with a partner company', 'Entra ID P1 on both sides', 'Both companies configure cross-tenant access.'],
    ['Trusting a partner\'s sign-in proof for guests', 'Entra ID P1 with you', 'Trust settings need P1 in the tenant that sets them.'],
    ['Letting only one partner group in as guests', 'Entra ID P1 with you', 'Rules for selected users, groups or apps need P1.'],
    ['One guest from a supplier in one team', 'Nothing extra', 'A few guests stay in the free part.'],
  ] },
};
const MODE = ['Choice', 'Who can chat with your people', 'Use it when'], POLT = ['Choice in the policy', 'In PowerShell', 'Effect'], LAYER = ['Setting', 'Organization', 'User policy'], CAN = ['', 'External access', 'Guest'], LV = ['Level', 'Who opens a file', 'Sign-in', 'In PowerShell'], PAY = ['', 'You', 'The other company'];

export default {
  id: '1-4a', minutes: 50, widgets: { outways: outways(0), fedsim, spshare },
  summary: 'Let your people talk to other companies, limit it for some of them, and decide who outside may open a file. You can also say who needs a license.',
  sections: [
    { id: 'ways', title: 'Talk, let in, or share a room', covers: [1], html: `
<p class="lede">Contoso and its partner Fabrikam work together more and more closely. That story runs through three lessons, and each step gives an outsider a little more.</p>
<div data-w="outways"></div>
<p>This lesson is the phone call: <b>external access</b>, also called federation. Everybody keeps their own account and stays in their own company.</p>
${table(CAN, [['<b>Chat, call, join meetings</b>', 'Yes', 'Yes'], ['<b>Be in a group chat</b>', 'Yes', 'Yes'], ['<b>Open teams and channels</b>', 'No', 'Yes'], ['<b>Share files in Teams</b>', 'No', 'Yes'], ['<b>Use Meet now</b>', 'No', 'Yes'], ['<b>Switch organization in Teams</b>', 'No', 'Yes'], ['<b>Your users find them by</b>', 'Exact email or SIP address', 'Being in a team together']])}
<details class="deep"><summary>Smaller differences</summary><div><ul class="dense">
<li><b>Out-of-office message:</b> your people see it for guests, not for external users.</li>
<li><b>Phone numbers of people who dial in:</b> guests see them. External users do not, by default.</li>
<li><b>Editing messages, Giphy, mentions, screen sharing:</b> work in one-to-one chats between two companies that use only Teams.</li>
<li><b>Skype</b> is gone. It stopped working with Teams on May 5, 2025, although some pages still describe it.</li></ul></div></details>` },
    { id: 'org', title: 'The rule for the whole organization', covers: [1], html: `
<p class="lede">By default, your people can talk to every company that also allows it. You can narrow that with one list for the organization.</p>
${table(MODE, [['<b>Allow all external domains</b>, the default', 'Everybody', 'You work with many companies'], ['<b>Allow only specific</b>', 'Only the listed domains', 'You know your partners'], ['<b>Block only specific</b>', 'Everybody except the listed domains', 'A few cause trouble'], ['<b>Block all</b>', 'Nobody', 'No outside contact is wanted']])}
<p>It is always one kind of list: allow <b>or</b> block. An allow list blocks everybody who is not on it.</p>
<div data-w="ask" data-d="askBoth"></div>
<h3>Where you do it</h3>
<ol><li>Open the Teams admin center: <b>Users &gt; External access</b>. Newer menu: <b>External collaboration &gt; External access</b>.</li>
<li>On <b>Organization settings</b>, choose the kind of list.</li>
<li>Add the domains, then <b>Done</b> and <b>Save</b>. A Teams Administrator may do this.</li></ol>
<h3>Special groups of outsiders</h3>
<ul><li><b>Personal Teams accounts:</b> allowed by default. A checkbox decides if they may write first. Without it, they cannot find your people.</li>
<li><b>Trial tenants,</b> companies with only trial licenses: blocked by default, and removed from existing chats. You can allow single ones.</li>
<li><b>Single people:</b> block up to 200 users. They also leave existing chats. This list is off by default.</li></ul>
<div class="callout trap"><b>Blocked is not locked out</b> People from a blocked domain can still join your meetings <b>anonymously</b>, if anonymous join is on. External access does not control that.</div>
<details class="deep"><summary>Subdomains, limits, and trial tenants in PowerShell</summary><div><ul class="dense">
<li>Blocking contoso.com does not block marketing.contoso.com. Set <code>BlockAllSubdomains</code> to true for that.</li>
<li>The organization lists hold up to 4,000 domains each.</li>
<li><code>-ExternalAccessWithTrialTenants</code> takes Allowed or Blocked. It needs Teams PowerShell 6.4.0 or later.</li>
<li><code>-AllowedTrialTenantDomains</code> lets single trial tenants in, while the others stay blocked.</li>
<li>Chat with personal accounts is not available in GCC, GCC High, or DoD.</li></ul></div></details>
<details class="deep"><summary>Let the security team block domains (preview)</summary><div><ul class="dense">
<li>Turn on <b>Allow my security team to manage blocked domains</b> on the same page.</li>
<li>The security team then adds domains in the Defender portal: <b>Tenant Allow/Block Lists &gt; Teams domains</b>.</li>
<li>It needs Defender for Office 365 Plan 1 or 2, and the choice Allow all or Block only specific.</li></ul></div></details>
<details class="deep"><summary>The new External collaboration pages and their modes</summary><div>${table(['Setting', 'Open', 'Controlled'], [['<b>Guest access</b>', 'On', 'On'], ['<b>B2B direct connect</b> (shared channels, lesson 1.4c)', 'Allowed for all', 'Blocked'], ['<b>Invite to and join shared channels</b>', 'On', 'On'], ['<b>Other organizations</b>', 'Allow all', 'Allow all'], ['<b>Personal accounts</b>', 'On', 'On'], ['<b>Trial tenants</b>', 'Off', 'Off']])}
<ul class="dense"><li>Since March 2026: <b>External collaboration &gt; Overview &gt; Change mode</b>. Controlled matches today's defaults. <b>Custom</b> sets each one.</li>
<li>A mode changes organization settings and Global policies. Custom policies stay as they are.</li>
<li>Only a Global Administrator can choose Open or change B2B direct connect here.</li></ul></div></details>` },
    { id: 'policy', title: 'A different rule for some people', covers: [2], html: `
<p class="lede">Finance may talk to one auditor, Marketing to everybody. An <b>external access policy</b> gives some people a list of their own.</p>
${table(POLT, [['<b>Use organization settings</b>, the default', '<code>OrganizationDefault</code>', 'Follows the organization list'], ['<b>Allow all</b>', '<code>AllowAllExternalDomains</code>', 'Everybody'], ['<b>Allow only specific</b>', '<code>AllowSpecificExternalDomains</code>', 'Only its own list'], ['<b>Block only specific</b>', '<code>BlockSpecificExternalDomains</code>', 'All except its own list'], ['<b>Block all</b>', '<code>BlockAllExternalDomains</code>', 'Nobody']])}
<p>Three rules explain every case:</p>
<ul><li><b>A custom policy replaces the organization list.</b> It can be stricter or more open. The two lists are never added.</li>
<li><b>The switch for the organization is a ceiling.</b> If external access is off there, no policy opens it.</li>
<li><b>The other company still decides for itself.</b></li></ul>
<div data-w="worked" data-d="example"></div>
<p><b>Your turn.</b> You administer both companies. Before you change a setting, read which side blocks.</p>
<div data-w="fedsim"></div>
<div data-w="ask" data-d="askCeil"></div>
<div data-w="pick" data-d="results"></div>
<h3>Where you do it</h3>
<ol><li>Open <b>Users &gt; External access</b>, the tab <b>Policies</b>, then <b>Add</b>.</li>
<li>Turn on <b>Manage external domains for this policy</b>.</li>
<li>Under <b>Allow or block external domains</b>, choose and add the domains. At most 100 fit in one policy.</li>
<li>Save, then assign it to users or a group.</li></ol>
<div class="callout note"><b>Newer than many books</b> Domain lists in a policy came in November 2025. Older material says that every user shares one list.</div>
<details class="deep"><summary>Global policy, and group chats with two companies</summary><div><ul class="dense">
<li>The Global policy can only use the organization settings for domains.</li>
<li><code>FederatedBilateralChats</code> limits the user's external group chats to two organizations in total. It is off by default, and does not touch meetings or channels.</li>
<li>These policies do not limit guests or shared channels.</li></ul></div></details>` },
    { id: 'shell', title: 'Do it with PowerShell', covers: [1, 2], html: `
<p class="lede">The command names say <b>federation</b>, the older word for external access. Two families match the two layers.</p>
${table(LAYER, [['<b>Command</b>', '<code>Set-CsTenantFederationConfiguration</code>', '<code>Set-CsExternalAccessPolicy</code>'], ['<b>Other companies</b>', '<code>AllowFederatedUsers</code>', '<code>EnableFederationAccess</code>'], ['<b>Which domains</b>', '<code>AllowedDomains</code>, <code>BlockedDomains</code>', '<code>CommunicationWithExternalOrgs</code> and its two lists'], ['<b>Personal accounts</b>', '<code>AllowTeamsConsumer</code>', '<code>EnableTeamsConsumerAccess</code>'], ['<b>They may write first</b>', '<code>AllowTeamsConsumerInbound</code>', '<code>EnableTeamsConsumerInbound</code>']])}
<p>For personal accounts too, both layers must say yes.</p>
<div data-w="pwsh" data-d="shell"></div>
<details class="deep"><summary>An allow list, a group, and blocked people</summary><div><div data-w="pscode" data-d="more"></div></div></details>
<div class="callout note"><b>Two details</b> <code>AllowedDomains</code> does not take a plain name, so you build a list first. The console shows the settings of this lesson. The real output has more.</div>` },
    { id: 'files', title: 'Files have their own gate', covers: [3], html: `
<p class="lede">Channel files live in SharePoint, chat files in OneDrive. So a file has a gate of its own, after everything Teams allows.</p>
${table(LV, [['<b>Anyone</b>', 'Whoever holds the link. Only files and folders, not sites', 'None', '<code>ExternalUserAndGuestSharing</code>'], ['<b>New and existing guests</b>', 'Invited people, who are added to your directory', 'Yes, or a code', '<code>ExternalUserSharingOnly</code>'], ['<b>Existing guests</b>', 'Only guests who are already in your directory', 'Yes', '<code>ExistingExternalUserSharingOnly</code>'], ['<b>Only people in your organization</b>', 'Nobody outside', 'External sharing is off', '<code>Disabled</code>']])}
<p>You set a level in three places. <b>SharePoint for the organization is the upper limit</b> for the other two.</p>
<div data-w="spshare"></div>
<div data-w="ask" data-d="askSite"></div>
<h3>The levels you start with</h3>
<ul><li><b>SharePoint and OneDrive,</b> organization: Anyone.</li>
<li><b>The site of a team:</b> New and existing guests, if group owners may add outsiders. Otherwise, Existing guests.</li>
<li><b>Sites without a group:</b> Only people in your organization. The root site: Anyone.</li></ul>
<h3>Where you do it</h3>
<ul class="dense"><li><b>Organization:</b> SharePoint admin center, <b>Policies &gt; Sharing</b>. A SharePoint Administrator sets both sliders there.</li>
<li><b>One team:</b> <b>Sites &gt; Active sites</b>, the site, <b>Settings &gt; More sharing settings</b>.</li>
<li><b>A private or shared channel:</b> it has its own site. In Active sites, select the number under <b>Channel sites</b>.</li></ul>
<div class="callout trap"><b>Turning it off is not final</b> Guests usually lose access within an hour. If you turn sharing on again, their access returns. First close the sites that should stay shut.</div>
<details class="deep"><summary>More sharing settings</summary><div><ul class="dense">
<li><b>Domains:</b> one allow or block list, up to 5,000 domains.</li>
<li><b>Security groups:</b> only chosen people may share externally. This does not stop guests being added through Teams.</li>
<li><b>Links:</b> default type and permission, and an expiry for Anyone links. A shorter expiry counts for old links too, a longer one does not.</li>
<li><b>Guests:</b> access that expires, and signing in again after some days.</li>
<li><b>File requests</b> need OneDrive at Anyone, and Anyone links with edit permission.</li></ul>
<div data-w="pscode" data-d="spo"></div></div></details>
<details class="deep"><summary>Changed in 2026: guests instead of codes</summary><div><ul class="dense">
<li>New external sharing in commercial tenants now always makes a guest account in Entra. <code>EnableAzureADB2BIntegration</code> no longer changes that.</li>
<li>From October 2026, SharePoint retires its own one-time codes. People without a guest account lose older links to specific people.</li>
<li>The repair: make a guest with the same email address, or share any item with them again.</li>
<li>One-time codes by email from Entra stay.</li></ul></div></details>
<h3>Three lists of domains</h3>
<p>Blocking a company in one list does nothing in the other two:</p>
${table(['List', 'What it stops', 'Size', 'People already in'], [['<b>Teams external access</b>', 'Chats, calls, and meetings', '100 in a policy, 4,000 for the organization', 'Can still join meetings anonymously, if allowed'], ['<b>Entra collaboration restrictions</b>', 'Invitations of guests', '25 KB, about 1,600 domains', 'Keep their access'], ['<b>SharePoint and OneDrive</b>', 'Sharing files, folders, and sites', '5,000', 'Not documented']])}` },
    { id: 'pay', title: 'Who needs a license?', covers: [0], html: `
<p class="lede">Outsiders do not need a Teams license from you. What costs something is <b>trust between tenants</b> and very many guests.</p>
${table(PAY, [['<b>External access</b>', 'Nothing extra', 'Nothing extra'], ['<b>Guest access</b>', 'Free up to 50,000 active guests a month, then billed', 'Nothing'], ['<b>Shared channel</b>', 'Entra ID P1', 'Entra ID P1'], ['<b>Multitenant organization</b>', 'Entra ID P1 for each employee', 'Entra ID P1 for each employee']])}
<p>Guests are counted as <b>monthly active users</b> (MAU): different guests who sign in within a calendar month. A guest who stays away costs nothing.</p>
<div data-w="ask" data-d="askPay"></div>
<div data-w="sorter" data-d="pays"></div>
<details class="deep"><summary>Billing for many guests</summary><div><ul class="dense">
<li>Guest access is part of Microsoft 365 Business Standard, Enterprise, and Education.</li>
<li>Link your tenant to an Azure subscription: Entra admin center, <b>External Identities &gt; Overview &gt; Linked subscriptions</b>.</li>
<li>The person who links it needs at least <b>Contributor</b> on the subscription or resource group.</li>
<li>Only accounts of the type Guest count. Employees from your own other tenants are type Member, and are not counted.</li></ul></div></details>
<details class="deep"><summary>Other features that need a license</summary><div><ul class="dense">
<li><b>Trust settings,</b> and rules for selected users, groups, or apps of a partner: Entra ID P1 with you.</li>
<li><b>Copying user accounts to another tenant</b> (cross-tenant sync): P1 for each copied user, only in their home tenant.</li>
<li><b>Copying groups,</b> or copying to another Microsoft cloud: Entra ID Governance or Entra Suite.</li>
<li><b>Blocking guests for one group</b> by a group setting: Entra ID P1.</li>
<li><b>Smart access reviews for guests:</b> the add-on ID Governance for guests, also billed by active users.</li></ul></div></details>` },
  ],
  data: { ...data,
    more: { title: 'Two partners, a group, and a blocked person', q: '# only two partners for the whole organization\n$x = New-CsEdgeDomainPattern -Domain "fabrikam.com"\n$y = New-CsEdgeDomainPattern -Domain "litware.com"\n$allow = New-CsEdgeAllowList -AllowedDomain $x,$y\nSet-CsTenantFederationConfiguration -AllowedDomains $allow\n\n# a policy for a group\nNew-CsGroupPolicyAssignment -GroupId $group -PolicyType ExternalAccessPolicy -PolicyName "Finance Partners" -Rank 1\n\n# block one person\nSet-CsTeamsExternalAccessConfiguration -Identity Global -BlockExternalAccessUserAccess $true\nSet-CsTeamsExternalAccessConfiguration -Identity Global -BlockedUsers @("max@prizes.example")' },
    spo: { title: 'A domain list for file sharing', q: 'Connect-SPOService -Url https://contoso-admin.sharepoint.com\nSet-SPOTenant -SharingDomainRestrictionMode AllowList -SharingAllowedDomainList "fabrikam.com litware.com"\nGet-SPOTenant | Select-Object SharingCapability, OneDriveSharingCapability' },
  },
  traps: [
    'Allow all on your side is not enough. The other company must allow you too.',
    'A custom external access policy replaces the organization list. The lists are not added.',
    'AllowFederatedUsers set to False stops everybody, also people with an open policy.',
    'Blocking a domain does not block its subdomains.',
    'People from a blocked domain can still join meetings anonymously, if that is allowed.',
    'Blocking a domain in external access does not stop guest invitations or file sharing.',
    'A site can be stricter than the organization, never more open. The same holds for OneDrive.',
    'ExternalUserSharingOnly sounds strict, but it means new and existing guests.',
  ],
  cards: [
    ['What does external access allow?', 'Finding, chatting, calling, and meeting people in other companies. No teams and no files.'],
    ['What is the default for external domains?', 'Allow all external domains.'],
    ['Which four checks decide about a chat with another company?', 'Organization and user policy on your side, and the same two on the other side.'],
    ['Which setting is a ceiling for all external access policies?', 'AllowFederatedUsers, the switch for the whole organization.'],
    ['How many domains fit in one external access policy?', '100'],
    ['Which domain choice can the Global external access policy have?', 'Only the organization settings.'],
    ['How do you let only one department talk to outsiders?', 'Leave AllowFederatedUsers True, clear the allowed domains, and give the department a policy.'],
    ['How do you block subdomains too?', 'Set BlockAllSubdomains to true.'],
    ['How many single external users can you block?', 'Up to 200.'],
    ['What is the default for trial-only tenants?', 'Blocked. AllowedTrialTenantDomains lets single ones in.'],
    ['Which setting stops personal Teams accounts from writing first?', 'AllowTeamsConsumerInbound set to false.'],
    ['What does the security team need to manage blocked Teams domains?', 'Defender for Office 365 Plan 1 or 2, and the mode Allow all or Block only specific.'],
    ['Name the four sharing levels, from open to closed.', 'Anyone, New and existing guests, Existing guests, Only people in your organization.'],
    ['What is the default sharing level of the organization?', 'Anyone, for SharePoint and OneDrive.'],
    ['Where do you change sharing for one team?', 'SharePoint admin center, Active sites, the site, Settings, More sharing settings.'],
    ['How many domains fit in the SharePoint domain list?', '5,000'],
    ['What does FederatedBilateralChats do?', 'It limits external group chats of a user to two organizations in total.'],
    ['Do guests need a Teams license from you?', 'No. They are counted by monthly active users, and the first 50,000 are free for core features.'],
    ['Who needs Entra ID P1 for a shared channel with a partner?', 'Both companies.'],
    ['Who may set external access, and who may set SharePoint sharing?', 'Teams Administrator, and SharePoint Administrator.'],
    ['Which role does the person need who links an Azure subscription for guest billing?', 'Contributor on the subscription or resource group.'],
  ],
  quiz: [
    { q: 'Contoso uses Allow all external domains. Users cannot start chats with anyone at Fabrikam. Chats with other companies work. What is the most likely cause?', o: ['Guest access is off in the Contoso tenant', 'Fabrikam does not allow the Contoso domain', 'The users need an Entra ID P1 license', 'Anonymous join is off in the meeting settings'], a: 1, why: 'Both companies must allow each other, and Contoso allows everybody. Guest access is a separate feature that chats between companies do not need.' },
    { q: 'All 2,000 employees may talk to every company. A new rule says that 40 traders may only talk to two banks. Other employees must not notice anything. What should you do?', o: ['Set the organization to Allow only and add the two banks', 'Block all the other external domains for the whole organization', 'Assign the traders an external access policy with the two banks', 'Turn off guest access for the 40 traders and the two banks'], a: 2, why: 'A custom policy with its own allow list replaces the organization settings, only for the traders. A change to the organization list would hit all 2,000 people.' },
    { q: 'Only the procurement department may talk to outsiders. You assign it an external access policy with Allow all. What do you set for the organization?', o: ['AllowFederatedUsers True, with an empty allowed list', 'AllowFederatedUsers False, with an empty allowed list', 'AllowFederatedUsers False, with all domains allowed', 'AllowFederatedUsers True, with all domains allowed'], a: 0, why: 'The empty list blocks everybody who has no policy. With AllowFederatedUsers False, the policy of the department would not work either.' },
    { q: 'You block adatum.com for the organization. Users still get chats from people at sales.adatum.com. What should you do?', o: ['Set the organization to Block all external domains', 'Add the user names to the list of blocked users', 'Turn off access for trial-only tenants', 'Turn on the blocking of all subdomains'], a: 3, why: 'By default, a blocked domain does not include its subdomains. BlockAllSubdomains adds them, without touching other companies.' },
    { q: 'You block the domain of a competitor in external access. The next day, one of its employees takes part in a Teams meeting at your company. How is this possible?', o: ['The person joined the meeting anonymously', 'The block needs seven days to take effect', 'Meetings ignore every setting for outsiders', 'The person has a license for Teams Premium'], a: 0, why: 'External access checks the company identity. Someone who joins without signing in has none, so anonymous join decides.' },
    { q: 'Read the output. Which outside companies can Farid chat with, if they allow it?', x: 'Organization\nAllowFederatedUsers : True\nAllowedDomains      : {litware.com}\n\nPolicy of Farid\nCommunicationWithExternalOrgs :\n  AllowSpecificExternalDomains\nAllowedExternalDomains : {fabrikam.com}', o: ['Litware only', 'Litware and Fabrikam', 'Fabrikam only', 'No company at all'], a: 2, why: 'His policy has its own list, and it replaces the list of the organization. The two lists are not added.' },
    { q: 'A small supplier uses Teams with trial licenses only. Your users cannot find its people. You must allow this supplier, and keep other trial tenants out. What should you do?', o: ['Set ExternalAccessWithTrialTenants to Allowed', 'Add the supplier to AllowedTrialTenantDomains', 'Set the organization to Allow all external domains', 'Give the supplier a policy with Allow all domains'], a: 1, why: 'The list opens the door for one trial tenant, and the others stay blocked. Allowed would open it for every trial tenant. You cannot assign policies to people in another tenant.' },
    { q: 'Staff should be able to write to people with personal Teams accounts. Those people must not be able to find staff or write first. Which setting do you change?', o: ['AllowTeamsConsumer to False', 'BlockAllSubdomains to True', 'AllowFederatedUsers to False', 'AllowTeamsConsumerInbound to False'], a: 3, why: 'Inbound decides who may start. AllowTeamsConsumer False would stop these chats in both directions.' },
    { q: 'Guests in every team can chat, but get access denied when they open Files. What should you check first?', o: ['The sharing level for the organization in SharePoint', 'The guest access switch in the Teams admin center', 'The external access policy of each team owner', 'The messaging policy that is assigned to guests'], a: 0, why: 'Files live in SharePoint, and all teams are affected, so the organization level comes first. Guest access must be on, or the guests could not chat in the team.' },
    { q: 'Marketing shares files by links that anyone can open. The team Legal must never do that. What should you do?', o: ['Set the organization to New and existing guests', 'Block the external domains of all Legal partners', 'Set the Legal site to New and existing guests', 'Turn off guest access while Legal is working'], a: 2, why: 'A site may be stricter than the organization. A lower level for the organization would also take the links away from Marketing.' },
    { q: 'You want to set a team\'s site to Anyone. The option is not available. What is the reason?', o: ['The team does not have any guests yet', 'The organization level is stricter', 'Only the team owner sees it', 'OneDrive is set to Anyone'], a: 1, why: 'The organization level is the upper limit for every site. Whether a guest is already in the team does not matter.' },
    { q: 'Your company invites 120 contractors to its teams. Some use Gmail addresses. What do you have to buy so that they can work in Teams?', o: ['120 Microsoft 365 E3 licenses', '120 Microsoft Entra ID P1 licenses', 'One Teams Premium license for each team', 'Nothing beyond your present subscription'], a: 3, why: 'Guest access is included. Guests are counted by monthly active users, and 120 is far below the free 50,000.' },
    { q: 'Contoso and a partner want to work in a shared channel. Contoso has Entra ID P1, the partner has Entra ID Free. What is required?', o: ['P1 for the partner tenant too', 'A second P1 license at Contoso', 'A guest account for each person', 'Teams Premium in both tenants'], a: 0, why: 'B2B direct connect needs Entra ID P1 in both tenants. Guest accounts cannot be used in shared channels.' },
    { q: 'Which two statements about domain lists are correct? (Choose two.)', o: ['The Teams list also stops guest invitations', 'An external access policy holds up to 100 domains', 'SharePoint uses the list from external access', 'A policy list and the organization list are added', 'The SharePoint list holds up to 5,000 domains'], a: [1, 4], why: 'Teams, Entra, and SharePoint each keep their own list. A policy list replaces the organization list, it is not added to it.' },
    { q: 'You want security analysts to block Teams domains in the Defender portal. The option has no effect at the moment. Which organization setting prevents it?', o: ['Personal accounts are allowed', 'Trial tenants are blocked', 'Allow only specific domains', 'Allow all external domains'], a: 2, why: 'The list in Defender only works with Allow all or Block only specific. With an allow list, every other domain is blocked already.' },
  ],
};

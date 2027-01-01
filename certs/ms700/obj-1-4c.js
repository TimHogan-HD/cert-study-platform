// Lesson 1.4c: shared channels with other companies, the two-way settings in Entra behind them, and multitenant organizations.
// Third of three lessons about outsiders, after external access (1.4a) and guest access (1.4b).
import { outways } from './fig-1-4a.js';
import { twotenants } from './fig-1-4c.js';
const row = (l, ...c) => `<tr>${c.map((x, i) => `<td${i ? ` data-l="${l[i]}"` : ''}>${x}</td>`).join('')}</tr>`;
const head = l => `<thead><tr>${l.map(x => `<th>${x}</th>`).join('')}</tr></thead>`;
const table = (l, rows) => `<div class="scroll"><table class="t${l.length > 3 || /<code/.test(rows) ? ' stk' : ''}">${head(l)}<tbody>${rows.map(r => row(l, ...r)).join('')}</tbody></table></div>`;

const data = {
  start: {
    problem: 'Pat is a guest at Contoso, and tired of switching between two companies in Teams all day. Contoso offers a shared channel. But Teams refuses to add Pat. <b>What is missing, and on which side?</b>',
    idea: 'A shared channel is a room with <b>two doors</b>. Contoso must let Fabrikam <b>in</b>, and Fabrikam must let its people <b>out</b>. By default, both doors are closed.',
    points: ['<b>Inbound:</b> their people come to our channels', '<b>Outbound:</b> our people go to their channels', '<b>One company, several tenants:</b> there is a closer way'],
    know: ['Open the two settings that let a partner into a shared channel', 'Say why MFA can block a partner, and repair it', 'Choose between external access, guests, shared channels, and a multitenant organization', 'Set up a multitenant organization in the right order'],
  },
  example: {
    title: 'Access in only one direction', q: 'Litware people work in a Contoso channel. Now Litware wants to add Hugo to one of its own, and it fails. This case is made up.',
    rows: [
      ['Lena works in the Contoso channel every day.', ['So the two companies trust each other?', 'Only in one direction', 'Lena uses Contoso inbound and Litware outbound'], 'Write down the direction that fails: Hugo goes to Litware.'],
      ['Hugo is at home at Contoso, and Litware is the host.', 'That direction needs the other two: Contoso <b>outbound</b> and Litware <b>inbound</b>.', 'Check Contoso outbound first, because you can.'],
      ['Contoso outbound for Litware is blocked.', 'That is the default. Nobody needed it before.', 'Open it. Then ask Litware for its inbound setting.'],
    ],
    end: 'ask who travels, and where to. Outbound belongs to the traveler\'s home, inbound to the host.',
  },
  askGuest: {
    q: 'Pat has a guest account at Contoso. A channel owner types Pat\'s name to add that account to a shared channel. What happens?',
    o: [
      ['It works, because Pat is in the directory', false, 'A shared channel is made for people who stay in their own tenant. Which account does it want?'],
      ['It works after Pat becomes a team owner', false, 'A guest cannot own a team. And is the role the problem?'],
      ['It fails, because guests cannot be added', true, 'Not even a guest who was changed to the type Member. Pat must be added with the Fabrikam account, as an external participant.'],
      ['It works if the guest type is set to Member', false, 'Microsoft names this case. The account is still a guest account from outside. What else could be added?'],
    ],
  },
  askSide: {
    q: 'Contoso allows Fabrikam inbound. Invitations from Contoso still fail. A colleague wants to open Contoso\'s outbound setting too. Does that help?',
    o: [
      ['No, Fabrikam must open its outbound setting', true, 'Fabrikam people travel to Contoso. So their home must let them out, and only Fabrikam can change that.'],
      ['Yes, a channel needs both directions', false, 'Nobody from Contoso travels here. Whose people go where?'],
      ['Yes, because the reply goes out again', false, 'These settings are about people who take part, not about single messages.'],
      ['No, Fabrikam must open its inbound setting', false, 'Inbound at Fabrikam is for people who come to Fabrikam. Who travels here?'],
    ],
  },
  askTrust: {
    q: 'Your Conditional Access policy wants MFA from all outsiders. Why is a direct connect user blocked, although their own company uses MFA?',
    o: [
      ['The user has to register for MFA with you', false, 'A guest could. But does a direct connect user have an account with you?'],
      ['Direct connect does not support MFA', false, 'It does support policies that ask for MFA. What is missing is the proof. Where was it given?'],
      ['The external access policy blocks the user', false, 'That one decides about chats and meetings between companies. The message here comes from the sign-in.'],
      ['Your tenant does not accept their proof yet', true, 'They have no account with you, so they cannot register there. Turn on inbound trust for the MFA of the partner tenant.'],
    ],
  },
  askMto: {
    q: 'Contoso bought Fabrikam. Yesterday both tenants joined one multitenant organization. Nobody finds a colleague from the other tenant in Teams. Why?',
    o: [
      ['The two tenants must be merged first', false, 'The feature exists so that they can stay separate. What does it do with user accounts?'],
      ['Each person needs a guest invitation', false, 'The accounts are made in bulk, and not as guests. Did somebody start that?'],
      ['Joining does not copy any accounts', true, 'It only prepares the way. Each tenant must share its users, and for Teams both directions are needed.'],
      ['It takes seven days until chats work', false, 'People search can take that long. But something has to happen before any waiting begins.'],
    ],
  },
  recall: { id: '14c', items: [
    ['Which two Entra settings let Pat from Fabrikam into a Contoso channel?', 'Contoso inbound and Fabrikam outbound, both for B2B direct connect. Both are blocked by default.'],
    ['Why can a guest not simply be added to a shared channel?', 'Shared channels want the account from home, through B2B direct connect. Guest accounts are never accepted, even with the type Member.'],
    ['Why does a partner need your trust setting when you ask for MFA?', 'The partner has no account with you, so nobody can register for MFA there. You must accept the proof from their home tenant.'],
    ['When do you choose a guest instead of a shared channel?', ['When the shared channel cannot do it:', 'Access to a whole team', 'People without an Entra organization, such as Gmail', 'A partner without Entra ID P1']],
    ['What does a multitenant organization not do by itself?', ['Three things stay your work:', 'Sharing the users of each tenant', 'External access for chats and calls', 'Direct connect for shared channels']],
  ] },
  which: { title: 'Which way fits?', items: [
    { q: 'A supplier has only Gmail addresses, and must work on files in one of your teams.', o: ['External access', 'Guest access', 'Shared channel'], a: 1, why: 'A shared channel needs an Entra organization on the other side. Guests can come from anywhere.' },
    { q: 'Fabrikam engineers work with you all day on one topic. They hate switching organizations.', o: ['Shared channel', 'Guest access', 'External access'], a: 0, why: 'The channel appears in their own Teams, with its files.' },
    { q: 'Sales wants to ask people at customer companies a quick question by chat.', o: ['Shared channel', 'Multitenant organization', 'External access'], a: 2, why: 'Only talking is needed. No account, no team, no files.' },
    { q: 'Your company bought another one. Both tenants stay for years, and staff must find and call each other.', o: ['Guest access', 'Multitenant organization', 'External access alone'], a: 1, why: 'It is made for several tenants of one company. External access must still be allowed between them.' },
    { q: 'An auditor must read every channel and all files of one team for three months.', o: ['Guest access', 'Shared channel', 'External access'], a: 0, why: 'A guest reaches the whole team. A shared channel shows only itself.' },
    { q: 'A partner with only Entra ID Free wants to work in one of your channels, with files.', o: ['Shared channel', 'External access', 'Guest access'], a: 2, why: 'Direct connect needs Entra ID P1 on both sides. A guest needs nothing on the partner\'s side.' },
  ] },
  entra: {
    title: 'Cross-tenant access: an organization in Entra', fields: [
      { k: 'tab', t: 'Tab', o: [['collab', 'B2B collaboration'], ['direct', 'B2B direct connect'], ['sync', 'Cross-tenant sync']] },
      { k: 'dir', t: 'Direction', o: [['in', 'Inbound access'], ['out', 'Outbound access']] },
      { k: 'who', t: 'Users and groups', o: [['all', 'Allow all'], ['sel', 'Allow selected'], ['none', 'Block all']] },
      { k: 'id', t: 'How you name the group', o: [['mail', 'Email address'], ['name', 'Display name'], ['oid', 'Object ID']], when: { who: 'sel' } },
      { k: 'app', t: 'Applications', o: [['none', 'Block all'], ['o365', 'Office 365'], ['spo', 'Windows Azure']] },
    ],
    tasks: [
      { id: '14c-group', t: 'Only one group', q: 'You administer Contoso and added Fabrikam. <b>Only Fabrikam\'s group Web Design</b> may take part in Contoso\'s shared channels.', want: { tab: 'direct', dir: 'in', who: 'sel', id: 'oid', app: 'o365' }, why: { tab: 'Shared channels do not use guest accounts, and nothing is copied.', dir: 'Who travels? People from Fabrikam come to you.', who: 'Only one group may come.', id: 'Entra cannot look into the directory of Fabrikam. Ask Fabrikam for something exact.', app: 'The channel needs Teams and SharePoint, and one application stands for both. You cannot allow users and block all apps.' }, note: 'Fabrikam still has to allow Contoso outbound.' },
      { id: '14c-out', t: 'Our people go', q: 'Litware invites Contoso people to its shared channels. <b>Do Contoso\'s part, for all of its people.</b>', want: { tab: 'direct', dir: 'out', who: 'all', app: 'o365' }, why: { tab: 'It is a shared channel again.', dir: 'This time your own people travel.', who: 'All of them may take part.', app: 'Users and applications must agree. Which application covers Teams and SharePoint?' }, note: 'Litware does the other half: inbound for Contoso.' },
    ],
    end: 'Entra admin center: <b>External Identities &gt; Cross-tenant access settings &gt; Organizational settings</b>. In PowerShell, the application is written <code>Office365</code>.',
  },
  setup: {
    title: 'Order the set-up of a multitenant organization', steps: ['The owner tenant creates the organization and adds the tenant IDs', 'Both boxes are ticked: allow sync, suppress consent prompts', 'Each member tenant joins with the tenant ID of the owner', 'Every tenant shares its users', 'External access is checked in every tenant', 'Direct connect is opened for shared channels'],
    notes: ['A Global Administrator, in the Microsoft 365 admin center', 'In the owner tenant and again in each member tenant', 'The state changes from Pending to Active', 'Joining alone copies nobody', 'Needed for chats and calls', 'Only if you want shared channels between the tenants'],
  },
  flow: {
    title: 'Pat opens the shared channel', rows: [
      ['Contoso', '1. Ines shares the channel', 'Ines owns the channel, selects <b>Share channel &gt; With people</b>, and types Pat\'s full address at Fabrikam.', 'var(--d1)'],
      ['Both sides', '2. Both tenants agree', 'Contoso allows Fabrikam inbound. Fabrikam allows Contoso outbound. If one is missing, Teams refuses.', 'var(--d2)'],
      ['Fabrikam', '3. Pat signs in at home', 'Fabrikam checks the password and MFA. Nobody at Contoso gets an account for Pat.', 'var(--d3)'],
      ['Contoso', '4. Contoso checks the visit', 'Its Conditional Access rules count. It accepts Fabrikam\'s MFA, if the trust setting is on.', 'var(--d4)'],
      ['Pat', '5. The channel opens', 'Pat sees it in the usual Teams, next to the Fabrikam teams, with the files of this channel only.', 'var(--d2)'],
    ],
    end: 'A guest would switch to Contoso in step 3, and see the whole team in step 5.',
  },
  partner: { title: 'Fabrikam in both directions, with trust for its MFA', q: 'Connect-MgGraph -Scopes "Policy.ReadWrite.CrossTenantAccess"\n$allow = @{\n  usersAndGroups = @{\n    accessType = "allowed"\n    targets = @(@{ target = "AllUsers"; targetType = "user" })\n  }\n  applications = @{\n    accessType = "allowed"\n    targets = @(@{ target = "Office365"; targetType = "application" })\n  }\n}\nNew-MgPolicyCrossTenantAccessPolicyPartner -BodyParameter @{\n  tenantId = $fabrikamId\n  b2bDirectConnectInbound = $allow\n  b2bDirectConnectOutbound = $allow\n  inboundTrust = @{ isMfaAccepted = $true }\n}' },
  policy: { title: 'Shared channels, but only inside the company', q: 'New-CsTeamsChannelsPolicy -Identity "No external sharing" -AllowSharedChannelCreation $true -AllowChannelSharingToExternalUser $false -AllowUserToParticipateInExternalSharedChannel $false\nGrant-CsTeamsChannelsPolicy -Identity farid.nasser@contoso.com -PolicyName "No external sharing"' },
  mtops: { title: 'The same with Microsoft Graph', q: '# in the owner tenant\nConnect-MgGraph -Scopes "MultiTenantOrganization.ReadWrite.All"\nUpdate-MgTenantRelationshipMultiTenantOrganization -DisplayName "Contoso Group"\nNew-MgTenantRelationshipMultiTenantOrganizationTenant -TenantId $fabrikamId -DisplayName "Fabrikam"\n\n# in the member tenant\nUpdate-MgTenantRelationshipMultiTenantOrganizationJoinRequest -AddedByTenantId $contosoId' },
};
const ALL = ['', 'External access', 'Guest access', 'Shared channel', 'Multitenant organization'], TAB = ['Tab', 'Controls', 'Default'], PAIR = ['Who travels', 'Contoso opens', 'Fabrikam opens'], POL = ['Teams policy setting', 'Default', 'In PowerShell'], RULE = ['Feature', 'In a channel shared with outsiders'], SYNC = ['', 'Share users', 'Cross-tenant sync in Entra'];

export default {
  id: '1-4c', minutes: 60, widgets: { outways: outways(2), twotenants },
  summary: 'Open a shared channel for another company, with the right setting on each side. You can also choose between all ways to work with outsiders, and join the tenants of one company.',
  sections: [
    { id: 'room', title: 'How shared channels work', covers: [0], html: `
<p class="lede">First you talked to Pat (1.4a). Then Pat got a badge for your building (1.4b). Now both companies share <b>one room</b>, and nobody needs a badge.</p>
<div data-w="outways"></div>
<p>A <b>shared channel</b> belongs to one of your teams, but people outside the team can join it. With <b>B2B direct connect</b>, that includes people from other companies.</p>
<div data-w="steps" data-d="flow"></div>
<div data-w="ask" data-d="askGuest"></div>
<h3>What is special about the channel</h3>
<ul><li><b>Only team owners create one.</b> The creator becomes channel owner, and only channel owners manage its members.</li>
<li><b>Team owners</b> see its name and can delete it. They cannot read it unless they are members.</li>
<li><b>It stays what it is.</b> No change to or from a standard channel, no move to another team, no copy when you clone the team.</li>
<li><b>It has its own SharePoint site,</b> with the region and label of the parent team.</li></ul>
<details class="deep"><summary>Files, deleting, and archiving</summary><div><ul class="dense">
<li>Files can be shared with people outside the channel, but not outside the organization.</li>
<li>Somebody with direct access to a file keeps it after leaving the channel.</li>
<li>A deleted channel or team can be restored for 30 days, with its sharing.</li>
<li>Archiving the team ends the sharing with other teams. Single people stay.</li>
<li>If the site is deleted outside Teams, it returns within 4 hours. Its template is <code>TEAMCHANNEL#1</code>.</li></ul></div></details>` },
    { id: 'teams', title: 'What Teams must allow', covers: [0], html: `
<p class="lede">On the Teams side, almost everything is ready. Three policy settings are on by default.</p>
${table(POL, [['<b>Create shared channels</b>', 'On', '<code>AllowSharedChannelCreation</code>'], ['<b>Invite external users to shared channels</b>', 'On', '<code>AllowChannelSharingToExternalUser</code>'], ['<b>Join external shared channels</b>', 'On', '<code>AllowUserToParticipateInExternalSharedChannel</code>']])}
<p>The second is about <b>your</b> channels, the third about <b>your people</b> in the channels of others.</p>
<h3>Before you share</h3>
<ul><li><b>Microsoft 365 Groups:</b> both guest boxes on.</li>
<li><b>SharePoint:</b> organization and site let guests in, and the domain is not blocked.</li>
<li><b>Guest access in Teams:</b> on. The shared channels page asks for it, the set-up page does not mention it. So keep it on.</li>
<li><b>External access:</b> allow the partner's domain. Without it, they are anonymous in channel meetings, and you see no presence.</li>
<li><b>Entra:</b> direct connect on both sides. That is the next section.</li></ul>
<h3>Where you do it</h3>
<ol><li>Teams admin center: <b>Teams &gt; Teams policies</b>, edit a policy, set the three switches. Role: Teams Administrator.</li>
<li>Optional: <b>Teams &gt; Teams settings &gt; Shared channels</b>, a link to your support page. Users see it when a partner is not set up yet.</li>
<li>The channel owner: <b>Share channel &gt; With people</b>, and the full address.</li></ol>
<div class="callout trap"><b>Which address?</b> Use the UPN if it differs from the email. In the admin center, search <code>ext:pat@fabrikam.com</code> when Pat also has a guest account.</div>
<details class="deep"><summary>Shared channels for some people only, in PowerShell</summary><div><div data-w="pscode" data-d="policy"></div></div></details>
<details class="deep"><summary>Labels, clouds, and apps</summary><div><ul class="dense">
<li>The sensitivity label of a team can limit which <b>other teams</b> may be invited: internal only, same label only, private teams only. Single people are not affected.</li>
<li>Not supported between Commercial and GCC, or between Microsoft clouds.</li>
<li>Apps work as tabs by default. For everything else, the developer must update the app.</li></ul></div></details>` },
    { id: 'direct', title: 'Inbound and outbound access in Entra', covers: [1], html: `
<p class="lede">The Teams switches are on, and still nothing works. The reason is Entra: <b>B2B direct connect is blocked in both directions by default</b>.</p>
${table(PAIR, [['<b>Fabrikam people</b> to a Contoso channel', '<b>Inbound</b> for Fabrikam', '<b>Outbound</b> for Contoso'], ['<b>Contoso people</b> to a Fabrikam channel', '<b>Outbound</b> for Fabrikam', '<b>Inbound</b> for Contoso']])}
<p>In and out are always seen from the tenant you are in. Inbound means: somebody comes to <b>us</b>.</p>
<div data-w="worked" data-d="example"></div>
<div data-w="ask" data-d="askSide"></div>
<h3>One more check: MFA</h3>
<p>Conditional Access at the host counts for visitors too. A visitor has no account there, and so no way to register for MFA.</p>
<div data-w="ask" data-d="askTrust"></div>
<p><b>Your turn.</b> Four goals with two tenants. Name the traveler first, then the two doors.</p>
<div data-w="twotenants"></div>` },
    { id: 'config', title: 'Set it up in Entra', covers: [1], html: `
<p class="lede">You add the partner as an organization, and then decide on each tab. A setting for one organization wins over the default settings.</p>
<ol><li>Entra admin center: <b>External Identities &gt; Cross-tenant access settings &gt; Organizational settings &gt; Add organization</b>.</li>
<li>Type the domain or tenant ID of the partner, and add it.</li>
<li><b>Inbound access &gt; B2B direct connect &gt; Customize settings:</b> allow the users, and the application <b>Office 365</b>. Save.</li>
<li><b>Trust settings:</b> tick MFA if your Conditional Access asks for it.</li>
<li><b>Outbound access:</b> the same, if your people should go there.</li>
<li>The partner does the same for you.</li></ol>
${table(TAB, [['<b>B2B collaboration</b>', 'Guests', 'Allowed'], ['<b>B2B direct connect</b>', 'Shared channels', '<b>Blocked</b>'], ['<b>Trust settings</b>', 'Accept MFA, compliant devices, and hybrid joined devices. Accept invitations without a prompt', 'Off'], ['<b>Cross-tenant sync,</b> inbound only', 'Another tenant may create users here', 'Off'], ['<b>Tenant restrictions</b>', 'Foreign accounts on your devices', 'Blocked']])}
<div data-w="form" data-d="entra"></div>
<ul><li><b>Role:</b> Security Administrator. In the Teams admin center, only a Global Administrator can change direct connect.</li>
<li><b>License:</b> Entra ID P1 in both tenants.</li>
<li><b>Time:</b> a change can take up to 6 hours.</li></ul>
<h3>For every partner, or one by one?</h3>
${table(['Model', 'Setting', 'Fits'], [['<b>Self-service</b>', 'Default settings allow everybody, a few are blocked', 'Open companies'], ['<b>By request</b>', 'Default stays blocked, each partner is added', 'Most larger companies']])}
<details class="deep"><summary>The same with PowerShell</summary><div><div data-w="pscode" data-d="partner"></div></div></details>
<details class="deep"><summary>More rules of direct connect</summary><div><ul class="dense">
<li>There is no limit on the number of organizations.</li>
<li>It works only for shared channels. Microsoft has no plan to extend it.</li>
<li>Its access tokens are valid for 1 hour.</li>
<li>To suppress consent prompts, tick automatic redemption <b>outbound at home and inbound at the host</b>.</li></ul></div></details>
<h3>Whose rules count in the room?</h3>
<p>Mostly those of the host, because the channel lives there:</p>
${table(RULE, [['<b>Conditional Access</b>', 'Host. Policies for all guests and external users, with the app SharePoint Online. Rules by IP address work only for files'], ['<b>Retention, sensitivity label</b>', 'From the parent team. Encrypted files need rights for outsiders'], ['<b>Communication compliance</b>', 'Host'], ['<b>eDiscovery</b>', 'The host finds everything, whoever wrote it'], ['<b>Legal hold, information barriers</b>', 'Only for people of the host'], ['<b>Audit</b>', 'Only in the host tenant']])}` },
    { id: 'choose', title: 'Choose the right way', covers: [0], html: `
<p class="lede">You know three ways now. The fourth is only for tenants that belong to <b>one company</b>.</p>
${table(ALL, [['<b>Picture</b>', 'Phone call', 'Visitor badge', 'Room with two doors', 'One family, several houses'], ['<b>Account with you</b>', 'No', 'Yes, type Guest', 'No', 'Yes, type Member'], ['<b>They reach</b>', 'Chat, calls, meetings', 'Whole teams and files', 'One channel and its files', 'Chat, and teams like a colleague'], ['<b>Switch organization</b>', 'No', 'Yes', 'No', 'Less often'], ['<b>Shared channels</b>', 'No', 'Never', 'Yes', 'Only with direct connect'], ['<b>Works with Gmail</b>', 'No, only personal Teams accounts', 'Yes', 'No', 'No'], ['<b>Who sets it up</b>', 'Both sides allow', 'You', 'Both Entra admins', 'Owner invites, members join'], ['<b>At the start</b>', 'On', 'On', 'Blocked in Entra', 'Not there'], ['<b>Extra license</b>', 'None', 'Active users over 50,000', 'P1 on both sides', 'P1 for each employee'], ['<b>Trust between the two</b>', 'Not rated', 'Low to medium', 'Medium', 'High']])}
<div data-w="pick" data-d="which"></div>
<div class="callout note"><b>Remove people</b> External participants have no account you could delete. Remove them from the channel, or block their tenant in cross-tenant access.</div>` },
    { id: 'mto', title: 'One company, several tenants', covers: [2], html: `
<p class="lede">Contoso buys Fabrikam, and both tenants stay. An <b>MTO</b> lets colleagues find each other, as if they shared one directory.</p>
<ul><li><b>How:</b> each person also gets an account in the other tenants, of the type <b>Member</b>, not Guest.</li>
<li><b>So</b> they show up in people search, open links for <b>People in your organization</b>, and get notifications from all tenants.</li>
<li><b>Only for tenants you own.</b> For a partner company, use a shared channel.</li></ul>
<div data-w="ask" data-d="askMto"></div>
<h3>Set it up</h3>
<ol><li><b>Owner tenant:</b> Microsoft 365 admin center, <b>Settings &gt; Org settings &gt; Organization profile &gt; Multitenant collaboration</b>. Create it, and enter the tenant IDs.</li>
<li>Tick <b>Allow users to sync into this tenant</b> and <b>Suppress consent prompts</b>.</li>
<li><b>Member tenant:</b> same page, <b>Join an existing multitenant organization</b>, with the owner's tenant ID and the same two ticks.</li>
<li><b>Every tenant: Share users.</b> For Teams, both directions are needed.</li>
<li><b>Check external access</b> in every tenant. Chats and calls need it, for every domain.</li>
<li>For shared channels: open direct connect and the Teams policy.</li></ol>
<div data-w="order" data-d="setup"></div>
<h3>Rules and limits</h3>
<ul><li><b>Owner or Member:</b> only owner tenants add and remove tenants or change roles. At least one must stay owner.</li>
<li><b>Up to 100 tenants.</b> More on request. A tenant can be in only one such organization.</li>
<li><b>Role:</b> Global Administrator in every tenant, in the Microsoft 365 admin center.</li>
<li><b>License:</b> one Entra ID P1 for each employee, and at least one in every tenant.</li>
<li><b>Client:</b> the new Teams desktop app shows everything.</li></ul>
<div class="callout trap"><b>Existing accounts</b> People who are guests already stay guests by default. Existing B2B accounts of the type Member belong to the organization at once.</div>
<h3>Two ways to copy the users</h3>
${table(SYNC, [['<b>Who goes where</b>', 'The same people to every tenant', 'Different people to different tenants'], ['<b>By group</b>', 'Private preview', 'Yes'], ['<b>Change attributes</b>', 'Later, in Entra', 'Yes'], ['<b>Best for</b>', 'Small, everybody to everybody', 'Large, or one center with branches'], ['<b>Shown in Microsoft 365 admin center</b>', 'Yes', 'No, it says Not configured']])}
<p>Each copy goes <b>one way</b>. Two tenants that should see each other need two.</p>
<details class="deep"><summary>Times to wait</summary><div><ul class="dense">
<li><b>Joining:</b> a few hours. One page says up to 2, another up to 4.</li>
<li><b>Sync:</b> runs every 40 minutes.</li>
<li><b>Teams and SharePoint:</b> up to 24 hours until people appear.</li>
<li><b>People search:</b> up to 7 days.</li></ul></div></details>
<details class="deep"><summary>What joining changes, leaving, and special cases</summary><div><ul class="dense">
<li>Joining adds cross-tenant access entries, automatic redemption both ways, and a sync named <code>MTO_Sync_&lt;TenantID&gt;</code>. It does not run yet. Do not rename it.</li>
<li>Leaving does not undo the sync or the cross-tenant settings. Clean up by hand.</li>
<li>An owner tenant must become a member before you can remove it.</li>
<li>Not allowed between a cloud solution provider and its customers. Not possible between Microsoft clouds.</li>
<li>Copilot works for these members if they have an active license in the host tenant.</li>
<li>It is not a migration. Mailboxes and files stay where they are.</li></ul></div></details>
<details class="deep"><summary>With PowerShell</summary><div><div data-w="pscode" data-d="mtops"></div><ul class="dense"><li>This way needs Security Administrator. A Privileged Role Administrator must consent to the permissions.</li></ul></div></details>` },
  ],
  data,
  traps: [
    'B2B direct connect is blocked by default, although the Teams policies are on.',
    'Only one side is configured: then nothing works.',
    'Inbound means that others come to you. Outbound means that your people go to them.',
    'Guests can never be added to a shared channel, not even with the type Member.',
    'If you ask for MFA, turn on trust for the partner\'s MFA, or its people are blocked.',
    'Create shared channels does not stop your people from joining channels of other companies.',
    'A multitenant organization does not copy users by itself, and does not replace external access.',
    'A Gmail address cannot join a shared channel. It needs guest access.',
  ],
  cards: [
    ['Which Entra feature is behind shared channels with other companies?', 'B2B direct connect'],
    ['What is the default for B2B direct connect?', 'Blocked, inbound and outbound.'],
    ['Fabrikam people should join a Contoso channel. Who opens what?', 'Contoso opens inbound, Fabrikam opens outbound.'],
    ['Which application do you allow for direct connect?', 'Office 365. It covers Teams and SharePoint.'],
    ['How do you name a group of the partner in Entra?', 'By its object ID. The partner has to send it.'],
    ['Why do you need the trust setting for MFA?', 'Visitors have no account with you, so they cannot register for MFA there.'],
    ['Which role configures cross-tenant access?', 'Security Administrator'],
    ['How long can a cross-tenant access change take?', 'Up to 6 hours.'],
    ['Which license does direct connect need?', 'Entra ID P1 in both tenants.'],
    ['Name the three Teams policy settings for shared channels.', 'Create shared channels, Invite external users to shared channels, Join external shared channels.'],
    ['Who can create a shared channel?', 'Only team owners. The creator becomes channel owner.'],
    ['Can a shared channel move to another team or become standard?', 'No, neither.'],
    ['Outsiders are anonymous in channel meetings. What is missing?', 'External access for their domain.'],
    ['How do you find an external participant who also has a guest account?', 'Search ext:user@domain.com in the Teams admin center.'],
    ['Whose audit log records a channel shared with outsiders?', 'Only that of the host tenant.'],
    ['How long can a deleted shared channel be restored?', '30 days'],
    ['What is a multitenant organization for?', 'Several tenants that belong to one company.'],
    ['Which type of account do people get in the other tenants of an MTO?', 'A B2B account of the type Member.'],
    ['What must every tenant do after joining an MTO?', 'Share its users. For Teams, in both directions.'],
    ['What do chats between the tenants of an MTO still need?', 'External access, in every tenant.'],
    ['How many tenants fit in an MTO, and in how many can a tenant be?', '100, more on request. A tenant can be in one.'],
    ['When do you use cross-tenant sync in Entra instead of Share users?', 'When different people go to different tenants, or for groups.'],
    ['Where do you create an MTO?', 'Microsoft 365 admin center, Org settings, Organization profile, Multitenant collaboration.'],
  ],
  quiz: [
    { q: 'Contoso wants to add people from Fabrikam to a shared channel. In both tenants, all settings are at their defaults, and both have Entra ID P1. What must be configured?', o: ['Contoso outbound and Fabrikam inbound direct connect', 'Contoso inbound and Fabrikam outbound direct connect', 'A guest account at Contoso for each of these people', 'The Teams policy to create shared channels at Fabrikam'], a: 1, why: 'Fabrikam people go to Contoso: outbound at their home, inbound at the host. Guest accounts are not accepted in shared channels, and the Teams policies are on by default.' },
    { q: 'You allowed Fabrikam inbound for B2B direct connect yesterday. Adding its people to a shared channel still fails. What should you do?', o: ['Ask Fabrikam to allow your tenant outbound', 'Allow Fabrikam outbound in your tenant too', 'Convert the shared channel to a standard one', 'Invite the people from Fabrikam as guests first'], a: 0, why: 'The home tenant must let its people out. Your own outbound setting is for your people who go to Fabrikam.' },
    { q: 'Partner employees are blocked when they open your shared channel. The message mentions MFA. They use MFA in their own tenant. Your policy for outsiders must stay. What should you do?', o: ['Remove all external users from the Conditional Access policy', 'Ask the partner employees to register for MFA in your tenant', 'Accept the MFA of the partner tenant in the inbound trust settings', 'Allow the domain of the partner in the external access settings'], a: 2, why: 'People from direct connect have no account with you, so they cannot register there. Trust accepts the proof from home, and the policy stays as strict as before.' },
    { q: 'Only the marketing group of a partner may join your shared channels. What do you need from the partner to configure this?', o: ['The email address of the group', 'The object ID of the group', 'A list of the group\'s members', 'A guest account for the group'], a: 1, why: 'Entra cannot search the directory of another tenant, so it needs the object ID. Email addresses do not work there.' },
    { q: 'Your employees must not take part in shared channels of other companies. They should still create shared channels and invite outsiders. Which Teams policy setting do you turn off?', o: ['Create shared channels', 'Invite external users to shared channels', 'Create private channels', 'Join external shared channels'], a: 3, why: 'Join is about your people in the channels of others. The first two are about your own channels, which must keep working.' },
    { q: 'A supplier has no Microsoft 365 and uses Gmail addresses. Two of its people must work on files in one of your channels. What should you use?', o: ['Guest access to the team', 'A shared channel with the supplier', 'External access for gmail.com', 'A multitenant organization'], a: 0, why: 'Shared channels need an Entra organization on the other side. External access gives no files.' },
    { q: 'People from a partner post in your shared channel. In meetings of the channel, they appear as anonymous. What should you change?', o: ['The trust settings for the partner tenant', 'The sharing level of the channel\'s site', 'External access, so that it allows the partner', 'The type of their accounts, from Guest to Member'], a: 2, why: 'Meetings and presence use external access. Posting works, so direct connect is fine already.' },
    { q: 'Pat has a guest account in your tenant and also works at a partner with direct connect. In the Teams admin center, you want to add Pat to a shared channel. What do you search for?', o: ['The guest name with #EXT#', 'The display name Pat Jensen', 'The object ID of the guest', 'ext:pat@fabrikam.com'], a: 3, why: 'The prefix ext: finds the account from home. The other searches lead to the guest account, which cannot be added.' },
    { q: 'Read the settings of your tenant for Fabrikam. What works?', x: 'B2B direct connect\n  Inbound   Allow  Office 365\n  Outbound  Block\nFabrikam, for your tenant\n  Inbound   Allow  Office 365\n  Outbound  Allow  Office 365', o: ['Fabrikam people can join your channels', 'Your people can join Fabrikam channels', 'Both directions work', 'Neither direction works'], a: 0, why: 'Your inbound and Fabrikam\'s outbound agree. The other direction stops at your own outbound setting.' },
    { q: 'You created a multitenant organization with a subsidiary, and it joined two days ago. Users cannot find each other in Teams. What should you do?', o: ['Delete the organization and create it again', 'Share the users in each of the two tenants', 'Invite the subsidiary\'s employees as guests', 'Move the subsidiary\'s domain to your tenant'], a: 1, why: 'Joining only prepares the settings. Each tenant has to share its users, and Teams needs both directions.' },
    { q: 'Two tenants form a multitenant organization, and users are shared both ways. People find each other but cannot chat. What should you check?', o: ['Guest access in both tenants', 'Sharing levels in SharePoint', 'External access in both tenants', 'Teams Premium for all users'], a: 2, why: 'Chats and calls between the tenants still need external access. The organization does not replace it.' },
    { q: 'A company with four tenants wants executives to appear in tenant B, and all employees in tenant C. What should you use?', o: ['Share users in the Microsoft 365 admin center', 'External access policies for the executives', 'Shared channels for tenants B and C', 'Cross-tenant synchronization in Entra'], a: 3, why: 'Share users sends the same people to every tenant. Cross-tenant sync has its own selection for each target.' },
    { q: 'A partner that your company does not own wants to work closely with you in one project channel. Both sides have Entra ID P1, and nobody wants to switch organizations. What do you recommend?', o: ['A multitenant organization', 'A shared channel', 'Guest accounts', 'External access'], a: 1, why: 'It keeps people in their own Teams and gives them the channel with its files. A multitenant organization is for tenants of one company.' },
    { q: 'Which two statements about shared channels are correct? (Choose two.)', o: ['Any team member can create one', 'They need Entra ID P1 in both tenants for outsiders', 'Guests can join after a change to the type Member', 'They can be moved to another team', 'They have their own SharePoint site'], a: [1, 4], why: 'Only team owners create them, guests stay out even as type Member, and they cannot move.' },
    { q: 'You want to create a multitenant organization in the Microsoft 365 admin center. Which role do you need?', o: ['Global Administrator in every tenant', 'Teams Administrator in the owner tenant', 'User Administrator in every tenant', 'Security Administrator in the owner tenant'], a: 0, why: 'The Microsoft 365 admin center asks for Global Administrator in each tenant. Security Administrator is the role for the way through Microsoft Graph.' },
    { q: 'Most partners should need a request before channels are shared with them. How do you set up cross-tenant access?', o: ['Allow direct connect by default, and block nobody', 'Turn off Create shared channels, and add each partner', 'Allow it by default, and turn on trust for each partner', 'Leave the default blocked, and add each approved partner'], a: 3, why: 'Settings for one organization win over the default. So a blocked default with single exceptions means by request.' },
  ],
};

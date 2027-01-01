// Lesson 2.2a: channel types, channel settings, the Teams policy, and members of private and shared channels.
// The people, teams and channels are those of the practice company in tenant.js, which the console runs on.
import { channelplan, levels } from './fig-2-2a.js';
const row = (l, ...c) => `<tr>${c.map((x, i) => `<td${i ? ` data-l="${l[i]}"` : ''}>${x}</td>`).join('')}</tr>`;
const table = (l, rows, cls = 't stk') => `<div class="scroll"><table class="${cls}"><thead><tr>${l.map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>\n${rows.map(r => row(l, ...r)).join('\n')}\n</tbody></table></div>`;
const T3 = ['', 'Standard', 'Private', 'Shared'];

const data = {
  start: {
    problem: 'Ines wants a budget channel in Project Falcon: only for Farid, and for Lena, an auditor with a guest account. Hugo suggests a shared channel, "because Lena is from outside". <b>Is Hugo right?</b>',
    idea: 'Every channel lets in the people on one list. The type decides <b>whose list</b> that is, and where its people may come from.',
    points: ['<b>Standard:</b> the list of the team', '<b>Private:</b> its own list, chosen from the team', '<b>Shared:</b> its own list, chosen from anywhere, but without guests'],
    know: ['Recommend a channel type, and say what cannot be changed later', 'Create, rename, delete, and restore a channel, and explain a name that is taken', 'Find the level that holds a setting: policy, team, or channel', 'Write a Teams policy for private and shared channels', 'Add, promote, and remove people in a private or shared channel'],
  },
  example: {
    title: 'Choose a channel type', q: 'Omar asks for a channel in Shop Floor. A designer from marketing and two builders from another company must take part. This case is made up.',
    rows: [
      ['The designer works at Contoso, but is not in the team Shop Floor.', ['Add the designer to the team?', 'That opens every standard channel, with its files', 'Too much for one refit'], 'Cross out standard and private. Both need team membership.'],
      ['The builders have Microsoft 365 at their own company.', ['Invite them as guests?', 'Guests are refused in shared channels', 'Their own accounts are accepted'], 'Do not make guest accounts. Plan direct connect with their company.'],
      ['Omar wants only himself to start posts.', 'Moderation exists in standard channels only. The people matter more than this wish.', 'Choose <b>shared</b>, and tell Omar what it cannot do.'],
    ],
    end: 'ask who must get in and with which account. That leaves one type, and only then look at the features.',
  },
  decide: {
    title: 'Four questions to choose a channel type', rows: [
      ['1', 'Must people get in who are not in the team?', 'Colleagues, or a partner with their own accounts: <b>shared</b>. If not, go on.', 'var(--d3)'],
      ['2', 'Must some of the team stay out?', 'Only a part of the team, with or without guests: <b>private</b>. If not, go on.', 'var(--d1)'],
      ['3', 'Is it for the whole team?', '<b>Standard</b>. Also the only type with moderation and with Planner.', 'var(--d2)'],
      ['4', 'Does the group need many channels, or owners and apps of its own?', 'Then no channel is enough. Create a <b>team</b>.', 'var(--mut)'],
    ],
    end: 'A guest who must get in rules out shared. Then it is private, and everybody else has to be in the team too.',
  },
  askConvert: {
    q: 'A private channel has grown for two years. Now the whole team should read it. What do you tell the owner?',
    o: [
      ['Change the type to standard in the admin center', false, 'Not even an administrator can. What was fixed on the day the channel was made?'],
      ['Move the channel to another team, then open it', false, 'A private or shared channel stays in its team. And would a move change whose list counts?'],
      ['Make a new standard channel, and move the content', true, 'The type never changes, in no direction. So choosing the wrong one means building it again. That is why you ask first.'],
      ['Delete it and restore it as a standard channel', false, 'Restoring brings back what was deleted. Would anything about it be different?'],
    ],
  },
  clock: {
    title: 'A deleted channel, day by day', rows: [
      ['Day 0', 'Somebody deletes the channel', 'Nobody sees it any more. Its name stays reserved.', 'var(--d2)'],
      ['Day 1 to 30', 'It waits', 'It can be restored, with members and sharing. It still counts toward the 1,000 channels.', 'var(--d3)'],
      ['After 30 days', 'It is gone for good', 'Now the name is free, and so is the place.', 'var(--bad)'],
    ],
    end: 'The team, if deleted, takes its channels with it, and also brings them back within 30 days.',
  },
  askName: {
    q: 'Your script creates the channel Rota in 40 teams. In one team it fails: the name exists. Nobody in that team can see such a channel. What is the likely reason?',
    o: [
      ['Another team already has a channel named Rota', false, 'Channel names only have to differ inside one team. So look inside this team. What could be there that nobody sees?'],
      ['It was deleted less than 30 days ago', true, 'A deleted channel keeps its name until it is gone for good. Restore it, or use another name. A private channel you are not in would look the same.'],
      ['The script has to wait an hour and try again', false, 'Tomorrow it would fail again. How long can a deleted thing still come back?'],
      ['Names must be unique in the whole company', false, 'Every team has a General channel. So what does the name have to be unique in?'],
    ],
  },
  askInherit: {
    q: 'Last week, Ines switched off member tabs for the team Project Falcon. In a private channel of the team, members can still add tabs. Why?',
    o: [
      ['The channel copied the settings when it was made', true, 'From that day on, its settings are its own. The channel owner has to change them there.'],
      ['Changes to a team take 24 hours to arrive', false, 'It has been a week. Does the change ever travel to this kind of channel?'],
      ['Only an administrator can switch off tabs', false, 'Team owners can, and it worked in the standard channels. What is different about this one?'],
      ['A policy of the members allows tabs everywhere', false, 'Tabs are a setting of the team and the channel. Which of the two holds the switch here?'],
    ],
  },
  where: {
    title: 'At which level?', items: [
      { q: 'Contractors must not create private channels in any team.', o: ['A Teams policy', 'Team settings', 'Channel moderation'], a: 0, why: 'A policy follows the person into every team.' },
      { q: 'In the team Finance, members should not add standard channels.', o: ['A Teams policy', 'Team settings', 'A messaging policy'], a: 1, why: 'One team, one kind of right: Member permissions of the team.' },
      { q: 'In one standard channel, only three people may start posts.', o: ['Team settings', 'A Teams policy', 'Channel moderation'], a: 2, why: 'One channel: switch on moderation and name the three as moderators.' },
      { q: 'GIFs should disappear in one private channel only.', o: ['A messaging policy', 'Settings of the channel', 'Team settings'], a: 1, why: 'It has fun settings of its own. The team settings do not reach it any more.' },
      { q: 'No channel may receive email from outside addresses.', o: ['Org-wide Teams settings', 'A Teams policy', 'Channel moderation'], a: 0, why: 'Email to channels is a switch for the whole company, with a list of accepted domains.' },
      { q: 'Hugo must not bring outsiders into any shared channel.', o: ['Team settings', 'Entra settings', 'A Teams policy'], a: 2, why: 'It is about one person. Entra would stop everybody.' },
    ],
  },
  policy: {
    title: 'Teams policy', fields: [
      { k: 'who', t: 'Assign the policy to', o: [['all', 'Everybody (Global)'], ['ret', 'Group: All Retail'], ['mkt', 'Group: Partnerships']] },
      { k: 'prv', t: 'Create private channels', o: [['on', 'On'], ['off', 'Off']] },
      { k: 'shr', t: 'Create shared channels', o: [['on', 'On'], ['off', 'Off']] },
      { k: 'inv', t: 'Invite external users to shared channels', o: [['on', 'On'], ['off', 'Off']] },
      { k: 'join', t: 'Join external shared channels', o: [['on', 'On'], ['off', 'Off']] },
    ],
    tasks: [
      { id: '22a-prv', t: 'Retail', q: 'Shop staff made 300 private channels. <b>They must not create more.</b> Everything else stays as it is, and nobody else is affected.', start: { prv: 'on', shr: 'on', inv: 'on', join: 'on' }, want: { who: 'ret', prv: 'off', shr: 'on', inv: 'on', join: 'on' }, why: { who: 'Only shop staff should get this policy.', prv: 'This is the switch they asked for.', shr: 'Nobody asked for this change.', inv: 'Nobody asked for this change.', join: 'Nobody asked for this change.' }, note: 'The 300 channels stay. A policy only counts for new ones.' },
      { id: '22a-out', t: 'Company default', q: 'By default, nobody at Contoso may bring outsiders <b>into Contoso\'s</b> channels. Shared channels for colleagues stay possible. Taking part in channels of partners too.', start: { prv: 'on', shr: 'on', inv: 'on', join: 'on' }, want: { who: 'all', prv: 'on', shr: 'on', inv: 'off', join: 'on' }, why: { who: 'It is the rule for the company. Exceptions come later.', prv: 'Nobody asked for this change.', shr: 'Then colleagues of other teams could not be brought in either.', inv: 'Our channels, their people: that is the invitation.', join: 'This one is about your people in the channels of others.' }, note: 'Invite is about our channels. Join is about theirs.' },
      { id: '22a-exc', t: 'Exception', q: 'The company default from goal 2 is in place. <b>Only the group Partnerships may invite outsiders.</b>', start: { prv: 'on', shr: 'on', inv: 'off', join: 'on' }, want: { who: 'mkt', prv: 'on', shr: 'on', inv: 'on', join: 'on' }, why: { who: 'Global would open it for everybody again.', prv: 'Nobody asked for this change.', shr: 'Without a shared channel, there is nothing to invite anybody to.', inv: 'This group is the exception. Its policy needs the switch.', join: 'Nobody asked for this change.' }, note: 'One strict Global policy, one custom policy for the exception. Blocking direct connect in Entra would stop Partnerships too.' },
    ],
    end: 'Teams admin center: <b>Teams &gt; Teams policies</b>. A change can take up to 24 hours.',
  },
  askRetro: {
    q: 'After an incident, you switch off <b>Invite external users to shared channels</b> for everybody. The next day, a supplier still writes in a shared channel. Why?',
    o: [
      ['The supplier must sign out of Teams first', false, 'Signing in again would not help. Does this switch look at people who are already there?'],
      ['The supplier joined through a guest account', false, 'Guests cannot be in a shared channel. So how did the supplier come in, and when?'],
      ['The switch belongs to the other company', false, 'It is your channel and your policy. Which moment does the switch control?'],
      ['The switch only stops new invitations', true, 'It is about inviting, not about staying. Remove the supplier from the channel, or block their organization in Entra.'],
    ],
  },
  askLast: {
    q: 'The only owner of a shared channel leaves the company. All other members work at Fabrikam. What happens to the channel?',
    o: [
      ['A member from Fabrikam becomes the owner', false, 'Teams does promote members by itself. But whose company does the channel belong to?'],
      ['It has no owner until an administrator names one', true, 'Teams only promotes people of your own organization, and there is none. In the admin center you can assign an owner.'],
      ['The owner of the team becomes the channel owner', false, 'Team and channel keep separate lists. Is a team owner on the list of this channel?'],
      ['It is deleted together with the account', false, 'A channel does not depend on one person. Who could step in, and who could not?'],
    ],
  },
  recall: { id: '22a', items: [
    ['How do you choose between the three channel types?', ['Ask who must get in:', 'People from outside the team: shared', 'Only a part of the team: private', 'The whole team: standard']],
    ['Why can Lena, a guest, be in a private channel but not in a shared one?', 'A private channel takes anybody who is in the team, and guests are. A shared channel takes outsiders only with their own account, through B2B direct connect.'],
    ['Why can a deleted channel still cause trouble?', 'For 30 days it keeps its name and counts toward the 1,000 channels.'],
    ['Why does a change in the team settings not reach a private channel?', 'The channel copied the settings when it was created. Since then, only its channel owner can change them.'],
    ['Which two switches must be on before a member can create a private channel?', 'Create private channels in the Teams policy of the person, and the member permission in the team. The policy is the ceiling.'],
    ['Somebody left a team and came back. What is missing now?', 'All private channels of the team. Their channel owners must add the person again.'],
  ] },
  shell: {
    title: 'Try it: channels and their members', tasks: [
      { id: '22a-who', t: 'Who is in?', q: 'Shop Floor has a private channel <b>Store managers</b>. Show its members and their roles.', s: '$team = (Get-Team -DisplayName "Shop Floor").GroupId\n', a: '$team = (Get-Team -DisplayName "Shop Floor").GroupId\nGet-TeamChannelUser -GroupId $team -DisplayName "Store managers"', hint: '<code>Get-TeamChannelUser</code> wants <code>-GroupId</code> for the team and <code>-DisplayName</code> for the channel.', note: 'For a standard channel, the command refuses. There, the members of the team count.' },
      { id: '22a-new', t: 'Private', q: 'Create the <b>private</b> channel <b>Stocktake</b> in Shop Floor, with <b>Ana Lima</b> as its owner.', s: '$team = (Get-Team -DisplayName "Shop Floor").GroupId\nNew-TeamChannel -GroupId $team ', a: '$team = (Get-Team -DisplayName "Shop Floor").GroupId\nNew-TeamChannel -GroupId $team -DisplayName "Stocktake" -MembershipType Private -Owner ana.lima@contoso.com', hint: 'Without <code>-MembershipType</code> you get a standard channel, and you cannot change it later.', note: 'The owner must be in the team. Anybody else is refused.' },
      { id: '22a-owner', t: 'Second owner', q: 'The private channel <b>Audit</b> in Finance has one owner. Make its member <b>Farid Nasser</b> an owner too.', s: '$team = (Get-Team -DisplayName "Finance").GroupId\n', a: '$team = (Get-Team -DisplayName "Finance").GroupId\nAdd-TeamChannelUser -GroupId $team -DisplayName "Audit" -User farid.nasser@contoso.com -Role Owner', hint: 'The same command adds and promotes: <code>Add-TeamChannelUser</code>, with <code>-Role Owner</code>.', note: 'Two owners, so nobody has to rescue the channel later.' },
      { id: '22a-back', t: 'Back again', q: 'Farid left the team Finance and is back. Add Farid to the <b>team</b> again, and to its private channel <b>Audit</b>, as a member.', setup: '$team = (Get-Team -DisplayName "Finance").GroupId\nRemove-TeamUser -GroupId $team -User farid.nasser@contoso.com', s: '$team = (Get-Team -DisplayName "Finance").GroupId\n', a: '$team = (Get-Team -DisplayName "Finance").GroupId\nAdd-TeamUser -GroupId $team -User farid.nasser@contoso.com\nAdd-TeamChannelUser -GroupId $team -DisplayName "Audit" -User farid.nasser@contoso.com', hint: 'Two commands, in this order: <code>Add-TeamUser</code>, then <code>Add-TeamChannelUser</code>.', note: 'The team alone does not bring back private channels.' },
      { id: '22a-name', t: 'Name is taken', q: 'Rota in Shop Floor was deleted last week. A new, empty channel is wanted now. Run the line, read the error, then name the channel <b>Rota 2027</b>.', setup: '$team = (Get-Team -DisplayName "Shop Floor").GroupId\nRemove-TeamChannel -GroupId $team -DisplayName "Rota"', s: '$team = (Get-Team -DisplayName "Shop Floor").GroupId\nNew-TeamChannel -GroupId $team -DisplayName "Rota"', a: '$team = (Get-Team -DisplayName "Shop Floor").GroupId\nNew-TeamChannel -GroupId $team -DisplayName "Rota 2027"', hint: 'Only the name has to change.', note: 'After 30 days, the old name would be free again.' },
      { id: '22a-pol', t: 'A policy', q: 'Make a Teams policy named <b>Inside Only</b> that forbids inviting external users to shared channels. Give it to <b>Hugo Martin</b>.', s: 'New-CsTeamsChannelsPolicy ', a: 'New-CsTeamsChannelsPolicy -Identity "Inside Only" -AllowChannelSharingToExternalUser $false\nGrant-CsTeamsChannelsPolicy -Identity hugo.martin@contoso.com -PolicyName "Inside Only"', hint: 'The setting is <code>AllowChannelSharingToExternalUser</code>. New makes the policy, <b>Grant</b> assigns it.', note: 'The admin center says Teams policy, PowerShell says TeamsChannelsPolicy. It is the same thing.' },
    ],
  },
  graph: 'POST https://graph.microsoft.com/v1.0/teams/{team-id}/channels\n\n{\n  "displayName": "Budget",\n  "membershipType": "private"\n}',
  external: '# a person from another company, in a shared channel: object ID and tenant ID\nAdd-TeamChannelUser -GroupId $team -DisplayName "Suppliers" `\n  -User $objectId -TenantId $theirTenantId',
};

export default {
  id: '2-2a', minutes: 55, widgets: { channelplan, levels },
  summary: 'Recommend the right channel type, and run channels: create and delete them, find the level of a setting, write the Teams policy, and manage members.',
  sections: [
    { id: 'types', title: 'Three types of channel', covers: [0], html: `
<p class="lede">A channel is a part of a team for one topic. Its type is fixed on the first day, so the choice comes before everything else.</p>
<div data-w="steps" data-d="decide"></div>
<div data-w="worked" data-d="example"></div>
<p><b>Your turn.</b> Five wishes for one team. Before you choose, say who has which kind of account.</p>
<div data-w="channelplan"></div>
<div data-w="ask" data-d="askConvert"></div>
<div class="callout trap"><b>Guest or external participant?</b> A guest has an account with you: standard or private. An external participant uses the account of their own company: shared, through B2B direct connect.</div>` },
    { id: 'compare', title: 'Side by side', covers: [0], html: `
<p class="lede">Most rows follow from one fact: private and shared channels keep a list of their own.</p>
${table(T3, [
    ['<b>Who gets in</b>', 'Everybody in the team', 'Added people from the team', 'Added people and teams'],
    ['<b>Must be in the team</b>', 'Yes', 'Yes', '<b>No</b>'],
    ['<b>Guests</b>', 'Yes', 'Yes, if in the team', '<b>No</b>'],
    ['<b>External participants</b>', 'No', 'No', '<b>Yes</b>'],
    ['<b>Whole other teams</b>', 'No', 'No', 'Up to 50, besides its own'],
    ['<b>Members, at most</b>', '25,000, as the team', '5,000', '5,000. A team counts as one'],
    ['<b>Files</b>', 'Folder in the team site', 'Its own site', 'Its own site'],
    ['<b>Moderation</b>', '<b>Yes</b>', 'No', 'No'],
    ['<b>Planner tab</b>', '<b>Yes</b>', 'No', 'No'],
    ['<b>Channel meetings</b>', 'Yes', 'Yes, since late 2025', 'Yes'],
    ['<b>Channel analytics</b>', 'Yes', 'Yes', 'No'],
    ['<b>In class teams</b>', 'Yes', 'Yes', 'No'],
  ])}
<ul><li><b>1,000 channels</b> fit in a team, all types together. Deleted ones count for 30 more days.</li>
<li><b>General</b> is a standard channel in every team. You cannot delete it.</li>
<li><b>Tags</b> work in all three types.</li></ul>
<div class="callout note"><b>Changed in November 2025</b> Older material says 30 private channels per team, 250 members, and no meetings. Now they share the 1,000, take 5,000 members, and have meetings.</div>
<details class="deep"><summary>More differences</summary><div><ul class="dense">
<li><b>Tabs that do not work</b> in private and shared channels: Stream, Planner, Forms.</li>
<li><b>Connectors</b> do not work in private channels.</li>
<li><b>Missed activity emails</b> leave out private and shared channels.</li>
<li><b>Org-wide teams</b> cannot be added to a shared channel.</li>
<li><b>Outside members</b> of its shared channels count toward the 25,000 of the parent team.</li>
<li><b>Cloning a team</b> does not copy its shared channels.</li>
<li><b>Site templates:</b> private <code>TEAMCHANNEL#0</code> or <code>TEAMCHANNEL#1</code>, shared <code>TEAMCHANNEL#1</code>. Same region as the team site.</li>
<li><b>Government clouds</b> get the new private channels later.</li></ul></div></details>
<details class="deep"><summary>Messages and compliance</summary><div><ul class="dense">
<li><b>Private:</b> copies go to the group mailbox of the team. So a policy on the <b>team</b> covers them, not one on each member.</li>
<li><b>Has your tenant moved to that?</b> <code>Get-TenantPrivateChannelMigrationStatus</code> tells you.</li>
<li><b>Shared:</b> copies go to a system mailbox of the channel. Lesson 1.3c shows all places.</li></ul></div></details>` },
    { id: 'life', title: 'Create, rename, delete', covers: [1], html: `
<p class="lede">Team owners run the standard channels. In the other two types, the channel owner takes over most of the work.</p>
${table(['Action', 'Standard', 'Private', 'Shared'], [
    ['<b>Create</b>', 'Owner. Member, if the team allows it', 'Owner. Member, if policy and team allow it', '<b>Team owner only</b>, if the policy allows it'],
    ['<b>Rename</b>', 'Owner. Member, if the team allows it', 'Channel owner', 'Channel owner'],
    ['<b>Delete, restore</b>', 'Owner. Member, if the team allows it', 'Team owner or channel owner', 'Team owner or channel owner'],
  ])}
<ul><li><b>Guests</b> never create private or shared channels.</li>
<li><b>A team owner who is not in the channel</b> sees its name under <b>Manage team</b>, and can delete it. Reading it is not possible.</li></ul>
<div data-w="steps" data-d="clock"></div>
<div data-w="ask" data-d="askName"></div>
<h3>Four tools</h3>
${table(['Tool', 'Best for'], [
    ['<b>Teams app</b>', 'One channel, by its owner'],
    ['<b>Teams admin center</b>', 'Cleaning up without being a member: <b>Teams &gt; Manage teams</b>, the team, <b>Channels</b>, then Add, Edit, or Delete'],
    ['<b>PowerShell</b>', 'The same change in many teams'],
    ['<b>Microsoft Graph</b>', 'Apps and automation'],
  ], 't')}
<details class="deep"><summary>Names, limits, and what else can happen</summary><div><ul class="dense">
<li><b>Name:</b> up to 50 characters. Description: up to 1,024.</li>
<li><b>Not allowed:</b> signs such as <code>#%&amp;*:?/</code>, a dot at the start or end, an underscore at the start, and names like CON or LPT1.</li>
<li><b>Archive or delete?</b> Archived means read-only, with no clock running. Graph can archive a single channel.</li>
<li><b>Archiving the team</b> ends the sharing of its shared channels with other teams, for good. Single people stay.</li>
<li><b>Site deleted by mistake?</b> Teams brings back the site of a private or shared channel within four hours.</li>
<li><b>Post:</b> about 100 KB.</li>
<li><b>Email to a channel:</b> 24 KB of text, 20 attachments under 10 MB each, 50 pictures in the text.</li></ul></div></details>
<details class="deep"><summary>Create one with Microsoft Graph</summary><div><div data-w="pscode" data-d="graph"></div><ul class="dense">
<li>Values: <code>standard</code>, <code>private</code>, <code>shared</code>.</li>
<li>Standard and private answer 201 Created. Shared answers 202 Accepted, because it takes a moment.</li>
<li>A private channel can start with up to 200 members, a shared one only with its owner.</li></ul></div></details>` },
    { id: 'settings', title: 'Three levels of settings', covers: [2], html: `
<p class="lede">"Who may do that?" has three possible places. First ask whether it is about a person, a team, or one channel.</p>
<div data-w="levels"></div>
<div data-w="ask" data-d="askInherit"></div>
<h3>In the team</h3>
<ul><li><b>Where:</b> <b>Teams &gt; Manage teams</b>, the team, <b>Settings</b>. You do not have to be an owner.</li>
<li><b>Member permissions:</b> what members may do with channels, messages, and apps.</li>
<li><b>Guest permissions:</b> create or delete channels.</li>
<li><b>Fun settings:</b> Giphy, stickers, memes. <b>Mentions:</b> of the team or a channel.</li></ul>
<h3>In a standard channel: moderation</h3>
<p>Without moderation, everybody can start a post. With it, only moderators can, and you decide what is left for the others.</p>
<ol><li>The channel: <b>More options &gt; Manage channel</b>.</li>
<li><b>Channel moderation: On.</b></li>
<li><b>Who are the moderators? &gt; Manage.</b> Team owners always are. Moderators can name more.</li>
<li><b>Team member permissions:</b> reply, pin messages, let bots post, let connectors post.</li></ol>
<ul><li><b>Not in General,</b> and not in private or shared channels.</li>
<li><b>Only guests are the problem?</b> Leave it off, and choose <b>Everyone except guests can start a new post</b>.</li>
<li><b>Moderator</b> is a role in one channel. It is no administrator role.</li></ul>
<h3>In a private or shared channel</h3>
<p>Only the channel owner can open <b>Manage channel</b>, with the tabs <b>Members</b> and <b>Settings</b>. The team owner cannot.</p>
<h3>For the whole company</h3>
<p>You find these under <b>Teams &gt; Teams settings</b>:</p>
<ul><li><b>Email to a channel address:</b> on. A list of accepted domains wins over the list of a channel, except where only team members may send.</li>
<li><b>Suggested feeds:</b> on. <b>Other cloud storage,</b> such as Dropbox: all on.</li>
<li><b>Tags,</b> and the support link for shared channels, which is off.</li></ul>
<div class="callout trap"><b>More than 10,000 members</b> In such a team, mentions of the team or a channel are blocked. No setting changes that.</div>
<div data-w="pick" data-d="where"></div>` },
    { id: 'policy', title: 'The Teams policy', covers: [3], html: `
<p class="lede">The name promises much. A Teams policy only decides what a <b>person</b> may do with private and shared channels, and with a few kinds of teams.</p>
${table(['Setting', 'Default', 'In PowerShell'], [
    ['<b>Create private channels</b>', 'On', '<code>AllowPrivateChannelCreation</code>'],
    ['<b>Create shared channels</b>', 'On', '<code>AllowSharedChannelCreation</code>'],
    ['<b>Invite external users to shared channels</b>', 'On', '<code>AllowChannelSharingToExternalUser</code>'],
    ['<b>Join external shared channels</b>', 'On', '<code>AllowUserToParticipateInExternalSharedChannel</code>'],
    ['<b>Discover private teams</b>', '<b>Off</b>', '<code>EnablePrivateTeamDiscovery</code>'],
    ['<b>Create org-wide teams</b>', 'PowerShell only', '<code>AllowOrgWideTeamCreation</code>'],
  ])}
<ul><li><b>Invite</b> is about your channels, so your rules count. <b>Join</b> is about channels of others, and there their rules count.</li>
<li><b>Create private</b> is the ceiling. The team owner can still switch it off for the members of a team.</li></ul>
<div data-w="form" data-d="policy"></div>
<div data-w="ask" data-d="askRetro"></div>
<h3>All gates for a partner</h3>
<p>Five things must be open before Adele from Fabrikam can enter. What goes wrong tells you which one to look at.</p>
${table(['Gate', 'Where', 'If it is closed'], [
    ['<b>B2B direct connect</b>', 'Entra, in <b>both</b> tenants', 'Adele is not found'],
    ['<b>Guest access in Teams</b>', 'Your Teams admin center', 'No outsider can be invited'],
    ['<b>Create shared channels</b>', 'Policy of the owner', 'The option is missing'],
    ['<b>Invite external users</b>', 'Policy of the person who invites', 'Only colleagues can be added'],
    ['<b>Join external channels</b>', 'Policy of Adele, at <b>Fabrikam</b>', 'Adele cannot join'],
  ], 't')}
<ul><li><b>Only colleagues in the shared channel?</b> Then only the third gate matters.</li>
<li><b>The Entra part</b> is lesson 1.4c.</li></ul>
<details class="deep"><summary>One more exception, and new parameters</summary><div><ul class="dense">
<li>One of your teams is in a channel of another company. New members of that team get in, even with <b>Join</b> switched off.</li>
<li>The cmdlet lists newer parameters, such as <code>AllowCreateChannel</code>. Microsoft says they have no effect yet.</li>
<li>In the newer admin center: <b>Settings &amp; policies &gt; Custom policies for users &amp; groups &gt; Teams</b>.</li></ul></div></details>` },
    { id: 'members', title: 'Members and owners', covers: [4], html: `
<p class="lede">The list belongs to the channel owner. You step in when there is no owner, or when a script has to do it.</p>
${table(['', 'Private', 'Shared'], [
    ['<b>Who adds people</b>', 'Channel owner', 'Channel owner'],
    ['<b>Who can be added</b>', 'People of the team', 'Anybody but guests, and whole teams'],
    ['<b>What new members see</b>', 'All old messages', 'All old messages'],
    ['<b>Person leaves the team</b>', 'Loses <b>all</b> its private channels', 'Stays, if added directly'],
    ['<b>Last owner</b>', 'Cannot leave in the Teams app', 'Cannot leave in the Teams app'],
    ['<b>Last owner leaves the company</b>', 'A member is promoted', 'A member <b>of your company</b> is promoted. If there is none, you assign one'],
  ], 't')}
<div data-w="ask" data-d="askLast"></div>
<div class="callout trap"><b>Two lists</b> An owner of the team is not an owner of the channel. And coming back to the team does not bring back the private channels.</div>
<h3>As an administrator</h3>
<ol><li><b>Teams &gt; Manage teams</b>, the team, <b>Channels</b>.</li>
<li>Select the name of a private or shared channel.</li>
<li>Add or remove members and owners. Role: Teams Administrator.</li></ol>
<ul><li><b>A partner</b> is added by UPN, not by email, if the two differ.</li>
<li><b>The partner is also a guest with you?</b> Search <code>ext:user@domain.com</code> to find the right account.</li></ul>
<details class="deep"><summary>Files stay behind their own door</summary><div><ul class="dense">
<li>The site takes its permissions from the channel. You cannot manage them in SharePoint.</li>
<li>Not even an administrator opens the files without being a member of the channel.</li>
<li>A file or notebook shared directly in SharePoint stays open to a person after they leave the channel.</li></ul></div></details>` },
    { id: 'shell', title: 'Do it with PowerShell', covers: [1, 3, 4], html: `
<p class="lede">Two nouns do the work: <b>TeamChannel</b> is the channel, and <b>TeamChannelUser</b> is a person in it.</p>
<ul class="dense"><li><b>Channel:</b> Get, New, Set (rename, describe), Remove.</li>
<li><b>Person:</b> Get, Add, Remove. For an owner, first add the member, then again with <code>-Role Owner</code>.</li>
<li><b>Remove with</b> <code>-Role Owner</code> only takes the role away. The person stays a member.</li></ul>
<div data-w="pwsh" data-d="shell"></div>
<details class="deep"><summary>Rename a channel, and add a partner</summary><div><div data-w="pscode" data-d="rename"></div><div data-w="pscode" data-d="external"></div></div></details>
<details class="deep"><summary>Preview module, and Graph</summary><div><ul class="dense">
<li>Microsoft still documents the TeamChannelUser commands as part of the public preview of the module.</li>
<li>Graph adds members with <code>POST /teams/{id}/channels/{id}/members</code>. Role <code>owner</code>, or empty for a member.</li>
<li>Least permission for it: <code>ChannelMember.ReadWrite.All</code>.</li></ul></div></details>` },
  ],
  data: { ...data, rename: { q: '$team = (Get-Team -DisplayName "Shop Floor").GroupId\nSet-TeamChannel -GroupId $team -CurrentDisplayName "Rota" -NewDisplayName "Shift plan"', out: true } },
  traps: [
    'The type of a channel can never be changed, and a private or shared channel cannot move to another team.',
    'Guests can be in standard and private channels, never in shared ones.',
    'People in a private channel must be in the team first. In a shared channel they need not be.',
    'Moderation works only in standard channels, and not in General.',
    'A deleted channel keeps its name and counts toward the 1,000 for 30 days.',
    'Team settings do not reach a private or shared channel after it was created.',
    'Switching off Invite external users removes nobody who is already in.',
    'A team owner can delete a private or shared channel, but cannot read it or change its members.',
  ],
  cards: [
    ['Whose list of people counts in each channel type?', 'Standard: the team. Private: its own, from the team. Shared: its own, from anywhere, without guests.'],
    ['Can a private channel become a standard channel?', 'No. No type can be changed into another.'],
    ['How many channels can a team have?', '1,000 of all types together, including those deleted in the last 30 days.'],
    ['How many members can a private channel have?', '5,000. Older material says 250.'],
    ['With how many teams can you share a channel?', '50, besides the parent team. Each counts as one of 5,000 direct members.'],
    ['Which channel type supports moderation and the Planner tab?', 'Only standard.'],
    ['Who can create a shared channel?', 'Team owners, if their Teams policy allows it.'],
    ['Who can create a private channel by default?', 'Any owner or member of the team. Guests cannot.'],
    ['How long can a deleted channel be restored?', '30 days.'],
    ['Why does New-TeamChannel say that the name exists, although nobody sees the channel?', 'It was deleted less than 30 days ago. The name stays reserved.'],
    ['Who can start posts when moderation is on?', 'Only moderators. Team owners always are moderators.'],
    ['How do you stop only guests from starting posts?', 'Choose Everyone except guests can start a new post. No moderation needed.'],
    ['Who changes the settings of a private channel?', 'Only its channel owner. The team owner cannot.'],
    ['From how many members on are team and channel mentions blocked?', 'More than 10,000.'],
    ['What is a Teams policy about?', 'What a person may do with private and shared channels, and whether they discover private teams.'],
    ['Which setting of the Teams policy is off by default?', 'Discover private teams.'],
    ['Invite external users or Join external shared channels?', 'Invite: outsiders come into your channels. Join: your people go into the channels of others.'],
    ['What is the PowerShell noun of a Teams policy?', 'CsTeamsChannelsPolicy'],
    ['Somebody is removed from a team. What about its private channels?', 'They lose all of them, and must be added again by hand if they come back.'],
    ['The last owner of a private channel leaves the company. What happens?', 'Teams promotes a member. In a shared channel, only one from your own company.'],
    ['How do you make somebody the owner of a private channel in PowerShell?', 'Team member, then Add-TeamChannelUser, then the same again with -Role Owner.'],
    ['What does Remove-TeamChannelUser with -Role Owner do?', 'It takes the owner role away. The person stays a member.'],
    ['Which search finds a partner who is also a guest with you?', 'ext:user@domain.com in the Teams admin center.'],
    ['How long can a change in a Teams policy take?', 'Up to 24 hours.'],
  ],
  quiz: [
    { q: 'In the team Operations, five managers need a place for salary planning. An external auditor, who is already a guest in the team, must take part. The other members must not see it. What should you recommend?', o: ['A shared channel in Operations', 'A standard channel with moderation', 'A private channel in Operations', 'A shared channel with B2B direct connect'], a: 2, why: 'The people are a part of the team, and a guest is among them. Shared channels refuse guests, and moderation hides nothing.' },
    { q: 'Contoso and Fabrikam work on one product. People from Fabrikam should use a channel from their own Teams, without switching organizations and without guest accounts. What should you recommend?', o: ['A shared channel, with direct connect on both sides', 'A private channel, with guest access in both tenants', 'A new team, with external access for the domain', 'A standard channel, with an access package'], a: 0, why: 'Only shared channels take people with the account of their own company. A private channel needs team membership, so guest accounts.' },
    { q: 'A team wants a channel for announcements. All 900 members should read it and reply, but only four leads may start a post. What should you do?', o: ['Create a private channel, and add the leads', 'Create a shared channel, owned by the leads', 'Turn on moderation in the General channel', 'Turn on moderation in a new standard channel'], a: 3, why: 'Moderation limits who starts posts, and replies can stay allowed. It does not work in General, or in private and shared channels.' },
    { q: 'The owner of a private channel asks you to turn it into a standard channel. What should you do?', o: ['Change the type in the Teams admin center', 'Create a standard channel and move the content', 'Run Set-TeamChannel with a new membership type', 'Move the channel to a public team'], a: 1, why: 'The type is fixed when the channel is created. No tool changes it, and the channel cannot move to another team.' },
    { q: 'A script stops because the channel Planning already exists. It is not in the channel list. You learn that it was deleted 10 days ago and is still needed. What should you do?', o: ['Wait one hour, and run the script again', 'Remove the channel again, with PowerShell', 'Restore the deleted channel', 'Give the script the Global Administrator role'], a: 2, why: 'For 30 days, the deleted channel keeps its name and can come back with its content. No role changes that.' },
    { q: 'A team has 1,000 channels. The owner deletes 60 old ones and tries to add a new one. It fails. Why?', o: ['Deleted channels count for another 30 days', 'Only an administrator can add channels now', 'The limit is 1,000 for each type of channel', 'The owner has to archive the team first'], a: 0, why: 'They can still be restored, so they still count. The 1,000 are shared by all three types.' },
    { q: 'In the Teams policy of all users, Create private channels is on. In the team Finance, members still cannot create one, but owners can. What is the most likely reason?', o: ['The policy has not been assigned to the team', 'The team has reached 30 private channels', 'Finance is a private team, not a public one', 'The team settings do not allow it to members'], a: 3, why: 'The policy is the ceiling, and the team owner can narrow it for members. The limit of 30 is no longer true.' },
    { q: 'A team owner turned off GIFs in the team settings. In one private channel of the team, people still post GIFs. What should you tell the owner?', o: ['The change needs a new messaging policy', 'The channel owner must change it in the channel', 'The change will arrive within 24 hours', 'The private channel must be created again'], a: 1, why: 'A private channel copies the team settings once, when it is created. After that, its channel owner decides.' },
    { q: 'In a team with 12,000 members, a mention of the whole team does nothing. What is the reason?', o: ['Mentions are off in the messaging policy', 'Only moderators can mention the team', 'Team mentions are blocked above 10,000 members', 'The General channel does not allow mentions'], a: 2, why: 'It is a fixed limit, and no setting changes it. A messaging policy has no switch for mentions.' },
    { q: 'Only the group Partnerships may invite people from other companies to shared channels. Everybody else may still create shared channels for colleagues. What should you configure?', o: ['Block B2B direct connect, except for Partnerships', 'Invite off in Global, and a custom policy with it on', 'Create shared channels off in Global, on for Partnerships', 'Join external shared channels off in Global'], a: 1, why: 'Partnerships gets the custom policy, and everybody else follows Global. Switching off creation would also stop channels for colleagues. Join is about the other direction.' },
    { q: 'Contoso people should not take part in shared channels of other companies. Contoso keeps inviting partners to its own. Which setting do you switch off?', o: ['Join external shared channels', 'Invite external users to shared channels', 'Create shared channels', 'Discover private teams'], a: 0, why: 'Join is about your people in the channels of others. Invite is about outsiders in yours, and that must stay on.' },
    { q: 'You switch off Invite external users to shared channels. An external participant can still post in a channel. What should you do to remove the access?', o: ['Restart Teams on the device of the person', 'Delete the guest account of the person', 'Wait until the policy reaches the channel', 'Remove the person from the channel'], a: 3, why: 'The switch only stops new invitations. External participants have no guest account that you could delete.' },
    { q: 'A user left a team by mistake. The team owner added the user again the same day. The user no longer sees three private channels. What should happen next?', o: ['The user signs out and signs in again', 'The team owner restores the three channels', 'Each channel owner adds the user again', 'An administrator raises the member limit'], a: 2, why: 'Leaving the team removes a person from all its private channels, and coming back does not undo it. The channels themselves were never deleted.' },
    { q: 'The only owner of a shared channel left Contoso. The remaining members all belong to a partner. Who has to act?', o: ['Nobody, because a member is promoted', 'A Teams administrator, who assigns an owner', 'The partner, who promotes one of its people', 'The team owner, in the channel settings'], a: 1, why: 'Teams only promotes people of your own organization, and none is left. A team owner who is not a channel owner cannot change the members.' },
    { q: 'You need to make Ana the owner of an existing private channel with PowerShell. Ana is not in the team yet. In which order do you add her?', o: ['Channel owner, then team member', 'Team owner, then channel owner', 'Channel member, then team member, then channel owner', 'Team member, then channel member, then channel owner'], a: 3, why: 'A private channel takes only people of the team, and only a member of the channel can be promoted. Being a team owner gives no place in the channel.' },
    { q: 'Read the output. Which command makes sure that the channel does not depend on one owner?', x: 'PS> Get-TeamChannelUser -GroupId $id `\n      -DisplayName "Audit"\n\nUser                      Role\n----                      ----\nmona.haddad@contoso.com   Owner\nfarid.nasser@contoso.com  Member', o: ['Add-TeamChannelUser for Farid, with -Role Owner', 'Add-TeamUser for Farid, with -Role Owner', 'Set-TeamChannel for Audit, with -Owner', 'Remove-TeamChannelUser for Mona, with -Role Owner'], a: 0, why: 'Farid is already a member of the channel, so he can be promoted there. Add-TeamUser would make him an owner of the team, which is another list.' },
    { q: 'Which two statements about a team owner who is not in a private channel of the team are true? (Choose two.)', o: ['The owner can read its messages', 'The owner can see its name', 'The owner can add members to it', 'The owner can delete it', 'The owner can change its settings'], a: [1, 3], why: 'A team owner sees that the channel exists and can delete it. Messages, members and settings belong to the channel itself.' },
    { q: 'A channel should be used by the 80 people of the team Support, including everybody who joins Support later. The channel belongs to another team. What should you recommend?', o: ['A private channel, with the 80 people added', 'A standard channel, with Support as moderators', 'A shared channel, shared with the team Support', 'A shared channel, with the 80 people added'], a: 2, why: 'Sharing with the team keeps the list right by itself. Adding 80 people works today, but nobody adds the next one.' },
  ],
};

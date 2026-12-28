// Lesson 1.3c: where Teams stores content, and work with PowerShell and Microsoft Graph.
// The people, groups and teams are those of the practice company in tenant.js, which the consoles run on.
import { whereis } from './fig-1-3c.js';
const row = (l, ...c) => `<tr>${c.map((x, i) => `<td${i ? ` data-l="${l[i]}"` : ''}>${x}</td>`).join('')}</tr>`;
const head = l => `<thead><tr>${l.map(x => `<th>${x}</th>`).join('')}</tr></thead>`;
const table = (l, rows) => `<div class="scroll"><table class="t stk l13c-t">${head(l)}<tbody>${rows.map(r => row(l, ...r)).join('')}</tbody></table></div>`;
const G = 'https://graph.microsoft.com/v1.0', ID = n => `$id = (Get-Team -DisplayName "${n}").GroupId\n`;
const EXACT = 'Get-Team | Where-Object { $_.DisplayName -eq "Summer Sale 2025" } | Remove-Team';

const data = {
  start: {
    problem: 'A lawyer needs a file from a private channel. The team site has nothing. A manager wants a list of all teams with one owner. <b>Where do you look, and how do you ask 900 teams at once?</b>',
    idea: 'Teams is a window. What people see in it lives in <b>other services</b>, and you can ask those services by <b>command</b>. So learn who keeps what, and how to ask.',
    points: ['<b>Messages:</b> live in the chat service, with a copy in a mailbox', '<b>Files:</b> in SharePoint for channels, in OneDrive for chats', '<b>Commands:</b> one line can ask or change every team'],
    know: ['Say where a message, file, recording, voicemail, or whiteboard is stored', 'Explain what is lost when a person or a team is deleted', 'Pick the right PowerShell module, and read a script before you run it', 'Create, change, archive, delete, and restore teams by command', 'Read a Microsoft Graph request, and say what the answer 202 means'],
  },
  recall: { id: '13c', items: [
    ['Why does a search of the team site miss files from a private channel?', 'Not everybody in the team may see them. So a private channel has a SharePoint site of its own, and so has a shared channel.'],
    ['What decides where a recording is stored?', ['Ask what kind of talk it was:', 'Meeting: the organizer\'s OneDrive', 'Call: the OneDrive of the person who selected Record', 'Channel meeting: the site of the channel\'s team']],
    ['Why does an Exchange retention policy not keep Teams messages?', 'The copies are in mailboxes, but Teams has retention locations of its own: Teams chats, and Teams channel messages.'],
    ['Why should you never pipe Get-Team -DisplayName straight into Remove-Team?', 'It finds every team whose name <b>contains</b> the text. So it can delete teams that you did not mean.'],
    ['What do you know when Graph answers 202, and what not?', 'Graph has accepted the job. It is not finished, and it can still fail. Read the address under Location until it says succeeded.'],
  ] },
  message: {
    title: 'A message has two homes', rows: [
      ['1. Send', 'Farid writes to Mona', 'The message goes to the <b>chat service</b> of Teams, in Azure. This is the live message that both of them see.', 'var(--ac)'],
      ['2. Copy', 'Exchange gets a copy', 'It lies in a <b>hidden folder</b> of both mailboxes. For a channel, it is the group mailbox. Users cannot open that folder.', 'var(--ac)'],
      ['3. Use', 'Purview works with the copy', 'Compliance staff search it with eDiscovery. Deleting it from a mailbox does not change the chat.', 'var(--ok)'],
      ['4. Delete', 'Farid deletes the message', 'It disappears from Teams. The copy waits <b>21 days</b>, then moves to the hidden folder SubstrateHolds.', 'var(--warn)'],
      ['5. Clean up', 'A job removes the copy', 'After at least <b>1 day</b> there. The job runs every <b>1 to 7 days</b>. A hold or a retention policy can stop it.', 'var(--bad)'],
    ],
    end: 'So "gone from Teams" and "cannot be found any more" are two different things.',
  },
  search: {
    title: 'The missing file from a chat', q: 'Kira needs the price list that a colleague shared in a group chat in spring. The colleague left the company. This case is made up.',
    rows: [
      ['Kira says: "It was in Teams, so it must be in the team site."', ['Was it a channel?', 'No, a <b>group chat</b>. A chat has no team and no site'], 'Drop the team site. Ask who shared the file.'],
      ['The colleague who left shared it.', ['Every member of the chat has a copy?', 'No. The file exists once, in the <b>OneDrive of the sender</b>', 'The others only had access'], 'Go to the OneDrive of the person who left.'],
      ['The account was deleted last week.', 'When that OneDrive goes, everybody loses the file. So time matters more than anything else.', 'Rescue the file now, and move it to a channel. There it belongs to the <b>team</b>.'],
    ],
    end: 'first ask chat or channel, then ask whose. That names the place.',
  },
  askLeaver: {
    q: 'Teams of Contoso share plans in group chats. Why should files that a team needs for years go into a <b>channel</b> instead?',
    o: [
      ['Files in chats can only be opened by guests', false, 'People in the chat can open them. Think of the time after a person leaves.'],
      ['Chats cannot hold large files', false, 'Size is not the difference. Whose storage does a chat file use?'],
      ['A channel file belongs to the team, not to one person', true, 'A chat file is in one person\'s OneDrive, and goes when that OneDrive goes. A channel file stays as long as the team.'],
      ['Files in chats are never searched by eDiscovery', false, 'OneDrive can be searched too. What happens to it when its owner is gone?'],
    ],
  },
  askRetention: {
    q: 'A retention policy keeps everything in <b>Exchange mailboxes</b> for seven years. The copies of Teams chats are in mailboxes. Does the policy keep them?',
    o: [
      ['Yes, because the copies are ordinary mail', false, 'They lie in a hidden folder and are not mail. Does Purview offer a location that names Teams?'],
      ['No, Teams messages have locations of their own', true, 'Choose Teams chats and Teams channel messages in a retention policy. The Exchange locations leave them out, although the copies are in Exchange.'],
      ['Yes, but only for group chats', false, 'No kind of chat is treated differently here. Look at what you choose in the policy.'],
      ['No, because Teams messages cannot be retained', false, 'They can. The question is which location covers them.'],
    ],
  },
  modules: {
    title: 'Which module?', buckets: ['MicrosoftTeams', 'Microsoft Graph', 'Exchange Online'],
    items: [
      ['Add a channel to a team', 'MicrosoftTeams', 'New-TeamChannel'], ['Assign a messaging policy', 'MicrosoftTeams', 'Grant-CsTeamsMessagingPolicy'], ['List all teams of one user', 'MicrosoftTeams', 'Get-Team -User'],
      ['Set an expiration policy', 'Microsoft Graph', 'New-MgGroupLifecyclePolicy'], ['Restore a deleted group', 'Microsoft Graph', 'Restore-MgDirectoryDeletedItem'], ['Block words in group names', 'Microsoft Graph', 'Update-MgBetaDirectorySetting'],
      ['Show the group of a team in Outlook', 'Exchange Online', 'Set-UnifiedGroup'], ['Hide a group from the address list', 'Exchange Online', 'Set-UnifiedGroup'],
    ],
  },
  guests: {
    title: 'From a question to a script', q: 'The security team asks: <b>Which teams have guests?</b> Contoso has many teams, and nobody wants to open each one.',
    rows: [
      ['You need to look at every team.', '<code>Get-Team</code> gives all of them. The pipe <code>|</code> hands them to the next command, one by one.', 'Start with <code>Get-Team |</code>'],
      ['Only some teams should stay in the list.', '<code>Where-Object { }</code> keeps those for which the test is true. <code>$_</code> is the team in your hand.', 'Write a test between the braces.'],
      ['The team itself does not show its guests.', ['<code>Get-TeamUser</code> does, and wants a <code>GroupId</code>', 'With <code>-Role Guest</code> it lists only guests'], 'Put it in <code>@( )</code>, so you can always count: more than 0?'],
    ],
    script: 'Get-Team | Where-Object {\n  @(Get-TeamUser -GroupId $_.GroupId -Role Guest).Count -gt 0\n}',
    end: 'get all, keep some, and ask a second command about each one.',
  },
  script1: { title: 'Script 1', q: '$teams = Get-Team -DisplayName "Su"\nforeach ($team in $teams) {\n  Set-TeamArchivedState -GroupId $team.GroupId -Archived $true\n}' },
  predict1: {
    q: 'Contoso has the teams Shop Floor, Marketing, Finance, Support Desk, Project Falcon, and Summer Sale 2025. What does script 1 do?',
    o: [
      ['It archives Summer Sale 2025', false, 'That team is one of them. Does the filter need the whole name, or a part of it?'],
      ['It archives Support Desk and Summer Sale 2025', true, 'The filter finds every name that contains Su. The busy Support Desk becomes read-only too. Look at the list before you change it.'],
      ['Nothing, because no team is called Su', false, 'Is this filter an exact match? Think of what it finds with only a part of a name.'],
      ['It deletes two teams', false, 'The number is a good thought. But what does this command do to a team?'],
    ],
  },
  script2: { title: 'Script 2', q: 'foreach ($team in Get-Team) {\n  $owners = @(Get-TeamUser -GroupId $team.GroupId -Role Owner)\n  if ($owners.Count -lt 2) {\n    Add-TeamUser -GroupId $team.GroupId -User noor.aziz@contoso.com -Role Owner\n  }\n}' },
  predict2: {
    q: 'Finance has one owner. Support Desk has two. What has changed after script 2?',
    o: [
      ['Noor owns both teams', false, 'The line with <code>if</code> decides. For which count is its test true?'],
      ['Noor has replaced the owner of Finance', false, 'Add-TeamUser adds a person. Does any line take somebody away?'],
      ['Nothing, the script only makes a report', false, 'Get only reads. But look at the first word of the command in the middle.'],
      ['Noor is a second owner of Finance', true, 'The test is true only for fewer than 2 owners. The old owner stays, and Support Desk is left alone.'],
    ],
  },
  jobs: {
    title: 'Try it: everyday jobs', tasks: [
      { id: '13c-signin', t: 'Sign in', q: 'A new window, and you are not signed in. <b>Connect to Teams, then list all teams.</b>', off: true, s: 'Get-Team', a: 'Connect-MicrosoftTeams\nGet-Team', hint: 'Run <code>Connect-MicrosoftTeams</code> on the line before.', note: 'Each module has its own sign-in. This one opens only the Teams commands.' },
      { id: '13c-new', t: 'New team', q: 'Create a <b>private</b> team named <b>Spring Sale</b>, add <b>Ana Lima</b> as an <b>owner</b>, and add a channel named <b>Planning</b>.', s: '$team = New-Team -DisplayName "Spring Sale" -Visibility Private\n', a: '$team = New-Team -DisplayName "Spring Sale" -Visibility Private\nAdd-TeamUser -GroupId $team.GroupId -User ana.lima@contoso.com -Role Owner\nNew-TeamChannel -GroupId $team.GroupId -DisplayName "Planning"', hint: 'Both commands need <code>-GroupId $team.GroupId</code>: <code>Add-TeamUser</code> with <code>-Role Owner</code>, then <code>New-TeamChannel</code>.', note: 'The variable keeps the new team, so you never copy an identifier by hand.' },
      { id: '13c-single', t: 'One owner', q: 'A team with one owner is one resignation away from trouble. <b>Show every team that has exactly one owner.</b>', s: 'Get-Team | Where-Object {\n  \n}', a: 'Get-Team | Where-Object {\n  @(Get-TeamUser -GroupId $_.GroupId -Role Owner).Count -eq 1\n}', hint: 'As in the example with guests, but with <code>-Role Owner</code> and <code>-eq 1</code>.', note: 'Marketing, Finance, and Summer Sale 2025. Ask each owner to name a second one.' },
      { id: '13c-demote', t: 'Step back', q: '<b>Ines Costa</b> gives up the ownership of <b>Project Falcon</b>, but <b>stays a member</b>.', s: ID('Project Falcon'), a: `${ID('Project Falcon')}Remove-TeamUser -GroupId $id -User ines.costa@contoso.com -Role Owner`, hint: '<code>Remove-TeamUser</code> with <code>-Role Owner</code> takes away only the role.', note: 'Without -Role Owner, Ines would have left the team completely.' },
      { id: '13c-archive', t: 'Archive', q: 'The team <b>Summer Sale 2025</b> is finished. Archive it, and make its SharePoint site <b>read-only for members</b>.', s: ID('Summer Sale 2025'), a: `${ID('Summer Sale 2025')}Set-TeamArchivedState -GroupId $id -Archived $true -SetSpoSiteReadOnlyForMembers $true`, hint: '<code>Set-TeamArchivedState</code> has <code>-Archived</code> and <code>-SetSpoSiteReadOnlyForMembers</code>. Both want <code>$true</code>.', note: 'With -Archived $false, the same command makes the team active again.' },
      { id: '13c-report', t: 'Report', q: 'Save the list of all teams to the file <b>teams.csv</b>.', s: 'Get-Team', a: 'Get-Team | Export-Csv teams.csv', hint: 'Pipe the teams into <code>Export-Csv</code>.', note: 'Excel opens the file. A pipe can end in a file as well as on the screen.' },
      { id: '13c-restore', t: 'Restore', q: 'The team <b>Web Shop Ideas</b> was deleted on December 2, and today is December 14. <b>Find it and bring it back.</b>', s: 'Get-MgDirectoryDeletedItemAsGroup -All', a: '$gone = Get-MgDirectoryDeletedItemAsGroup -All | Where-Object DisplayName -eq "Web Shop Ideas"\nRestore-MgDirectoryDeletedItem -DirectoryObjectId $gone.Id', hint: 'Keep the deleted group in a variable. Then <code>Restore-MgDirectoryDeletedItem</code> wants <code>-DirectoryObjectId</code>.', note: '12 of 30 days are gone. In a real company, the content can take 24 hours.' },
    ],
  },
  repair: {
    title: 'Try it: repair the script', tasks: [
      { id: '13c-fixname', t: 'Too many', q: 'A colleague wants to delete <b>only Summer Sale 2025</b>. Their line would hit another team too. <b>Repair it before you run it.</b>', s: 'Get-Team -DisplayName "Su" | Remove-Team', a: EXACT, hint: 'Compare the whole name: <code>Where-Object { $_.DisplayName -eq "..." }</code>.', note: 'Run the first half alone, read the list, and add Remove-Team last.' },
      { id: '13c-fixverb', t: 'Wrong verb', q: 'Ben should <b>get</b> the existing messaging policy <b>Keep Messages</b>. PowerShell refuses the line.', s: 'Set-CsTeamsMessagingPolicy -Identity ben.okafor@contoso.com -PolicyName "Keep Messages"', a: 'Grant-CsTeamsMessagingPolicy -Identity ben.okafor@contoso.com -PolicyName "Keep Messages"', hint: 'Set changes what is <b>in</b> a policy. Which verb gives it to a person?', note: 'With Set, -Identity is the name of a policy. With Grant, it is a person.' },
      { id: '13c-fixtest', t: 'No match', q: 'This should list all <b>public</b> teams, but it stops with an error.', s: 'Get-Team | Where-Object { Visibility = "Public" }', a: 'Get-Team | Where-Object { $_.Visibility -eq "Public" }', hint: 'Two mistakes. The team in your hand is <code>$_</code>, and a comparison is <code>-eq</code>.', note: 'One equals sign stores a value. -eq compares two.' },
      { id: '13c-fixowner', t: 'Last owner', q: '<b>Mona</b> leaves the team <b>Finance</b>, and <b>Farid</b> takes over as owner. The script stops. <b>Put it right.</b>', s: `${ID('Finance')}Remove-TeamUser -GroupId $id -User mona.haddad@contoso.com\nAdd-TeamUser -GroupId $id -User farid.nasser@contoso.com -Role Owner`, a: `${ID('Finance')}Add-TeamUser -GroupId $id -User farid.nasser@contoso.com -Role Owner\nRemove-TeamUser -GroupId $id -User mona.haddad@contoso.com`, hint: 'Every line is right, only the order is not. Can a team be without an owner?', note: 'The last owner cannot be removed. So first the new owner, then the old one.' },
      { id: '13c-fixgroup', t: 'From a group', q: 'The Microsoft 365 group <b>Works Council</b> has no team yet. Give it one. The script stops.', s: '$group = Get-MgGroup -Filter "displayName eq \'Works Council\'"\nNew-Team -GroupId $group.Id -DisplayName "Works Council" -Visibility Private', a: '$group = Get-MgGroup -Filter "displayName eq \'Works Council\'"\nNew-Team -GroupId $group.Id', hint: 'The group already has a name and a visibility. What may you leave out?', note: 'With -GroupId, the team takes name, description, and visibility from the group.' },
    ],
  },
  request: { title: 'Create a team', q: `$params = @{
  "template@odata.bind" = "${G}/teamsTemplates('standard')"
  displayName = "Spring Sale"
  description = "Plans for spring"
  members = @(
    @{
      "@odata.type" = "#microsoft.graph.aadUserConversationMember"
      roles = @("owner")
      "user@odata.bind" = "${G}/users('ana.lima@contoso.com')"
    }
  )
}
New-MgTeam -BodyParameter $params` },
  ask202: {
    q: 'A script sends <code>POST /teams</code> and gets <b>202 Accepted</b>. One second later, it adds a channel and gets an error. What is wrong?',
    o: [
      ['202 is an error code', false, 'Codes from 200 to 299 are good news. But read the second word of the answer.'],
      ['The script has no permission to add channels', false, 'Then a pause would not help. Here it would. Why?'],
      ['The team is not ready yet', true, 'Graph has taken the order and works on it. Read the address under Location, and go on when it says succeeded.'],
      ['Channels must be made with PUT', false, 'New things are made with POST. Look at the time between the two steps.'],
    ],
  },
  graph: {
    title: 'Try it: Graph requests', tasks: [
      { id: '13c-gmembers', t: 'Read', q: 'Ask Graph for the <b>members of Finance</b>. The request below shows the team. Change the address.', s: `${ID('Finance')}Invoke-MgGraphRequest -Method GET -Uri "${G}/teams/$id"`, a: `${ID('Finance')}(Invoke-MgGraphRequest -Method GET -Uri "${G}/teams/$id/members").value`, hint: 'Add <code>/members</code> to the address. To see the list itself, put the request in brackets and add <code>.value</code>.', note: 'Lists always come inside value. The role owner is in the column roles.' },
      { id: '13c-garchive', t: 'Archive', q: 'Archive <b>Summer Sale 2025</b> through Graph, with the site <b>read-only for members</b>. The body is ready, the request is wrong.', s: `${ID('Summer Sale 2025')}$body = @{ shouldSetSpoSiteReadOnlyForMembers = $true }\nInvoke-MgGraphRequest -Method GET -Uri "${G}/teams/$id/archive" -Body $body`, a: `${ID('Summer Sale 2025')}$body = @{ shouldSetSpoSiteReadOnlyForMembers = $true }\nInvoke-MgGraphRequest -Method POST -Uri "${G}/teams/$id/archive" -Body $body`, hint: 'GET only reads. Which method starts something?', note: 'The real Graph answers 202: accepted, and done a little later.' },
      { id: '13c-gdeleted', t: 'Deleted', q: 'Restore the only deleted group. <b>Complete the last line.</b>', s: `$gone = (Invoke-MgGraphRequest -Method GET -Uri "${G}/directory/deletedItems/microsoft.graph.group").value\n$id = $gone.id\nInvoke-MgGraphRequest -Method POST -Uri "${G}/directory/deletedItems/$id"`, a: `$gone = (Invoke-MgGraphRequest -Method GET -Uri "${G}/directory/deletedItems/microsoft.graph.group").value\n$id = $gone.id\nInvoke-MgGraphRequest -Method POST -Uri "${G}/directory/deletedItems/$id/restore"`, hint: 'The end of the address says what to do with the group.', note: 'The command Restore-MgDirectoryDeletedItem sends exactly this request.' },
    ],
  },
};

const PLACE = ['What', 'Where it is', 'Look here'], CHAN = ['', 'Standard channel', 'Private channel', 'Shared channel'], GONE = ['What goes', 'What is lost', 'What stays'];
const MOD = ['', 'MicrosoftTeams', 'Microsoft Graph', 'Exchange Online'], VERB = ['Verb', 'Does', 'Example'], REQ = ['To do this', 'Request, and the command that sends it', 'Least permission'], PART = ['Part', 'Example', 'Says'];
const c = s => `<code>${s}</code>`;

export default {
  id: '1-3c', minutes: 65, widgets: { whereis },
  summary: 'Find any message, file, or recording from Teams in the service that stores it, and run Teams with PowerShell and Microsoft Graph.',
  sections: [
    { id: 'map', title: 'Who keeps what', covers: [0], html: `
<p class="lede">Messages live in a chat service. Everything else goes to services you know. Ask two things: message or file, and who does it belong to?</p>
${table(PLACE, [['<b>Chat message</b>', 'Chat service', 'Copy in the mailbox of <b>each person</b> in the chat'], ['<b>Channel message</b>', 'Chat service', 'Copy in the <b>group mailbox</b> of the team'], ['<b>File in a chat</b>', 'OneDrive', 'The person who <b>shared</b> it, once for all'], ['<b>File in a channel</b>', 'SharePoint', 'Team site, one folder for each standard channel'], ['<b>Meeting recording</b>', 'OneDrive', 'The <b>organizer</b>, folder Recordings'], ['<b>Recording of a call</b>', 'OneDrive', 'The person who selected <b>Record</b>'], ['<b>Recording in a channel</b>', 'SharePoint', 'Team site, Documents, Recordings'], ['<b>Voicemail, calendar, contacts</b>', 'Exchange Online', 'The person\'s mailbox'], ['<b>Whiteboard</b>', 'OneDrive', 'The person who <b>started</b> it']])}
<ul><li><b>Transcripts</b> lie next to the recording.</li>
<li><b>A recording goes to the organizer</b> even if the organizer was not there. Older material says: to the person who pressed Record.</li></ul>
<h3>Why there is a copy</h3>
<p>Compliance tools do not search the chat service. They work with a copy of each message, which Teams puts into Exchange.</p>
<div data-w="steps" data-d="message"></div>
<div data-w="ask" data-d="askRetention"></div>
<details class="deep"><summary>More places</summary><div><ul class="dense">
<li><b>Pictures pasted in a chat:</b> Azure media service.</li>
<li><b>GIFs from Giphy:</b> not stored. Teams keeps only a link.</li>
<li><b>Team notebook (OneNote):</b> library Site Assets of the team site.</li>
<li><b>Old channel wiki:</b> library Teams Wiki Data of the team site.</li>
<li><b>Published town hall or webinar video:</b> SharePoint Embedded containers.</li>
<li><b>Whiteboards started on a Surface Hub</b> were stored in Azure. On a Teams Rooms device, a board is only temporary until a person saves it or joins.</li>
<li><b>SharePoint servers of your own</b> cannot hold Teams files.</li></ul></div></details>` },
    { id: 'find', title: 'Find it', covers: [0], html: `
<p class="lede">The team site is open to the whole team. So a channel for fewer people, or for other people, needs a site of its own.</p>
${table(CHAN, [['<b>Who sees it</b>', 'The whole team', 'Chosen members of the team', 'Chosen people, also from other teams and companies'], ['<b>Files</b>', 'Team site, in a folder', '<b>Its own site</b>', '<b>Its own site</b>'], ['<b>Copy of messages</b>', 'Group mailbox', 'Group mailbox, since late 2025', 'A system mailbox of the parent team'], ['<b>Who controls access to the site</b>', 'The team', 'Only Teams', 'Only Teams'], ['<b>Sensitivity label</b>', 'From the team', 'From the team', 'From the team']])}
<div class="callout note"><b>Changed in late 2025</b> Copies from private channels used to go to the mailbox of each member. ${c('Get-TenantPrivateChannelMigrationStatus')} shows whether your organization has been moved.</div>
<div data-w="worked" data-d="search"></div>
<p><b>Your turn.</b> Twelve things from one day at Contoso. Say the two answers first: message or file, and whose?</p>
<div data-w="whereis"></div>
<details class="deep"><summary>Search a private or shared channel for an investigation</summary><div>
<p>You need an eDiscovery role in Microsoft Purview. First find out who is in the channel:</p>
<div data-w="pscode" data-d="channelScript"></div>
<ul class="dense"><li><b>Files:</b> add the site of the channel to the search. The team site does not include it.</li>
<li><b>Messages:</b> search the group mailbox of the team. For a shared channel, that of the parent team.</li>
<li><b>View the sites:</b> SharePoint Administrator.</li></ul></div></details>` },
    { id: 'lose', title: 'What is lost, and when', covers: [0], html: `
<p class="lede">Content goes when its owner goes. That owner is a person or a group.</p>
${table(GONE, [['<b>A person\'s account</b>', 'In the end their OneDrive, with chat files and recordings', 'Everything in channels'], ['<b>A team</b>', 'Group mailbox, sites, notebook, Planner plans. 30 days to restore', 'Stream videos and Power Automate flows, which belong to a person'], ['<b>A private channel\'s site,</b> deleted outside Teams', 'Nothing for long. Teams restores it within 4 hours', 'The channel itself']])}
<div data-w="ask" data-d="askLeaver"></div>
<ul><li><b>Retention for messages</b> has two locations: <b>Teams chats</b> and <b>Teams channel messages</b>. Files follow the policies for OneDrive and SharePoint.</li>
<li><b>Private channels</b> now follow the location Teams channel messages of their team. Old policies for private channel messages keep working.</li>
<li><b>A user without OneDrive</b> cannot share files in chats. Channel files still work.</li></ul>
<details class="deep"><summary>Recordings with no OneDrive, sizes, and mailbox types</summary><div><ul class="dense">
<li><b>The organizer has no OneDrive?</b> Teams tries the co-organizers in order, then the person who started the recording, then temporary storage. Download it there within 21 days.</li>
<li><b>Size:</b> about 400 MB for one hour of recording.</li>
<li><b>Limits:</b> 250 GB for a file, 25 TB for a site. The organization has 1 TB plus 10 GB for each eligible license.</li>
<li><b>Mailbox types in retention:</b> ${c('UserMailbox')} for chats, ${c('GroupMailbox')} for standard and private channels, ${c('SubstrateGroup')} for shared channels.</li>
<li>${c('MailUser')} is for people whose mailbox is on your own servers.</li></ul></div></details>` },
    { id: 'tools', title: 'Three modules, one grammar', covers: [1], html: `
<p class="lede">PowerShell asks or changes many things at once, on a schedule, and reaches settings that no admin center shows. Pick the module by what you want to touch.</p>
${table(MOD, [['<b>Best for</b>', 'Teams, channels, members, <b>policies</b>, voice', '<b>Groups:</b> creation, names, expiration, restore. Also licenses and reviews', 'The group in <b>Outlook</b>'], ['<b>Install-Module</b>', c('MicrosoftTeams'), c('Microsoft.Graph'), c('ExchangeOnlineManagement')], ['<b>Sign in</b>', c('Connect-MicrosoftTeams'), c('Connect-MgGraph -Scopes "..."'), c('Connect-ExchangeOnline')], ['<b>Looks like</b>', `${c('Get-Team')}, ${c('Get-Cs...')}`, `${c('Get-Mg...')}, ${c('Get-MgBeta...')}`, c('Get-UnifiedGroup')], ['<b>What you may do</b>', 'Your admin role', 'Your role <b>and</b> the scopes', 'Your admin role']])}
<div class="callout trap"><b>Role and scope</b> A scope is a permission that you ask for when you sign in to Graph. A Teams Administrator without the right scope gets "not enough privileges".</div>
<h3>The verb says what happens</h3>
${table(VERB, [['<b>Get</b>', 'Reads', c('Get-CsTeamsMessagingPolicy -Identity Global')], ['<b>New</b>', 'Makes', c('New-CsTeamsMessagingPolicy -Identity "No Chat" -AllowUserChat $false')], ['<b>Set</b>', 'Changes settings', c('Set-CsTeamsMessagingPolicy -Identity Global -AllowUserEditMessage $false')], ['<b>Grant</b>', 'Assigns to a user, a group, or everyone', c('Grant-CsTeamsMessagingPolicy -Identity ana.lima@contoso.com -PolicyName "No Chat"')], ['<b>Remove</b>', 'Deletes. On Global, it resets', c('Remove-CsTeamsMessagingPolicy -Identity "No Chat"')]])}
<p>A <b>configuration</b>, such as <code>CsTeamsClientConfiguration</code>, holds for the whole organization. It has Get and Set, but no Grant.</p>
<div data-w="sorter" data-d="modules"></div>
<details class="deep"><summary>Versions, old modules, and who may run them</summary><div><ul class="dense">
<li><b>PowerShell:</b> 5.1 with .NET 4.7.2 or later, or 7.2 or later.</li>
<li><b>MicrosoftTeams 8.1.0</b> is from November 2026.</li>
<li><b>Since 7.9.0</b>, sign-in on Windows uses Web Account Manager. ${c('-DisableWAM')} is a way out for now. The same version removed the commands for Shifts connections.</li>
<li><b>AzureAD and MSOnline</b> are out of use since March 30, 2024. Use Graph.</li>
<li><b>Cloud Shell</b> opens in the browser, from the top right of the Teams admin center.</li>
<li><b>Owners and members</b> can run the team commands too, for their own teams.</li>
<li><b>Outlook:</b> a team made in Teams does not show there. ${c('Set-UnifiedGroup -HiddenFromExchangeClientsEnabled:$false')} changes it.</li></ul></div></details>` },
    { id: 'read', title: 'Read before you run', covers: [1], html: `
<p class="lede">A script does what it says, 900 times, without asking. So learn to read it like a sentence: who, which ones, what.</p>
<div data-w="worked" data-d="guests"></div>
<h3>What will these two do?</h3>
<div data-w="pscode" data-d="script1"></div>
<div data-w="ask" data-d="predict1"></div>
<div data-w="pscode" data-d="script2"></div>
<div data-w="ask" data-d="predict2"></div>
<div class="callout trap"><b>A part of the name is enough</b> ${c('Get-Team -DisplayName "Sales"')} also finds "Sales EU". Capital letters count. For one exact team, use ${c('-GroupId')}.</div>` },
    { id: 'jobs', title: 'Do it: teams, members, channels', covers: [1], html: `
<p class="lede">Every command about a team wants its <b>GroupId</b>. Get it once, keep it in a variable, and use it again.</p>
<ul><li>${c('New-Team')} makes a private team by default. You get an object with the GroupId.</li>
<li>${c('Add-TeamUser')} adds a member, or an owner with ${c('-Role Owner')}. It can take 24 to 48 hours to show in the client.</li>
<li>${c('Remove-TeamUser')} refuses to remove the last owner.</li>
<li>${c('Remove-Team')} deletes the group too. Undo it with Graph, within 30 days.</li></ul>
<div data-w="pwsh" data-d="jobs"></div>
<h3>Repair what others wrote</h3>
<p>These commands are nearly right. Read the goal, find what is wrong, and only then run it.</p>
<div data-w="pwsh" data-d="repair"></div>
<div class="callout note"><b>Practice output</b> The consoles know the commands of this course. Real modules have more settings, and their output can look different.</div>
<details class="deep"><summary>Defaults of New-Team, and other parameters</summary><div><ul class="dense">
<li><b>Lengths:</b> a display name can have 256 characters, a description 1,024.</li>
<li><b>Members may</b>, by default: create, change, and delete channels, add private channels, apps, tabs, and connectors, edit and delete their messages, mention the team and channels.</li>
<li><b>Guests may not</b>: ${c('AllowGuestCreateUpdateChannels')} and ${c('AllowGuestDeleteChannels')} are false.</li>
<li><b>Owners</b> can delete messages of others. Giphy, stickers, and memes are on, with the rating Moderate.</li>
<li><b>Get-Team</b> also filters with ${c('-User')}, ${c('-Archived')}, ${c('-Visibility')}, and ${c('-MailNickName')}.</li>
<li><b>Private channel:</b> ${c('New-TeamChannel')} with ${c('-MembershipType Private')}.</li></ul></div></details>` },
    { id: 'graph', title: 'Microsoft Graph', covers: [1], html: `
<p class="lede">Microsoft Graph is the one web address behind Microsoft 365. Admin centers, apps, and <code>Mg</code> commands all send it requests. Learn to read one.</p>
${table(PART, [['<b>Method</b>', `${c('GET')} ${c('POST')} ${c('PATCH')} ${c('PUT')}`, 'GET reads. POST makes or starts something. PATCH changes a part. PUT makes a team from a group'], ['<b>Version</b>', `${c('/v1.0')} ${c('/beta')}`, 'Finished, or still changing'], ['<b>What</b>', c('/teams/{id}/members'), 'From the big thing to the small one'], ['<b>Body</b>', c('{ "displayName": "Spring Sale" }'), 'The details. GET has none'], ['<b>Answer</b>', c('202 Accepted'), 'Taken, but <b>not finished</b>. 201 means made. 404 means not found']])}
<p>This makes a team with an owner. The command turns it into <code>POST /teams</code>.</p>
<div data-w="pscode" data-d="request"></div>
<ul><li><b>As a signed-in user,</b> you become the owner, and ${c('members')} may be missing.</li>
<li><b>As an app without a user,</b> you <b>must</b> name one owner in ${c('members')}.</li>
<li><b>Guests</b> cannot be added by their sign-in name. Use the ID.</li></ul>
<div data-w="ask" data-d="ask202"></div>
${table(REQ, [['Create a team', `${c('POST /teams')}<br>${c('New-MgTeam')}`, c('Team.Create')], ['Make a team from a group', `${c('PUT /groups/{id}/team')}<br>${c('Set-MgGroupTeam')}`, c('Group.ReadWrite.All')], ['Copy a team', `${c('POST /teams/{id}/clone')}<br>${c('Copy-MgTeam')}`, c('Team.Create')], ['Add a member', `${c('POST /teams/{id}/members')}<br>${c('New-MgTeamMember')}`, c('TeamMember.ReadWriteNonOwnerRole.All')], ['Change a role', `${c('PATCH /teams/{id}/members/{membership-id}')}<br>${c('Update-MgTeamMember')}`, c('TeamMember.ReadWrite.All')], ['Archive', `${c('POST /teams/{id}/archive')}<br>${c('Invoke-MgArchiveTeam')}`, c('TeamSettings.ReadWrite.All')], ['Make active again', `${c('POST /teams/{id}/unarchive')}<br>${c('Invoke-MgUnarchiveTeam')}`, c('TeamSettings.ReadWrite.All')], ['Restore a deleted group', `${c('POST /directory/deletedItems/{id}/restore')}<br>${c('Restore-MgDirectoryDeletedItem')}`, c('Group.ReadWrite.All')]])}
<p>No command for a request? <code>Invoke-MgGraphRequest</code> sends any request you can write.</p>
<div data-w="pwsh" data-d="graph"></div>
<details class="deep"><summary>When Graph says no</summary><div><ul class="dense">
<li><b>404 for a new group:</b> it was made less than 15 minutes ago. Try 3 times, 10 seconds apart, then wait.</li>
<li><b>Team from a group with no owner:</b> refused. Add an owner first.</li>
<li><b>Group and displayName together:</b> an error. The name comes from the group.</li>
<li><b>403:</b> the scope is missing, or your role is not enough.</li>
<li><b>Archive a team with no owner:</b> refused. Add an owner first.</li>
<li><b>Archive as an app:</b> the option for the read-only site is not supported with application permissions.</li>
<li><b>Many members at once:</b> ${c('POST /teams/{id}/members/add')}, or ${c('Add-MgTeamMember')}.</li>
<li><b>List deleted groups:</b> ${c('Get-MgDirectoryDeletedItemAsGroup')} needs ${c('Group.Read.All')}.</li>
<li><b>Expiration and group settings:</b> ${c('Directory.ReadWrite.All')}.</li></ul></div></details>` },
  ],
  data: { ...data, channelScript: '$team = Get-Team -DisplayName "Finance"\nGet-TeamChannel -GroupId $team.GroupId -MembershipType Private\nGet-TeamChannelUser -GroupId $team.GroupId -DisplayName "Audit"' },
  traps: [
    'Files of a private or shared channel are not in the team site. Each such channel has its own.',
    'A meeting recording goes to the organizer, not to the person who pressed Record. For a call, it is the person who pressed Record.',
    'A chat file exists once, in the OneDrive of the person who shared it.',
    'Copies of private channel messages moved to the group mailbox in late 2025. Older material names the mailboxes of the members.',
    'Retention for Exchange mailboxes does not cover Teams messages, although the copies are in mailboxes.',
    'Set changes a policy. Grant assigns it. Remove on Global only resets it.',
    'Get-Team -DisplayName finds every name that contains the text. Never pipe it straight into Remove-Team.',
    'In Graph, 202 means accepted, not finished. An app without a user must name an owner.',
  ],
  cards: [
    ['Where is a file that somebody shared in a chat?', 'In the OneDrive of the person who shared it.'],
    ['Where are the files of a standard channel?', 'In the SharePoint site of the team, in a folder with the name of the channel.'],
    ['Where are the files of a private channel?', 'In a SharePoint site of its own.'],
    ['Where are the copies of chat messages for compliance?', 'In a hidden folder in the mailbox of each person in the chat.'],
    ['Where are the copies of standard channel messages?', 'In the group mailbox of the team.'],
    ['Where is the recording of a scheduled meeting?', 'In the organizer\'s OneDrive, in the folder Recordings.'],
    ['Where is the recording of a 1:1 call?', 'In the OneDrive of the person who selected Record.'],
    ['Where is the recording of a channel meeting?', 'In the team site, under Documents, Recordings.'],
    ['Where is voicemail stored?', 'In the person\'s Exchange Online mailbox.'],
    ['Where is a whiteboard stored?', 'In the OneDrive of the person who started it.'],
    ['Which retention locations cover Teams messages?', 'Teams chats, and Teams channel messages.'],
    ['How do you sign in for Teams commands?', 'Connect-MicrosoftTeams'],
    ['How do you sign in for Graph commands?', 'Connect-MgGraph -Scopes, with the permissions you need.'],
    ['Which command makes a user the owner of a team?', 'Add-TeamUser with -Role Owner.'],
    ['How do you turn an owner into a member?', 'Remove-TeamUser with -Role Owner. The person stays as a member.'],
    ['Which command archives a team?', 'Set-TeamArchivedState with -Archived $true. $false makes it active again.'],
    ['Does Get-Team -DisplayName need the whole name?', 'No. It finds names that contain the text, and capital letters count.'],
    ['Which commands list and restore deleted groups?', 'Get-MgDirectoryDeletedItemAsGroup and Restore-MgDirectoryDeletedItem.'],
    ['Which verb assigns a policy?', 'Grant'],
    ['What must you leave out with New-Team -GroupId?', 'Name, alias, description, and visibility. They come from the group.'],
    ['What does 202 mean in Graph?', 'Accepted. The work goes on, and Location shows its state.'],
    ['Which request creates a team in Graph?', 'POST /teams'],
    ['When is an owner in members required for POST /teams?', 'With application permissions, so when no user is signed in.'],
    ['Which module changes how a group shows in Outlook?', 'Exchange Online PowerShell, with Set-UnifiedGroup.'],
  ],
  quiz: [
    { q: 'A lawyer needs all files of a private channel. You searched the SharePoint site of the team and found nothing from it. What should you add to the search?', o: ['The OneDrive of each team member', 'The SharePoint site of that channel', 'The group mailbox of the team', 'The mailbox of the channel owner'], a: 1, why: 'A private channel keeps its files in a site of its own. The OneDrive of members holds files from chats, and mailboxes hold copies of messages.' },
    { q: 'Mona planned a weekly meeting and was on leave. Farid ran the meeting and recorded it. Where is the recording?', o: ['In the group mailbox of the team', 'In the OneDrive of Farid', 'In the OneDrive of each person who joined', 'In the OneDrive of Mona'], a: 3, why: 'A meeting recording goes to the organizer, even one who did not join. Only for calls does it follow the person who selected Record.' },
    { q: 'An employee leaves. Some months later, a group chat can no longer open a spreadsheet that this person shared. Where was the file?', o: ['In the OneDrive of the person who left', 'In the SharePoint site of the team', 'In the mailbox of each person in the chat', 'In the chat service of Teams'], a: 0, why: 'A chat file exists once, in the OneDrive of the person who shared it. The mailboxes hold only copies of the messages.' },
    { q: 'Your company must keep all channel messages for five years. You make a retention policy for Exchange mailboxes. An audit shows that it does not cover Teams. What should you do?', o: ['Add the group mailboxes to the policy', 'Extend the policy to all SharePoint sites', 'Use the location Teams channel messages', 'Archive the teams before the messages expire'], a: 2, why: 'Teams messages have retention locations of their own. Policies for Exchange mailboxes, also group mailboxes, leave them out.' },
    { q: 'Two teams record on the same day. Team A holds a meeting in a standard channel. Liam calls Kira, and Kira records the call. Where are the two recordings?', o: ['Both in the OneDrive of the person who recorded', 'Team site of A, and OneDrive of Kira', 'Team site of A, and OneDrive of Liam', 'Both in the chat service of Teams'], a: 1, why: 'A channel meeting is stored in the site of the team. A call has no organizer, so its recording belongs to the person who selected Record.' },
    { q: 'You need a copy of a message from a chat between three people. The chat is not part of a team. Where do you search?', o: ['In the mailbox of any of the three', 'In the group mailbox of their team', 'In the OneDrive of the person who wrote it', 'In the SharePoint site of the chat'], a: 0, why: 'Each person in a chat has a copy in a hidden folder of the mailbox. A chat has no group mailbox and no site.' },
    { q: 'You must assign an existing messaging policy to Ben. Which command do you use?', o: ['Set-CsTeamsMessagingPolicy', 'New-CsTeamsMessagingPolicy', 'Get-CsUserPolicyAssignment', 'Grant-CsTeamsMessagingPolicy'], a: 3, why: 'Grant assigns. Set would change the settings inside the policy, for everybody who has it.' },
    { q: 'Read the script. What does it do?', x: 'Get-Team -Archived $true |\n  ForEach-Object {\n    Set-TeamArchivedState `\n      -GroupId $_.GroupId `\n      -Archived $false\n  }', o: ['It archives every team in the company', 'It deletes every archived team', 'It makes every archived team active', 'It lists archived teams, and changes nothing'], a: 2, why: 'The first line picks the archived teams. With $false, Set-TeamArchivedState makes a team active again.' },
    { q: 'A colleague runs Get-Team -DisplayName "Sales" | Remove-Team to delete the team Sales. What is the risk?', o: ['It also deletes teams such as Sales EU', 'It deletes the team, but not its group', 'It can never be undone', 'It only archives the team'], a: 0, why: 'The filter matches a part of the name. Remove-Team deletes the group too, which can be restored for 30 days.' },
    { q: 'You need a list of all teams that have exactly one owner. Which two commands do you combine? (Choose two.)', o: ['Get-CsOnlineUser', 'Get-Team', 'Get-TeamChannel', 'Get-TeamUser', 'Get-UnifiedGroup'], a: [1, 3], why: 'Get-Team lists the teams. Get-TeamUser with -Role Owner shows the owners of each, and you count them. The user command knows nothing about teams.' },
    { q: 'Remove-TeamUser fails when you remove Mona from a team. Other members can be removed. What should you do first?', o: ['Delete the account of Mona', 'Set the team to public', 'Make another member an owner', 'Archive the team, then try again'], a: 2, why: 'The last owner of a team cannot be removed. Add a second owner with Add-TeamUser and -Role Owner, then remove Mona.' },
    { q: 'A Microsoft 365 group exists and needs a team. The command New-Team -GroupId $id -DisplayName "Council" fails. What should you do?', o: ['Use Set-Team instead of New-Team', 'Leave out the display name', 'Add the parameter Visibility', 'Delete the group and start again'], a: 1, why: 'The team takes its name, description, and visibility from the group, so they cannot be given together with -GroupId.' },
    { q: 'A Teams Administrator signs in with Connect-MgGraph and gets a "not enough privileges" error when restoring a group. The role is right. What is missing?', o: ['The Global Administrator role', 'The Exchange Online module', 'A Teams Premium license', 'The scope Group.ReadWrite.All'], a: 3, why: 'Graph PowerShell checks the role and the scopes of the session. Ask for the scope with Connect-MgGraph -Scopes.' },
    { q: 'A team was deleted yesterday. Which command brings it back?', o: ['Restore-MgDirectoryDeletedItem', 'Set-TeamArchivedState -Archived $false', 'Invoke-MgUnarchiveTeam', 'New-Team -GroupId with the old ID'], a: 0, why: 'It restores the Microsoft 365 group, and with it the team. The two archive commands only work for a team that still exists.' },
    { q: 'A script sends a request to Graph and receives this answer. What should it do next?', x: 'HTTP/1.1 202 Accepted\nLocation: /teams(\'dbd8\')\n  /operations(\'3a6f\')', o: ['Send the request again, because it failed', 'Use the team at once', 'Read the Location until it says succeeded', 'Ask an administrator for consent'], a: 2, why: '202 means that Graph accepted the job and still works on it. Sending it again could make a second team.' },
    { q: 'An app with no signed-in user sends POST /teams and gets an error. The same request works for an administrator. What should you change?', o: ['Name one owner under members', 'Use PATCH instead of POST', 'Remove the display name', 'Send it to /beta'], a: 0, why: 'With application permissions, an owner is required, because no user can become the owner. A signed-in user becomes the owner without it.' },
    { q: 'Which request archives a team through Microsoft Graph?', o: ['GET /teams/{id}/archive', 'DELETE /teams/{id}', 'PATCH /groups/{id}/archive', 'POST /teams/{id}/archive'], a: 3, why: 'POST starts an action. GET only reads, and archiving belongs to the team, not to the group.' },
    { q: 'A team was made in Teams. Its owners want the group to show in Outlook as well. Which command do you use?', o: ['Set-Team with -Visibility Public', 'Set-UnifiedGroup in Exchange Online', 'Update-MgGroupLifecyclePolicy', 'Grant-CsTeamsChannelsPolicy'], a: 1, why: 'Groups made through Teams are hidden from Outlook. Set-UnifiedGroup with -HiddenFromExchangeClientsEnabled:$false shows them.' },
  ],
};

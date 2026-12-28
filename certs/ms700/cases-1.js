// Case studies 1 and 2 of the practice exam: a company that bought another one, and a retailer with many small shops.
// Append only, see cases.js.
export default [
  { id: 'northwind', title: 'Northwind Instruments',
    tabs: [
      ['Overview', `
<p>Northwind Instruments makes measuring devices for hospitals. In spring, it bought Relecloud Sensors. Both companies keep their own Microsoft 365 tenant for at least two more years.</p>
<table class="t"><tr><th>Company</th><th>People</th><th>Licenses</th></tr>
<tr><td>Northwind</td><td>1,900</td><td>Microsoft 365 E3</td></tr>
<tr><td>Relecloud</td><td>500</td><td>Microsoft 365 E3</td></tr></table>
<p>Three kinds of outsiders help with new products:</p>
<ul><li><b>Proseware</b> designs circuits. It has its own tenant with Microsoft Entra ID P1.</li>
<li><b>Wingtip</b> prints manuals. It has its own tenant with Microsoft Entra ID Free.</li>
<li><b>Testers</b> work for themselves and use private mail addresses.</li></ul>
<p>Ines leads the Teams support at Northwind and has the role Teams Administrator.</p>`],
      ['Current setup', `
<ul><li>Northwind created a multitenant organization, and Relecloud has joined it. Both tenants are active, and external access is allowed between them.</li>
<li>Northwind shares all its users with Relecloud. Relecloud has not set up sharing.</li>
<li>B2B direct connect is open in both directions between Northwind and Proseware. Proseware people work in 14 shared channels of Northwind.</li>
<li>Guest access is on. Team owners can invite guests from any domain.</li>
<li>All Northwind people have the Global Teams policy. Every setting about shared channels is on in it.</li>
<li>A group expiration policy has a lifetime of 365 days and the scope <b>All</b>.</li>
<li>Northwind has about 300 teams in use and 700 archived ones.</li></ul>`],
      ['Problems', `
<ul><li>Northwind people cannot find anybody from Relecloud in the search of Teams. In the other direction, the search works.</li>
<li>Last month, the archived team of a finished project was gone. Nobody had deleted it by hand.</li>
<li>Two people from Legal joined a shared channel that Proseware hosts, and posted a contract there.</li>
<li>An auditor asked for all outsiders who can open project data. Ines exported the guest accounts from Microsoft Entra. Nobody from Proseware was in the list.</li>
<li>Ines wants to open direct connect for one more partner, but cannot save the change in the Entra admin center.</li></ul>`],
      ['Requirements', `
<ul><li>Partners work in shared channels wherever this is possible, so that they need no account at Northwind. Where it is not possible, use the next best way that still gives them files and channel posts.</li>
<li>Northwind buys no licenses for partners, and does not ask partners to buy any.</li>
<li>Finished projects stay readable in Teams for two years, without any yearly work by owners. Teams in use must go on expiring when nobody needs them.</li>
<li>Legal must not take part in channels of other companies. All other departments keep this right. Legal still creates shared channels for colleagues.</li>
<li>Every person gets the role with the least privilege for a task.</li></ul>`],
    ],
    qs: [
      { obj: '1-4c', q: 'Northwind people must be able to find their new colleagues at Relecloud in Teams. What should you do?', o: ['Invite Relecloud to the multitenant organization again', 'Share the users of Relecloud with Northwind', 'Share the users of Northwind with Relecloud again', 'Open B2B direct connect between the two tenants'], a: 1, why: 'Sharing goes one way at a time. Northwind has shared its users, so Relecloud finds them, but Relecloud has not shared its own. Direct connect is for shared channels, not for the search.' },
      { obj: '1-4b', q: 'Five people from Wingtip need the files and channel posts of one project. How should you give them access?', o: ['Add them to a shared channel through B2B direct connect', 'Allow the domain of Wingtip in external access', 'Add Wingtip to the multitenant organization', 'Invite them as guests to the team of the project'], a: 3, why: 'Shared channels are preferred, but direct connect needs Entra ID P1 on both sides. Wingtip has Entra ID Free, and nobody may buy licenses. External access gives chats and calls, but no files and no channels.' },
      { obj: '1-3a', q: 'You must meet the requirement for finished projects. What should you change?', o: ['Set the scope of the expiration policy to Selected, and choose only the teams in use', 'Archive the teams again, and make their sites read-only for members', 'Add a second expiration policy with 730 days for the archived teams', 'Set the lifetime in the expiration policy to 730 days for all groups'], a: 0, why: 'Archived teams expire like all others, so they must be outside the policy. The 300 teams in use fit under the limit of 500 chosen groups. There can be only one policy, and a longer lifetime for all would change the teams in use too.' },
      { obj: '2-2a', q: 'You must meet the requirement for Legal. What should you do?', o: ['Block outbound B2B direct connect for all users to Proseware', 'Turn off the creation of shared channels in the Global Teams policy', 'Assign Legal a Teams policy with Join external shared channels off', 'Assign Legal a Teams policy with Invite external users to shared channels off'], a: 2, why: 'Joining is the setting about your people in the channels of others. A custom policy touches only Legal, which can still create channels for colleagues. The invite setting is about outsiders in your own channels.' },
      { obj: '1-2a', q: 'Ines must be able to open B2B direct connect for more partners. Which role should you add?', o: ['Security Administrator', 'Global Administrator', 'Guest Inviter', 'Teams Communications Administrator'], a: 0, why: 'Cross-tenant access settings belong to Microsoft Entra, and Teams Administrator cannot change them. Security Administrator is the least role here that can. Guest Inviter only invites guests.' },
      { obj: '4-1b', q: 'The auditor asks why nobody from Proseware is in the export. What do you answer?', o: ['Their guest accounts expired after 365 days', 'They are in the export only after their first sign-in', 'They have no guest accounts, because they use direct connect', 'Their accounts are listed only in the Teams admin center'], a: 2, why: 'People who come through B2B direct connect stay in their own tenant. A list of guests always misses them, so check the members of the shared channels as well. The expiration policy is about groups, not accounts.' },
    ] },
  { id: 'tailspin', title: 'Tailspin Outfitters',
    tabs: [
      ['Overview', `
<p>Tailspin Outfitters sells outdoor clothes in 160 small shops in one country. The shops have about 12 employees each and no IT staff. A technician from an outside firm visits each shop once to set up its devices.</p>
<table class="t"><tr><th>Group</th><th>People</th><th>Licenses</th></tr>
<tr><td>Shops</td><td>1,900</td><td>Microsoft 365 F3</td></tr>
<tr><td>Head office</td><td>220</td><td>Microsoft 365 E5</td></tr></table>
<p>All shops open at 9:00 and close at 20:00, seven days a week. Shop employees often move to another shop for some months.</p>`],
      ['Current setup', `
<ul><li>Phone calls run through an operator that is connected with Operator Connect. The contract ends in 2029.</li>
<li>Each shop has one phone number. It belongs to a call queue, and the shared phones of the shop ring.</li>
<li>Each shared phone will have its own account with a Teams Shared Space license.</li>
<li>The head office has 28 meeting rooms. Each gets one Teams Rooms system on Windows. Six of the rooms also get a panel at the door. No room has a phone number.</li>
<li>Entra holds the current shop of each employee in the attribute <b>Office location</b>. HR updates it every night.</li>
<li>Each shop has its own subnet. No building data was ever uploaded to the Call Quality Dashboard.</li></ul>`],
      ['Problems', `
<ul><li>On Monday, you generated the verification codes for the phones of 30 shops, and sent them to the technicians. The visits in the first shops went well. From Wednesday on, the phones refused the codes.</li>
<li>People who call a shop at 21:00 wait in the queue and hear music until they are cut off.</li>
<li>Some shops report poor sound. The reports show subnets, and nobody can tell which shop has the most poor calls.</li>
<li>The shops share news in private group chats, because they have no teams. Employees who left a shop still read them.</li></ul>`],
      ['Requirements', `
<ul><li>Head office employees must make and receive calls to outside numbers. The company wants to buy no license that is not needed, and no second provider for calls.</li>
<li>Conditional Access must cover the sign-in of <b>every</b> meeting room device. Apart from that, choose the lowest cost.</li>
<li>Passwords of shared devices must never leave the IT department.</li>
<li>After closing time, callers hear the opening hours. The phone numbers of the shops do not change.</li>
<li>Each shop gets a team. Members follow the data of HR without scripts, and a shop manager can still add a helper by hand.</li>
<li>Priya will upload the list of shops to the Call Quality Dashboard and compare them. Priya must have the least privilege.</li></ul>`],
    ],
    qs: [
      { obj: '1-5a', q: 'What does each head office employee still need for calls to outside numbers?', o: ['Teams Phone Standard, and a phone number from the operator', 'A Domestic Calling Plan, and a phone number from Microsoft', 'A Pay-As-You-Go Calling Plan, and a number from the operator', 'Only a phone number from the operator'], a: 3, why: 'Microsoft 365 E5 already includes Teams Phone, and the operator carries the calls. A Calling Plan would make Microsoft a second provider.' },
      { obj: '1-5a', q: 'Which licenses should you order for the 28 meeting rooms?', o: ['22 Teams Rooms Basic and 6 Teams Rooms Pro', '28 Teams Rooms Pro', '25 Teams Rooms Basic and 3 Teams Rooms Pro', '28 Teams Rooms Basic and 6 Teams Shared Space'], a: 1, why: 'Rooms Basic looks cheaper for the 22 rooms without a panel, but it does not include Conditional Access, which every room needs. Only Rooms Pro has it, and it covers the panels too.' },
      { obj: '1-5a', q: 'The next technicians will visit 30 more shops, from Monday to Friday. How do you make sure that the phones can be signed in?', o: ['Generate the codes for each shop on the day of its visit', 'Send the technician the account and password of each phone', 'Generate all codes on Monday, and send them again on Wednesday', 'Put the MAC addresses of all the phones into one CSV file'], a: 0, why: 'A verification code is valid for 24 hours, so codes made on Monday are useless for visits later in the week. Passwords must stay in IT. The CSV file only registers the phones and does not change how long a code lasts.' },
      { obj: '3-2b', q: 'You must meet the requirement for calls after closing time. What should you do for each shop?', o: ['Set the business hours of the call queue from 9:00 to 20:00', 'Shorten the longest wait in the call queue, and play a greeting', 'Move the number to an auto attendant with business hours, which leads to the queue', 'Give the auto attendant a new number, and announce it on the website'], a: 2, why: 'A call queue knows no opening hours. An auto attendant does, so it answers first: by day it passes the call to the queue, and after hours it plays the message. The number moves with it, so it stays the same.' },
      { obj: '4-1a', q: 'Which role should you assign to Priya?', o: ['Teams Administrator', 'Teams Communications Administrator', 'Teams Communications Support Engineer', 'Teams Communications Support Specialist'], a: 1, why: 'The dashboard needs a file that links subnets to shops. Of the communications roles, only this one can upload it. The two support roles can read reports, and Teams Administrator can do much more than needed.' },
      { obj: '2-1b', q: 'How should you create the teams for the shops?', o: ['As static frontline teams, with New-CsBatchTeamsDeployment and CSV files', 'As ordinary teams with a dynamic membership rule for each shop', 'As one team for all, with a private channel for each shop', 'As flexible frontline teams, based on Office location'], a: 3, why: 'Flexible teams follow the location in Entra by themselves, and managers can still change members by hand. Static teams do not follow HR data, and nobody can add a person by hand to a team with a dynamic rule.' },
    ] },
];

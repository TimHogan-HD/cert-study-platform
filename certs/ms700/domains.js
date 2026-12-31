// The overview page of each domain (#dom-1). The format is above domain() in js/app.js.
export default {
  1: {
    lead: 'Everything that must be right before people use Teams: the network, security, rules for teams, outsiders, and devices. It is the largest domain on the exam.',
    story: ['A company opens an office and starts using Teams there', [
      ['1-1', 'You check that the line is fast enough and that the firewall lets calls through.'],
      ['1-2', 'You require a second proof at sign-in, and stop card numbers in chats.'],
      ['1-3', 'Policies say who may create a team and when an unused one expires.'],
      ['1-4', 'A supplier joins one team as a guest.'],
      ['1-5', 'The meeting room gets its device and its license.'],
    ]],
    parts: {
      '1-1': 'Can the network carry the calls?',
      '1-2': 'Which tool protects people, messages, and files?',
      '1-3': 'Who may create a team, what happens to it, and which policy wins?',
      '1-4': 'How do people outside the company get in, and how far?',
      '1-5': 'Which license and settings does each phone and room need?',
    },
    mix: [
      ['External access', 'Guest access', 'With external access, people in other companies chat and call from their own account. A guest gets an account in your directory and can be added to teams.'],
      ['Retention policy', 'Expiration policy', 'Retention keeps or deletes messages and files. Expiration deletes a whole group and its team, unless someone renews it.'],
      ['Information barrier', 'Data loss prevention', 'A barrier stops two groups of people from talking at all. Data loss prevention looks at the content, and stops sensitive data.'],
    ],
    links: [[2, 'uses these rules for single teams, channels, and apps.'], [4, 'finds the fault when one of these settings is wrong.']],
  },
  2: {
    lead: 'The parts of Teams that people see every day: teams, channels, chats, and apps, and the policies behind them.',
    story: ['A project with 40 people begins', [
      ['2-1', 'You create the team from a template, so the channels are there from the start.'],
      ['2-2', 'The budget goes in a private channel, and a partner company works in a shared one.'],
      ['2-3', 'You allow the planning app, and pin it for everyone in the project.'],
    ]],
    parts: {
      '2-1': 'What is the best start for a new team, and where do you change it later?',
      '2-2': 'Which kind of channel fits, and who may do what in a chat?',
      '2-3': 'Which apps may people use, and how do they get them?',
    },
    mix: [
      ['Private channel', 'Shared channel', 'A private channel is for some members of the team. A shared channel can also include people who are not in the team, even from another company.'],
      ['Teams policy', 'Messaging policy', 'A Teams policy is about teams and channels, such as who may create a private channel. A messaging policy is about chat, such as who may delete a sent message.'],
      ['Allowing an app', 'App setup policy', 'Allowing an app decides who may use it. A setup policy installs it for people and pins it in the app bar.'],
    ],
    links: [[1, 'has the rules that decide who may create teams and invite guests.'], [3, 'covers the other half of Teams: meetings and calls.']],
  },
  3: {
    lead: 'Meetings, large events, and the phone system: choose the right kind, and know which setting decides.',
    story: ['A company replaces its old phone system', [
      ['3-2', 'Everyone gets a phone number in Teams.'],
      ['3-2', 'The main number answers with a menu, and support calls wait in a line until someone is free.'],
      ['3-1', 'The change is announced in a town hall for the whole company.'],
    ]],
    parts: {
      '3-1': 'Which kind of meeting fits, and which layer decides about it?',
      '3-2': 'How does a call get to the right person?',
    },
    mix: [
      ['Auto attendant', 'Call queue', 'An auto attendant is the menu that asks what you need. A call queue is the line where you wait for a person.'],
      ['Webinar', 'Town hall', 'A webinar is an event with registration where people can take part. A town hall is a broadcast from a few people to very many.'],
      ['Meeting policy', 'Meeting options', 'The admin sets the policy, and it applies to every meeting of a person. The organizer sets the options, for one meeting.'],
    ],
    links: [[1, 'prepares the network and the devices for these calls.'], [4, 'shows why a call was bad.']],
  },
  4: {
    lead: 'Find out what is going on: read the right report, and find the fault before you repair anything.',
    story: ['“Teams is bad today”', [
      ['4-1', 'You ask who has the problem. The call records show one office, and only on Wi-Fi.'],
      ['4-2', 'One more person cannot join meetings. It works in the browser, so the fault is in the installed app.'],
      ['4-1', 'You set an alert, so that next time you know before the phone rings.'],
    ]],
    parts: {
      '4-1': 'Which report answers this question?',
      '4-2': 'Where is the fault: the app, the account, a policy, or the network?',
    },
    mix: [
      ['Call analytics', 'Call Quality Dashboard', 'Call analytics shows the calls of one person. The dashboard shows patterns for a building or the whole company.'],
      ['Usage report', 'Audit log', 'A usage report counts how much Teams is used. The audit log says who did something, such as deleting a team.'],
      ['Fault in the app', 'Fault in the account or service', 'Try the same account in the browser. If it works there, look at the installed app. If it fails there too, look at the account, the policies, or the service.'],
    ],
    links: [[1, 'has the network and policy settings that cause many of these faults.'], [3, 'explains how a meeting or call should work.']],
  },
};

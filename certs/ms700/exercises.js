// The labs of the PowerShell console (#pwsh), group by group: [lesson, the exercise's key in the lesson's data, what the lab is for].
// Every exercise with tasks is listed once, ten in a group at most. check.js compares the list with the lessons.
export default [
  { t: 'Network and compliance', labs: [
    ['1-1a', 'shell', 'Limit the bandwidth of meetings'], ['1-1b', 'shell', 'Give Teams traffic priority'], ['1-2c', 'shell', 'Set retention and DLP rules'], ['1-2d', 'shell', 'Build an information barrier'] ] },
  { t: 'Groups and policies', labs: [
    ['1-3a', 'shell', 'Set naming and expiration rules'], ['1-3b', 'shell', 'Assign policies to people'], ['1-3c', 'jobs', 'Create, archive, and restore teams'], ['1-3c', 'repair', 'Repair five broken scripts'], ['1-3c', 'graph', 'Send requests to Microsoft Graph'] ] },
  { t: 'Guests and partners', labs: [
    ['1-4a', 'shell', 'Control chats with other companies'], ['1-4b', 'shell', 'Manage guests'] ] },
  { t: 'Teams and channels', labs: [
    ['2-1a', 'jobs', 'Create teams'], ['2-1a', 'graph', 'Copy a team with Microsoft Graph'], ['2-1b', 'jobs', 'Manage owners and members'], ['2-2a', 'shell', 'Manage channels and their members'],
    ['2-2b', 'shell', 'Set messaging policies'], ['2-3a', 'shell', 'Allow, install, and block apps'], ['2-3b', 'shell', 'Publish a custom app'] ] },
  { t: 'Meetings and phones', labs: [
    ['3-1a', 'shell', 'Set meeting policies'], ['3-1b', 'shell', 'Set rules for webinars and town halls'], ['3-2a', 'shell', 'Assign phone numbers'], ['3-2b', 'shell', 'Set up a call queue'] ] },
  { t: 'Reports and errors', labs: [
    ['4-1b', 'hunt', 'Search the audit log'], ['4-2a', 'shell', 'Find out why sign-ins fail'], ['4-2b', 'shell', 'Find the policy that blocks a user'] ] },
];

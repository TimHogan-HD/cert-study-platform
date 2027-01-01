// The labs of the Query console (#kql), group by group: [lesson, the exercise's key in the lesson's data, what the lab is for].
// Every exercise with tasks is listed once, ten in a group at most. check.js compares the list with the lessons.
export default [
  { t: 'Learn queries', labs: [
    ['3-1a', 'first', 'Filter a table'], ['3-1a', 'fix', 'Fix five broken queries'], ['3-1a', 'hunt', 'Trace an attack step by step'],
    ['3-1b', 'joins', 'Join two tables'], ['3-1b', 'times', 'Compare two time windows'], ['3-1b', 'latest', 'Find the latest state of a device'],
    ['3-1b', 'open', 'Read values inside JSON columns'], ['3-1b', 'series', 'Draw events over time'], ['3-1b', 'hunt', 'Find what is new on the network'] ] },
  { t: 'Check alerts and logs', labs: [
    ['1-1a', 'check', 'Find devices behind an alert'], ['1-1c', 'check', 'Test the effect of a script rule'], ['1-1d', 'look', 'Check device groups'], ['1-2b', 'kql', 'Filter logs before storing them'],
    ['1-3a', 'arrive', 'Check if data arrives'], ['1-3b', 'look', 'Check which Windows events arrive'], ['1-3c', 'ask', 'Read Linux and firewall logs'], ['1-3d', 'hunt', 'Match threat indicators with logs'] ] },
  { t: 'Write detection rules', labs: [
    ['1-4a', 'fix', 'Repair a custom detection rule'], ['1-4b', 'write', 'Write a Sentinel rule'], ['1-4c', 'proof', 'Sort alerts by attack technique'] ] },
  { t: 'Check email and accounts', labs: [
    ['2-1a', 'hunt', 'Find every copy of a phishing email'], ['2-1a', 'who', 'Find who clicked a link'], ['2-1b', 'hunt', 'Check if an account is stolen'], ['2-1c', 'hunt', 'Find an attack on the directory'], ['2-3a', 'hunt', 'Check who read a mailbox'] ] },
  { t: 'Check apps and devices', labs: [
    ['2-1d', 'hunt', 'Investigate an app and a server'], ['2-1e', 'hunt', 'Find unusual downloads'], ['2-1f', 'logs', 'Find data that left a server'], ['2-1g', 'hunt', 'Put an incident together'],
    ['2-1g', 'gap', 'Find a missing step of an attack'], ['2-2a', 'hunt', 'Find other infected devices'], ['2-3b', 'hunt', 'Trace calls to Microsoft Graph'] ] },
  { t: 'Hunt threats', labs: [
    ['3-1c', 'find', 'Get to know a table'], ['3-1c', 'fix', 'Repair a query from its error'], ['3-1d', 'ti', 'Look for known bad domains'], ['3-1d', 'hop', 'Follow an attacker over two devices'],
    ['3-2a', 'delta', 'Compare two hunting results'], ['3-2a', 'jobs', 'Write a query for a scheduled job'], ['3-2b', 'check', 'Check the answer of an AI assistant'] ] },
];

// The overview page of each domain (#dom-1). The format is above domain() in js/app.js.
export default {
  1: {
    lead: 'Set up the tools before an attack comes: collect the right logs, write rules that catch attacks, and automate the routine work.',
    story: ['A company connects its first firewall to Microsoft Sentinel', [
      ['1-3', 'A connector brings the firewall’s log into a table.'],
      ['1-2', 'Someone decides how long that table is kept, and who may read it.'],
      ['1-4', 'A rule searches the table every few minutes and raises an incident.'],
      ['1-1', 'An automation rule assigns the incident to the right team by itself.'],
    ]],
    parts: {
      '1-1': 'What should Defender and Sentinel do by themselves, and who gets told?',
      '1-2': 'Who gets access, where is data kept, and what does it cost?',
      '1-3': 'How does a log get from its source into the right table?',
      '1-4': 'Which rule finds the attack, once and on time?',
    },
    mix: [
      ['Automation rule', 'Playbook', 'An automation rule does simple steps in Sentinel, such as assign, tag, or close. A playbook is a workflow that can also reach other systems, and an automation rule can start it.'],
      ['Analytics tier', 'Data lake tier', 'Tables in the analytics tier feed your rules and are ready for fast queries. The data lake tier stores large logs for a long time at a low price.'],
      ['Custom detection rule', 'Analytics rule', 'You create a custom detection from an advanced hunting query in Defender. An analytics rule belongs to Sentinel and runs on its tables.'],
    ],
    links: [[2, 'starts where these rules end: with an alert.'], [3, 'searches the same tables for what no rule caught.']],
  },
  2: {
    lead: 'An alert is in the queue. Find out what happened, stop it, and clean up, in the right order.',
    story: ['A user enters a password on a fake sign-in page', [
      ['2-1', 'You find the email in every mailbox and remove it, then shut the attacker out of the account.'],
      ['2-2', 'The user’s laptop also ran a file, so you isolate it and collect the evidence.'],
      ['2-3', 'The audit log shows which mail the attacker opened.'],
    ]],
    parts: {
      '2-1': 'What does this alert mean, and which product fixes it?',
      '2-2': 'What happened on this device, and which action stops it?',
      '2-3': 'What did the account or app do in Microsoft 365?',
    },
    mix: [
      ['Reset the password', 'Revoke the sessions', 'A new password stops new sign-ins. Revoking the sessions ends the ones the attacker already has. A stolen account usually needs both.'],
      ['Isolate a device', 'Contain a device', 'You isolate a device that is onboarded to Defender. You contain one that is not: the onboarded devices stop talking to it.'],
      ['Purview Audit', 'Content search', 'Audit shows who did what, and when. Content search finds the messages and files themselves.'],
    ],
    links: [[1, 'builds the rules and the automation behind these alerts.'], [3, 'has the query language that you use to dig deeper.']],
  },
  3: {
    lead: 'Look for attackers that no alert has shown you. You start with a question, and answer it with a query.',
    story: ['A report describes an attack on companies like yours', [
      ['3-1', 'You read the report, choose the table that would show the attack, and write the query.'],
      ['3-1', 'One account stands out, and a graph shows what it could reach next.'],
      ['3-2', 'You search a year of old logs with a job, and keep the hunt for the next time.'],
    ]],
    parts: {
      '3-1': 'Which table and which query answer my question?',
      '3-2': 'How do I hunt in old, large, or repeating data?',
    },
    mix: [
      ['Detection', 'Hunting', 'A detection rule runs by itself and raises an alert. A hunt is a person who follows an idea.'],
      ['KQL job', 'Summary rule', 'A KQL job runs a query on the data lake, once or on a schedule, and saves the result. A summary rule boils a large table down to a small one, again and again.'],
      ['join kind=inner', 'join kind=innerunique', 'With inner, every matching row stays. With innerunique, the default, only one row for each key is kept from the left table, so matches can go missing.'],
    ],
    links: [[1, 'turns a good hunting query into a rule.'], [2, 'takes over when a hunt finds something real.']],
  },
};

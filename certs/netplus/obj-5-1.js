// Objective 5.1: the troubleshooting methodology.
const data = {
  start: {
    problem: 'A printer stopped working. A technician restarts it, swaps the cable, and reinstalls the driver. It prints again. Next week the same thing happens at another desk. Which of the three was the fix?',
    idea: 'Each step answers <b>one question</b>, and the answer decides what you do next. Change one thing at a time, for a reason you can say aloud.',
    points: ['<b>Steps 1 to 3</b> find the cause', '<b>Steps 4 and 5</b> remove it without causing a new problem', '<b>Steps 6 and 7</b> make sure it stays away'],
    know: ['Name the seven steps in order, and say what each one needs from the step before', 'Find out where in the OSI model to start looking', 'Decide what to do when a test proves your theory wrong', 'Explain why a plan comes before the fix'],
  },
  ticket: {
    title: 'The seven steps on one ticket', q: 'Floor 2 can no longer scan to the file server. (A made-up case.)',
    rows: [
      ['<b>Identify.</b> It fails for everybody, since Monday.', 'What changed? The file server got a new IP address over the weekend.', 'Send a test scan yourself. It fails too, so you can repeat the problem.'],
      ['<b>Theory.</b> The same machine still prints.', 'A broken scanner? No: its cable and network work. Only the way to the server fails.', 'Theory: the scanner still uses the old address.'],
      ['<b>Test.</b> Its settings show 10.10.10.15. The server is now 10.10.10.25.', 'Looking changes nothing, so it is a safe test.', 'The theory is confirmed.'],
      ['<b>Plan.</b> Three more scanners have the old address.', 'Just type in the new one? The next move would break them all again.', 'Plan to use the server name, note the old setting, and warn the users.'],
      ['<b>Implement.</b> You have the admin password for the scanners.', 'Without it, this step would be to escalate, with your notes.', 'Change the setting.'],
      ['<b>Verify.</b> Your test scan arrives.', 'That proves one scan. Can the users work?', 'Let a user on each scanner try. Prevent it: add scanners to the server move checklist.'],
      ['<b>Document.</b> All four scanners work.', 'The next person should not have to find this again.', 'Write down the finding, the change, the result, and the lesson.'],
    ],
    end: 'find out, guess, prove, plan, change, check, write down. No step works without the answer from the one before.',
  },
  askPlan: {
    q: 'Your test proves it: a bug in the core switch firmware drops the calls. New firmware is on your laptop. Why not install it now?',
    o: [
      ['The theory might still be wrong', false, 'The test has confirmed it. So the cause is known. What do you not know yet?'],
      ['Nobody has checked yet what the fix will interrupt', true, 'The switch restarts, and that stops the whole site. A plan sets the time, names who is affected, and has a way back.'],
      ['The problem must be documented before you may change anything', false, 'You take notes all the time, but that does not hold up the fix. Who would notice the installation?'],
      ['Firmware problems must always be escalated', false, 'You escalate when a fix is not yours to make, or you are stuck. What if this switch is yours?'],
    ],
  },
  askOne: {
    q: 'A user has two complaints: no sound in calls, and a slow file share. Why do you work on them one at a time?',
    o: [
      ['They may have different causes', true, 'Mixed clues point at neither. Each problem gets its own theory and test. If both turn out to have the same cause, you see it, because the evidence is separate.'],
      ['A user may open only one ticket at a time', false, 'That would be an office rule, not a reason. What happens to a theory that must explain both at once?'],
      ['The first problem always causes the second', false, 'It can, but you do not know that yet. What would you have to prove first?'],
    ],
  },
  middle: {
    title: 'Divide and conquer', q: 'The intranet page does not load on one PC. The web server is 10.10.10.20. (A made-up case.)',
    rows: [
      ['<code>ping 10.10.10.20</code> gets four replies.', 'The replies crossed the cable, the switches, and the router. So layers 1 to 3 work.', 'Do not check the cable. Go <b>up</b>.'],
      ['PowerShell: <code>Test-NetConnection 10.10.10.20 -Port 443</code> ends with <code>TcpTestSucceeded : False</code>.', 'The server is on, but its web port does not answer. Is it this PC, or the server?', 'Run the same test on a second PC.'],
      ['It fails there too.', 'So reinstalling the browser on the first PC would not help.', 'New theory: the web service has stopped. Look on the server.'],
      ['The service shows as stopped.', 'Start it now? First ask why it stopped, and who is affected.', 'Theory confirmed. Go to step 4, the plan.'],
    ],
    end: 'test in the middle. It works: go up. It fails: go down. Each test removes half of what is left.',
  },
  askTop: {
    q: 'One PC opens every website, but the payroll program shows an error. Why is the cable a poor place to start?',
    o: [
      ['Cables almost never break', false, 'They break often. But what do the open websites tell you about this one?'],
      ['The user cannot see the cable well enough to check it', false, 'You could look for them. What evidence do you already have, without moving?'],
      ['The open websites prove that it works', true, 'What works is evidence too. Only the program is left, so start at the top and go down.'],
      ['You always start at Layer 7', false, 'With no link light, that would waste time. What decides where you start?'],
    ],
  },
  askVerify: {
    q: 'You fixed a firewall rule, and the payroll site opens on your laptop. Why is the ticket not finished?',
    o: [
      ['Documentation has to be approved first', false, 'Writing it down comes last. Which step is between the change and the notes?'],
      ['A firewall rule takes a day to become active', false, 'It works on your laptop, so the rule is active. Whose computer had the problem?'],
      ['It has to be tested by another technician', false, 'A second pair of eyes helps, but who can say whether the work goes on as before?'],
      ['Your laptop is not the user, and the change can have broken something else', true, 'Check the full system: the user does the real task, and other traffic still passes. Then prevent a repeat.'],
    ],
  },
  recall: { id: 'n51', items: [
    ['What are the seven steps, in order?', 'Identify the problem, establish a theory, test it, make a plan, implement or escalate, verify and prevent, document.'],
    ['Why do you ask "what changed?" so early?', 'Something that worked and then stopped usually had a change just before. It gives you the first theory.'],
    ['A test proves your theory wrong. Is that a failure?', ['No. You can cross out one cause.', '<b>Next:</b> a new theory, or escalate if you have none left.', '<b>Never:</b> apply the fix anyway.']],
    ['What does one ping to the server tell you, in either direction?', ['It splits the OSI model in the middle.', '<b>Replies:</b> layers 1 to 3 work, so go up.', '<b>No reply:</b> go down first, but remember that a firewall can block ping.']],
    ['Why does verifying include prevention?', 'A fix that lasts one week is not a fix. Monitoring or a standard setting stops the same fault from coming back.'],
  ] },
  steps: {
    title: 'Put the seven steps in order',
    steps: ['Identify the problem', 'Establish a theory of probable cause', 'Test the theory to determine the cause', 'Establish a plan of action and identify potential effects', 'Implement the solution or escalate', 'Verify full system functionality and implement preventive measures', 'Document findings, actions, outcomes, and lessons learned'],
    notes: ['Gather information, question users, identify symptoms, ask what changed, duplicate the problem, take multiple problems one at a time.', 'Question the obvious. Work top-to-bottom or bottom-to-top through the OSI model, or divide and conquer.', 'Confirmed: decide the next steps to fix it. Not confirmed: form a new theory or escalate.', 'Think about side effects: downtime, change windows, who is affected, rollback.', 'Make the change, or hand it to the right team with your notes.', 'Confirm it works for the user, not just for you. Prevent it from coming back.', 'Ticket notes and knowledge base. Document throughout, not only at the end.'],
  },
  detail: {
    title: 'What happens inside each step', layout: 'chips',
    items: [
      { k: '1 Identify', color: '#3451d1', text: '<b>Gather information</b> (logs, tickets, monitoring). <b>Question users</b> (what exactly fails, since when). <b>Identify symptoms</b>. <b>Determine if anything changed</b> (the most productive question in IT). <b>Duplicate the problem</b> if you can. <b>Approach multiple problems individually</b>.' },
      { k: '2 Theory', color: '#0e9f8e', text: '<b>Question the obvious</b>: is it plugged in, is the link light on? Then pick an approach: <b>top-to-bottom</b> (start at the application), <b>bottom-to-top</b> (start at the cable), or <b>divide and conquer</b> (start in the middle, often with ping).' },
      { k: '3 Test', color: '#d4890b', text: 'Prove or disprove the theory without changing production if possible. Confirmed: determine the next steps. Not confirmed: back to step 2 with a new theory, or escalate.', trap: 'Testing the theory is not the fix. The fix comes after you plan it.' },
      { k: '4 Plan', color: '#8e4ec6', text: 'Write down the change, its effects, the rollback, and when it may happen (change management).' },
      { k: '5 Implement', color: '#c8333b', text: 'Carry out the plan, or escalate to the team that owns it, with your evidence.' },
      { k: '6 Verify', color: '#1a7f4b', text: 'Check full system functionality: the user can do their job, and nothing else broke. Add preventive measures such as monitoring or a config standard.' },
      { k: '7 Document', color: '#5b6475', text: 'Findings, actions, outcomes, and lessons learned, so the next person fixes it in minutes.' },
    ],
  },
  osi: {
    title: 'Three ways to form a theory', tabs: [
      { name: 'Bottom-to-top', html: '<div class="qq"><div class="ql">Start at Layer 1</div><div class="qp"><i>Cable and link light</i><i>VLAN / switch port</i><i>IP and gateway</i><i>Port / firewall</i><i>App</i></div></div>', caption: 'Best when the symptom smells physical: no link, a new install, "nothing works".' },
      { name: 'Top-to-bottom', html: '<div class="qq"><div class="ql">Start at Layer 7</div><div class="qp"><i>App error</i><i>Port / firewall</i><i>IP and DNS</i><i>Switch</i><i>Cable</i></div></div>', caption: 'Best when one application fails but others work.' },
      { name: 'Divide and conquer', html: '<div class="qq"><div class="ql">Start in the middle (Layer 3)</div><div class="qp"><i class="v">ping the gateway</i><i>works: go up</i><i>fails: go down</i></div></div>', caption: 'Fastest on average: one ping rules out half the stack.' },
    ],
  },
  which: {
    title: 'Which step is this?', items: [
      { q: 'You ask the user whether anything changed since yesterday.', o: ['Identify the problem', 'Establish a theory', 'Verify functionality'], a: 0, why: 'Question users, determine changes.' },
      { q: 'You suspect a bad patch cable and swap in a known-good one to see if the link comes up.', o: ['Test the theory', 'Implement the solution', 'Document'], a: 0, why: 'Proving the theory.' },
      { q: 'You schedule the core switch firmware upgrade for Saturday night and write a rollback plan.', o: ['Establish a plan of action', 'Implement the solution', 'Test the theory'], a: 0, why: 'Planning and potential effects.' },
      { q: 'After the fix, you have the user print and open the ERP app, and add a monitoring alert.', o: ['Verify full system functionality and implement preventive measures', 'Identify the problem', 'Document'], a: 0, why: 'Verify plus prevention.' },
      { q: 'Your theory was wrong: the cable is fine.', o: ['Establish a new theory or escalate', 'Implement the solution anyway', 'Close the ticket'], a: 0, why: 'Back to step 2.' },
      { q: 'You start by checking whether the link light is on.', o: ['Question the obvious / bottom-to-top', 'Top-to-bottom', 'Divide and conquer'], a: 0, why: 'Layer 1 first.' },
    ],
  },
};

export default {
  id: '5-1',
  minutes: 26,
  summary: 'CompTIA\'s seven-step troubleshooting method, in order, with what happens in each step.',
  data,
  sections: [
    { id: 'order', title: 'The seven steps', covers: [0, 1, 2, 3, 4, 5, 6], html: `
<p class="lede">The exam asks which step comes next. Each step answers the question that the next one needs.</p>
<div class="fig"><div class="bar"><b>The question behind each step</b></div><div class="scroll"><table class="t"><thead><tr><th>Step</th><th>Question</th><th>If you skip it</th></tr></thead><tbody>
<tr><td>1 Identify</td><td>What exactly fails?</td><td>You fix something else</td></tr>
<tr><td>2 Theory</td><td>What could cause it?</td><td>You try things at random</td></tr>
<tr><td>3 Test</td><td>Is that really the cause?</td><td>You change a healthy part</td></tr>
<tr><td>4 Plan</td><td>What else will the fix touch?</td><td>The fix causes an outage</td></tr>
<tr><td>5 Implement</td><td>Am I the one to do it?</td><td>Nothing is fixed</td></tr>
<tr><td>6 Verify</td><td>Does everything work, and will it last?</td><td>The ticket comes back</td></tr>
<tr><td>7 Document</td><td>What should others know?</td><td>The next person starts over</td></tr>
</tbody></table></div></div>
<div data-w="worked" data-d="ticket"></div>
<p><b>Your turn.</b> Build the sequence from memory.</p>
<div data-w="order" data-d="steps"></div>
<div data-w="explorer" data-d="detail"></div>
<div data-w="ask" data-d="askOne"></div>
<div data-w="ask" data-d="askPlan"></div>` },
    { id: 'theory', title: 'Forming a theory', covers: [1], html: `
<p class="lede">Pick a direction through the OSI model.</p>
<ul class="dense">
<li><b>Question the obvious first.</b> A look at the plug and the link light costs seconds.</li>
<li><b>Then let the symptom choose.</b> Each layer needs the ones below it. So a layer that works proves everything under it.</li></ul>
<div data-w="compare" data-d="osi"></div>
<div data-w="worked" data-d="middle"></div>
<div data-w="ask" data-d="askTop"></div>` },
    { id: 'apply', title: 'Name the step', covers: [0, 2, 3, 5], html: `
<p class="lede">Each action belongs to exactly one step.</p>
<ul class="dense">
<li><b>Test or implement?</b> A test asks whether you are right. Implementing carries out a plan.</li>
<li><b>Verify or document?</b> Verify looks at the system. Document writes for people.</li></ul>
<div data-w="ask" data-d="askVerify"></div>
<div data-w="pick" data-d="which"></div>` },
  ],
  traps: [
    'Order: identify, theory, test, plan, implement or escalate, verify, document.',
    '"Determine if anything has changed" and "duplicate the problem" are part of step 1.',
    '"Question the obvious" is part of step 2.',
    'If the theory is not confirmed, establish a new theory or escalate.',
    'Verify includes implementing preventive measures.',
    'Document is the last step, but you take notes throughout.',
  ],
  cards: [
    ['Step 1', 'Identify the problem: gather info, question users, identify symptoms, determine changes, duplicate, one problem at a time.'],
    ['Step 2', 'Establish a theory of probable cause: question the obvious; top-down, bottom-up, divide and conquer.'],
    ['Step 3', 'Test the theory: if confirmed, determine next steps; if not, new theory or escalate.'],
    ['Step 4', 'Establish a plan of action and identify potential effects.'],
    ['Step 5', 'Implement the solution or escalate as necessary.'],
    ['Step 6', 'Verify full system functionality and implement preventive measures.'],
    ['Step 7', 'Document findings, actions, outcomes, and lessons learned.'],
    ['Divide and conquer', 'Start troubleshooting in the middle of the OSI model and move up or down.'],
  ],
  quiz: [
    { q: 'What is the first step of the troubleshooting methodology?', o: ['Identify the problem', 'Establish a theory', 'Document findings', 'Test the theory'], a: 0, why: 'Step 1.' },
    { q: 'A technician has confirmed the theory of probable cause. What is next?', o: ['Establish a plan of action and identify potential effects', 'Document findings', 'Question users', 'Verify full functionality'], a: 0, why: 'Step 4.' },
    { q: 'Which step includes implementing preventive measures?', o: ['Verify full system functionality', 'Test the theory', 'Identify the problem', 'Establish a plan of action'], a: 0, why: 'Step 6.' },
    { q: 'A theory is tested and not confirmed. What should the technician do?', o: ['Establish a new theory or escalate', 'Implement the solution', 'Document and close', 'Reboot the server'], a: 0, why: 'Back to step 2.' },
    { q: '"Determine if anything has changed" belongs to which step?', o: ['Identify the problem', 'Establish a theory', 'Test the theory', 'Verify'], a: 0, why: 'Step 1.' },
    { q: 'Which approach starts troubleshooting at the network layer and moves up or down based on results?', o: ['Divide and conquer', 'Top-to-bottom', 'Bottom-to-top', 'Question the obvious'], a: 0, why: 'Middle out.' },
    { q: 'What is the final step?', o: ['Document findings, actions, outcomes, and lessons learned', 'Verify full functionality', 'Implement the solution', 'Escalate'], a: 0, why: 'Step 7.' },
  ],
};

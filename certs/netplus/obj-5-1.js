// Objective 5.1: the troubleshooting methodology.
const data = {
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
  minutes: 20,
  summary: 'CompTIA\'s seven-step troubleshooting method, in order, with what happens in each step.',
  data,
  sections: [
    { id: 'order', title: 'The seven steps', covers: [0, 1, 2, 3, 4, 5, 6], html: `
<p class="lede">The exam asks which step comes next. Build the sequence from memory.</p>
<div data-w="order" data-d="steps"></div>
<div data-w="explorer" data-d="detail"></div>` },
    { id: 'theory', title: 'Forming a theory', covers: [1], html: `
<p class="lede">Pick a direction through the OSI model.</p>
<div data-w="compare" data-d="osi"></div>` },
    { id: 'apply', title: 'Name the step', covers: [0, 2, 3, 5], html: `
<p class="lede">Each action belongs to exactly one step.</p>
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

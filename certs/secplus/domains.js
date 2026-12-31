// The overview page of each domain (#dom-1). The format is above domain() in js/app.js.
export default {
  1: {
    lead: 'The words and tools that every other domain uses: what security protects, the kinds of controls, safe change, and cryptography.',
    story: ['A shop wants to take card payments online', [
      ['1-1', 'It lists what can go wrong: card data is read, orders are changed, the site goes down. Then it chooses controls for each.'],
      ['1-2', 'The new payment page goes live in a planned window, with approval and a way back.'],
      ['1-3', 'Encryption keeps card numbers unreadable on the way, and a certificate proves that the site is the real one.'],
    ]],
    parts: {
      '1-1': 'What are we protecting, and which kind of control does it?',
      '1-2': 'How do you change a system without breaking it or opening a hole?',
      '1-3': 'How do you keep data secret, prove it was not changed, and prove who sent it?',
    },
    mix: [
      ['Authentication', 'Authorization', 'Authentication proves who you are. Authorization decides what you may do after that.'],
      ['Encryption', 'Hashing', 'Encryption can be undone with the key. A hash cannot be undone, so it proves that data is unchanged.'],
      ['Control category', 'Control type', 'The category says who or what does it, such as technical or physical. The type says what it does to an attack, such as preventive or detective.'],
    ],
    links: [[2, 'shows the attacks that these controls have to stop.'], [4, 'puts the same controls to work every day.']],
  },
  2: {
    lead: 'Know the attack: who does it, how they get in, which weak spot they use, and what trace they leave.',
    story: ['An employee opens an invoice that is not an invoice', [
      ['2-2', 'A criminal group wants money, so it sends thousands of fake invoices.'],
      ['2-3', 'The email is the way in, and the attached file is what carries the attack.'],
      ['2-4', 'It works because one laptop is missing an update.'],
      ['2-5', 'Files are encrypted, and the log shows sign-ins from two countries within an hour.'],
    ]],
    parts: {
      '2-1': 'Which weakness do you fix first?',
      '2-2': 'Who attacks, and what do they want?',
      '2-3': 'Which way did they come in?',
      '2-4': 'Where are the weak spots?',
      '2-5': 'Which attack leaves this trace?',
      '2-6': 'How are AI systems attacked, and how do they fail by themselves?',
    },
    mix: [
      ['Threat', 'Vulnerability', 'A threat is what could do harm. A vulnerability is the weak spot it uses.'],
      ['Threat vector', 'Attack surface', 'A vector is one way in. The attack surface is every place where someone could try.'],
      ['Virus', 'Worm', 'A virus needs someone to run the infected file. A worm spreads by itself.'],
    ],
    links: [[1, 'has the controls that answer these attacks.'], [4, 'shows how to find the traces and respond.']],
  },
  3: {
    lead: 'Design systems so that one break-in stays small, data stays protected, and the service survives a failure.',
    story: ['A company moves its web shop to a new home', [
      ['3-1', 'It decides what runs in the cloud and what stays in its own server room.'],
      ['3-2', 'The web server gets its own zone, away from the database.'],
      ['3-3', 'Support staff see only the last four digits of a card.'],
      ['3-4', 'The power fails. A second site takes over, and last night’s backup is there if it is needed.'],
    ]],
    parts: {
      '3-1': 'Where should a system run, and who is responsible for which part?',
      '3-2': 'Where do you place systems and security devices, and who gets through?',
      '3-3': 'How do you protect data when it is stored, sent, and used?',
      '3-4': 'What keeps the service running, and how do you get it back?',
    },
    mix: [
      ['Recovery time objective (RTO)', 'Recovery point objective (RPO)', 'RTO is how long you can be down. RPO is how much data, measured in time, you can lose.'],
      ['Fail open', 'Fail closed', 'When the device breaks, fail open lets traffic through and fail closed blocks it. One keeps the service up, the other keeps it safe.'],
      ['Masking', 'Tokenization', 'Masking hides part of a value. Tokenization replaces the value with a stand-in, and the real one is kept somewhere safe.'],
    ],
    links: [[1, 'explains the encryption that protects the data here.'], [4, 'runs and watches what you design here.']],
  },
  4: {
    lead: 'The daily work of security: harden, watch, control access, and respond. It is the largest domain on the exam.',
    story: ['A normal week for a security team', [
      ['4-3', 'A scan finds a serious weakness on a server, and it is patched and checked.'],
      ['4-5', 'Someone changes department, so the old permissions are taken away.'],
      ['4-4', 'An alert fires: one account is signing in to many computers.'],
      ['4-7', 'The team isolates the first computer, removes the attacker, and writes down what to improve.'],
    ]],
    parts: {
      '4-1': 'Which control stops this, and how is it set?',
      '4-2': 'What do we own, who has it, and how does it leave safely?',
      '4-3': 'How does a scan result become a fixed and proven result?',
      '4-4': 'What do you watch, and which alerts deserve a person?',
      '4-5': 'Who gets in, how do they prove it, and what may they do?',
      '4-6': 'Which work can a machine do, and what keeps it safe?',
      '4-7': 'What do you do first, next, and last in an incident?',
      '4-8': 'Which log or image answers the question, and will it count as evidence?',
    },
    mix: [
      ['Intrusion detection (IDS)', 'Intrusion prevention (IPS)', 'An IDS sees an attack and warns you. An IPS sits in the path of the traffic and blocks it.'],
      ['Containment', 'Eradication', 'Containment stops the attack from spreading. Eradication removes it. Containment comes first.'],
      ['Role-based access', 'Rule-based access', 'Role-based looks at your job. Rule-based applies the same rule to everyone, like a firewall does.'],
    ],
    links: [[2, 'names the attacks that you detect here.'], [5, 'has the policies that say what must be done.']],
  },
  5: {
    lead: 'How a company decides about security: rules, risk, vendors, laws, proof, and people.',
    story: ['A company wants a new payroll provider', [
      ['5-2', 'It writes down the risk: another company will hold everyone’s salary data.'],
      ['5-3', 'It checks the provider and signs an agreement that allows audits.'],
      ['5-4', 'Privacy law says how the data may be used and when it must be deleted.'],
      ['5-5', 'A year later, an audit checks whether all of this really happens.'],
    ]],
    parts: {
      '5-1': 'Which document tells people what they must do, and how?',
      '5-2': 'How big is the risk, and what do we do about it?',
      '5-3': 'Can we trust this vendor, and what does the contract say?',
      '5-4': 'Which laws and rules apply, and how do we show that we follow them?',
      '5-5': 'Who checks us, how, and against what?',
      '5-6': 'How do people learn to spot an attack, and does it work?',
    },
    mix: [
      ['Policy', 'Procedure', 'A policy says what must be true and why. A procedure gives the steps to do it.'],
      ['Risk appetite', 'Residual risk', 'Appetite is how much risk the company is willing to take. Residual risk is what is left after the controls.'],
      ['Data controller', 'Data processor', 'The controller decides why and how personal data is used. The processor handles it on the controller’s orders.'],
    ],
    links: [[3, 'has the data types and recovery targets that policies refer to.'], [4, 'carries out what is decided here.']],
  },
};

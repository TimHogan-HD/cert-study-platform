// Lesson 4.2: follow one laptop from the order to its disposal. Each stage adds lines to its record in the inventory.
import { tasks, choices, judge } from './fig-tasks.js';

const S = [
  { id: 'plan', t: 'Plan', q: 'Accounting needs new laptops for <b>four years, 2027 to 2030</b>. They will hold the bank details of suppliers. What do you order?',
    facts: ['Three offers', ['Model', 'Price', 'TPM chip', 'Updates until'], [['Slim 3', '$610', 'No', 'June 2028'], ['Office 5', '$790', 'Yes', 'December 2031'], ['Studio 9', '$2,150', 'Yes', 'December 2033']]],
    rows: [['model', 'Model', '', [['slim', 'Slim 3'], ['office', 'Office 5'], ['studio', 'Studio 9']]], ['cls', 'Classification of its data', '', [['pub', 'Public'], ['conf', 'Confidential']]], ['req', 'Must be in the order', '', [['enc', 'Disk encryption from day one'], ['wipe', 'A wipe tool, to buy later']]]],
    want: { model: 'office', cls: 'conf', req: 'enc' }, names: { model: 'Model', cls: 'Classification of its data', req: 'Must be in the order' },
    why: { model: { slim: 'Cheap today. But the updates end in the middle of the four years, and without a TPM the disk key has no safe place.', studio: 'It meets every need, and so does a model at a third of the price. Planning also means the total cost.' }, cls: 'Bank details of suppliers must not become public. The class decides how strongly the laptop is protected.', req: 'Encryption that comes later leaves old data on the disk unprotected. It also makes a safe disposal much easier.' },
    note: 'The date of the last update counts as much as the price. And encryption on the first day already prepares the last day.' },
  { id: 'buy', t: 'Buy', q: 'You ordered 12 laptops, and 12 boxes arrive. <b>Box 9</b> has a broken seal, and its serial number is not on the delivery note. What do you do?',
    facts: ['Delivery', ['Box', 'Seal', 'Serial number', 'On the note'], [['8', 'Whole', 'PX4-88147', 'Yes'], ['9', 'Broken', 'PX4-31002', 'No'], ['10', 'Whole', 'PX4-88149', 'Yes']]],
    rows: [['from', 'Bought from', '', [['market', 'A web marketplace, 30% cheaper'], ['appr', 'An approved supplier']]], ['box', 'Box 9', '', [['use', 'Use it, the model is right'], ['aside', 'Set it aside, call the supplier'], ['write', 'Write the new number on the note']]], ['first', 'Before first use', '', [['image', 'Install your own image'], ['asis', 'Hand it out as delivered']]]],
    want: { from: 'appr', box: 'aside', first: 'image' }, names: { from: 'Bought from', box: 'Box 9', first: 'Before first use' },
    why: { from: 'From an unknown seller, you can get counterfeit or changed hardware, and nobody to complain to.', box: { use: 'Someone may have opened it and changed something. The model alone proves nothing.', write: 'Then the note fits, and the question is gone: where does this device come from?' }, first: 'Delivered devices have default passwords and unknown software. Your own image starts from a known state.' },
    note: 'A trusted source, a check on arrival, and a clean start. This is how you keep a manipulated device out of the company.' },
  { id: 'give', t: 'Assign', q: 'BB-LT-0147 goes to <b>Dana Whitfield</b> in accounts payable. Omar\'s help desk maintains it, and <b>Theo Novak</b> is the finance director. Who is what?',
    facts: ['Three roles', ['Role', 'Does what'], [['Owner', 'Answers for it, decides on class and access'], ['Custodian', 'Runs it every day: updates, backup'], ['User', 'Works with it and follows the rules']]],
    rows: ['owner:Owner', 'cust:Custodian', 'user:User'].map(x => { const [k, l] = x.split(':'); return [k, l, '', [['dana', 'Dana Whitfield'], ['omar', 'Omar Reyes'], ['theo', 'Theo Novak']]]; }),
    want: { owner: 'theo', cust: 'omar', user: 'dana' }, names: { owner: 'Owner', cust: 'Custodian', user: 'User' },
    why: { owner: { dana: 'Dana uses it. But who may decide what is stored on it and who gets access?', omar: 'IT looks after it, but the data belongs to the business. Who leads this department?' }, cust: { dana: 'Dana should not have to install updates. Who does this for all laptops?', theo: 'A director decides. Who does the daily work on the device?' }, user: 'Read the task: who works with this laptop every day?' },
    note: 'One name for each role. If the laptop is lost tomorrow, everybody knows who decides, who acts, and whom to ask.' },
  { id: 'track', t: 'Track', q: 'Two years later, a scan is compared with the inventory. <b>Three lines do not fit.</b> What does each one need?',
    facts: ['List and reality', ['Device', 'In the list', 'Found by the scan', 'Note'], [['BB-LT-0148', 'Yes', 'No, for 46 days', 'Sam Keller, warehouse'], ['10.20.5.88', 'No', 'Yes, today', 'Unknown maker'], ['LABEL-PC', 'Yes', 'Yes, today', 'Updates ended in October']]],
    rows: [['lost', 'BB-LT-0148', '', [['del', 'Delete it from the list'], ['ask', 'Ask Sam, lock it remotely'], ['wait', 'Wait for the next scan']]], ['rogue', '10.20.5.88', '', [['add', 'Add it to the list'], ['find', 'Block it, then find out what it is']]], ['old', 'LABEL-PC', '', [['iso', 'Isolate it, plan a replacement'], ['patch', 'Install the next updates'], ['leave', 'Leave it, it still works']]]],
    want: { lost: 'ask', rogue: 'find', old: 'iso' }, names: { lost: 'BB-LT-0148', rogue: '10.20.5.88', old: 'LABEL-PC' },
    why: { lost: { del: 'Then the list looks clean, and a laptop with customer data is still gone.', wait: 'It has been silent for 46 days. It may be lost or stolen, so every day counts.' }, rogue: 'Then an unknown device has your approval. First you need to know whose it is and why it is there.', old: { patch: 'There are no more updates. That is what end of support means.', leave: 'It works, but every new weakness stays open for good. What limits the damage?' } },
    note: 'In the list but not found: perhaps lost. Found but not in the list: perhaps a rogue device. Found, but without updates: a known risk that you must contain.' },
  { id: 'end', t: 'Dispose', q: 'It is 2031. Four devices leave. <b>The data must be gone for good</b>, or must stay if the law asks for it. What happens to each?',
    facts: ['On the table', ['Device', 'Storage', 'Goes to'], [['BB-LT-0147', 'SSD, encrypted since day one', 'A school'], ['BB-LT-0150', 'SSD, broken, can\'t be read or erased', 'Nobody'], ['BK-01 disk', 'Magnetic hard disk, not encrypted', 'Nobody'], ['WS-ACCT-07', 'SSD, evidence in a court case', 'Undecided']]],
    rows: [['a', 'BB-LT-0147', '', [['fmt', 'Quick format'], ['ce', 'Cryptographic erase, then verify'], ['deg', 'Degauss']]], ['b', 'BB-LT-0150', '', [['deg', 'Degauss'], ['del', 'Delete the files'], ['des', 'Destroy']]], ['c', 'BK-01 disk', '', [['deg', 'Degauss'], ['ce', 'Cryptographic erase'], ['bin', 'Put it in the trash']]], ['d', 'WS-ACCT-07', '', [['ce', 'Erase it like the others'], ['keep', 'Keep it: legal hold']]]],
    want: { a: 'ce', b: 'des', c: 'deg', d: 'keep' }, names: { a: 'BB-LT-0147', b: 'BB-LT-0150', c: 'BK-01 disk', d: 'WS-ACCT-07' },
    why: { a: { fmt: 'A quick format empties only the index. A recovery tool still finds the files.', deg: 'A magnet does nothing to an SSD. And the school needs a disk that works.' }, b: { deg: 'An SSD stores data in chips, not in magnetism.', del: 'The disk doesn\'t answer any more, so no command reaches it. And deleting would not be enough.' }, c: { ce: 'This disk was never encrypted, so there is no key to destroy.', bin: 'Someone can take it out and read it. What works on magnetic media?' }, d: 'A <b>legal hold</b> goes before every plan for deletion. Erasing evidence can be a crime.' },
    note: 'The method follows from the data, the kind of storage, and what comes after. Now write a certificate for each erased or destroyed device, and update the inventory.' },
];
// The record: what is known after each stage. A choice of the current stage shows at once.
const NAME = { dana: 'Dana Whitfield', omar: 'Omar Reyes, help desk', theo: 'Theo Novak, finance' };
const REC = [
  ['Asset tag', 1, () => 'BB-LT-0147'], ['Model', 0, s => ({ slim: 'Slim 3', office: 'Office 5', studio: 'Studio 9' }[s.model])], ['Serial', 1, () => 'PX4-88147'], ['Updates until', 0, s => ({ slim: 'June 2028', office: 'December 2031', studio: 'December 2033' }[s.model])],
  ['Class', 0, s => ({ pub: 'Public', conf: 'Confidential' }[s.cls])], ['Owner', 2, s => NAME[s.owner]], ['Custodian', 2, s => NAME[s.cust]], ['User', 2, s => NAME[s.user]],
  ['Last seen', 3, () => 'Today, 10.20.5.61'], ['Status', 1, (s, i) => (i === 4 ? { ce: 'Erased, verified', fmt: 'Formatted only', deg: 'Broken' }[s.a] || 'Ready to leave' : i >= 2 ? 'In use' : 'In stock')],
];
const panel = x => `<p class="exw-h">${x.facts[0]}</p><div class="l42-f"><table class="t stk"><thead><tr>${x.facts[1].map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${x.facts[2].map(r => `<tr>${r.map((c, i) => `<td${i ? ` data-l="${x.facts[1][i]}"` : ''}>${i ? c : `<b>${c}</b>`}</td>`).join('')}</tr>`).join('')}</tbody></table></div>${choices(x.rows)}`;

export function lifecycle(el, d) {
  tasks(el, { cls: 'l42', title: d.title, hint: 'Five stages', key: 'asset', end: d.end, tasks: S.map(x => ({ id: `42-${x.id}`, t: x.t, q: x.q, panel: panel(x) + `<p class="exw-h">Record of this laptop in the inventory</p><dl class="l42-r">${REC.map(([k]) => `<div><dt>${k}</dt><dd></dd></div>`).join('')}</dl>` })),
    fresh: () => ({}), show: i => ({ ...S[i].want }), check: (s, i) => judge(s, S[i].want, S[i].why, S[i].note, S[i].names),
    paint(p, s, i) { const all = Object.assign({}, ...S.slice(0, i).map(x => x.want), s); p.querySelectorAll('.l42-r dd').forEach((dd, k) => { const v = i >= REC[k][1] && REC[k][2](all, i); dd.textContent = v || 'Still open'; dd.className = v ? (REC[k][1] === i ? 'new' : '') : 'no'; }); } });
}

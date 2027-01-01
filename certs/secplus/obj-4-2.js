// Lesson 4.2: asset management. The laptop that the reader follows through five stages is in fig-4-2.js.
const C = { a: '#3451d1', b: '#0e9f8e', c: '#8e4ec6', d: '#d4890b', e: '#c8333b' };
const T = (cols, rows) => `<div class="scroll"><table class="t stk"><thead><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((x, i) => `<td${i ? ` data-l="${cols[i]}"` : ''}>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

const data = {
  start: {
    problem: 'A stranger buys a used laptop online for $80. On it are names and bank details of Birchline\'s suppliers. Marcus looks in the inventory: the laptop is "in use". How could this happen?',
    idea: 'You can\'t protect, update, or erase what you do not know you have. So every asset needs a <b>record</b> that goes with it from the plan to the end.',
    points: ['<b>Who answers for it?</b>', '<b>Where is it now, and is it still up to date?</b>', '<b>Is its data really gone at the end?</b>'],
    know: ['Name the stages of the life cycle and the security question of each', 'Tell an owner from a custodian and a user', 'Say what it means when the list and the scan do not agree', 'Choose between clear, purge, and destroy for a given device', 'Explain why a certificate and a legal hold matter at disposal'],
  },
  cycle: {
    title: 'The asset management life cycle', rows: [
      ['1', 'Planning and scoping', 'What do we need, for which data, and for how long? <b>Security question:</b> does it get updates the whole time?', C.a],
      ['2', 'Acquisition and procurement', 'Choose a supplier, buy, receive. <b>Security question:</b> can we trust the source?', C.b],
      ['3', 'Assignment and accounting', 'Give it a tag, an owner, and a line in the inventory. <b>Security question:</b> who answers for it?', C.c],
      ['4', 'Monitoring and asset tracking', 'Find it again, update it, note each move. <b>Security question:</b> does the list still fit reality?', C.d],
      ['5', 'Disposal and decommissioning', 'Take it out of service, erase or destroy, document it. <b>Security question:</b> is the data really gone?', C.e],
    ],
    end: 'It is a cycle, because the end of one device is the reason to plan the next one.',
  },
  askWhyPlan: {
    q: 'A shop buys tablets for 200 dollars less each. Their maker stops updates in <b>18 months</b>, but they are needed for four years. What is the real cost?',
    o: [
      ['None, because the tablets still work after that', false, 'They work, but new weaknesses are found every month. Who closes them after the updates end?'],
      ['Either new tablets early, or years with open weaknesses', true, 'So the date of the last update belongs into the plan, next to the price. Planning is the cheapest place to solve this.'],
      ['Only the higher price for repairs', false, 'Repairs are about broken parts. What does a maker deliver besides parts?'],
      ['The maker must extend the updates', false, 'It does not have to. What can the buyer decide before the purchase?'],
    ],
  },
  roles: {
    title: 'Owner, custodian, or user?', buckets: ['Owner', 'Custodian', 'User'], items: [
      ['Decides that the payroll data is confidential', 'Owner', 'The class is a decision of the business.'],
      ['Installs the monthly updates', 'Custodian', 'Daily care is the job of IT.'],
      ['Locks the screen when leaving the desk', 'User', 'Everybody who works with it follows the rules.'],
      ['Answers to the board when the data is lost', 'Owner', 'The owner is accountable, also when IT does the work.'],
      ['Checks each night that the backup ran', 'Custodian', 'It carries out what the owner asked for.'],
      ['Approves who gets access to the folder', 'Owner', 'IT sets it up, but the owner decides.'],
    ],
  },
  askOwner: {
    q: 'A file share holds the salaries. The help desk runs the server. Someone asks the help desk for access. Why should the help desk <b>not</b> decide this alone?',
    o: [
      ['Because the help desk has no technical rights to do it', false, 'It has the rights. That is the point. What does it not know?'],
      ['Because access requests need a lawyer', false, 'A normal request does not. Who knows whether this person needs salaries for the job?'],
      ['Because the owner of the data answers for who may see it', true, 'The help desk is the custodian. It carries out the decision, and the owner from HR or finance makes it.'],
      ['Because salaries may never be shared', false, 'Payroll staff need them. Who decides who belongs to that group?'],
    ],
  },
  example: {
    title: 'Check an inventory', q: 'A branch office reports 40 devices in its inventory. Omar compares this with a network scan. This case is made up.', rows: [
      ['The scan finds 41 devices. The list has 40.', 'One too many? Not so fast. Two mistakes can hide each other, so equal numbers prove nothing.', 'Compare <b>line by line</b>, by serial or MAC address.'],
      ['Three listed laptops did not answer.', ['There are harmless and serious reasons:', 'Switched off or on a trip', 'Lost, stolen, or sold'], 'Look at the <b>last contact</b>. Two were seen yesterday. One was silent for 60 days.'],
      ['Four devices answered that are not in the list.', 'Nobody updates or watches them. Two turn out to be new printers. One is a private Wi-Fi router.', 'Add the printers. Take the <b>router</b> off the network.'],
      ['The laptop that was silent for 60 days belonged to someone who left.', 'It was never collected when they left. With it, data left the company.', 'Lock it remotely, and treat it as a <b>security incident</b>.'],
    ],
    end: 'compare each line in both directions. In the list but not found, and found but not in the list, are two different problems.',
  },
  match: {
    title: 'What do you do first?', items: [
      { q: 'A device is in the list, but nobody has seen it for two months.', o: ['Treat it as possibly lost or stolen', 'Delete the line', 'Buy a new one', 'Change its class'], a: 0, why: 'Deleting the line would hide the problem. The data is perhaps in other hands.' },
      { q: 'A device answers on the network, but is not in the list.', o: ['Install updates on it', 'Find out what it is, and block it until then', 'Give it an owner at once', 'Wait for the next audit'], a: 1, why: 'It may be a rogue device or shadow IT. First you must know what it is.' },
      { q: 'A server is in the list and works well, but its updates have ended.', o: ['Install the updates again', 'Nothing, it works', 'Delete it from the list', 'Isolate it and plan its replacement'], a: 3, why: 'This is end of support. New weaknesses stay open, so keep others away from it.' },
      { q: 'An employee leaves on Friday.', o: ['Erase the laptop by remote control', 'Wait until the laptop is needed again', 'Collect the assets that the record lists', 'Ask the employee what they have'], a: 2, why: 'The assignment record says what this person has. Memory does not.' },
    ],
  },
  askFormat: {
    q: 'A colleague <b>deleted all files</b> on a hard disk and formatted it quickly. Can the disk now go to a flea market?',
    o: [
      ['No, because only the index is empty and the data is still there', true, 'It is like tearing the table of contents out of a book. A free recovery tool reads the pages. Use clear, purge, or destroy.'],
      ['Yes, because a format removes the data', false, 'A quick format takes seconds, on a disk of a terabyte. Can it have written over all of it?'],
      ['Yes, if the recycle bin was emptied too', false, 'That also changes only the index. What would really have to happen to the data?'],
      ['No, because formatting a disk is illegal', false, 'It is allowed. The question is what is left on the disk afterwards.'],
    ],
  },
  askCrypto: {
    q: 'A cloud provider holds your files on disks that you will never touch. How can you still erase them <b>for good</b>?',
    o: [
      ['Ask for the disks and shred them', false, 'Other customers have data on the same disks, so you won\'t get them. What do you control yourself?'],
      ['Delete the files in the browser', false, 'Copies and backups of the provider may stay. What would make all copies useless at once?'],
      ['Overwrite each file seven times', false, 'The provider decides where new data is written, so the old one may stay. One key could solve it. How?'],
      ['Destroy the key, if the data was always encrypted', true, 'This is <b>cryptographic erase</b>. Without the key, all copies are only noise. It works only if nothing was ever stored unencrypted.'],
    ],
  },
  san: {
    title: 'Clear, purge, or destroy?', items: [
      { q: 'An office PC moves from one colleague to another. The data was internal, not secret.', o: ['Clear', 'Purge', 'Destroy', 'Nothing'], a: 0, why: 'The disk stays in the company. One overwrite or a factory reset is enough against ordinary recovery.' },
      { q: 'A magnetic disk with patient data must leave the building. It must resist a laboratory.', o: ['Clear', 'Quick format', 'Purge', 'Deleting'], a: 2, why: 'Purge also stops laboratory methods. Degaussing is one way for magnetic media.' },
      { q: 'An SSD with top secret plans is broken and does not answer any more.', o: ['Clear', 'Degauss', 'Purge', 'Destroy'], a: 3, why: 'No command reaches it, and a magnet does nothing to an SSD. Only physical destruction is left.' },
      { q: 'An encrypted SSD goes to a school and has to work there.', o: ['Destroy', 'Purge by cryptographic erase', 'Degauss', 'Quick format'], a: 1, why: 'The key is destroyed, and the disk can be used again.' },
    ],
  },
  out: {
    title: 'Take a server out of service. In which order?', steps: ['Check retention rules and legal holds', 'Save what must be kept', 'Remove it from the network, DNS, and monitoring', 'Revoke its accounts and certificates', 'Erase or destroy the storage, and verify it', 'File the certificate and update the inventory'],
    notes: ['After erasing, it would be too late.', 'Copy it to the archive.', 'Nobody should still try to reach it.', 'Old accounts are open doors.', 'Check that it really worked.', 'The proof for an audit.'],
  },
  life: { title: 'Practice: manage one laptop', end: 'Offers, numbers, and names are made up. The record at the bottom grows with each stage.' },
  recall: { id: '42', items: [
    ['Why does security start before something is bought?', 'The plan decides how long updates come, whether encryption is possible, and which data the device may hold. Later, this is expensive or impossible.'],
    ['What is the difference between an owner and a custodian?', 'The owner answers for the asset and decides on class and access. The custodian, usually IT, does the daily work.'],
    ['List and scan have the same number of devices. Why is this no proof?', 'One missing laptop and one unknown device cancel each other out. Only a comparison line by line shows it.'],
    ['How do you choose a method of sanitization?', ['Three questions, in this order:', 'How confidential is the data?', 'What kind of storage is it?', 'Should it work afterwards?']],
    ['Why do you keep a certificate after the disk is gone?', 'It is the only proof of what happened to which device, when, how, and by whom. An auditor or a court will ask for it.'],
  ] },
};

export default {
  id: '4-2', minutes: 38,
  summary: 'Follow a laptop from the plan to its disposal, and know at each stage what can go wrong and who answers for it.',
  data,
  widgets: { lifecycle: (el, d) => import('./fig-4-2.js').then(m => m.lifecycle(el, d)) },
  sections: [
    { id: 'cycle', title: 'The life cycle', covers: [0], html: `
<p class="lede">An asset is anything of value to the company: hardware, software, and data. All three go through the same five stages.</p>
<div data-w="steps" data-d="cycle"></div>
${T(['', 'Hardware', 'Software', 'Data'], [
  ['<b>Example</b>', 'Laptop, switch, phone', 'Accounting program', 'Customer list'],
  ['<b>At the start</b>', 'Is the seller trusted?', 'Who made it, and what does the license allow?', 'Are we allowed to collect it?'],
  ['<b>Typical mistake</b>', 'Lost, and nobody notices', 'More copies than licenses, or no more updates', 'Kept for years without a reason'],
  ['<b>At the end</b>', 'Erase or destroy', 'Uninstall, free the license', 'Delete after the retention period'],
])}` },
    { id: 'plan', title: 'Plan and buy', covers: [1], html: `
<p class="lede">Most mistakes with old devices were made on the day they were bought.</p>
<h3>Planning and scoping</h3>
<ul><li><b>Scope:</b> which assets are included? For example, everything that touches card data.</li>
<li><b>Data:</b> how confidential is what it will hold? This decides the protection.</li>
<li><b>Requirements:</b> encryption, a TPM chip, MFA, logs, and an end date for updates.</li>
<li><b>Total cost:</b> price, licenses, support, and disposal.</li></ul>
<div data-w="ask" data-d="askWhyPlan"></div>
<h3>The acquisition and procurement process</h3>
${T(['Step', 'What to check', 'Risk without it'], [
  ['<b>Choose the supplier</b>', 'Is it on the list of approved suppliers?', 'Counterfeit or changed devices'],
  ['<b>Order</b>', 'Approved request, terms, licenses', 'Shadow IT: departments buy by themselves'],
  ['<b>Receive</b>', 'Seals, and serial numbers against the order', 'A device was swapped on the way'],
  ['<b>Prepare</b>', 'Own image, new passwords, latest updates', 'Default passwords and unknown software'],
])}` },
    { id: 'assign', title: 'Assignment and accounting', covers: [2], html: `
<p class="lede">Accounting here means keeping the books on your assets: what is it, where is it, and who answers for it?</p>
${T(['Role', 'Usually', 'Decides or does'], [
  ['<b>Owner</b>', 'Head of a department', 'Answers for it. Decides on classification and access'],
  ['<b>Custodian</b>', 'IT', 'Updates, backups, settings: the daily work'],
  ['<b>User</b>', 'Everybody who works with it', 'Follows the rules, reports loss'],
])}
<div data-w="ask" data-d="askOwner"></div>
<h3>The record</h3>
<p>Each asset gets a tag and a line in the <b>inventory</b>. A complete one looks like this:</p>
<pre class="code">Asset tag       BB-LT-0147
Serial, model   PX4-88147, Office 5
Classification  Confidential
Owner           Theo Novak, finance
Custodian       IT help desk
User, place     Dana Whitfield, Chicago office
Software        Office suite (license 31 of 60), EDR agent
Updates until   2031-12-31
Warranty until  2029-01-31</pre>
<ul><li><b>Classification</b>, such as public, internal, confidential, or restricted, decides how strongly the asset is protected.</li>
<li><b>Licenses count too.</b> Too few are a legal risk, and too many waste money.</li>
<li><b>A CMDB</b> also shows how assets depend on each other. <span class="tag">beyond</span></li></ul>
<div data-w="sorter" data-d="roles"></div>` },
    { id: 'track', title: 'Monitoring and asset tracking', covers: [2], html: `
<p class="lede">A list is a claim. Only a look at the network shows whether it is true.</p>
${T(['', 'Inventory', 'Enumeration'], [
  ['<b>Is</b>', 'The list of what you <b>should</b> have', 'Going out to find what is <b>really</b> there'],
  ['<b>Comes from</b>', 'Orders and assignments', 'Network scans, agents, MDM, DHCP and switch tables, RFID tags'],
])}
<pre class="code">$ nmap -sn 10.20.5.0/24
Nmap scan report for 10.20.5.17
Host is up (0.0041s latency).
Nmap scan report for 10.20.5.88
Host is up (0.0126s latency).</pre>
<p>Then compare both, in both directions:</p>
${T(['', 'Found by the scan', 'Not found'], [
  ['<b>In the list</b>', 'Good. Now check its updates', 'Lost, stolen, or only switched off?'],
  ['<b>Not in the list</b>', 'A rogue device, or shadow IT', 'Nobody knows. Scan more networks'],
])}
<div data-w="worked" data-d="example"></div>
<h3>Two dates to watch</h3>
${T(['Date', 'Means', 'So you'], [
  ['<b>End of life (EOL)</b>', 'The maker no longer sells it', 'Plan the replacement'],
  ['<b>End of support (EOS)</b>', 'No more security updates', 'Replace it, buy extended support, or isolate it'],
])}
<div class="callout trap"><b>Exam trap</b> Many texts use EOL for both. For security, the date of the <b>last update</b> is the one that counts.</div>
<div data-w="pick" data-d="match"></div>` },
    { id: 'end', title: 'Disposal and decommissioning', covers: [3], html: `
<p class="lede">Decommissioning takes a system out of service. <b>Sanitization</b> makes its data unreadable. Both need proof.</p>
<div data-w="ask" data-d="askFormat"></div>
<h3>Three levels of sanitization</h3>
${T(['Level', 'What happens', 'Resists', 'Reusable'], [
  ['<b>Clear</b>', 'Overwrite once, or a factory reset', 'Ordinary recovery tools', 'Yes'],
  ['<b>Purge</b>', 'Cryptographic erase, block erase, or degaussing', 'A laboratory too', 'Often'],
  ['<b>Destroy</b>', 'Melt or burn, so that nothing can be read', 'Everything', 'No'],
])}
<p>The levels come from NIST SP 800-88. Its second revision, from September 2025, changed some old advice:</p>
<ul><li><b>One overwrite is enough.</b> Seven passes only wear out flash storage.</li>
<li><b>Degaussing</b> uses a strong magnet. It works only on magnetic disks and tapes, never on an SSD.</li>
<li><b>Shredding</b> leaves pieces that can still hold data. NIST accepts it only for less confidential data.</li></ul>
<div class="callout note"><b>CompTIA and NIST</b> Exam questions may count shredding and degaussing as <b>destruction</b>. Current NIST advice: degaussing is a purge method, and melting or burning is safer than shredding.</div>
<div data-w="ask" data-d="askCrypto"></div>
<div data-w="pick" data-d="san"></div>
<h3>Keep, or delete?</h3>
<ul><li><b>Data retention:</b> keep data as long as the law and the business need it, and then delete it.</li>
<li><b>Legal hold:</b> a court case stops all deletion of the data that belongs to it.</li></ul>
<div data-w="order" data-d="out"></div>
<h3>The certificate</h3>
<p>A <b>certificate of sanitization</b> or of destruction proves what was done. Without it, an auditor has only your word.</p>
<pre class="code">CERTIFICATE OF SANITIZATION          No. 2031-014
Device        Office 5, serial PX4-88147, tag BB-LT-0147
Media         SSD, 512 GB
Method        Purge, cryptographic erase
Verified      Read test, no data found
Done by       Omar Reyes, 2031-01-16
Approved by   Marcus Bell, 2031-01-17</pre>
<div class="callout trap"><b>Often forgotten</b> Copiers with a disk inside, phones, USB sticks, saved switch settings, and old snapshots in the cloud.</div>` },
    { id: 'life', title: 'Practice: the whole life cycle', covers: [0, 1, 2, 3], html: `
<p class="lede">Now you decide at each stage. Watch how the record grows, and how an early choice helps at the end.</p>
<div data-w="lifecycle" data-d="life"></div>` },
  ],
  traps: [
    'The data owner is a person from the business. IT is the custodian.',
    'Deleting files or a quick format is not sanitization. The data is still there.',
    'Degaussing works on magnetic disks and tapes. It does nothing to an SSD.',
    'Cryptographic erase is safe only if the data was encrypted the whole time.',
    'A device in the list that is not found is a possible loss. Do not just delete the line.',
    'End of support means no more security updates, even if the device works well.',
    'A legal hold goes before every rule for deletion.',
    'Clear protects against ordinary recovery, purge also against a laboratory.',
  ],
  cards: [
    ['Name the five stages of the asset life cycle.', 'Planning/scoping, acquisition/procurement, assignment/accounting, monitoring/tracking, disposal/decommissioning.'],
    ['What counts as an asset?', 'Hardware, software, and data: everything of value to the company.'],
    ['What does an asset owner do?', 'Answers for the asset, and decides on classification and access.'],
    ['What does a custodian do?', 'The daily care, such as updates and backups. Usually IT.'],
    ['What is an inventory?', 'The list of all assets, with tag, owner, place, and state.'],
    ['What is enumeration in asset management?', 'Going out to find what is really there, for example with a network scan.'],
    ['A device is on the network, but not in the inventory. What may it be?', 'A rogue device or shadow IT.'],
    ['What is the difference between EOL and EOS?', 'EOL: no longer sold. EOS: no more security updates.'],
    ['What can you do with a system after the end of support?', 'Replace it, pay for extended support, or isolate it.'],
    ['Why buy only from approved suppliers?', 'To avoid counterfeit or manipulated devices.'],
    ['What do you check when hardware arrives?', 'Seals, and the serial numbers against the order.'],
    ['What is sanitization?', 'Making data on a medium unreadable, so that it can\'t be recovered.'],
    ['What does "clear" mean?', 'Overwrite once or reset. It stops ordinary recovery, and the device can be used again.'],
    ['What does "purge" mean?', 'It also stops recovery in a laboratory. Examples: cryptographic erase, degaussing.'],
    ['What does "destroy" mean?', 'The medium is physically destroyed, for example melted or burned.'],
    ['What is cryptographic erase?', 'Destroying the key of encrypted data, so that the data stays unreadable.'],
    ['Which media can be degaussed?', 'Only magnetic ones: hard disks and tapes. Not SSDs.'],
    ['What is in a certificate of sanitization?', 'Device and serial number, method, verification, who did it, and when.'],
    ['What is data retention?', 'The rule for how long data is kept before it is deleted.'],
    ['What is a legal hold?', 'An order to keep data for a legal case. It stops normal deletion.'],
  ],
  quiz: [
    { q: 'A company gives old laptops to a charity. The SSDs were encrypted from the first day, and the laptops must still work. Which method fits best?', o: ['Degaussing the drives', 'Cryptographic erase', 'Melting the drives', 'Deleting the user accounts'], a: 1, why: 'The key is destroyed, and the drive can be used again. Degaussing does nothing to an SSD, and melting destroys it.' },
    { q: 'A monthly scan finds a device that is not in the inventory. What should the technician do first?', o: ['Add it to the inventory as "unknown"', 'Order a second scanner', 'Erase it by remote control', 'Identify it, and block it until then'], a: 3, why: 'It may be a rogue device. Adding it to the list would approve something that nobody knows.' },
    { q: 'Who should decide whether a file with supplier contracts is classified as confidential?', o: ['The data owner in the business', 'The help desk that runs the server', 'The user who opens the file most', 'The vendor of the server'], a: 0, why: 'The owner answers for the data. The help desk is the custodian and carries out the decision.' },
    { q: 'A hospital must choose new devices for seven years. Two models are equal in price and speed. Which fact should decide?', o: ['The number of ports on each side', 'The weight with a full battery', 'The end of security updates', 'The number of colors on offer'], a: 2, why: 'Without updates, every new weakness stays open. This belongs into the planning stage.' },
    { q: 'A technician has the disks below. For which one does degaussing work?', x: 'A  SSD, 512 GB, encrypted\nB  USB flash drive, 64 GB\nC  Hard disk, magnetic, 4 TB\nD  Phone, internal flash memory', o: ['Disk A', 'Disk B', 'Disk C', 'Disk D'], a: 2, why: 'Degaussing removes magnetism. A, B, and D store data in flash chips, where a magnet does nothing.' },
    { q: 'An auditor asks how the company can prove that 30 old drives were destroyed. Which of the following answers this best?', o: ['Certificates with the serial numbers', 'An empty shelf in the store room', 'The invoice for new drives', 'A policy that demands the destruction'], a: 0, why: 'A certificate connects each serial number with a method, a date, and a name. A policy shows only what should happen.' },
    { q: 'The inventory lists a laptop as "in use", but it has not been seen for 60 days. Its user left the company. What went wrong?', o: ['The laptop reached the end of its life', 'The scan ran too often', 'The classification was too low', 'Nobody collected the laptop'], a: 3, why: 'The assignment record shows who has what. At a departure, it must be compared with what comes back.' },
    { q: 'A label printer PC no longer gets updates, but cannot be replaced before summer. What is the best step until then?', o: ['Delete it from the inventory', 'Put it on an isolated network segment', 'Install the old updates once more', 'Give it to another department'], a: 1, why: 'Isolation limits what an attacker can reach. It is a compensating control until the replacement comes.' },
    { q: 'A delivery contains one laptop with this result. What should happen?', x: 'ordered:   PX4-88146 PX4-88147 PX4-88148\nreceived:  PX4-88146 PX4-88147 PX4-31002\nseal box 3: broken', o: ['Correct the order to the new number', 'Give it to a user with few rights', 'Set it aside, call the supplier', 'Install updates and use it'], a: 2, why: 'A wrong serial number and a broken seal can mean manipulation. Changing the order would hide the question.' },
    { q: 'The retention period of some mailboxes ends today. The legal team reports a lawsuit about them. What should the administrator do?', o: ['Keep them until the legal hold ends', 'Delete them, because the period is over', 'Delete only the oldest half', 'Export them and delete the originals'], a: 0, why: 'A legal hold goes before the retention rule. Deleting would destroy evidence.' },
    { q: 'Which two belong into the acquisition stage of an asset?', o: ['Checking serial numbers on delivery', 'Overwriting the disk', 'Revoking its certificates', 'Choosing an approved supplier', 'Comparing a scan with the list'], a: [0, 3], why: 'Supplier and delivery are part of buying. Overwriting and revoking come at the end, and the comparison is tracking.' },
    { q: 'A company erased 50 disks and wrote a report. A second person now reads random parts of the disks. What is this step called?', o: ['Classification', 'Enumeration', 'Procurement', 'Verification'], a: 3, why: 'Verification checks that the method worked. Enumeration looks for devices, not for leftover data.' },
    { q: 'A technician formats a disk quickly and says that it is clean. A tool then shows this. What does it prove?', x: 'recovered files: 18442\n  invoices_2025.xlsx   intact\n  suppliers.csv        intact', o: ['The disk has a hardware fault', 'A quick format does not remove the data', 'The files were encrypted', 'The disk was degaussed too early'], a: 1, why: 'A quick format empties only the index. At least one full overwrite is needed to clear a disk.' },
    { q: 'Two systems must be sanitized. One held a public price list, the other medical records. Why may the methods differ?', o: ['The price list is copyrighted', 'Medical records are always on paper', 'The data is not equally confidential', 'Only one method is allowed in each company'], a: 2, why: 'NIST says: decide first by the confidentiality of the data, then by the kind of storage.' },
  ],
};

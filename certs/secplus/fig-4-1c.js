// The mail desk of lesson 4.1c: five messages with their real headers and DNS records. The reader works out SPF, DKIM and DMARC.
import { esc, tasks, choices, judge } from './fig-tasks.js';

const KEY = 'p=MIIBIjANBgkqhkiG9w0BAQ...', BB = ['birchline.example', '"v=spf1 ip4:192.0.2.8 -all"'], BD = ['s1._domainkey.birchline.example', `"v=DKIM1; k=rsa; ${KEY}"`], BM = ['_dmarc.birchline.example', '"v=DMARC1; p=reject; rua=mailto:dmarc@birchline.example"'];
const MAILS = [
  { id: 'order', t: 'Order', q: 'A reader ordered a book. Is this confirmation <b>genuine</b>?', host: 'mail.birchline.example', ip: '192.0.2.8', path: 'orders@birchline.example', d: 'birchline.example', s: 's1', valid: true, from: 'Birchline Books &lt;orders@birchline.example&gt;', subj: 'Your order 55120', dns: [BB, BD, BM],
    want: { spf: 'same', dkim: 'same', dmarc: 'pass', v: 'real' }, note: 'Two passes, both for the domain in the From line. One would be enough for DMARC.' },
  { id: 'boss', t: 'The boss', q: 'Dana gets this from the CEO, Ada Brooks. Is it <b>really from Ada</b>?', host: 'unknown', ip: '203.0.113.80', path: 'ada.brooks@birchline.example', from: 'Ada Brooks &lt;ada.brooks@birchline.example&gt;', subj: 'Urgent payment today', dns: [BB, BM],
    want: { spf: 'fail', dkim: 'none', dmarc: 'fail', v: 'forged' }, note: 'The server is not on Birchline\'s list, and nobody signed the mail. With <code>p=reject</code>, it should never reach Dana.' },
  { id: 'forward', t: 'Forwarded', q: 'A teacher lets the college forward all mail to a private mailbox. Is this one <b>genuine</b>?', host: 'relay.college.example', ip: '198.51.100.77', path: 'orders@birchline.example', d: 'birchline.example', s: 's1', valid: true, from: 'Birchline Books &lt;orders@birchline.example&gt;', subj: 'Your order 55131', dns: [BB, BD, BM],
    want: { spf: 'fail', dkim: 'same', dmarc: 'pass', v: 'real' }, note: 'Forwarding breaks SPF, because another server delivers the mail. The signature travels with the mail, and it is still whole. One aligned pass is enough.' },
  { id: 'news', t: 'Newsletter', q: 'Lena ordered a service that sends the newsletter: <code>bulk-mailer.example</code>. Customers never get it. <b>Why?</b>', host: 'out.bulk-mailer.example', ip: '198.51.100.40', path: 'b77@bulk-mailer.example', d: 'bulk-mailer.example', s: 'k2', valid: true, from: 'Birchline Books &lt;news@birchline.example&gt;', subj: 'New books in December', dns: [['bulk-mailer.example', '"v=spf1 ip4:198.51.100.40 -all"'], ['k2._domainkey.bulk-mailer.example', `"v=DKIM1; k=rsa; ${KEY}"`], BM],
    want: { spf: 'other', dkim: 'other', dmarc: 'fail', v: 'setup' }, note: 'Both checks pass, but for the service. The fix: let it sign with <code>d=birchline.example</code>, and publish its key in Birchline\'s DNS.' },
  { id: 'twin', t: 'Look-alike', q: 'A customer gets this message. Would you tell them to <b>trust</b> it?', host: 'mx.birchline-books.example', ip: '203.0.113.92', path: 'pay@birchline-books.example', d: 'birchline-books.example', s: 'm', valid: true, from: 'Birchline Books &lt;pay@birchline-books.example&gt;', subj: 'Confirm your card number', dns: [['birchline-books.example', '"v=spf1 ip4:203.0.113.92 -all"'], ['m._domainkey.birchline-books.example', `"v=DKIM1; k=rsa; ${KEY}"`], ['_dmarc.birchline-books.example', '"v=DMARC1; p=reject"']],
    want: { spf: 'same', dkim: 'same', dmarc: 'pass', v: 'twin' }, note: 'Every check passes, because the attacker <b>owns</b> this domain. The checks prove the domain, and never the intention. Here only the reader can notice.' },
];
const raw = m => `Received: from ${m.host} (<b>${m.ip}</b>)
Return-Path: &lt;<b>${m.path}</b>&gt;
${m.d ? `DKIM-Signature: v=1; a=rsa-sha256; <b>d=${m.d}</b>; s=${m.s};
  h=from:to:subject:date; bh=Vx3k9u...; b=Jq0Zt7...` : '(no DKIM-Signature)'}
From: <b>${m.from}</b>
Subject: ${m.subj}`;
const panel = m => `<p class="exw-h">The message</p><pre class="code">${raw(m)}</pre><p class="exw-h" data-noacr>What DNS says</p><pre class="code">${m.dns.map(([n, v]) => `<b>${n}</b>  TXT\n  ${esc(v)}`).join('\n')}</pre>${m.d ? `<p class="l41c-n">The server used the public key from DNS on the signature. It is <b>valid</b>.</p>` : '<p class="l41c-n">There is no signature, so there is nothing to check with a key.</p>'}` +
  choices([
    ['spf', 'SPF', 'IP address and Return-Path', [['same', 'Pass, for the From domain'], ['other', 'Pass, for another domain'], ['fail', 'Fail']]],
    ['dkim', 'DKIM', 'The signature and its d=', [['same', 'Valid, by the From domain'], ['other', 'Valid, by another domain'], ['none', 'Not signed']]],
    ['dmarc', 'DMARC', 'One pass for the From domain?', [['pass', 'Pass'], ['fail', 'Fail']]],
    ['v', 'Your verdict', '', [['real', 'Genuine'], ['forged', 'Forged'], ['setup', 'Genuine, but set up wrong'], ['twin', 'A look-alike domain']]],
  ]);
const NAMES = { spf: 'SPF', dkim: 'DKIM', dmarc: 'DMARC', v: 'Your verdict' };

function why(m) {
  const rp = m.path.split('@')[1], ip = `<code>${m.ip}</code>`, w = m.want;
  return {
    spf: { fail: `The record of <code>${rp}</code> does list ${ip}. So SPF does not fail.`, same: w.spf === 'fail' ? `Read the record of <code>${rp}</code>. Is ${ip} in it?` : 'The server is allowed. But compare the domain in the Return-Path with the one in the From line.', other: w.spf === 'fail' ? `Read the record of <code>${rp}</code>. Is ${ip} in it?` : 'Compare the domain in the Return-Path with the one in the From line. Are they different?' },
    dkim: { none: 'There is a DKIM-Signature line. Look for <code>d=</code>: this is the domain that signed.', same: m.d ? `The signature is valid, but <code>d=${m.d}</code>. Is this the domain in the From line?` : 'Look for a DKIM-Signature line. Without one, nobody signed.', other: m.d ? 'Read <code>d=</code> and the From line once more. Is there really a difference?' : 'Look for a DKIM-Signature line. Without one, nobody signed.' },
    dmarc: w.dmarc === 'pass' ? 'DMARC needs only <b>one</b> of the two: a pass for the domain in the From line. Do you have one?' : 'A pass counts only if it is for the domain in the <b>From</b> line. Do you have one?',
    v: { real: w.v === 'twin' ? 'The checks pass for the domain that is there. Read that domain letter by letter. Does Birchline own it?' : 'DMARC failed. Do you know this sender from the task, or not?',
      forged: w.v === 'real' ? 'A forger can\'t make a valid signature of Birchline. Which check still passed?' : w.v === 'setup' ? 'The checks alone look like a forgery. But read the task: who ordered this service?' : 'Nothing is forged here. The sender owns the domain that it shows. So what is the trick?',
      setup: w.v === 'forged' ? 'Nobody at Birchline knows this server, and the subject asks for money. Is that a mistake in the setup?' : 'DMARC passed, so the setup does its job. Look at the domain itself.',
      twin: 'The From line shows the real domain of Birchline, letter by letter. What do the checks say about it?' },
  };
}

export function maildesk(el, d) {
  tasks(el, { cls: 'l41c', title: d.title, hint: 'Five messages', key: 'mail', end: d.end, idle: 'Read the message and the records. Then answer from top to bottom.',
    tasks: MAILS.map(m => ({ id: `41c-${m.id}`, t: m.t, q: m.q, panel: panel(m) })), fresh: () => ({}), show: i => ({ ...MAILS[i].want }), check: (s, i) => judge(s, MAILS[i].want, why(MAILS[i]), MAILS[i].note, NAMES) });
}

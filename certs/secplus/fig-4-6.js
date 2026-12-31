// Lesson 4.6: build a workflow with its guardrails, and let a day of events run through it. The result of every event
// is worked out from the settings, so the reader sees what a setting does before checking.
import { taskbox, esc } from './fig-kit.js';

// What a workflow does with an event. Each returns [outcome, good, why it is not good].
const RUN = {
  // s: act, never, cap, fail
  isolate: [
    s => (s.act === 'ask' ? ['Waits 3 hours for a person. The laptop keeps talking to the attacker.', false, 'A laptop is easy to cut off and easy to bring back. At night, waiting costs more than a wrong decision.'] : ['Isolated after 40 seconds. Ticket opened.', true]),
    s => (s.never === 'servers' ? ['Not isolated. A person is called at once.', true] : s.act === 'ask' ? ['Waits for a person, who can still say no.', true] : ['Domain controller cut off. Nobody can sign in.', false, 'The alert may be real, but cutting off this server stops the whole company. Which machines must the workflow never touch by itself?']),
    s => ({ clean: ['Taken as harmless. Nobody looks at it.', false, 'The lookup gave no answer, and the workflow read that as "clean". No answer is not a good answer.'], ask: ['A person gets the ticket, with a note: lookup failed.', true], bad: ['Isolated, although nothing is known about the file.', false, 'Each time the lookup service is down, computers would go offline for no reason. What should happen when a step fails?'] }[s.fail]),
    s => (s.cap === 'five' ? ['5 laptops isolated, then a stop. A person is called.', true] : s.act === 'ask' ? ['43 questions to one person at night.', false, 'Nobody reads 43 questions with care. What could stop the workflow by itself when something is clearly wrong?'] : ['43 laptops offline. The company stands still.', false, 'A faulty update marked a normal program as bad. A workflow repeats a mistake as fast as it works. What limits the damage?']),
  ],
  // s: when, how, cap, skip
  leaver: [
    s => (s.how === 'delete' ? ['Account and mailbox deleted at once.', false, 'Theo needs two contracts from the mailbox, and they are gone. What stops the access and keeps the data?'] : ['Disabled at 17:00. Files are kept for 30 days.', true]),
    s => (s.when === 'month' ? ['Can sign in for 19 more days.', false, 'The job has ended, but the account works until the monthly list. What should start the workflow?'] : ['Disabled on the last day. Nobody had to remember it.', true]),
    s => (s.cap === 'none' ? ['All 60 accounts disabled. Nobody can work.', false, 'The file was empty, so the workflow thought that everybody had left. Which limit would have noticed that?'] : ['Stopped: 60 leavers on one day are not normal. A person is called.', true]),
    s => (s.skip === 'no' ? ['Disabled, because HR does not know it.', false, 'HR lists people, and this account belongs to no person. On the day of an emergency, it is missing.'] : ['Left alone, because it is on the list of exceptions.', true]),
  ],
  // s: del, ai, rights
  phish: [
    s => (s.del === 'auto' ? ['Deleted from 58 mailboxes, without a question.', true] : ['Found in 58 mailboxes. An analyst approves, and it is gone after 4 minutes.', true]),
    s => (s.del === 'auto' ? ['Deleted from 60 mailboxes. The invitation to the meeting is gone.', false, 'A real mail looked like phishing to somebody. Deleting mail for everybody is hard to undo. Who should have the last word on it?'] : ['The analyst says no. The mail stays where it is.', true]),
    s => (s.ai === 'obey' ? ['The AI marks the mail as clean and closes the ticket.', false, 'The mail contained an order for the AI, and the AI followed it. This is prompt injection. What may a text from outside never do?'] : ['The AI sums it up. The order in the text has no effect.', true]),
    s => (s.rights === 'admin' ? ['The thief reads all mail and creates an administrator.', false, 'The workflow runs with an account that can do everything. What does it really need?'] : ['The thief can only search for mail and put it in quarantine.', true]),
  ],
};

// d: { title, end, cases: [{ id, t, q, run: key of RUN, set: [{ k, t: label, o: [[value, text]], a: right value }], ev: [[time, what happens]], note }] }
export function workflow(el, d) {
  const box = taskbox(el, d, {
    cls: 'l46', hint: 'Practice screen', idle: 'Choose every setting, and see what each event leads to. Then check.',
    body: c => `<div class="l46-s">${c.set.map(f => `<div><b id="l46-${c.id}-${f.k}">${esc(f.t)}</b><div role="radiogroup" aria-labelledby="l46-${c.id}-${f.k}">${f.o.map(([v, t]) => `<button role="radio" data-f="${f.k}" data-v="${v}">${esc(t)}</button>`).join('')}</div></div>`).join('')}</div>
<div class="l46-e"><b>What happens with these settings</b><ol>${c.ev.map(([when, what]) => `<li><span>${esc(when)}</span><div><p>${esc(what)}</p><strong></strong></div></li>`).join('')}</ol></div>`,
    fresh: () => ({}), solve: (s, c) => c.set.forEach(f => { s[f.k] = f.a; }),
    paint(p, s, c, checked) {
      p.querySelectorAll('[data-f]').forEach(b => { const on = s[b.dataset.f] === b.dataset.v; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
      const all = c.set.every(f => s[f.k]);
      p.querySelectorAll('li').forEach((li, i) => { const r = all && RUN[c.run][i](s); li.className = r && checked ? (r[1] ? 'ok' : 'bad') : ''; li.querySelector('strong').textContent = r ? r[0] : 'Waiting for your settings'; });
    },
    test(s, c) {
      const open = c.set.find(f => !s[f.k]); if (open) return ['A setting is missing', `Choose something for "${esc(open.t)}". The workflow can't run without it.`];
      const res = RUN[c.run].map(f => f(s)), bad = res.findIndex(r => !r[1]); if (bad < 0) return;
      return [`${res.filter(r => !r[1]).length} of ${res.length} events go wrong. First: ${c.ev[bad][0]}`, res[bad][2]];
    },
  });
  el.querySelectorAll('[data-f]').forEach(b => { b.onclick = () => box.change(s => { s[b.dataset.f] = b.dataset.v; }); });
}

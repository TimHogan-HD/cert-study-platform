// Lesson 4.8b: the evidence bench. A small made-up USB stick is held in memory, and every hash is worked out for real in the
// browser (Web Crypto), so a changed byte really gives another hash.
import { taskbox, esc } from './fig-kit.js';
const S = globalThis.crypto?.subtle, enc = s => new TextEncoder().encode(s);
const sha = async b => [...new Uint8Array(await S.digest('SHA-256', b))].map(x => x.toString(16).padStart(2, '0')).join('');

// The stick: 8 KB. The partition starts at byte 1024. The entry of the deleted file is gone, but its content is still there.
const PART = 1024, FILES = { 'orders.csv': 'order;title;amount\n20881;Atlas of Birds;42.00\n', 'notes.txt': 'Meeting on Thursday at 10\n' }, LOST = 'customers-export: 1,900 names and addresses';
function stick(touched) {
  const b = new Uint8Array(8192), put = (at, s) => b.set(enc(s), at);
  put(0, 'BOOT'); put(446, 'partition 1 starts at 1024'); put(PART, `index: ${Object.keys(FILES).join(', ')}; last mounted ${touched ? '2026-12-14 15:12' : '2026-12-11 17:40'}`);
  Object.values(FILES).forEach((t, i) => put(2048 + i * 1024, t)); put(6144, LOST);
  return b;
}
const has = (b, s) => new TextDecoder('latin1').decode(b).includes(s);
const one = b => { const x = b.slice(); x[5000] ^= 1; return x; };
const mark = (h, ref) => [...h].map((c, i) => (ref && c !== ref[i] ? `<mark>${c}</mark>` : c)).join('');

const KIND = {
  // Three settings, then the hash of the stick before and after the work, and of the copy.
  copy: {
    async out(s) {
      const before = stick(false), after = stick(s.con === 'direct'), files = enc(Object.values(FILES).join(''));
      const copy = { files, part: after.slice(PART), disk: after }[s.how], h = [await sha(before), s.con && await sha(after), s.con && copy && await sha(copy)];
      const found = copy && [['The two files', has(copy, 'Atlas of Birds')], ['The deleted list of customers', has(copy, LOST)], ['The start of the disk, with its partitions', has(copy, 'BOOT')]];
      return [['The stick, before you touch it', h[0]], ['The stick, after your work', h[1], h[0]], ['Your copy', h[2], h[0]], found];
    },
  },
  // Three copies in the safe against the hash in the record.
  verify: {
    async out() { const a = stick(false), h = await sha(a), bad = await sha(one(a)); return [['In the record, December 14', h], ['01-copy-a.dd', h, h], ['01-copy-b.dd', bad, h], ['renamed-final.dd', h, h]]; },
  },
  // Two versions of one log.
  log: { async out(s, c) { const mine = c.lines.map(x => x[1]).join('\n'), theirs = c.lines.filter(x => !x[2]).map(x => x[1]).join('\n'), h = await sha(enc(mine)); return [['access.log in the central system', h], ['access.log on WEB-01', await sha(enc(theirs)), h]]; } },
  cmd: null,
};

// d: { title, end, cases: [{ id, t, q, kind, set?: [{ k, t: label, o: [[value, text]], a: right, why: { value: text } }], pre?: text above, rows?: [[value, text]], lines?: [[id, text, missing on the server]], a?, why?, note }] }
export function evidence(el, d) {
  if (!S) { el.innerHTML = `<div class="fig"><div class="bar"><b>${esc(d.title)}</b></div><div class="kq-msg bad"><b>Not available here</b><span>Browsers work out hashes only on pages opened over HTTPS.</span></div></div>`; return; }
  let turn = 0;
  const slots = { copy: 3, verify: 4, log: 2, cmd: 0 };
  const box = taskbox(el, d, {
    cls: 'l48b', hint: 'Real SHA-256, in your browser', idle: 'Make your choice, look at the result, then check.',
    body: c => `${c.pre ? `<pre>${esc(c.pre)}</pre>` : ''}${c.set ? `<div class="l48b-s">${c.set.map(f => `<div><b id="l48b-${c.id}-${f.k}">${esc(f.t)}</b><div role="radiogroup" aria-labelledby="l48b-${c.id}-${f.k}">${f.o.map(([v, t]) => `<button role="radio" data-f="${f.k}" data-v="${esc(v)}">${esc(t)}</button>`).join('')}</div></div>`).join('')}</div>` : ''}
${c.kind === 'cmd' ? '<div class="l48b-c"><b>Your command</b><pre data-cmd></pre></div>' : ''}
<div class="l48b-h">${Array.from({ length: slots[c.kind] }, () => '<div><b></b><code></code></div>').join('')}</div>
${c.kind === 'copy' ? '<ul class="l48b-f"><li></li><li></li><li></li></ul>' : ''}
${c.lines ? `<div class="l48b-l"><b>access.log in the central system</b>${c.lines.map(([id, t]) => `<button data-f="pick" data-v="${id}">${esc(t)}</button>`).join('')}<b>access.log on WEB-01</b><pre>${esc(c.lines.filter(x => !x[2]).map(x => x[1]).join('\n'))}</pre></div>` : ''}
${c.rows ? `<div class="l48b-s"><div><b>Which one do you take out?</b><div role="radiogroup">${c.rows.map(([v, t]) => `<button role="radio" data-f="pick" data-v="${v}">${esc(t)}</button>`).join('')}</div></div></div>` : ''}`,
    fresh: () => ({}), solve(s, c) { (c.set || []).forEach(f => { s[f.k] = f.a; }); if (c.a) s.pick = c.a; },
    paint(p, s, c, checked) {
      p.querySelectorAll('[data-f]').forEach(b => { const on = s[b.dataset.f] === b.dataset.v, right = c.set?.find(f => f.k === b.dataset.f)?.a ?? c.a; b.className = on ? `on${checked ? (right === s[b.dataset.f] ? ' ok' : ' bad') : ''}` : ''; if (b.getAttribute('role') === 'radio') b.setAttribute('aria-checked', on); else b.setAttribute('aria-pressed', on); });
      if (c.kind === 'cmd') { p.querySelector('[data-cmd]').textContent = `$ sudo dd if=${s.from || '...'} of=${s.to || '...'} bs=4M status=progress`; return; }
      const me = ++turn;
      KIND[c.kind].out(s, c).then(out => {
        if (me !== turn) return;
        const found = c.kind === 'copy' ? out.pop() || ['The two files', 'The deleted list of customers', 'The start of the disk, with its partitions'].map(t => [t]) : null;
        p.querySelectorAll('.l48b-h>div').forEach((x, i) => { const [t, h, ref] = out[i]; x.querySelector('b').textContent = t + (h && ref ? (h === ref ? ': the same' : ': different') : ''); x.querySelector('code').innerHTML = h ? mark(h, ref) : 'Choose first'; });
        if (c.kind === 'copy') p.querySelectorAll('.l48b-f li').forEach((li, i) => { const [t, there] = found[i]; li.textContent = `${t}: ${there === undefined ? 'no copy yet' : there ? 'in the copy' : 'missing'}`; li.className = there === undefined ? '' : there ? 'yes' : 'no'; });
      });
    },
    test(s, c) {
      for (const f of c.set || []) { if (!s[f.k]) return ['A choice is missing', `Choose: ${esc(f.t)}.`]; if (s[f.k] !== f.a) return [`Look at "${f.t}" again`, f.why[s[f.k]]]; }
      if (c.a && s.pick !== c.a) return s.pick ? ['Not this one', c.why[s.pick] || c.why.any] : ['Nothing chosen yet', c.why.any];
    },
  });
  el.querySelectorAll('[data-f]').forEach(b => { b.onclick = () => box.change(s => { s[b.dataset.f] = b.dataset.v; }); });
}

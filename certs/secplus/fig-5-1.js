// The document desk of lessons 5.1 and 5.3: read real-looking documents and tap the line that settles a question.
import { store } from '../../js/store.js';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// d: { title, docs: [{ k, kind: label, c: colour, t: title, by: small line under it, lines: [[id, HTML]] }],
//      tasks: [{ id, t: short name, q: HTML, want: line id, hint, near: { lineId: why not }, note: text when right,
//                doc: key, name: kind }], kinds: [names], kindWhy: { name: why it is not that }, end }
// Without kinds, the reader first finds the right document on the shelf. With kinds, each task shows one document
// without its name, and the reader also says what kind it is.
export function docdesk(el, d) {
  const done = id => store.get().labs['doc:' + id], shelf = !d.kinds;
  const docOf = line => d.docs.find(x => x.lines.some(l => l[0] === line)).k;
  let cur = Math.max(0, d.tasks.findIndex(t => !done(t.id))), open, line, kind;
  el.innerHTML = `<div class="fig dd"><div class="bar"><b>${esc(d.title)}</b></div>
<div class="kq-task"><div class="kq-nav" role="tablist" aria-label="Cases">${d.tasks.map((t, i) => `<button role="tab" data-i="${i}">${i + 1}<span>${esc(t.t)}</span></button>`).join('')}</div><div class="dstk kq-q">${d.tasks.map((t, i) => `<div data-q="${i}"><p>${t.q}</p></div>`).join('')}</div></div>
<div class="dd-b${shelf ? ' shelf' : ''}">${shelf ? `<div class="dd-s" role="tablist" aria-label="Documents">${d.docs.map(x => `<button role="tab" data-d="${x.k}" style="--c:${x.c}"><i>${esc(x.kind)}</i><span>${esc(x.t)}</span></button>`).join('')}</div>` : ''}
<div class="dstk dd-p">${d.docs.map(x => `<div data-p="${x.k}" style="--c:${x.c}"><header><b>${esc(x.t)}</b><small>${esc(x.by)}</small></header>${x.lines.map(([id, t]) => `<button data-l="${id}" aria-pressed="false">${t}</button>`).join('')}</div>`).join('')}</div></div>
${shelf ? '' : `<div class="dd-k"><p>What kind of document is this?</p>${d.kinds.map(k => `<button class="chip" data-k="${esc(k)}">${esc(k)}</button>`).join('')}</div>`}
<div class="kq-bar"><button class="btn pri" data-a="check">Check</button><button class="btn" data-a="show">Show answer</button><button class="btn" data-a="reset">Start over</button></div><div class="kq-msg" role="status"></div>${d.end ? `<div class="cap">${d.end}</div>` : ''}</div>`;
  const msg = el.querySelector('.kq-msg'), say = (k, h, t) => { msg.className = `kq-msg ${k}`; msg.innerHTML = `<b>${esc(h)}</b><span>${t}</span>`; };
  const idle = () => say('', 'Not checked yet', shelf ? 'Open a document, tap the line that settles it, then check.' : 'Tap the line that answers the question, and name the document.');
  function draw() {
    el.querySelectorAll('.kq-nav button').forEach((b, i) => { b.classList.toggle('on', i === cur); b.classList.toggle('done', !!done(d.tasks[i].id)); b.setAttribute('aria-selected', i === cur); });
    el.querySelectorAll('[data-q]').forEach((x, i) => { x.classList.toggle('on', i === cur); x.setAttribute('aria-hidden', i !== cur); });
    el.querySelectorAll('[data-p]').forEach(x => { x.classList.toggle('on', x.dataset.p === open); x.setAttribute('aria-hidden', x.dataset.p !== open); });
    el.querySelectorAll('[data-d]').forEach(b => { b.classList.toggle('on', b.dataset.d === open); b.setAttribute('aria-selected', b.dataset.d === open); });
    el.querySelectorAll('[data-l]').forEach(b => { b.className = b.dataset.l === line ? 'on' : ''; b.setAttribute('aria-pressed', b.dataset.l === line); });
    el.querySelectorAll('[data-k]').forEach(b => { b.classList.toggle('on', b.dataset.k === kind); b.setAttribute('aria-pressed', b.dataset.k === kind); });
  }
  function go(i) { cur = i; line = kind = ''; open = shelf ? d.docs[0].k : d.tasks[i].doc; draw(); idle(); }
  el.querySelectorAll('.kq-nav button').forEach((b, i) => { b.onclick = () => go(i); });
  el.querySelectorAll('[data-d]').forEach(b => { b.onclick = () => { open = b.dataset.d; draw(); }; });
  el.querySelectorAll('[data-l]').forEach(b => { b.onclick = () => { line = b.dataset.l; draw(); idle(); }; });
  el.querySelectorAll('[data-k]').forEach(b => { b.onclick = () => { kind = b.dataset.k; draw(); idle(); }; });
  el.querySelector('[data-a=check]').onclick = () => {
    const t = d.tasks[cur], mark = c => el.querySelector(`[data-l="${line}"]`)?.classList.add(c);
    if (!line) return say('tip', 'No line chosen yet', t.hint);
    if (line !== t.want) { mark('bad'); return say('bad', 'Not this line', t.near?.[line] || t.hint); }
    mark('ok');
    if (!shelf && kind !== t.name) return say(kind ? 'bad' : 'tip', kind ? 'Right line, but another kind of document' : 'Right line', kind ? d.kindWhy[kind] : 'Now say what kind of document it is.');
    if (!done(t.id)) store.set(s => { s.labs['doc:' + t.id] = Date.now(); });
    draw(); mark('ok'); say('ok', 'Right', t.note);
  };
  el.querySelector('[data-a=show]').onclick = () => { const t = d.tasks[cur]; line = t.want; open = docOf(line); if (!shelf) kind = t.name; draw(); say('tip', 'This line settles it', 'Read it once more, and think about why. Then check.'); };
  el.querySelector('[data-a=reset]').onclick = () => go(cur);
  go(cur);
}

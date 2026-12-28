// Explains a command when a reader points at it, taps it, or reaches it with Tab: in lesson text, in code blocks, in the
// console's editor, and in the console page's list. A course brings the texts as `commands` in certs/index.js:
// COMMANDS is [[group, [[name, text, example?], ...]], ...] and moduleOf(name) gives the small line below the text.
// PowerShell needs nothing else. Another language also gives LANG: `words` finds its words in a code block, `nameOf(el)`
// says which command an element is, and `split(text)` cuts code in a sentence into [piece, name or null] parts.
// It can also give `more` (a selector for places that are neither code nor a block, such as a terminal), `quiet` (places
// where an explanation would give an answer away), and `prepare(pre)`, which puts its words in elements first.
let MAP = null, moduleOf, tip, at = 0;
const NAME = /^[A-Z][A-Za-z]+-[A-Za-z]\w*/;
let L = { words: 'i.o', nameOf: el => (el.textContent.trim().match(NAME) || [''])[0] };
// Where the reader is tested, an explanation would give the answer away.
const TEST = '.q, .opt, .tc-a', BUSY = 'button, a, label, summary';
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const quiet = el => el.closest(L.quiet ? `${TEST}, ${L.quiet}` : TEST);
const entry = el => (quiet(el) ? null : MAP.get(L.nameOf(el).toLowerCase()));
const CODE = () => `code, ${L.words.split(',').map(w => `pre ${w}`)}, code i[data-cmd]${L.more ? `, ${L.more}` : ''}`;

// The editor is a text box over its coloured copy, so a command there is found by where the pointer is.
function under({ target: t, clientX: x, clientY: y }) {
  if (!t.closest) return null;
  if (!t.matches('.kq-ed textarea')) return t.closest(CODE());
  return [...t.parentElement.querySelectorAll('pre i')].filter(i => i.matches(L.words)).find(i => [...i.getClientRects()].some(r => x >= r.left && x <= r.right && y >= r.top && y <= r.bottom));
}

function show(el) {
  const c = entry(el); if (!c) return hide();
  if (!tip) { tip = document.createElement('div'); tip.id = 'cmdtip'; tip.className = 'acr-tip cmd-tip'; tip.setAttribute('role', 'tooltip'); document.body.appendChild(tip); }
  tip.innerHTML = `<b>${esc(c[0])}</b><p>${esc(c[1]).replace(/(?<!\w)-[A-Z]\w+/g, '<span>$&</span>')}</p>${c[2] ? `<code>${esc(c[2])}</code>` : ''}<small>${esc(moduleOf(c[0]))}</small>`;
  tip.classList.add('on'); at = scrollY;
  const r = el.getClientRects()[0] || el.getBoundingClientRect(), w = Math.min(380, innerWidth - 16);
  tip.style.width = w + 'px';
  const below = r.top < tip.offsetHeight + 70;
  tip.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left)) + 'px';
  tip.style.top = (below ? el.getBoundingClientRect().bottom + 8 : r.top - tip.offsetHeight - 8) + scrollY + 'px';
}
const hide = () => tip?.classList.remove('on');

// Commands get a dotted line, so that a reader sees there is something to find. Tab stops at each command once per block.
function mark() {
  for (const el of document.querySelectorAll('.view code:not([data-cmd])')) {
    const known = entry(el), parts = !known && L.split && !quiet(el) && !el.children.length && L.split(el.textContent);
    el.dataset.cmd = known ? 1 : 0;
    if (parts) el.innerHTML = parts.map(([t, n]) => (n ? `<i data-cmd="1">${esc(t)}</i>` : esc(t))).join('');
    for (const x of known ? [el] : el.querySelectorAll('i[data-cmd]')) reach(x);
  }
  for (const pre of document.querySelectorAll('.view pre:not([data-cmds], .kq-ed pre)')) {
    pre.dataset.cmds = 1; if (L.prepare && !quiet(pre)) L.prepare(pre);
    const seen = new Set();
    for (const el of pre.querySelectorAll(L.words)) {
      const c = entry(el); if (!c) continue;
      el.dataset.cmd = 1; if (!seen.has(c)) reach(el); seen.add(c);
    }
  }
}
// Inside a button or an answer, a tap already does something else.
function reach(el) { if (!el.closest(BUSY)) { el.tabIndex = 0; el.setAttribute('aria-describedby', 'cmdtip'); } }

export async function initCommandTips(cert) {
  const m = await cert.commands();
  if (m.LANG) L = m.LANG;
  moduleOf = m.moduleOf; MAP = new Map(m.COMMANDS.flatMap(([, list]) => list).map(c => [c[0].toLowerCase(), c]));
  document.addEventListener('mousemove', e => { const el = under(e); if (el) show(el); else hide(); });
  document.addEventListener('focusin', e => { if (e.target.matches?.('[data-cmd="1"]')) show(e.target); else hide(); });
  document.addEventListener('click', e => { const el = under(e); if (el && !el.closest(BUSY)) show(el); else hide(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') hide(); });
  addEventListener('scroll', () => { if (Math.abs(scrollY - at) > 40) hide(); }, { passive: true });
  let q = 0;
  new MutationObserver(() => { if (!q) q = requestAnimationFrame(() => { q = 0; mark(); }); }).observe(document.querySelector('.view'), { childList: true, subtree: true });
  mark();
}
